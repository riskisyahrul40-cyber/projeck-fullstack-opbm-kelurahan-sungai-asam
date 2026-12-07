<?php

namespace App\Services;

use App\Models\Iuran;
use App\Models\Keluarga;
use App\Models\Pengaturan;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class TagihanService
{
    public function verifikasiPembayaran(string $id, string $rtId, string $pengurusId, array $data): string
    {
        $status = match ($data['action']) {
            'APPROVE' => 'LUNAS',
            'TOLAK' => 'DITOLAK',
            'CANCEL' => 'BELUM',
        };

        return DB::transaction(function () use ($id, $rtId, $pengurusId, $data, $status) {
            $iuran = Iuran::whereHas('keluarga', fn ($query) => $query->where('rt_id', $rtId))
                ->lockForUpdate()->findOrFail($id);

            if ($iuran->snap_token || ($iuran->payment_type && $iuran->status === 'LUNAS' && $iuran->status !== $status)) {
                throw ValidationException::withMessages(['action' => 'Status pembayaran online mengikuti konfirmasi Midtrans.']);
            }

            if ($iuran->status !== $status) {
                $iuran->update([
                    'status' => $status,
                    'tgl_bayar' => $status === 'LUNAS' ? ($data['tgl_bayar'] ?? now()) : null,
                    'diverifikasi_oleh' => $status === 'BELUM' ? null : $pengurusId,
                    'tgl_verifikasi' => $status === 'BELUM' ? null : now(),
                    'catatan_verifikasi' => $data['catatan'] ?? null,
                ]);
            }

            return match ($status) {
                'LUNAS' => 'Pembayaran berhasil diverifikasi.',
                'DITOLAK' => 'Bukti pembayaran telah ditolak.',
                'BELUM' => 'Verifikasi dibatalkan.',
            };
        });
    }

    /**
     * Generate tagihan bulanan untuk SEMUA KK aktif
     */
    public function generateBulanan(string $bulan, ?string $rtId = null): array
    {
        $bulanDate = Carbon::parse($bulan)->startOfMonth();
        $keluarga = Keluarga::where('status', 'AKTIF')
            ->when($rtId, fn ($query) => $query->where('rt_id', $rtId))
            ->get();

        $sukses = 0;
        $skip = 0;

        foreach ($keluarga as $kk) {
            if ($this->generateUntukKeluarga($kk, $bulanDate)) {
                $sukses++;
            } else {
                $skip++;
            }
        }

        return [
            'sukses' => $sukses,
            'skip' => $skip,
            'bulan' => $bulanDate->format('F Y'),
        ];
    }

    /**
     * Generate tagihan untuk 1 KK tertentu
     * Return true kalau berhasil buat, false kalau sudah ada
     */
    public function generateUntukKeluarga(Keluarga $keluarga, ?Carbon $bulan = null): bool
    {
        $bulan = $bulan ? $bulan->copy()->startOfMonth() : now()->startOfMonth();

        return DB::transaction(function () use ($keluarga, $bulan) {
            $keluarga = Keluarga::where('status', 'AKTIF')->lockForUpdate()->find($keluarga->id);
            if (! $keluarga || $keluarga->iuran()->termasukDibatalkan()->where('bulan', $bulan)->where('jenis', 'IURAN_SAMPAH')->exists()) {
                return false;
            }

            $pengaturan = Pengaturan::current();
            $jumlah = $keluarga->tipe_keluarga === 'RUMAH_KOS' ? $pengaturan->iuran_kos : $pengaturan->iuran_kk;
            $keluarga->iuran()->create([
                'rt_id' => $keluarga->rt_id,
                'jenis' => 'IURAN_SAMPAH',
                'bulan' => $bulan,
                'jatuh_tempo' => $bulan->copy()->day(10),
                'jumlah' => $jumlah,
                'status' => 'BELUM',
            ]);

            return true;
        });
    }

    /**
     * Pastikan KK punya tagihan bulan ini
     * (dipanggil saat warga login / buka halaman iuran)
     */
    public function pastikanTagihanBulanIni(Keluarga $keluarga): void
    {
        $this->generateUntukKeluarga($keluarga, now()->startOfMonth());
    }
}
