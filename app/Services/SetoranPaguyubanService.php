<?php

namespace App\Services;

use App\Models\Iuran;
use App\Models\Rt;
use App\Models\SetoranRt;
use App\Models\User;
use App\Notifications\PemberitahuanRt;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpFoundation\StreamedResponse;
use Throwable;

class SetoranPaguyubanService
{
    private const KOLOM_RIWAYAT = ['status', 'total_disetor', 'nominal_aktual', 'selisih', 'bukti_setoran', 'catatan_rt', 'catatan_paguyuban'];

    public function saldoRt(string $rtId): float
    {
        $masuk = Iuran::whereHas('keluarga', fn ($query) => $query->where('rt_id', $rtId))
            ->where('status', 'LUNAS')->sum('jumlah');

        return round((float) $masuk - SetoranRt::where('rt_id', $rtId)->jumlahDiterima(), 2);
    }

    public function ajukan(User $pengguna, float $nominal, ?string $catatan, ?UploadedFile $bukti, ?string $id = null, ?string $versi = null): void
    {
        abort_unless($pengguna->rt_id, 403);
        $fileBaru = null;
        try {
            DB::transaction(function () use ($pengguna, $nominal, $catatan, $bukti, $id, $versi, &$fileBaru) {
                $rt = Rt::where('status', 'AKTIF')->lockForUpdate()->findOrFail($pengguna->rt_id);
                $bulan = now()->startOfMonth();
                $query = SetoranRt::where('rt_id', $rt->id)->lockForUpdate();
                $setoran = $id
                    ? $query->findOrFail($id)
                    : ($query->periode($bulan)->first() ?? new SetoranRt(['rt_id' => $rt->id, 'bulan' => $bulan]));

                if ($id && ($setoran->status !== 'DITOLAK' || ! hash_equals($setoran->versi(), $versi ?? ''))) {
                    throw ValidationException::withMessages(['status' => 'Setoran sudah berubah. Buka ulang detail sebelum mengajukan ulang.']);
                }
                if ($setoran->status === 'DITERIMA') {
                    throw ValidationException::withMessages(['total_setor' => 'Setoran bulan ini sudah diterima. Hubungi Paguyuban jika perlu dikoreksi.']);
                }
                if ($nominal > $this->saldoRt($rt->id)) {
                    throw ValidationException::withMessages(['total_setor' => 'Nominal setoran melebihi saldo yang tersedia.']);
                }

                if (! $bukti && (! $setoran->bukti_setoran || (float) $setoran->total_disetor !== $nominal)) {
                    throw ValidationException::withMessages(['bukti_setoran' => 'Unggah bukti untuk nominal setoran yang diajukan.']);
                }
                if ($bukti) {
                    $fileBaru = $bukti->store('bukti_setoran', 'local');
                    if (! $fileBaru) {
                        throw ValidationException::withMessages(['bukti_setoran' => 'Bukti gagal disimpan. Silakan unggah kembali.']);
                    }
                }

                $sebelum = $setoran->exists ? $setoran->only(self::KOLOM_RIWAYAT) : null;
                $setoran->fill([
                    'total_disetor' => $nominal,
                    'catatan_rt' => $catatan,
                    'bukti_setoran' => $fileBaru ?: $setoran->bukti_setoran,
                    'status' => 'MENUNGGU',
                    'nominal_aktual' => null,
                    'selisih' => null,
                    'catatan_paguyuban' => null,
                    'tgl_konfirmasi' => null,
                    'dikonfirmasi_oleh' => null,
                ]);
                if ($setoran->isDirty()) {
                    $setoran->tgl_setor = now();
                    $setoran->save();
                    $this->catat($setoran, $pengguna, $sebelum ? 'DIAJUKAN_ULANG' : 'DIAJUKAN', $catatan, $sebelum);
                }
            });
        } catch (Throwable $error) {
            if ($fileBaru) {
                Storage::disk('local')->delete($fileBaru);
            }

            throw $error;
        }
    }

