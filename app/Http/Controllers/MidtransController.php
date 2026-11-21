<?php

namespace App\Http\Controllers;

use App\Models\Iuran;
use Illuminate\Http\Request;
use Midtrans\Config;
use Midtrans\Snap;
use Illuminate\Support\Facades\Log;

class MidtransController extends Controller
{
    public function __construct()
    {
        // Setup konfigurasi Midtrans dari file config
        Config::$serverKey = config('midtrans.server_key');
        Config::$isProduction = config('midtrans.is_production');
        Config::$isSanitized = config('midtrans.is_sanitized');
        Config::$is3ds = config('midtrans.is_3ds');
    }

    // 1. Fungsi membuat token pembayaran (Dipanggil dari React)
    public function createTransaction(Request $request)
    {
        $request->validate(['iuran_id' => 'required|exists:iuran,id']);

        $iuran = Iuran::findOrFail($request->iuran_id);
        $user = auth()->user();
        
        // Buat Order ID unik (Maksimal 50 karakter)
        // Format: OPBM-12345678-1698765432
        $orderId = 'OPBM-' . substr($iuran->id, 0, 8) . '-' . time();

        // Cek nama tagihan untuk item details
        $namaTagihan = method_exists($iuran, 'namaLengkap') 
            ? $iuran->namaLengkap() 
            : ($iuran->nama_iuran ?? $iuran->jenis ?? 'Tagihan Iuran');

        $params = [
            'transaction_details' => [
                'order_id' => $orderId,
                'gross_amount' => (int) $iuran->jumlah, 
            ],
            'customer_details' => [
                'first_name' => $user->nama ?? 'Warga',
                'email' => $user->email ?? 'warga@opbm.com',
                'phone' => $user->no_hp ?? '08123456789',
            ],
            'item_details' => [
                [
                    'id' => substr($iuran->id, 0, 50),
                    'price' => (int) $iuran->jumlah,
                    'quantity' => 1,
                    'name' => substr($namaTagihan, 0, 50), 
                ]
            ]
        ];

        try {
            $snapToken = Snap::getSnapToken($params);

            // Simpan token dan order id ke database
            $iuran->update([
                'midtrans_order_id' => $orderId,
                'snap_token' => $snapToken
            ]);

            return response()->json(['status' => 'success', 'snap_token' => $snapToken]);
        } catch (\Exception $e) {
            return response()->json([
                'status' => 'error', 
                'message' => $e->getMessage() 
            ], 500);
        }
    }

    // 2. Fungsi Webhook (Mendengar notifikasi dari server Midtrans)
    public function webhookHandler(Request $request)
    {
        $notif = $request->all();
        $orderId = $notif['order_id'] ?? null;

        // ⭐ LOGGING: Mencatat notifikasi yang masuk ke laravel.log untuk debugging
        Log::info('--- WEBHOOK MIDTRANS MASUK ---');
        Log::info('Order ID: ' . $orderId);
        Log::info('Status Transaksi: ' . ($notif['transaction_status'] ?? 'unknown'));

        // ⭐ PERBAIKAN: Verifikasi Signature hanya dijalankan di mode Production
        // Agar saat testing di localhost tidak terkena error 403 Forbidden
        if (app()->environment('production')) {
            $serverKey = config('midtrans.server_key');
            $hashed = hash("sha512", $orderId . $notif['status_code'] . $notif['gross_amount'] . $serverKey);
            
            if ($hashed != $notif['signature_key']) {
                Log::error('Webhook Gagal: Signature tidak valid.');
                return response()->json(['message' => 'Invalid signature'], 403);
            }
        }

        // Cari data iuran berdasarkan order_id yang dikirim Midtrans
        $iuran = Iuran::where('midtrans_order_id', $orderId)->first();

        // ⭐ PERBAIKAN: Jika data tidak ditemukan, kembalikan error 404 agar terlihat di Ngrok
        if (!$iuran) {
            Log::error('Webhook Gagal: Data Iuran dengan order_id ' . $orderId . ' tidak ditemukan di database.');
            return response()->json(['message' => 'Data Iuran tidak ditemukan di database'], 404); 
        }

        $status = $notif['transaction_status'];
        $fraud = $notif['fraud_status'] ?? null;

        // Jika pembayaran berhasil
        if ($status == 'capture' || $status == 'settlement') {
            if ($fraud == 'accept' || $status == 'settlement') {
                $iuran->update([
                    'status' => 'LUNAS',
                    'payment_type' => $notif['payment_type'] ?? null
                ]);
                Log::info('Webhook Sukses: Status Iuran ID ' . $iuran->id . ' diubah menjadi LUNAS.');
            }
        } 
        // Jika pembayaran gagal, dibatalkan, atau kadaluarsa
        else if ($status == 'cancel' || $status == 'deny' || $status == 'expire') {
            $iuran->update(['status' => 'BELUM']);
            Log::info('Webhook Info: Status Iuran ID ' . $iuran->id . ' dikembalikan menjadi BELUM.');
        }

        // Kembalikan respon 200 OK ke Midtrans
        return response()->json(['message' => 'OK']);
    }
}