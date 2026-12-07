<?php

namespace App\Http\Controllers;

use App\Models\Iuran;
use App\Services\PembayaranMidtrans;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Midtrans\Config;
use Midtrans\Snap;
use Throwable;

class MidtransController extends Controller
{
    public function __construct()
    {
        Config::$serverKey = config('midtrans.server_key');
        Config::$isProduction = config('midtrans.is_production');
        Config::$isSanitized = config('midtrans.is_sanitized');
        Config::$is3ds = config('midtrans.is_3ds');
    }

    public function createTransaction(Request $request, PembayaranMidtrans $pembayaran): JsonResponse
    {
        $data = $request->validate(['iuran_id' => 'required|uuid']);
        $user = $request->user();
        $keluargaId = $user->anggota?->keluarga_id;
        abort_unless($keluargaId, 403);

        $tagihan = Iuran::where('keluarga_id', $keluargaId)->findOrFail($data['iuran_id']);
        if ($tagihan->snap_token && $tagihan->midtrans_order_id && $tagihan->status !== 'LUNAS') {
            try {
                $pembayaran->sinkronkan($tagihan);
            } catch (Throwable $error) {
                report($error);
            }
        }

        return DB::transaction(function () use ($data, $user, $keluargaId) {
            $iuran = Iuran::where('keluarga_id', $keluargaId)->lockForUpdate()->findOrFail($data['iuran_id']);
            if ($iuran->status === 'LUNAS') {
                return response()->json(['status' => 'LUNAS']);
            }

            abort_unless(in_array($iuran->status, ['BELUM', 'DITOLAK'], true), 409);
            abort_unless((float) (int) $iuran->jumlah === (float) $iuran->jumlah && (int) $iuran->jumlah > 0, 422);

            if ($iuran->snap_token) {
                return response()->json(['status' => 'success', 'snap_token' => $iuran->snap_token]);
            }

            $orderId = 'OPBM-'.Str::uuid();
            $jumlah = (int) $iuran->jumlah;
            try {
                $snapToken = Snap::getSnapToken([
                    'transaction_details' => ['order_id' => $orderId, 'gross_amount' => $jumlah],
                    'customer_details' => [
                        'first_name' => $user->nama,
                        'email' => $user->email ?? 'warga@opbm.com',
                        'phone' => $user->no_hp ?? '08123456789',
                    ],
                    'item_details' => [[
                        'id' => $iuran->id,
                        'price' => $jumlah,
                        'quantity' => 1,
                        'name' => Str::limit($iuran->namaLengkap(), 50, ''),
                    ]],
                ]);
            } catch (Throwable $error) {
                report($error);

                return response()->json(['status' => 'error', 'message' => 'Pembayaran online belum bisa dimulai.'], 502);
            }

            $iuran->update(['midtrans_order_id' => $orderId, 'snap_token' => $snapToken]);

            return response()->json(['status' => 'success', 'snap_token' => $snapToken]);
        });
    }

    public function status(Request $request, PembayaranMidtrans $pembayaran): JsonResponse
    {
        $data = $request->validate(['iuran_id' => 'required|uuid']);
        $keluargaId = $request->user()->anggota?->keluarga_id;
        abort_unless($keluargaId, 403);

        $iuran = Iuran::where('keluarga_id', $keluargaId)->findOrFail($data['iuran_id']);
        if ($iuran->status === 'LUNAS') {
            return response()->json(['status' => 'LUNAS']);
        }

        try {
            return response()->json(['status' => $pembayaran->sinkronkan($iuran)]);
        } catch (Throwable $error) {
            report($error);

            return response()->json(['message' => 'Status pembayaran belum bisa dikonfirmasi.'], 502);
        }
    }

    public function webhookHandler(Request $request, PembayaranMidtrans $pembayaran): JsonResponse
    {
        $data = $request->validate([
            'order_id' => 'required|string|max:50',
            'status_code' => 'required|string',
            'gross_amount' => 'required|numeric',
            'signature_key' => 'required|string',
            'transaction_status' => 'required|string',
            'fraud_status' => 'nullable|string',
            'payment_type' => 'nullable|string|max:100',
            'settlement_time' => 'nullable|date_format:Y-m-d H:i:s',
            'transaction_time' => 'nullable|date_format:Y-m-d H:i:s',
        ]);
        abort_unless(Config::$serverKey, 503);
        $signature = hash('sha512', $data['order_id'].$data['status_code'].$data['gross_amount'].Config::$serverKey);
        abort_unless(hash_equals($signature, $data['signature_key']), 403);

        $pembayaran->terapkan($data['order_id'], $data);

        return response()->json(['message' => 'OK']);
    }
}
