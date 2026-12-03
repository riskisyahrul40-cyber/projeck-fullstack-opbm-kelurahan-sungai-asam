<?php

namespace App\Http\Controllers\Bendahara;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Models\Iuran;
use App\Models\Keluarga;
use App\Services\TagihanService;
use Carbon\Carbon;
use Illuminate\Support\Facades\Auth;

class IuranController extends Controller
{
    public function index(Request $request, TagihanService $tagihanService)
    {
        $rtId = Auth::user()->rt_id;
        $bulan = $request->input('bulan') ? Carbon::parse($request->input('bulan'))->startOfMonth() : Carbon::now()->startOfMonth();
        $filterJenis = $request->input('jenis', 'ALL');

        $tagihanService->generateBulanan($bulan->format('Y-m'));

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
                    'status' => $iuran ? $iuran->status : 'BELUM_BAYAR',
                    'jumlah' => $iuran ? (float) $iuran->jumlah : (float) $nominalWajib,
                    'metode' => $iuran ? $iuran->metode : null,
                    'bukti_bayar_url' => $iuran ? $iuran->bukti_bayar_url : null,
                    'anggota' => $kk->anggota ? $kk->anggota->map(fn($a) => [
                        'id' => $a->id, 'nama' => $a->nama, 'nik' => $a->nik, 'peran' => $a->peran,
                    ]) : [],
                ];
            });

        $query = Iuran::with('keluarga')
            ->whereHas('keluarga', fn($q) => $q->where('rt_id', $rtId))
            ->whereMonth('bulan', $bulan->month)
            ->whereYear('bulan', $bulan->year);

        if ($filterJenis !== 'ALL') {
            $query->where('jenis', $filterJenis);
        }

        $riwayat = $query->orderBy('created_at', 'desc')->get()->map(fn ($i) => [
            'id' => $i->id,
            'keluarga_id' => $i->keluarga_id,
            'nama_kk' => $i->keluarga?->nama_kk ?? '-',
            'nik_kk' => $i->keluarga?->nik_kk ?? '-',
            'jenis' => $i->jenis,
            'judul' => $i->judul,
            'icon_jenis' => $i->iconJenis(),
            'nama_lengkap' => $i->namaLengkap(),
            'bulan_label' => $i->bulan->translatedFormat('F Y'),
            'jumlah' => (float) $i->jumlah,
            'status' => $i->status,
            'metode' => $i->metode,
            'bukti_bayar_url' => $i->bukti_bayar_url,
            'tgl_bayar' => $i->tgl_bayar?->format('d/m/Y H:i'),
            'updated_at' => $i->updated_at?->toIso8601String(), // ⭐ Tambahan untuk cadangan di frontend
        ]);

        return Inertia::render('Bendahara/Iuran/Index', [
            'iuran' => $riwayat, 
            'semua_warga' => $semuaWarga, 
            'bulan' => $bulan->format('Y-m'),
            'bulan_label' => $bulan->translatedFormat('F Y'),
            'filter_jenis' => $filterJenis,
        ]);
    }

    public function show($id)
    {
        $rtId = Auth::user()->rt_id;
        $keluarga = Keluarga::with(['anggota', 'iuran' => fn($q) => $q->orderBy('created_at', 'desc')])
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
                'anggota' => $keluarga->anggota->map(fn($a) => [
                    'id' => $a->id, 'nama' => $a->nama, 'nik' => $a->nik, 'peran' => $a->peran,
                ]),
                'iuran' => $keluarga->iuran->map(fn($i) => [
                    'id' => $i->id, 'judul' => $i->judul, 'bulan' => $i->bulan->translatedFormat('F Y'),
                    'jumlah' => (float) $i->jumlah, 'status' => $i->status, 'metode' => $i->metode,
                    'tgl_bayar' => $i->tgl_bayar?->format('d/m/Y H:i'),
                ])
            ]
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
            'keluarga_id' => 'required_if:target_type,SPECIFIC',
            'jenis' => 'required|string',
            'judul' => 'required|string',
            'jumlah' => 'required|numeric',
            'keterangan' => 'nullable|string',
            'bulan' => 'required|date_format:Y-m',
        ]);

        $rtId = Auth::user()->rt_id;
        $bulan = Carbon::parse($validated['bulan'])->startOfMonth();
        $count = 0;

        if ($validated['target_type'] === 'ALL') {
            $wargaIds = Keluarga::where('rt_id', $rtId)->where('status', 'AKTIF')->pluck('id');
        } else {
            $wargaIds = [$validated['keluarga_id']];
        }

        foreach ($wargaIds as $kkId) {
            $exists = Iuran::where('keluarga_id', $kkId)
                ->where('jenis', $validated['jenis'])
                ->whereMonth('bulan', $bulan->month)
                ->whereYear('bulan', $bulan->year)
                ->exists();

            if (!$exists) {
                Iuran::create([
                    'rt_id' => $rtId,
                    'keluarga_id' => $kkId,
                    'jenis' => $validated['jenis'],
                    'judul' => $validated['judul'],
                    'keterangan' => $validated['keterangan'],
                    'bulan' => $bulan,
                    'jumlah' => $validated['jumlah'],
                    'status' => 'BELUM',
                    'dicatat_oleh' => Auth::id(),
                ]);
                $count++;
            }
        }

        return redirect()->route('bendahara.iuran.index')->with('success', "$count tagihan berhasil dibuat dan didistribusikan.");
    }

    public function generate(Request $request) 
    { 
        return back()->with('info', 'Sistem sudah membuat tagihan secara otomatis.'); 
    }
    
    public function storeCash(Request $request)
    {
        $validated = $request->validate([
            'keluarga_id' => 'required|exists:keluarga,id',
            'jumlah' => 'required|numeric',
            'bulan' => 'nullable', // Bisa string (lama) atau array (baru)
            'metode' => 'nullable|in:CASH,TRANSFER,QRIS',
            'tgl_bayar' => 'nullable|date', // ⭐ Tambahkan validasi tanggal
        ]);

        $rtId = Auth::user()->rt_id;
        $metode = $validated['metode'] ?? 'CASH';
        
        // ⭐ Gunakan tanggal dari frontend, kalau kosong pakai waktu sekarang
        $tglBayar = $validated['tgl_bayar'] ?? now(); 
        $count = 0;

        // Jika bulan dikirim sebagai array (dari modal multi-bulan)
        if (is_array($validated['bulan'] ?? null)) {
            foreach ($validated['bulan'] as $b) {
                $bulan = Carbon::parse($b)->startOfMonth();
                $iuran = Iuran::firstOrCreate(
                    ['keluarga_id' => $validated['keluarga_id'], 'jenis' => 'IURAN_SAMPAH', 'bulan' => $bulan],
                    ['rt_id' => $rtId, 'judul' => 'Iuran Sampah', 'jumlah' => $validated['jumlah']]
                );
                $iuran->update([
                    'status' => 'LUNAS', 'metode' => $metode, 'tgl_bayar' => $tglBayar,
                    'diverifikasi_oleh' => Auth::id(), 'tgl_verifikasi' => now(),
                ]);
                $count++;
            }
        } else {
            // Jika tidak ada array (dari tombol lama langsung)
            $bulan = isset($validated['bulan']) ? Carbon::parse($validated['bulan'])->startOfMonth() : Carbon::now()->startOfMonth();
            $iuran = Iuran::firstOrCreate(
                ['keluarga_id' => $validated['keluarga_id'], 'jenis' => 'IURAN_SAMPAH', 'bulan' => $bulan],
                ['rt_id' => $rtId, 'judul' => 'Iuran Sampah', 'jumlah' => $validated['jumlah']]
            );
            $iuran->update([
                'status' => 'LUNAS', 'metode' => $metode, 'tgl_bayar' => $tglBayar,
                'diverifikasi_oleh' => Auth::id(), 'tgl_verifikasi' => now(),
            ]);
            $count = 1;
        }

        return back()->with('success', "Berhasil memproses pembayaran $count tagihan.");
    }

    public function verifikasi(Request $request, $id)
    {
        $request->validate([
            'tgl_bayar' => 'nullable|date' // ⭐ Tambahkan validasi
        ]);

        $iuran = Iuran::findOrFail($id);
        $action = $request->input('action');

        if ($action === 'APPROVE') {
            $iuran->update([
                'status' => 'LUNAS',
                'tgl_bayar' => $request->tgl_bayar ?? now(), // ⭐ Gunakan input dari user
                'diverifikasi_oleh' => Auth::id(),
                'tgl_verifikasi' => now(),
            ]);
            return back()->with('success', 'Pembayaran berhasil di-ACC (LUNAS).');
        }

        if ($action === 'TOLAK') {
            $iuran->update([
                'status' => 'DITOLAK'
            ]);
            return back()->with('success', 'Bukti transfer telah ditolak.');
        }
    }

    public function updatePayment(Request $request)
    {
        $validated = $request->validate([
            'keluarga_id' => 'required|exists:keluarga,id',
            'bulan' => 'required|date_format:Y-m',
            'jumlah' => 'required|numeric',
            'status' => 'required|in:BELUM,LUNAS,MENUNGGU_VERIFIKASI',
            'metode' => 'nullable|string',
            'jenis' => 'nullable|string',
            'judul' => 'nullable|string',
            'tgl_bayar' => 'nullable|date', // ⭐ Tambahkan validasi tanggal
        ]);

        $rtId = Auth::user()->rt_id;
        $bulan = Carbon::parse($validated['bulan'])->startOfMonth();
        $jenis = $validated['jenis'] ?? 'IURAN_SAMPAH';
        $judul = $validated['judul'] ?? 'Iuran Sampah';

        $iuran = Iuran::firstOrCreate(
            ['keluarga_id' => $validated['keluarga_id'], 'jenis' => $jenis, 'bulan' => $bulan],
            ['rt_id' => $rtId, 'judul' => $judul, 'jumlah' => $validated['jumlah']]
        );

        $iuran->update([
            'jumlah' => $validated['jumlah'],
            'status' => $validated['status'],
            'metode' => $validated['metode'] ?: null,
            // ⭐ Gunakan tanggal dari frontend. Jika lunas tapi tanggal kosong, pakai waktu sekarang
            'tgl_bayar' => $validated['status'] === 'LUNAS' ? ($validated['tgl_bayar'] ?? $iuran->tgl_bayar ?? now()) : null, 
            'diverifikasi_oleh' => $validated['status'] === 'LUNAS' ? Auth::id() : null,
            'tgl_verifikasi' => $validated['status'] === 'LUNAS' ? ($iuran->tgl_verifikasi ?? now()) : null,
        ]);

        return back()->with('success', 'Data pembayaran iuran berhasil diperbarui.');
    }
}