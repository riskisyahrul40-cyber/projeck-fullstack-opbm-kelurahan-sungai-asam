<?php

namespace App\Http\Controllers\Bendahara;

use App\Http\Controllers\Controller;
use App\Models\Iuran;
use App\Models\Pengumuman;
use App\Models\Rt;
use App\Models\User;
use App\Notifications\PemberitahuanLayanan;
use App\Services\JadwalRt;
use App\Services\PembayaranMidtrans;
use Carbon\Carbon;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use Throwable;

class OperasionalController extends Controller
{
    public function index(Request $request, JadwalRt $jadwal): Response
    {
        $rtId = $this->rt($request);

        return Inertia::render('Bendahara/Operasional', [
            'hari' => JadwalRt::HARI,
            'jadwal' => $jadwal->baca($rtId),
            'pengumuman' => Pengumuman::where('rt_id', $rtId)->latest('tgl_publish')->orderByDesc('id')->paginate(10),
        ]);
    }

    public function simpanJadwal(Request $request, JadwalRt $jadwal): RedirectResponse
    {
        $data = $request->validate([
            'hari' => 'required|array|list|size:7',
            'hari.*.aktif' => 'required|boolean',
            'hari.*.mulai' => 'required|date_format:H:i',
            'hari.*.selesai' => 'required|date_format:H:i',
        ]);
        $hari = array_map(function (array $item, int $index) {
            if ($item['aktif'] && $item['mulai'] >= $item['selesai']) {
                throw ValidationException::withMessages(["hari.$index.selesai" => 'Jam selesai harus setelah jam mulai pada '.JadwalRt::HARI[$index].'.']);
            }

            return ['aktif' => (bool) $item['aktif'], 'mulai' => $item['mulai'], 'selesai' => $item['selesai']];
        }, $data['hari'], array_keys($data['hari']));
        $rtId = $this->rt($request);

        $diubah = DB::transaction(function () use ($jadwal, $rtId, $hari) {
            Rt::lockForUpdate()->findOrFail($rtId);
            if ($jadwal->baca($rtId) === $hari) {
                return false;
            }

            DB::table('jadwal_rt')->upsert([
                'rt_id' => $rtId, 'hari' => json_encode($hari, JSON_THROW_ON_ERROR), 'created_at' => now(), 'updated_at' => now(),
            ], ['rt_id'], ['hari', 'updated_at']);
            $this->beritahuRt($rtId, new PemberitahuanLayanan('Jadwal pengangkutan diperbarui', 'Ketuk untuk melihat hari dan jam penjemputan terbaru.', 'jadwal'));

            return true;
        });

        return back()->with('success', $diubah ? 'Jadwal disimpan dan warga RT diberi notifikasi.' : 'Jadwal sudah sesuai dengan data tersimpan.');
    }

    public function simpanPengumuman(Request $request, ?string $id = null): RedirectResponse
    {
        $data = $request->validate([
            'judul' => 'required|string|max:200',
            'isi' => 'required|string|max:4000',
            'kategori' => 'required|in:UMUM,RAPAT,KEGIATAN,KERJA_BAKTI,PENTING',
            'is_penting' => 'required|boolean',
            'undangan' => 'nullable|file|mimes:pdf|extensions:pdf|max:5120',
            'tanggal_kegiatan' => 'nullable|date_format:Y-m-d',
            'hapus_undangan' => 'sometimes|boolean',
        ], [
            'undangan.mimes' => 'Lampiran undangan harus berupa PDF.',
            'undangan.extensions' => 'Lampiran undangan harus menggunakan ekstensi .pdf.',
            'undangan.max' => 'Ukuran PDF undangan maksimal 5 MB.',
        ]);
        $rtId = $this->rt($request);
        $file = $request->file('undangan');
        $hapusUndangan = $request->boolean('hapus_undangan');
        unset($data['undangan'], $data['hapus_undangan']);
        $pathBaru = null;

        try {
            $pathLama = DB::transaction(function () use ($request, $id, $data, $rtId, $file, $hapusUndangan, &$pathBaru): ?string {
                $item = $id
                    ? Pengumuman::where('rt_id', $rtId)->lockForUpdate()->findOrFail($id)
                    : new Pengumuman(['rt_id' => $rtId, 'dibuat_oleh' => $request->user()->id, 'tgl_publish' => now(), 'status' => 'AKTIF']);
                $pathLama = $item->undangan_path;
                $item->fill($data);

                if ($file) {
                    $pathBaru = $file->store('undangan-rt/'.$rtId, 'local');
                    if (! $pathBaru) {
                        throw ValidationException::withMessages(['undangan' => 'PDF undangan gagal disimpan. Silakan coba lagi.']);
                    }

                    $namaFile = basename(str_replace('\\', '/', $file->getClientOriginalName()));
                    $item->undangan_path = $pathBaru;
                    $item->nama_undangan = Str::limit(preg_replace('/[\x00-\x1F\x7F]/', '', $namaFile), 180, '');
                } elseif ($hapusUndangan) {
                    $item->undangan_path = null;
                    $item->nama_undangan = null;
                }

                if ($item->isDirty()) {
                    $item->save();
                    if ($item->status === 'AKTIF') {
                        $this->beritahuRt($rtId, new PemberitahuanLayanan($item->judul, $id ? 'Pengumuman RT diperbarui.' : 'Ada pengumuman baru dari pengurus RT.', 'pengumuman'));
                    }
                }

                return $pathLama !== $item->undangan_path ? $pathLama : null;
            });
        } catch (Throwable $error) {
            if ($pathBaru) {
                Storage::disk('local')->delete($pathBaru);
            }

            throw $error;
        }

        if ($pathLama) {
            Storage::disk('local')->delete($pathLama);
        }

        return back()->with('success', 'Pengumuman berhasil disimpan.');
    }

