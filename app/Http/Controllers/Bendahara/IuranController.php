<?php

namespace App\Http\Controllers\Bendahara;

use App\Http\Controllers\Controller;
use App\Models\Iuran;
use App\Models\Keluarga;
use App\Services\TagihanService;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class IuranController extends Controller
{
    public function index(Request $request, TagihanService $tagihanService)
    {
        $rtId = Auth::user()->rt_id;
        abort_unless($rtId, 403);

        $filter = $request->validate([
            'bulan' => 'nullable|date_format:Y-m',
            'jenis' => 'nullable|string|max:50',
            'status' => 'nullable|in:ALL,BELUM,MENUNGGU_VERIFIKASI,LUNAS,DITOLAK,DIBATALKAN',
            'q' => 'nullable|string|max:150',
        ]);
        $bulan = isset($filter['bulan']) ? Carbon::createFromFormat('!Y-m', $filter['bulan']) : now()->startOfMonth();
        $filterJenis = $filter['jenis'] ?? 'ALL';
        $filterStatus = $filter['status'] ?? 'ALL';
        $pencarian = $filter['q'] ?? '';

        $tagihanService->generateBulanan($bulan->format('Y-m'), $rtId);

        $semuaWarga = Keluarga::with('anggota')
            ->where('rt_id', $rtId)
            ->where('status', 'AKTIF')
            ->orderBy('nama_kk')
            ->get()
            ->map(function ($kk) use ($bulan, $filterJenis) {

                $queryIuran = Iuran::where('keluarga_id', $kk->id)
                    ->whereMonth('bulan', $bulan->month)
                    ->whereYear('bulan', $bulan->year);

                if ($filterJenis !== 'ALL') {
                    $queryIuran->where('jenis', $filterJenis);
                }

                $iuran = $queryIuran->first();

                $rt = Auth::user()->rt;
                $nominalWajib = $kk->tipe_keluarga === 'RUMAH_KOS' ? $rt->iuran_kos : $rt->iuran_kk;

                return [
                    'id' => $kk->id,
                    'nama_kk' => $kk->nama_kk,
                    'nik_kk' => $kk->nik_kk,
                    'tipe' => $kk->tipe_keluarga === 'RUMAH_KOS' ? 'Kos' : 'Biasa',
                    'iuran_id' => $iuran ? $iuran->id : null,
                    'jenis' => $iuran?->jenis,
                    'judul' => $iuran?->judul,
                    'keterangan' => $iuran?->keterangan,
                    'jatuh_tempo' => $iuran?->jatuh_tempo?->toDateString(),
                    'tgl_bayar_raw' => $iuran?->tgl_bayar?->format('Y-m-d\TH:i'),
                    'status' => $iuran ? $iuran->status : 'BELUM_BAYAR',
                    'jumlah' => $iuran ? (float) $iuran->jumlah : (float) $nominalWajib,
                    'metode' => $iuran ? $iuran->metode : null,
                    'bukti_bayar_url' => $iuran ? $iuran->bukti_bayar_url : null,
                    'anggota' => $kk->anggota ? $kk->anggota->map(fn ($a) => [
                        'id' => $a->id, 'nama' => $a->nama, 'nik' => $a->nik, 'peran' => $a->peran,
                    ]) : [],
                ];
            });

        $query = Iuran::termasukDibatalkan()->with('keluarga')
            ->whereHas('keluarga', fn ($q) => $q->where('rt_id', $rtId))
            ->where('bulan', '>=', $bulan->toDateString())
            ->where('bulan', '<', $bulan->copy()->addMonth()->toDateString());

        if ($filterJenis !== 'ALL') {
            $query->where('jenis', $filterJenis);
        }

        if ($filterStatus === 'DIBATALKAN') {
            $query->whereNotNull('dibatalkan_pada');
        } elseif ($filterStatus !== 'ALL') {
            $query->whereNull('dibatalkan_pada')
                ->whereIn('status', $filterStatus === 'BELUM' ? ['BELUM', 'BELUM_BAYAR'] : [$filterStatus]);
        }

        if ($pencarian !== '') {
            $pola = '%'.strtr(mb_strtolower($pencarian), ['!' => '!!', '%' => '!%', '_' => '!_']).'%';
            $query->where(function ($tagihan) use ($pola) {
                $tagihan->whereRaw("LOWER(judul) LIKE ? ESCAPE '!'", [$pola])
                    ->orWhereRaw("LOWER(keterangan) LIKE ? ESCAPE '!'", [$pola])
                    ->orWhereHas('keluarga', fn ($kk) => $kk
                        ->whereRaw("LOWER(nama_kk) LIKE ? ESCAPE '!'", [$pola])
                        ->orWhereRaw("nik_kk LIKE ? ESCAPE '!'", [$pola])
                        ->orWhereHas('anggota', fn ($anggota) => $anggota
                            ->whereRaw("LOWER(nama) LIKE ? ESCAPE '!'", [$pola])
                            ->orWhereRaw("nik LIKE ? ESCAPE '!'", [$pola])));
            });
        }

        $riwayat = $query->orderBy('created_at', 'desc')->get()->map(fn ($i) => [
            'id' => $i->id,
            'keluarga_id' => $i->keluarga_id,
            'nama_kk' => $i->keluarga?->nama_kk ?? '-',
            'nik_kk' => $i->keluarga?->nik_kk ?? '-',
            'jenis' => $i->jenis,
            'judul' => $i->judul,
            'keterangan' => $i->keterangan,
            'icon_jenis' => $i->iconJenis(),
            'nama_lengkap' => $i->namaLengkap(),
            'bulan_label' => $i->bulan->translatedFormat('F Y'),
            'jumlah' => (float) $i->jumlah,
            'status' => $i->dibatalkan_pada ? 'DIBATALKAN' : $i->status,
            'jatuh_tempo' => $i->jatuh_tempo?->toDateString(),
            'alasan_pembatalan' => $i->alasan_pembatalan,
            'metode' => $i->metode ?? $i->payment_type,
            'bukti_bayar_url' => $i->bukti_bayar_url,
            'tgl_bayar' => $i->tgl_bayar?->format('d/m/Y H:i'),
            'tgl_bayar_raw' => $i->tgl_bayar?->format('Y-m-d\TH:i'),
            'waktu_pembayaran' => $i->waktuPembayaran()?->locale('id')->translatedFormat('j F Y, H:i:s'),
            'waktu_konfirmasi' => ! $i->tgl_bayar && $i->tgl_verifikasi !== null,
        ]);

        return Inertia::render('Bendahara/Iuran/Index', [
            'iuran' => $riwayat,
            'semua_warga' => $semuaWarga,
            'bulan' => $bulan->format('Y-m'),
            'bulan_label' => $bulan->translatedFormat('F Y'),
            'filter_jenis' => $filterJenis,
            'filter_status' => $filterStatus,
            'pencarian' => $pencarian,
        ]);
    }

    public function show($id)
    {
        $rtId = Auth::user()->rt_id;
        $keluarga = Keluarga::with(['anggota', 'iuran' => fn ($q) => $q->termasukDibatalkan()->orderBy('created_at', 'desc')])
            ->where('rt_id', $rtId)->findOrFail($id);

        $rt = Auth::user()->rt;
        $nominalWajib = $keluarga->tipe_keluarga === 'RUMAH_KOS' ? $rt->iuran_kos : $rt->iuran_kk;

        return Inertia::render('Bendahara/Iuran/Detail', [
            'keluarga' => [
                'id' => $keluarga->id,
                'nama_kk' => $keluarga->nama_kk,
                'nik_kk' => $keluarga->nik_kk,
                'tipe' => $keluarga->tipe_keluarga === 'RUMAH_KOS' ? 'Kos' : 'Biasa',
                'alamat' => $keluarga->alamatLengkap(),
                'no_hp' => $keluarga->no_hp ?? '-',
                'nominal_wajib' => (float) $nominalWajib,
                'anggota' => $keluarga->anggota->map(fn ($a) => [
                    'id' => $a->id, 'nama' => $a->nama, 'nik' => $a->nik, 'peran' => $a->peran,
                ]),
                'iuran' => $keluarga->iuran->map(fn ($i) => [
                    'id' => $i->id, 'judul' => $i->judul, 'bulan' => $i->bulan->translatedFormat('F Y'),
                    'jumlah' => (float) $i->jumlah, 'status' => $i->dibatalkan_pada ? 'DIBATALKAN' : $i->status, 'metode' => $i->metode,
                    'tgl_bayar' => $i->tgl_bayar?->format('d/m/Y H:i'),
                    'tgl_bayar_raw' => $i->tgl_bayar?->format('Y-m-d\TH:i'),
                ]),
            ],
        ]);
    }

    public function create()
    {
        $rtId = Auth::user()->rt_id;
        $keluarga = Keluarga::where('rt_id', $rtId)
            ->where('status', 'AKTIF')
            ->orderBy('nama_kk')
            ->get(['id', 'nama_kk', 'nik_kk', 'tipe_keluarga']);

        $rt = Auth::user()->rt;

        return Inertia::render('Bendahara/Iuran/Create', [
            'keluargaList' => $keluarga,
            'defaultIuranKk' => (float) $rt->iuran_kk,
            'defaultIuranKos' => (float) $rt->iuran_kos,
        ]);
    }

    public function storeManual(Request $request)
    {
        $validated = $request->validate([
            'target_type' => 'required|in:ALL,SPECIFIC',
            'keluarga_id' => 'required_if:target_type,SPECIFIC|nullable|uuid',
            'jenis' => 'required|string|max:50',
            'judul' => 'required|string|max:255',
            'jumlah' => 'required|numeric|min:0.01|max:99999999.99',
            'keterangan' => 'required_if:jenis,DENDA|nullable|string|max:2000',
            'bulan' => 'required|date_format:Y-m',
            'jatuh_tempo' => 'nullable|date_format:Y-m-d',
            'referensi_penerbitan' => 'nullable|regex:/^[a-f0-9]{32}$/D',
        ]);

        $rtId = $request->user()->rt_id;
        abort_unless($rtId, 403);
        $bulan = Carbon::parse($validated['bulan'])->startOfMonth();
        $denda = $validated['jenis'] === 'DENDA';
        $referensi = $denda ? ($validated['referensi_penerbitan'] ?? null) : null;

        [$count, $sasaran] = DB::transaction(function () use ($rtId, $bulan, $validated, $denda, $referensi) {
            $warga = Keluarga::where('rt_id', $rtId)->where('status', 'AKTIF')->orderBy('id')->lockForUpdate();
            $keluargaIds = $validated['target_type'] === 'SPECIFIC'
                ? [$warga->findOrFail($validated['keluarga_id'])->id]
                : $warga->pluck('id');

            $count = 0;
            foreach ($keluargaIds as $keluargaId) {
                $data = [
                    'keluarga_id' => $keluargaId,
                    'jenis' => $validated['jenis'],
                    'bulan' => $bulan,
                    'jatuh_tempo' => $validated['jatuh_tempo'] ?? null,
                    'rt_id' => $rtId,
                    'judul' => $validated['judul'],
                    'keterangan' => $validated['keterangan'] ?? null,
                    'jumlah' => $validated['jumlah'],
                    'status' => 'BELUM',
                    'dicatat_oleh' => Auth::id(),
                ];

                $iuran = match (true) {
                    ! $denda => Iuran::firstOrCreate(
                        ['keluarga_id' => $keluargaId, 'jenis' => $validated['jenis'], 'bulan' => $bulan],
                        $data,
                    ),
                    $referensi !== null => Iuran::termasukDibatalkan()->firstOrCreate(
                        ['keluarga_id' => $keluargaId, 'referensi_penerbitan' => $referensi],
                        $data,
                    ),
                    default => Iuran::create($data),
                };
                $count += (int) $iuran->wasRecentlyCreated;
            }

            return [$count, count($keluargaIds)];
        });

        $tujuan = redirect()->route('bendahara.iuran.index', ['bulan' => $validated['bulan'], 'jenis' => $validated['jenis']]);

        if ($sasaran === 0) {
            return back()->withInput()->with('error', 'Tagihan belum dibuat karena tidak ada keluarga aktif yang dituju.');
        }

        if ($count === 0) {
            return $denda
                ? $tujuan->with('success', 'Denda dari pengiriman ini sudah diterbitkan.')
                : back()->withInput()->with('error', 'Tagihan dengan jenis dan bulan tersebut sudah ada untuk semua keluarga yang dipilih.');
        }

        $label = $denda ? 'denda' : 'tagihan';
        $dilewati = $sasaran - $count;
        $pesan = "$count $label berhasil diterbitkan.";
        if ($dilewati > 0) {
            $pesan .= " $dilewati keluarga sudah memiliki tagihan dari penerbitan ini.";
        }

        return $tujuan->with('success', $pesan);
    }

    public function generate(Request $request)
    {
        return back()->with('info', 'Sistem sudah membuat tagihan secara otomatis.');
    }

    public function storeTagihanMassal(Request $request)
    {
        $request->merge(['target_type' => 'ALL']);

        return $this->storeManual($request);
    }

    public function storeCash(Request $request)
    {
        $validated = $request->validate([
            'keluarga_id' => 'required|exists:keluarga,id',
            'jumlah' => 'required|numeric',
            'bulan' => 'nullable',
            'metode' => 'nullable|in:CASH,TRANSFER,QRIS',
            'tgl_bayar' => 'nullable|date',
        ]);

        $rtId = $request->user()->rt_id;
        abort_unless($rtId, 403);
        $bulanDipilih = (array) ($validated['bulan'] ?? [now()->format('Y-m')]);

        DB::transaction(function () use ($validated, $rtId, $bulanDipilih) {
            $keluarga = Keluarga::where('rt_id', $rtId)->lockForUpdate()->findOrFail($validated['keluarga_id']);
            foreach ($bulanDipilih as $bulan) {
                $iuran = $keluarga->iuran()->termasukDibatalkan()->firstOrNew(
                    ['jenis' => 'IURAN_SAMPAH', 'bulan' => Carbon::parse($bulan)->startOfMonth()],
                    ['rt_id' => $rtId, 'judul' => 'Iuran Sampah', 'jumlah' => $validated['jumlah']],
                );
                if ($iuran->dibatalkan_pada || $iuran->snap_token || ($iuran->payment_type && $iuran->status === 'LUNAS')) {
                    throw ValidationException::withMessages(['bulan' => 'Ada tagihan yang dibatalkan atau ditangani melalui pembayaran online. Periksa tagihan sebelum mencatat pembayaran.']);
                }

                $iuran->fill([
                    'status' => 'LUNAS',
                    'metode' => $validated['metode'] ?? 'CASH',
                    'tgl_bayar' => $validated['tgl_bayar'] ?? now(),
                    'diverifikasi_oleh' => Auth::id(),
                    'tgl_verifikasi' => now(),
                ])->save();
            }
        });

        return back()->with('success', 'Berhasil memproses pembayaran '.count($bulanDipilih).' tagihan.');
    }

    public function verifikasi(Request $request, string $id, TagihanService $tagihanService)
    {
        $data = $request->validate([
            'action' => 'required|in:APPROVE,TOLAK',
            'tgl_bayar' => 'nullable|date',
            'catatan' => 'required_if:action,TOLAK|nullable|string|max:2000',
        ]);
        abort_unless($request->user()->rt_id, 403);

        return back()->with('success', $tagihanService->verifikasiPembayaran($id, $request->user()->rt_id, $request->user()->id, $data));
    }

    public function updatePayment(Request $request)
    {
        $validated = $request->validate([
            'iuran_id' => 'required_if:jenis,DENDA|nullable|uuid',
            'jatuh_tempo' => 'sometimes|nullable|date_format:Y-m-d',
            'alasan_perubahan' => 'nullable|string|max:1000',
            'keluarga_id' => 'required|exists:keluarga,id',
            'bulan' => 'required|date_format:Y-m',
            'jumlah' => 'required|numeric|min:0|max:99999999.99',
            'status' => 'required|in:BELUM,LUNAS,MENUNGGU_VERIFIKASI,DITOLAK',
            'metode' => 'nullable|string',
            'jenis' => 'nullable|string',
            'judul' => 'nullable|string',
            'keterangan' => 'nullable|string|max:2000',
            'tgl_bayar' => 'nullable|date',
        ]);

        $rtId = $request->user()->rt_id;
        abort_unless($rtId, 403);
        $bulan = Carbon::parse($validated['bulan'])->startOfMonth();
        $jenis = $validated['jenis'] ?? 'IURAN_SAMPAH';
        $judul = $validated['judul'] ?? 'Iuran Sampah';

        DB::transaction(function () use ($validated, $rtId, $bulan, $jenis, $judul) {
            $keluarga = Keluarga::where('rt_id', $rtId)->lockForUpdate()->findOrFail($validated['keluarga_id']);
            $iuran = isset($validated['iuran_id'])
                ? $keluarga->iuran()->lockForUpdate()->findOrFail($validated['iuran_id'])
                : $keluarga->iuran()->termasukDibatalkan()->firstOrNew(['jenis' => $jenis, 'bulan' => $bulan], ['rt_id' => $rtId, 'judul' => $judul]);
            if ($iuran->dibatalkan_pada || $iuran->snap_token || ($iuran->payment_type && $iuran->status === 'LUNAS')) {
                throw ValidationException::withMessages(['iuran_id' => 'Tagihan ini telah dibatalkan atau ditangani melalui pembayaran online.']);
            }
            $lunas = $validated['status'] === 'LUNAS';
            $iuran->fill([
                'jumlah' => $validated['jumlah'],
                'status' => $validated['status'],
                'metode' => $validated['metode'] ?? null,
                'tgl_bayar' => $lunas ? ($validated['tgl_bayar'] ?? $iuran->tgl_bayar ?? now()) : null,
                'diverifikasi_oleh' => $lunas ? ($iuran->diverifikasi_oleh ?? Auth::id()) : null,
                'tgl_verifikasi' => $lunas ? ($iuran->tgl_verifikasi ?? now()) : null,
            ]);
            if ($iuran->jenis === 'DENDA' && array_key_exists('keterangan', $validated)) {
                $iuran->keterangan = $validated['keterangan'];
            }
            if (array_key_exists('jatuh_tempo', $validated)) {
                $iuran->jatuh_tempo = $validated['jatuh_tempo'];
            }
            $iuran->alasanAktivitas = $validated['alasan_perubahan'] ?? null;
            $iuran->save();
        });

        return back()->with('success', 'Data pembayaran iuran berhasil diperbarui.');
    }
}
