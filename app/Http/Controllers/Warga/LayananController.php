<?php

namespace App\Http\Controllers\Warga;

use App\Http\Controllers\Controller;
use App\Models\Pengumuman;
use App\Models\User;
use App\Services\JadwalRt;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class LayananController extends Controller
{
    public function jadwal(JadwalRt $jadwal): Response
    {
        $user = auth()->user();
        $rtId = $user->rt_id ?? $user->keluarga?->rt_id;
        $hari = $jadwal->baca($rtId);

        return Inertia::render('Warga/Layanan/Jadwal', [
            'jadwal' => array_map(fn ($nama, $waktu) => [
                'hari' => $nama,
                'aktif' => $waktu['aktif'],
                'jam' => $waktu['mulai'].' - '.$waktu['selesai'],
                'terpadu' => $nama === 'Jumat' && $waktu['aktif'],
            ], JadwalRt::HARI, $hari),
            'undangan' => Pengumuman::terbitUntuk($rtId)->whereNotNull('undangan_path')
                ->where('tanggal_kegiatan', '>=', today()->toDateString())
                ->orderBy('tanggal_kegiatan')->orderByDesc('tgl_publish')->orderByDesc('id')->limit(30)->get()
                ->map(fn (Pengumuman $item) => [
                    'id' => $item->id,
                    'judul' => $item->judul,
                    ...$this->dataUndangan($item),
                ]),
        ]);
    }

    public function panduan()
    {
        return Inertia::render('Warga/Layanan/Panduan', [
            'kategori' => [
                ['nama' => 'Organik', 'icon' => '🍃', 'warna' => 'emerald', 'deskripsi' => 'Sampah yang mudah terurai secara alami', 'contoh' => ['Sisa makanan & sayuran', 'Daun kering & ranting', 'Kulit buah', 'Ampas kopi & teh']],
                ['nama' => 'Anorganik', 'icon' => '♻️', 'warna' => 'blue', 'deskripsi' => 'Sampah yang tidak mudah terurai tapi bisa didaur ulang', 'contoh' => ['Botol plastik & gelas plastik', 'Kertas & koran bekas', 'Kaleng & logam', 'Kardus']],
                ['nama' => 'B3 (Bahan Berbahaya)', 'icon' => '⚠️', 'warna' => 'red', 'deskripsi' => 'Sampah berbahaya yang butuh penanganan khusus', 'contoh' => ['Baterai bekas', 'Lampu neon', 'Obat kadaluarsa', 'Cat & thinner']],
                ['nama' => 'Residu', 'icon' => '📦', 'warna' => 'gray', 'deskripsi' => 'Sampah yang tidak bisa didaur ulang', 'contoh' => ['Pampers & pembalut', 'Tisu bekas', 'Styrofoam', 'Puntung rokok']],
            ],
        ]);
    }

    public function kontak(Request $request): Response
    {
        $user = $request->user();
        $rt = $user->rt ?? $user->keluarga?->rt;
        $pengurus = User::where('status', 'AKTIF')
            ->where(function (Builder $query) use ($rt): void {
                $query->where('role', 'paguyuban');
                if ($rt) {
                    $query->orWhere(fn (Builder $rtQuery) => $rtQuery->where('rt_id', $rt->id)
                        ->whereIn('role', ['admin', 'bendahara', 'sekretaris', 'petugas_cash']));
                }
            })
            ->orderByRaw("CASE role WHEN 'admin' THEN 1 WHEN 'bendahara' THEN 2 WHEN 'sekretaris' THEN 3 WHEN 'petugas_cash' THEN 4 ELSE 5 END")
            ->orderBy('nama')
            ->get()
            ->map(function (User $pengurus) use ($rt): array {
                $nomorKontak = $pengurus->isAdmin() && $rt?->kode_rt === '15'
                    ? config('opbm.whatsapp_pendaftaran_rt15')
                    : $pengurus->no_hp;
                $nomorWhatsApp = $this->nomorWhatsApp($nomorKontak);

                return [
                    'id' => $pengurus->id,
                    'nama' => $pengurus->nama,
                    'no_hp' => $nomorWhatsApp ? '+'.$nomorWhatsApp : null,
                    'role' => $pengurus->role,
                    'label_role' => $pengurus->labelRole(),
                    'whatsapp_url' => $nomorWhatsApp ? 'https://wa.me/'.$nomorWhatsApp : null,
                ];
            });

        return Inertia::render('Warga/Layanan/Kontak', ['pengurus' => $pengurus]);
    }

    private function nomorWhatsApp(?string $nomor): ?string
    {
        $nomor = preg_replace('/[\s().-]+/', '', trim($nomor ?? ''));

        return preg_match('/^(?:\+62|0062|62|0)?(8[0-9]{8,11})$/D', $nomor, $bagian)
            ? '62'.$bagian[1]
            : null;
    }

    public function pengumuman(): Response
    {
        $user = auth()->user();
        $rtId = $user->rt_id ?? $user->keluarga?->rt_id;

        $pengumuman = Pengumuman::terbitUntuk($rtId)->with('dibuatOleh')
            ->orderByDesc('is_penting')
            ->orderByDesc('tgl_publish')
            ->orderByDesc('id')
            ->limit(50)->get()
            ->map(fn ($p) => [
                'id' => $p->id,
                'judul' => $p->judul,
                'isi' => $p->isi,
                'kategori' => $p->kategori,
                'icon_kategori' => $p->iconKategori(),
                'label_kategori' => $p->labelKategori(),
                'is_penting' => $p->is_penting,
                'tgl_publish' => $p->tgl_publish->diffForHumans(),
                'tgl_publish_format' => $p->tgl_publish->translatedFormat('d F Y'),
                'dibuat_oleh' => $p->dibuatOleh?->nama ?? 'Pengurus RT',
                'undangan' => $p->undangan_path ? $this->dataUndangan($p) : null,
            ]);

        return Inertia::render('Warga/Layanan/Pengumuman', ['pengumuman' => $pengumuman]);
    }

    public function undangan(Request $request, string $id): StreamedResponse
    {
        $user = $request->user();
        $item = Pengumuman::terbitUntuk($user->rt_id ?? $user->keluarga?->rt_id)
            ->whereNotNull('undangan_path')->findOrFail($id);
        $disk = Storage::disk('local');
        abort_unless($disk->exists($item->undangan_path), 404);

        return $disk->response(
            $item->undangan_path,
            (Str::slug($item->judul) ?: 'undangan').'.pdf',
            ['Content-Type' => 'application/pdf', 'X-Content-Type-Options' => 'nosniff', 'Cache-Control' => 'private, no-store'],
            $request->boolean('unduh') ? 'attachment' : 'inline',
        );
    }

    /** @return array{nama: string, tanggal: ?string, lihat: string, unduh: string} */
    private function dataUndangan(Pengumuman $item): array
    {
        return [
            'nama' => $item->nama_undangan,
            'tanggal' => $item->tanggal_kegiatan?->translatedFormat('d F Y'),
            'lihat' => route('warga.layanan.pengumuman.undangan', ['id' => $item->id], absolute: false),
            'unduh' => route('warga.layanan.pengumuman.undangan', ['id' => $item->id, 'unduh' => 1], absolute: false),
        ];
    }

    public function faq()
    {
        return Inertia::render('Warga/Layanan/FAQ', [
            'faq' => [
                ['kategori' => 'Tentang OPBM', 'items' => [
                    ['q' => 'Apa itu OPBM?', 'a' => 'OPBM (Operator Pengumpul Sampah Berbasis Masyarakat) adalah program Pemerintah Kota Jambi untuk mengelola sampah rumah tangga dengan sistem penjemputan langsung dari rumah ke rumah.'],
                    ['q' => 'Siapa yang mengelola OPBM di RT saya?', 'a' => 'OPBM di tingkat RT dikelola oleh Ketua RT, Bendahara, Sekretaris, dan Petugas Cash yang bertugas mencatat iuran, setoran sampah, dan melaporkan keuangan secara transparan.'],
                ]],
                ['kategori' => 'Iuran & Pembayaran', 'items' => [
                    ['q' => 'Berapa iuran bulanan OPBM?', 'a' => 'Iuran bulanan standar adalah Rp 20.000 untuk keluarga biasa dan Rp 20.000 untuk rumah kos. Nominal bisa berubah sesuai musyawarah RT.'],
                    ['q' => 'Bagaimana cara bayar iuran?', 'a' => 'Ada 3 metode: 1) Cash langsung ke Bendahara RT atau Petugas Cash, 2) Transfer ke rekening RT, 3) Scan QRIS.'],
                    ['q' => 'Apa yang terjadi kalau telat bayar?', 'a' => 'Anda akan menerima notifikasi pengingat. Iuran tetap bisa dibayar kapan saja.'],
                ]],
                ['kategori' => 'Setoran Sampah', 'items' => [
                    ['q' => 'Kapan sampah dijemput?', 'a' => 'Setiap hari Senin sampai Minggu, pukul 07:00 - 10:00 WIB. Tidak ada hari libur.'],
                    ['q' => 'Sampah seperti apa yang diterima?', 'a' => 'Sampah rumah tangga yang sudah dipilah: organik, anorganik, dan residu.'],
                    ['q' => 'Apa itu poin sampah?', 'a' => 'Poin sampah adalah apresiasi dari RT untuk setiap setoran sampah.'],
                ]],
                ['kategori' => 'Akun & Keamanan', 'items' => [
                    ['q' => 'Bagaimana cara mendaftar akun?', 'a' => 'Buka halaman Register, masukkan NIK yang sudah didaftarkan oleh Ketua RT.'],
                    ['q' => 'Lupa password, bagaimana?', 'a' => 'Anda bisa reset password via WhatsApp (kalau No HP terdaftar) atau hubungi Ketua RT untuk reset manual.'],
                    ['q' => 'Apakah data saya aman?', 'a' => 'Ya. Data Anda dienkripsi dan hanya bisa diakses oleh Anda dan pengurus RT.'],
                ]],
            ],
        ]);
    }

    // ⭐ METHOD BARU UNTUK SYARAT SURAT ⭐
    public function surat()
    {
        $surats = [
            [
                'id' => 1,
                'nama' => 'Surat Keterangan Domisili (SKD)',
                'ikon' => '🏠',
                'deskripsi' => 'Surat keterangan resmi yang menyatakan bahwa seseorang benar-benar berdomisili di wilayah RT ini.',
                'syarat' => [
                    'Fotokopi KTP Pemohon (1 lembar)',
                    'Fotokopi Kartu Keluarga (KK) (1 lembar)',
                    'Surat Pengantar dari RT/RW setempat',
                    'Foto bagian depan rumah (jika diperlukan)',
                ],
            ],
            [
                'id' => 2,
                'nama' => 'Surat Keterangan Tidak Mampu (SKTM)',
                'ikon' => '📝',
                'deskripsi' => 'Surat keterangan untuk mendapatkan keringanan biaya pendidikan, kesehatan, atau bantuan sosial lainnya.',
                'syarat' => [
                    'Fotokopi KTP Pemohon',
                    'Fotokopi Kartu Keluarga (KK)',
                    'Surat Pengantar dari RT/RW',
                    'Bukti pendukung (misal: tagihan listrik, kondisi rumah)',
                ],
            ],
            [
                'id' => 3,
                'nama' => 'Surat Keterangan Usaha (SKU)',
                'ikon' => '🏪',
                'deskripsi' => 'Surat keterangan yang menerangkan bahwa pemohon memiliki usaha di wilayah RT ini.',
                'syarat' => [
                    'Fotokopi KTP Pemohon',
                    'Fotokopi Kartu Keluarga (KK)',
                    'Surat Pengantar dari RT/RW',
                    'Foto tempat usaha / barang dagangan',
                ],
            ],
            [
                'id' => 4,
                'nama' => 'Surat Pengantar SKCK',
                'ikon' => '🪪',
                'deskripsi' => 'Surat pengantar dari RT/RW untuk pembuatan Surat Keterangan Catatan Kepolisian (SKCK) di Polres.',
                'syarat' => [
                    'Fotokopi KTP Pemohon',
                    'Fotokopi Kartu Keluarga (KK)',
                    'Fotokopi Akta Kelahiran / Ijazah terakhir',
                    'Surat Pengantar dari RT/RW setempat',
                ],
            ],
            [
                'id' => 5,
                'nama' => 'Surat Keterangan Kelahiran',
                'ikon' => '👶',
                'deskripsi' => 'Surat keterangan untuk pengurusan Akta Kelahiran anak yang baru lahir.',
                'syarat' => [
                    'Fotokopi KTP Kedua Orang Tua',
                    'Fotokopi Kartu Keluarga (KK)',
                    'Fotokopi Surat Keterangan Lahir dari Bidan / Rumah Sakit',
                    'Fotokopi Akta Nikah Orang Tua',
                ],
            ],
        ];

        return Inertia::render('Warga/Layanan/Surat', [
            'surats' => $surats,
        ]);
    }
}
