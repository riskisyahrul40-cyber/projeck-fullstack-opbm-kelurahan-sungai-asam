<?php

namespace App\Services;

use App\Models\Iuran;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Midtrans\Config;
use RuntimeException;

class PembayaranMidtrans
{
    public function sinkronkan(Iuran $iuran): string
    {
        if (! $iuran->midtrans_order_id) {
            return $iuran->status === 'LUNAS' ? 'LUNAS' : 'MENUNGGU';
        }

        $hasil = $this->periksa($iuran);
        abort_if($hasil['hasil'] === 'SELISIH', 422);

        return $hasil['hasil'];
    }

    /** @return array{hasil: string, nominal_midtrans: ?float} */
    public function periksa(Iuran $iuran): array
    {
        $host = config('midtrans.is_production') ? Config::PRODUCTION_BASE_URL : Config::SANDBOX_BASE_URL;
        $serverKey = config('midtrans.server_key');
        if (! $serverKey) {
            throw new RuntimeException('Kunci server Midtrans belum tersedia.');
        }

        $response = Http::baseUrl($host)->withBasicAuth($serverKey, '')
            ->acceptJson()->connectTimeout(3)->timeout(6)
            ->get('/v2/'.rawurlencode($iuran->midtrans_order_id).'/status');
        $data = $response->json();

        if ($response->notFound() || (string) data_get($data, 'status_code') === '404') {
            return ['hasil' => $iuran->status === 'LUNAS' ? 'LUNAS' : 'MENUNGGU', 'nominal_midtrans' => null];
        }

        if (! $response->successful() || ! is_array($data) || ($data['order_id'] ?? null) !== $iuran->midtrans_order_id) {
            throw new RuntimeException('Midtrans belum mengembalikan status transaksi yang dapat dikonfirmasi.');
        }

        if (! is_numeric($data['gross_amount'] ?? null)) {
            throw new RuntimeException('Nominal transaksi Midtrans tidak tersedia.');
        }

        $nominal = (float) $data['gross_amount'];

        return [
            'hasil' => $nominal === (float) $iuran->jumlah
                ? $this->terapkan($iuran->midtrans_order_id, $data, $iuran->id)
                : 'SELISIH',
            'nominal_midtrans' => $nominal,
        ];
    }

    public function terapkan(string $orderId, array $data, ?string $iuranId = null): string
    {
        return DB::transaction(function () use ($orderId, $data, $iuranId) {
            $iuran = Iuran::where('midtrans_order_id', $orderId)->lockForUpdate()->sole();
            abort_if($iuranId && $iuran->id !== $iuranId, 404);
            abort_unless(is_numeric($data['gross_amount'] ?? null)
                && (float) $data['gross_amount'] === (float) $iuran->jumlah, 422);

            $status = strtolower((string) ($data['transaction_status'] ?? ''));
            if (in_array($status, ['capture', 'settlement'], true)
                && (string) ($data['status_code'] ?? '') === '200'
                && ($data['fraud_status'] ?? 'accept') === 'accept') {
                $waktu = $data['settlement_time'] ?? ($status === 'capture' ? ($data['transaction_time'] ?? null) : null);
                $tglBayar = $this->waktuMidtrans($waktu);

                if ($iuran->status !== 'LUNAS') {
                    $iuran->fill([
                        'status' => 'LUNAS',
                        'tgl_bayar' => $tglBayar,
                        'tgl_verifikasi' => now(),
                        'payment_type' => $data['payment_type'] ?? null,
                        'snap_token' => null,
                    ]);
                } elseif (! $iuran->tgl_bayar && $tglBayar) {
                    $iuran->tgl_bayar = $tglBayar;
                    $iuran->alasanAktivitas = 'Waktu pembayaran dilengkapi dari status resmi Midtrans.';
                }

                if ($iuran->isDirty()) {
                    $iuran->save();
                }

                return 'LUNAS';
            }

            if ($iuran->status === 'LUNAS') {
                return 'LUNAS';
            }

            if (in_array($status, ['cancel', 'deny', 'expire', 'failure'], true)) {
                $iuran->update(['snap_token' => null]);

                return 'GAGAL';
            }

            return 'MENUNGGU';
        });
    }

    private function waktuMidtrans(mixed $waktu): ?CarbonImmutable
    {
        if (! is_string($waktu) || ! preg_match('/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/D', $waktu)) {
            return null;
        }

        return CarbonImmutable::createFromFormat('!Y-m-d H:i:s', $waktu, 'Asia/Jakarta')
            ?->setTimezone(config('app.timezone'));
    }
}