    public function tinjau(SetoranRt $setoran, User $pengguna, string $aksi, ?float $aktual, ?string $alasan, string $versi): void
    {
        DB::transaction(function () use ($setoran, $pengguna, $aksi, $aktual, $alasan, $versi) {
            Rt::lockForUpdate()->findOrFail($setoran->rt_id);
            $setoran = SetoranRt::lockForUpdate()->findOrFail($setoran->id);
            $statusAwal = in_array($aksi, ['KOREKSI', 'DIBUKA_ULANG'], true) ? 'DITERIMA' : 'MENUNGGU';

            if ($setoran->status !== $statusAwal || ! hash_equals($setoran->versi(), $versi)) {
                throw ValidationException::withMessages(['status' => 'Setoran sudah berubah. Buka ulang detail sebelum menyimpan keputusan.']);
            }

            $status = match ($aksi) {
                'DITERIMA', 'KOREKSI' => 'DITERIMA',
                'DITOLAK' => 'DITOLAK',
                'DIBUKA_ULANG' => 'MENUNGGU',
            };
            $selisih = $aktual === null ? null : round($aktual - (float) $setoran->total_disetor, 2);
            if ($selisih && ! filled($alasan)) {
                throw ValidationException::withMessages(['alasan' => 'Isi alasan jika nominal diterima berbeda dari pengajuan.']);
            }
            if ($aksi === 'KOREKSI' && $aktual === $setoran->nominalDiterima()) {
                throw ValidationException::withMessages(['nominal_aktual' => 'Masukkan nominal yang berbeda untuk mencatat koreksi.']);
            }

            $sebelum = $setoran->only(self::KOLOM_RIWAYAT);
            $setoran->update([
                'status' => $status,
                'nominal_aktual' => $aktual,
                'selisih' => $selisih,
                'catatan_paguyuban' => $alasan,
                'tgl_konfirmasi' => $status === 'MENUNGGU' ? null : now(),
                'dikonfirmasi_oleh' => $status === 'MENUNGGU' ? null : $pengguna->id,
            ]);
            $this->catat($setoran, $pengguna, $aksi, $alasan, $sebelum);
            $periode = $setoran->bulanLabel();
            $nominal = $aktual === null ? null : 'Rp'.number_format($aktual, floor($aktual) === $aktual ? 0 : 2, ',', '.');
            [$judul, $catatan] = match ($aksi) {
                'DITERIMA' => ['Setoran dikonfirmasi', "Setoran {$periode} sebesar {$nominal} sudah dikonfirmasi Paguyuban."],
                'DITOLAK' => ['Setoran perlu diperbaiki', "Setoran {$periode} dikembalikan. Alasan: {$alasan}"],
                'KOREKSI' => ['Nominal setoran dikoreksi', "Setoran {$periode} dikoreksi menjadi {$nominal}. Alasan: {$alasan}"],
                'DIBUKA_ULANG' => ['Setoran diperiksa kembali', "Setoran {$periode} kembali menunggu verifikasi. Alasan: {$alasan}"],
            };
            (new PemberitahuanRt($setoran->rt_id, $judul, $catatan, 'setoran', $setoran->id))->kirim();
        });
    }

    public function bukti(SetoranRt $setoran): StreamedResponse
    {
        $path = $setoran->bukti_setoran;
        abort_unless($path && str_starts_with($path, 'bukti_setoran/') && Storage::disk('local')->exists($path), 404);

        return Storage::disk('local')->response($path, null, [
            'Cache-Control' => 'private, no-store',
            'X-Content-Type-Options' => 'nosniff',
        ]);
    }

    private function catat(SetoranRt $setoran, User $pengguna, string $aksi, ?string $alasan, ?array $sebelum): void
    {
        DB::table('aktivitas_setoran_rt')->insert([
            'setoran_rt_id' => $setoran->id,
            'pengguna_id' => $pengguna->id,
            'nama_pengguna' => $pengguna->nama,
            'aksi' => $aksi,
            'alasan' => $alasan,
            'sebelum' => $sebelum ? json_encode($sebelum, JSON_THROW_ON_ERROR) : null,
            'sesudah' => json_encode($setoran->only(self::KOLOM_RIWAYAT), JSON_THROW_ON_ERROR),
            'created_at' => now(),
        ]);
    }
}
