<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Laporan Warga OPBM</title>
    <style>
        body { font-family: sans-serif; font-size: 11px; color: #333; }
        .header { text-align: center; margin-bottom: 20px; border-bottom: 2px solid #10b981; padding-bottom: 10px; }
        .header h1 { margin: 0; color: #10b981; font-size: 20px; }
        .header p { margin: 5px 0 0 0; color: #666; }
        
        .info-table { width: 100%; margin-bottom: 20px; }
        .info-table td { padding: 4px; vertical-align: top; }
        
        .stat-box { background: #f0fdf4; border: 1px solid #bbf7d0; padding: 10px; margin-bottom: 20px; border-radius: 8px; }
        .stat-box table { width: 100%; text-align: center; }
        .stat-box th { color: #166534; font-size: 10px; text-transform: uppercase; }
        .stat-box td { font-size: 14px; font-weight: bold; color: #065f46; padding-top: 5px; }

        table.data { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
        table.data th, table.data td { border: 1px solid #e5e7eb; padding: 6px; text-align: left; }
        table.data th { background: #f9fafb; font-weight: bold; font-size: 10px; color: #4b5563; text-transform: uppercase; }
        table.data td.text-right { text-align: right; }
        
        .footer { margin-top: 30px; font-size: 10px; color: #9ca3af; text-align: center; border-top: 1px solid #e5e7eb; padding-top: 10px; }
        
        .kode-box { background: #fefce8; border: 1px solid #fef08a; padding: 10px; margin-top: 20px; border-radius: 8px; font-size: 10px; color: #854d0e; }
        .kode-box strong { font-size: 11px; }
    </style>
</head>
<body>

    <div class="header">
        <h1>OPBM KOTA JAMBI</h1>
        <p>Operator Pengumpul Sampah Berbasis Masyarakat</p>
        <p><strong>Laporan Pribadi Warga</strong> — Dicetak: {{ now()->format('d/m/Y H:i') }}</p>
    </div>

    <table class="info-table">
        <tr>
            <td width="15%"><strong>Nama KK</strong></td>
            <td width="35%">: {{ $keluarga['nama_kk'] }}</td>
            <td width="15%"><strong>NIK KK</strong></td>
            <td width="35%">: {{ $keluarga['nik_kk'] }}</td>
        </tr>
        <tr>
            <td><strong>Alamat</strong></td>
            <td colspan="3">: {{ $keluarga['alamat_lengkap'] }}</td>
        </tr>
        <tr>
            <td><strong>Tipe</strong></td>
            <td colspan="3">: {{ $keluarga['tipe_keluarga'] === 'RUMAH_KOS' ? 'Rumah Kos' : 'Keluarga Biasa' }}</td>
        </tr>
        <tr>
            <td><strong>Periode</strong></td>
            <td colspan="3">: {{ $label_filter['periode'] }}</td>
        </tr>
        <tr>
            <td><strong>Filter Iuran</strong></td>
            <td colspan="3">: {{ $label_filter['jenis'] }} · {{ $label_filter['status'] }}</td>
        </tr>
    </table>

    <div class="stat-box">
        <table>
            <tr>
                <th>Total Dibayar</th>
                <th>Total Tunggakan</th>
                <th>Sampah Disetor</th>
                <th>Total Poin</th>
            </tr>
            <tr>
                <td>Rp {{ number_format($statistik['total_lunas_kk'], 0, ',', '.') }}</td>
                <td>Rp {{ number_format($statistik['total_belum_kk'], 0, ',', '.') }}</td>
                <td>{{ $statistik['total_sampah_kg'] }} Kg</td>
                <td>{{ $statistik['total_poin_kk'] }} Poin</td>
            </tr>
        </table>
    </div>

    <h3>Riwayat Pembayaran Iuran</h3>
    <table class="data">
        <thead>
            <tr>
                <th>No</th>
                <th>Bulan</th>
                <th>Jenis</th>
                <th class="text-right">Jumlah</th>
                <th>Metode</th>
                <th>Status</th>
                <th>Tgl Bayar</th>
            </tr>
        </thead>
        <tbody>
            @forelse($iuran_kk as $index => $i)
            <tr>
                <td>{{ $index + 1 }}</td>
                <td>{{ $i['bulan_label'] }}</td>
                <td>{{ $i['nama_lengkap'] }}</td>
                <td class="text-right">Rp {{ number_format($i['jumlah'], 0, ',', '.') }}</td>
                <td>{{ $i['metode'] ?? '-' }}</td>
                <td>{{ $label_status[$i['status']] ?? $i['status'] }}</td>
                <td>{{ $i['tgl_bayar'] ?? '-' }}</td>
            </tr>
            @empty
            <tr><td colspan="7">Tidak ada iuran yang sesuai dengan filter.</td></tr>
            @endforelse
        </tbody>
    </table>

    <h3>Riwayat Setoran Sampah</h3>
    <table class="data">
        <thead>
            <tr>
                <th>No</th>
                <th>Tanggal</th>
                <th>Penyetor</th>
                <th>Jenis</th>
                <th class="text-right">Berat (Kg)</th>
                <th class="text-right">Poin</th>
            </tr>
        </thead>
        <tbody>
            @forelse($setoran_kk as $index => $s)
            <tr>
                <td>{{ $index + 1 }}</td>
                <td>{{ $s['tgl_setor'] }}</td>
                <td>{{ $s['nama_penyetor'] }}</td>
                <td>{{ $s['jenis'] }}</td>
                <td class="text-right">{{ $s['berat_kg'] }}</td>
                <td class="text-right">{{ $s['poin'] }}</td>
            </tr>
            @empty
            <tr><td colspan="6">Tidak ada setoran sampah pada periode ini.</td></tr>
            @endforelse
        </tbody>
    </table>

    <!-- ⭐ PENJELASAN KODE SESUAI PERMINTAAN ⭐ -->
    <div class="kode-box">
        <strong>Informasi Kode Sistem OPBM:</strong><br>
        Sistem OPBM menggunakan kodefikasi untuk membedakan tingkatan pengguna:
        <ul style="margin: 5px 0 0 15px; padding: 0;">
            <li><strong>Kode A</strong> — Warga (Tingkat paling bawah / pengguna layanan)</li>
            <li><strong>Kode B</strong> — RT / Bendahara (Pengelola tingkat kawasan RT)</li>
            <li><strong>Kode C</strong> — Paguyuban (Pengelola tingkat pusat / kecamatan)</li>
        </ul>
    </div>

    <div class="footer">
        Dokumen ini digenerate secara otomatis oleh Sistem OPBM.<br>
        &copy; {{ date('Y') }} Pemerintah Kota Jambi. All rights reserved.
    </div>

</body>
</html>