    public function arsipkan(Request $request, string $id): RedirectResponse
    {
        Pengumuman::where('rt_id', $this->rt($request))->findOrFail($id)->update(['status' => 'ARSIP']);

        return back()->with('success', 'Pengumuman diarsipkan.');
    }

    public function rekonsiliasi(Request $request): Response
    {
        $filter = $request->validate(['bulan' => 'nullable|date_format:Y-m', 'status' => 'nullable|in:ALL,PENDING,LUNAS,SELISIH,GAGAL']);
        $bulan = $filter['bulan'] ?? now()->format('Y-m');
        $status = $filter['status'] ?? 'ALL';
        $tanggal = Carbon::parse($bulan.'-01');
        $transaksi = $this->transaksi($this->rt($request))
            ->where('iuran.bulan', '>=', $tanggal->toDateString())
            ->where('iuran.bulan', '<', $tanggal->copy()->addMonth()->toDateString())
            ->when($status !== 'ALL', fn ($query) => match ($status) {
                'LUNAS' => $query->where('iuran.status', 'LUNAS')->where(fn ($q) => $q->whereNull('cek.hasil')->orWhereNotIn('cek.hasil', ['SELISIH', 'GAGAL'])),
                'PENDING' => $query->where('iuran.status', '!=', 'LUNAS')->where(fn ($q) => $q->whereNull('cek.hasil')->orWhere('cek.hasil', 'MENUNGGU')),
                default => $query->where('cek.hasil', $status),
            })
            ->with('keluarga:id,nama_kk')
            ->orderByDesc('iuran.bulan')->orderByDesc('iuran.updated_at')
            ->paginate(20)->withQueryString()->through(fn (Iuran $item) => [
                'id' => $item->id, 'nama' => $item->keluarga->nama_kk, 'order' => $item->midtrans_order_id,
                'tagihan' => (float) $item->jumlah, 'midtrans' => $item->nominal_midtrans === null ? null : (float) $item->nominal_midtrans,
                'status' => $item->status === 'LUNAS' && ! in_array($item->hasil, ['SELISIH', 'GAGAL'], true)
                    ? 'LUNAS'
                    : ($item->hasil ?? 'MENUNGGU'),
                'status_iuran' => $item->status, 'pemeriksa' => $item->pemeriksa, 'diperiksa_pada' => $item->diperiksa_pada,
            ]);

        return Inertia::render('Bendahara/Rekonsiliasi', compact('transaksi', 'bulan', 'status'));
    }

    public function periksa(Request $request, string $id, PembayaranMidtrans $midtrans): RedirectResponse
    {
        $item = $this->transaksi($this->rt($request))->where('iuran.id', $id)->firstOrFail();
        try {
            $hasil = $midtrans->periksa($item);
        } catch (Throwable $error) {
            report($error);
            $hasil = ['hasil' => 'GAGAL', 'nominal_midtrans' => null];
        }

        DB::transaction(function () use ($item, $request, $hasil) {
            $terkini = Iuran::lockForUpdate()->findOrFail($item->id);
            if ($terkini->midtrans_order_id === $item->midtrans_order_id) {
                DB::table('pemeriksaan_midtrans')->upsert([
                    'iuran_id' => $item->id, 'order_id' => $item->midtrans_order_id,
                    ...$hasil, 'pemeriksa' => $request->user()->nama, 'diperiksa_pada' => now(),
                ], ['iuran_id'], ['order_id', 'hasil', 'nominal_midtrans', 'pemeriksa', 'diperiksa_pada']);
            }
        });

        return back()->with(match ($hasil['hasil']) {
            'SELISIH' => 'warning',
            'GAGAL' => 'error',
            default => 'success',
        }, match ($hasil['hasil']) {
            'SELISIH' => 'Ada selisih nominal. Periksa transaksi sebelum mengambil tindakan.',
            'GAGAL' => 'Pembayaran belum dapat dikonfirmasi. Periksa kembali status transaksi.',
            'LUNAS' => 'Pembayaran terkonfirmasi lunas.',
            default => 'Transaksi masih menunggu pembayaran.',
        });
    }

    private function transaksi(string $rtId): Builder
    {
        return Iuran::whereHas('keluarga', fn ($query) => $query->where('rt_id', $rtId))
            ->whereNotNull('iuran.midtrans_order_id')
            ->leftJoin('pemeriksaan_midtrans as cek', function ($join) {
                $join->on('cek.iuran_id', '=', 'iuran.id')->on('cek.order_id', '=', 'iuran.midtrans_order_id');
            })->select('iuran.*', 'cek.hasil', 'cek.nominal_midtrans', 'cek.pemeriksa', 'cek.diperiksa_pada');
    }

    private function beritahuRt(string $rtId, PemberitahuanLayanan $notifikasi): void
    {
        $wargaRt = User::where('role', 'warga')->where('status', 'AKTIF')
            ->where(fn ($query) => $query->where('rt_id', $rtId)
                ->orWhere(fn ($legacy) => $legacy->whereNull('rt_id')->whereHas('anggota.keluarga', fn ($keluarga) => $keluarga->where('rt_id', $rtId))));
        foreach ($wargaRt->lazyById(100) as $warga) {
            $warga->notify($notifikasi);
        }
    }

    private function rt(Request $request): string
    {
        abort_unless($request->user()->rt_id, 403);

        return $request->user()->rt_id;
    }
}
