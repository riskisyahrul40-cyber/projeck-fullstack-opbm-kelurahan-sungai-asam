<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Laporan Global OPBM</title>
    <style>
        body { font-family: Arial, sans-serif; font-size: 11px; color: #333; line-height: 1.4; }
        .header { text-align: center; margin-bottom: 20px; border-bottom: 3px double #16a34a; padding-bottom: 12px; }
        .header h1 { color: #16a34a; margin: 0; font-size: 22px; letter-spacing: 1px; }
        .header p { margin: 4px 0; color: #666; font-size: 12px; }
        .header .wilayah { font-size: 14px; font-weight: bold; color: #333; }
        .section { margin-bottom: 20px; }
        .section h2 { color: #16a34a; font-size: 14px; border-bottom: 2px solid #16a34a; padding-bottom: 4px; margin-bottom: 10px; text-transform: uppercase; letter-spacing: 0.5px; }
        table { width: 100%; border-collapse: collapse; margin-top: 8px; }
        th { background: #f0fdf4; padding: 8px 6px; text-align: left; border: 1px solid #d1d5db; font-size: 10px; color: #166534; font-weight: bold; text-transform: uppercase; }
        td { padding: 7px 6px; border: 1px solid #e5e7eb; font-size: 10px; }
        tr:nth-child(even) td { background: #f9fafb; }
        .stats-grid { display: flex; gap: 10px; margin: 10px 0; }
        .stat { flex: 1; border: 1px solid #d1d5db; padding: 10px; border-radius: 6px; background: #f9fafb; }
        .stat-label { font-size: 9px; color: #6b7280; text-transform: uppercase; letter-spacing: 0.5px; }
        .stat-value { font-size: 16px; font-weight: bold; color: #16a34a; margin-top: 4px; }
        .badge { padding: 2px 8px; border-radius: 10px; font-size: 9px; font-weight: bold; }
        .badge-lunas { background: #dcfce7; color: #15803d; }
        .badge-belum { background: #fee2e2; color: #b91c1c; }
        .badge-menunggu { background: #fef3c7; color: #92400e; }
        .badge-ditolak { background: #fee2e2; color: #991b1b; }
        .footer { margin-top: 30px; text-align: center; font-size: 9px; color: #9ca3af; border-top: 1px solid #e5e7eb; padding-top: 10px; }
        .text-right { text-align: right; }
        .text-center { text-align: center; }
    </style>
</head>
<body>

    <div class="header">
        <h1>LAPORAN GLOBAL OPBM</h1>
        <p class="wilayah">{{ $pengaturan->nama_rt }}@if($pengaturan->nama_rw) / {{ $pengaturan->nama_rw }}@endif</p>
        <p>Periode: <strong>{{ $bulan_label }}</strong></p>
        <p>Dicetak: {{ now()->format('d/m/Y H:i') }}</p>
    </div>

    {{-- RINGKASAN UMUM --}}
    <div class="section">
        <h2>📊 Ringkasan Umum</h2>
        <div class="stats-grid">
            <div class="stat">
                <div class="stat-label">Total KK Aktif</div>
                <div class="stat-value">{{ $stats['total_kk'] }}</div>
            </div>
            <div class="stat">
                <div class="stat-label">Total Warga</div>
                <div class="stat-value">{{ $stats['total_warga'] }}</div>
            </div>
            <div class="stat">
                <div class="stat-label">Akun Warga</div>
                <div class="stat-value">{{ $stats['total_akun_warga'] }}</div>
            </div>
            <div class="stat">
                <div class="stat-label">Bendahara</div>
                <div class="stat-value">{{ $stats['total_bendahara'] }}</div>
            </div>
        </div>
    </div>

    {{-- RINGKASAN IURAN --}}
    <div class="section">
        <h2>💰 Ringkasan Iuran Bulan Ini</h2>
        <div class="stats-grid">
            <div class="stat">
                <div class="stat-label">Target</div>
                <div class="stat-value">Rp {{ number_format($stats['iuran_target'], 0, ',', '.') }}</div>
            </div>
            <div class="stat">
                <div class="stat-label">Terkumpul</div>
                <div class="stat-value">Rp {{ number_format($stats['iuran_terkumpul'], 0, ',', '.') }}</div>
            </div>
            <div class="stat">
                <div class="stat-label">Lunas</div>
                <div class="stat-value">{{ $stats['iuran_lunas'] }} KK</div>
            </div>
            <div class="stat">
                <div class="stat-label">Belum</div>
                <div class="stat-value">{{ $stats['iuran_belum'] }} KK</div>
            </div>
        </div>
    </div>

    {{-- RINGKASAN SAMPAH --}}
    <div class="section">
        <h2>♻️ Ringkasan Setoran Sampah</h2>
        <div class="stats-grid">
            <div class="stat">
                <div class="stat-label">Total Setoran</div>
                <div class="stat-value">{{ $stats['setoran_total'] }}x</div>
            </div>
            <div class="stat">
                <div class="stat-label">Total Berat</div>
                <div class="stat-value">{{ $stats['sampah_kg'] }} kg</div>
            </div>
            <div class="stat">
                <div class="stat-label">Total Poin</div>
                <div class="stat-value">{{ $stats['sampah_poin'] }}</div>
            </div>
        </div>
    </div>

    {{-- DETAIL PER KK --}}
    <div class="section">
        <h2>📋 Detail Per Keluarga</h2>
        <table>
            <thead>
                <tr>
                    <th style="width: 25px;" class="text-center">No</th>
                    <th>Nama KK</th>
                    <th style="width: 110px;">NIK</th>
                    <th style="width: 55px;">Tipe</th>
                    <th style="width: 40px;" class="text-center">Anggota</th>
                    <th style="width: 75px;" class="text-right">Iuran</th>
                    <th style="width: 60px;" class="text-center">Status</th>
                    <th style="width: 55px;" class="text-center">Metode</th>
                    <th style="width: 60px;" class="text-center">Tgl Bayar</th>
                    <th style="width: 40px;" class="text-center">Poin</th>
                </tr>
            </thead>
            <tbody>
                @foreach($detail_kk as $i => $k)
                    <tr>
                        <td class="text-center">{{ $i + 1 }}</td>
                        <td><strong>{{ $k['nama_kk'] }}</strong></td>
                        <td style="font-family: monospace;">{{ $k['nik_kk'] }}</td>
                        <td>{{ $k['tipe_keluarga'] === 'RUMAH_KOS' ? 'Kos' : 'Keluarga' }}</td>
                        <td class="text-center">{{ $k['jumlah_anggota'] }}</td>
                        <td class="text-right">Rp {{ number_format($k['iuran_jumlah'], 0, ',', '.') }}</td>
                        <td class="text-center">
                            <span class="badge @if($k['iuran_status'] == 'LUNAS') badge-lunas @elseif($k['iuran_status'] == 'MENUNGGU_VERIFIKASI') badge-menunggu @elseif($k['iuran_status'] == 'DITOLAK') badge-ditolak @else badge-belum @endif">
                                {{ $k['iuran_status'] }}
                            </span>
                        </td>
                        <td class="text-center">{{ $k['iuran_metode'] }}</td>
                        <td class="text-center">{{ $k['iuran_tgl'] }}</td>
                        <td class="text-center">{{ $k['poin'] }}</td>
                    </tr>
                @endforeach
            </tbody>
        </table>
    </div>

    <div class="footer">
        <p>OPBM · Sistem Operator Pengumpul Sampah Berbasis Masyarakat</p>
        <p>Laporan ini di-generate otomatis oleh sistem OPBM</p>
    </div>

</body>
</html>