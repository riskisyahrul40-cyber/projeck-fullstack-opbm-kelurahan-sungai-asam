<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Notifications\PemberitahuanLayanan;
use App\Notifications\PemberitahuanRt;
use Carbon\Carbon;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class PengaduanController extends Controller
{
    private const KATEGORI = ['PENGANGKUTAN' => 'Pengangkutan sampah', 'PEMBAYARAN' => 'Pembayaran iuran', 'LAINNYA' => 'Lainnya'];

    public function index(Request $request, ?string $id = null): Response
    {
        $warga = $request->routeIs('warga.*');
        $status = $id ? '' : ($request->validate(['status' => 'nullable|in:DITERIMA,DIPROSES,SELESAI'])['status'] ?? '');
        $query = DB::table('pengaduan_warga')->where('rt_id', $this->rt($request))
            ->when($warga, fn ($query) => $query->where('warga_id', $request->user()->id))
            ->when($status, fn ($query) => $query->where('status', $status))
            ->when($id, fn ($query) => $query->where('id', $id));

        $pengaduan = $query->when(! $warga, fn ($query) => $query->orderByRaw("CASE WHEN status = 'DITERIMA' THEN 0 ELSE 1 END"))
            ->latest()->orderByDesc('id')->paginate(10, page: $id ? 1 : null)->withQueryString()->through(fn ($item) => [
                'id' => $item->id, 'nama' => $item->nama_warga, 'judul' => $item->judul, 'isi' => $item->isi, 'status' => $item->status,
                'waktu_masuk' => Carbon::parse($item->created_at)->timezone('Asia/Jakarta')->format('d/m/Y H:i'),
                'kategori' => self::KATEGORI[$item->kategori], 'riwayat' => json_decode($item->riwayat, true, flags: JSON_THROW_ON_ERROR),
            ]);
        abort_if($id && $pengaduan->isEmpty(), 404);

        return Inertia::render('Pengaduan', [
            'pengaduan' => $pengaduan, 'warga' => $warga, 'status' => $status, 'kategori' => self::KATEGORI, 'detail' => $id !== null,
        ]);
    }

    public function simpan(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'judul' => 'required|string|max:150',
            'isi' => 'required|string|max:3000',
            'kategori' => 'required|in:PENGANGKUTAN,PEMBAYARAN,LAINNYA',
        ]);
        $warga = $request->user();
        $rtId = $this->rt($request);
        $id = (string) Str::uuid();
        DB::transaction(function () use ($id, $rtId, $warga, $data) {
            DB::table('pengaduan_warga')->insert([
                ...$data, 'id' => $id, 'rt_id' => $rtId, 'warga_id' => $warga->id,
                'nama_warga' => $warga->nama, 'status' => 'DITERIMA',
                'riwayat' => json_encode([$this->catat('DITERIMA', $warga->nama, 'Pengaduan dikirim ke pengurus RT.')], JSON_THROW_ON_ERROR),
                'created_at' => now(), 'updated_at' => now(),
            ]);
            (new PemberitahuanRt($rtId, 'Pengaduan baru: '.$data['judul'], $warga->nama.' · '.self::KATEGORI[$data['kategori']], 'pengaduan', $id))->kirim();
        });

        return back()->with('success', 'Pengaduan diterima. Perkembangannya dapat dilihat di halaman ini.');
    }

    public function proses(Request $request, string $id): RedirectResponse
    {
        $data = $request->validate(['status' => 'required|in:DIPROSES,SELESAI', 'catatan' => 'required|string|max:2000']);
        $rtId = $this->rt($request);
        DB::transaction(function () use ($request, $id, $data, $rtId) {
            $item = DB::table('pengaduan_warga')->where('rt_id', $rtId)->where('id', $id)->lockForUpdate()->first();
            abort_unless($item, 404);
            $lanjutan = ['DITERIMA' => 'DIPROSES', 'DIPROSES' => 'SELESAI'];
            if (($lanjutan[$item->status] ?? null) !== $data['status']) {
                throw ValidationException::withMessages(['status' => 'Status sudah berubah. Muat ulang halaman sebelum melanjutkan.']);
            }

            $riwayat = json_decode($item->riwayat, true, flags: JSON_THROW_ON_ERROR);
            $riwayat[] = $this->catat($data['status'], $request->user()->nama, $data['catatan']);
            DB::table('pengaduan_warga')->where('id', $id)->update([
                'status' => $data['status'], 'riwayat' => json_encode($riwayat, JSON_THROW_ON_ERROR), 'updated_at' => now(),
            ]);
            User::where('role', 'warga')->find($item->warga_id)?->notify(
                new PemberitahuanLayanan('Status pengaduan diperbarui', $item->judul.' · '.strtolower($data['status']), 'pengaduan'),
            );
        });

        return back()->with('success', 'Tindak lanjut pengaduan tersimpan.');
    }

    private function catat(string $status, string $nama, string $catatan): array
    {
        return ['status' => $status, 'nama' => $nama, 'catatan' => $catatan, 'waktu' => now('Asia/Jakarta')->format('d/m/Y H:i')];
    }

    private function rt(Request $request): string
    {
        $user = $request->user();
        $rtId = $user->rt_id ?? ($user->role === 'warga' ? $user->keluarga?->rt_id : null);
        abort_unless($rtId, 403);

        return $rtId;
    }
}
