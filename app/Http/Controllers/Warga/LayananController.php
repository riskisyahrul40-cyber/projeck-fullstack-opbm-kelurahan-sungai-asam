<?php

namespace App\Http\Controllers\Warga;

use App\Http\Controllers\Controller;
use Inertia\Inertia;
use App\Models\User;
use App\Models\Pengumuman;

class LayananController extends Controller
{
    public function jadwal()
    {
        return Inertia::render('Warga/Layanan/Jadwal', [
            'jadwal' => [
                'jam_mulai' => '07:00',
                'jam_selesai' => '10:00',
                'zona_waktu' => 'WIB',
                'hari' => [
                    ['nama' => 'Senin', 'aktif' => true],
                    ['nama' => 'Selasa', 'aktif' => true],
                    ['nama' => 'Rabu', 'aktif' => true],
                    ['nama' => 'Kamis', 'aktif' => true],
                    ['nama' => 'Jumat', 'aktif' => true],
                    ['nama' => 'Sabtu', 'aktif' => true],
                    ['nama' => 'Minggu', 'aktif' => true],
                ],
                'jenis_dijemput' => [
                    ['nama' => 'Organik', 'icon' => '🍃', 'contoh' => 'Sisa makanan, daun, sayur'],
                    ['nama' => 'Anorganik', 'icon' => '♻️', 'contoh' => 'Plastik, kertas, kaleng'],
                    ['nama' => 'Residu', 'icon' => '📦', 'contoh' => 'Pampers, tisu, styrofoam'],
                ],
                'tips' => [
                    'Pilah sampah dari rumah sebelum dijemput',
                    'Gunakan kantong terpisah untuk setiap jenis sampah',
                    'Letakkan di depan rumah maksimal jam 06:30 pagi',
                    'Penjemputan dilakukan 7 hari seminggu tanpa libur',
                ],
            ],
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

    public function kontak()
    {
        $rtId = auth()->user()->rt_id;

        $pengurus = User::where('rt_id', $rtId)
            ->whereIn('role', ['admin', 'bendahara', 'sekretaris', 'petugas_cash'])
            ->where('status', 'AKTIF')
            ->orderByRaw("CASE role WHEN 'admin' THEN 1 WHEN 'bendahara' THEN 2 WHEN 'sekretaris' THEN 3 WHEN 'petugas_cash' THEN 4 ELSE 5 END")
            ->get()
            ->map(fn ($u) => [
                'id' => $u->id,
                'nama' => $u->nama,
                'no_hp' => $u->no_hp,
                'role' => $u->role,
                'label_role' => $u->labelRole(),
                'foto_profil' => $u->foto_profil,
            ]);

        return Inertia::render('Warga/Layanan/Kontak', ['pengurus' => $pengurus]);
    }

    public function pengumuman()
    {
        $rtId = auth()->user()->rt_id;

        $pengumuman = Pengumuman::with('dibuatOleh')
            ->where('rt_id', $rtId)
            ->where('status', 'AKTIF')
            ->orderByDesc('is_penting')
            ->orderByDesc('tgl_publish')
            ->get()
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
            ]);

        return Inertia::render('Warga/Layanan/Pengumuman', ['pengumuman' => $pengumuman]);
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
                ]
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
                ]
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
                ]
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
                ]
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
                ]
            ],
        ];

        return Inertia::render('Warga/Layanan/Surat', [
            'surats' => $surats
        ]);
    }
}