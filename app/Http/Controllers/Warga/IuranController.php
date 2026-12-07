<?php

namespace App\Http\Controllers\Warga;

use App\Http\Controllers\Controller;
use App\Models\Iuran;
use Barryvdh\DomPDF\Facade\Pdf;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Throwable;

class IuranController extends Controller
{
    public function index(Request $request)
    {
        $user = Auth::user();
        $keluarga = $user->anggota?->keluarga;

        if (! $keluarga) {
            return redirect('/warga/dashboard')->withErrors(['error' => 'Data keluarga tidak ditemukan.']);
        }

        $periode = $request->validate(['bulan' => 'nullable|date_format:Y-m'])['bulan'] ?? null;
        $bulanIni = now()->startOfMonth();
        $bulanDipilih = $periode ? Carbon::createFromFormat('!Y-m', $periode) : $bulanIni;

        $tagihanAktif = Iuran::where('keluarga_id', $keluarga->id)
            ->whereMonth('bulan', $bulanDipilih->month)
            ->whereYear('bulan', $bulanDipilih->year)
            ->whereIn('status', ['BELUM', 'MENUNGGU_VERIFIKASI', 'DITOLAK'])
            ->get()
            ->map(fn ($i) => [
                'id' => $i->id,
                'jenis' => $i->jenis,
                'icon_jenis' => $i->iconJenis(),
                'nama_lengkap' => $i->namaLengkap(),
                'bulan_label' => $i->bulan->translatedFormat('F Y'),
                'jumlah' => (float) $i->jumlah,
                'status' => $i->status,
                'keterangan' => $i->keterangan,
                'catatan_verifikasi' => $i->catatan_verifikasi,
                'jatuh_tempo' => $i->jatuh_tempo?->locale('id')->translatedFormat('j F Y'),
                'pembayaran_online' => filled($i->snap_token) && filled($i->midtrans_order_id),
            ]);

        $riwayat = Iuran::where('keluarga_id', $keluarga->id)
            ->whereMonth('bulan', $bulanDipilih->month)
            ->whereYear('bulan', $bulanDipilih->year)
            ->where('status', 'LUNAS')
            ->get()
            ->map(fn ($i) => [
                'id' => $i->id,
                'jenis' => $i->jenis,
                'icon_jenis' => $i->iconJenis(),
                'nama_lengkap' => $i->namaLengkap(),
                'jumlah' => (float) $i->jumlah,
                'status' => $i->status,
                'metode' => $i->metode ?? $i->payment_type,
                'keterangan' => $i->keterangan,
                'tgl_bayar' => $i->waktuPembayaran()?->locale('id')->translatedFormat('j F Y, H:i:s'),
                'waktu_konfirmasi' => ! $i->tgl_bayar && $i->tgl_verifikasi !== null,
            ]);

        $daftarBulan = collect(range(5, 0))->map(fn (int $jarak) => $bulanIni->copy()->subMonths($jarak)->format('Y-m'));
        $tagihanBatal = Iuran::termasukDibatalkan()->where('keluarga_id', $keluarga->id)
            ->whereYear('bulan', $bulanDipilih->year)->whereMonth('bulan', $bulanDipilih->month)
            ->whereNotNull('dibatalkan_pada')->orderByDesc('dibatalkan_pada')->get()
            ->map(fn ($i) => [
                'id' => $i->id,
                'jenis' => $i->jenis,
                'nama_lengkap' => $i->namaLengkap(),
                'jumlah' => (float) $i->jumlah,
                'alasan' => $i->alasan_pembatalan,
            ]);

        return Inertia::render('Warga/Iuran/Index', [
            'keluarga' => $keluarga,
            'tagihan_aktif' => $tagihanAktif,
            'tagihan_batal' => $tagihanBatal,
            'tagihan_fokus' => $request->string('tagihan')->toString(),
            'iuran' => $riwayat,
            'bulan' => $bulanDipilih->format('Y-m'),
            'bulan_label' => $bulanDipilih->translatedFormat('F Y'),
            'daftar_bulan' => $daftarBulan,
            'info_pembayaran' => [
                'metode_cash_aktif' => $keluarga->rt->metode_cash_aktif ?? true,
                'metode_transfer_aktif' => $keluarga->rt->metode_transfer_aktif ?? true,
                'metode_qris_aktif' => $keluarga->rt->metode_qris_aktif ?? false,
                'bank_nama' => $keluarga->rt->bank_nama ?? null,
                'bank_no_rekening' => $keluarga->rt->bank_no_rekening ?? null,
                'bank_atas_nama' => $keluarga->rt->bank_atas_nama ?? null,
                'qris_image_url' => $keluarga->rt->qris_image_url ?? null,
            ],
        ]);
    }

    public function kuitansi(Request $request, string $id)
    {
        $keluargaId = $request->user()->anggota?->keluarga_id;
        abort_unless($keluargaId, 404);

        $iuran = Iuran::with('keluarga.rt')->where('keluarga_id', $keluargaId)->where('status', 'LUNAS')->findOrFail($id);

        $pdf = Pdf::loadView('pdf.kuitansi_iuran', ['iuran' => $iuran])->setPaper('a5');
        $nama = 'Kuitansi-OPBM-'.$iuran->id.'.pdf';

        return ($request->boolean('lihat') ? $pdf->stream($nama) : $pdf->download($nama))
            ->header('Cache-Control', 'private, no-store');
    }

    public function bayar(Request $request, string $id)
    {
        $data = $request->validate([
            'metode' => 'required|in:CASH,TRANSFER,QRIS',
            'bukti' => 'required_if:metode,TRANSFER,QRIS|nullable|image|max:5120',
        ]);

        $keluargaId = $request->user()->anggota?->keluarga_id;
        abort_unless($keluargaId, 403);

        $bukti = null;
        try {
            DB::transaction(function () use ($id, $keluargaId, $request, $data, &$bukti) {
                $iuran = Iuran::where('keluarga_id', $keluargaId)->lockForUpdate()->findOrFail($id);
                if (! in_array($iuran->status, ['BELUM', 'DITOLAK'], true) || $iuran->snap_token) {
                    throw ValidationException::withMessages(['metode' => 'Tagihan sudah lunas atau sedang diproses.']);
                }

                $tunai = $data['metode'] === 'CASH';
                if (! $tunai) {
                    $bukti = $request->file('bukti')->store('bukti_bayar', 'public');
                    if (! $bukti) {
                        throw ValidationException::withMessages(['bukti' => 'Bukti pembayaran gagal disimpan. Coba unggah kembali.']);
                    }
                }

                $iuran->update([
                    'metode' => $data['metode'],
                    'status' => $tunai ? 'BELUM' : 'MENUNGGU_VERIFIKASI',
                    'bukti_bayar_url' => $bukti,
                    'tgl_upload_bukti' => $tunai ? null : now(),
                    'catatan_verifikasi' => null,
                ]);
            });
        } catch (Throwable $error) {
            if ($bukti) {
                Storage::disk('public')->delete($bukti);
            }

            throw $error;
        }

        return back()->with('success', 'Pembayaran berhasil diproses.');
    }
}
