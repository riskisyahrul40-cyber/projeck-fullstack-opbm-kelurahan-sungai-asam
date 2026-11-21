<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Laporan Global Paguyuban</title>
    <style>
        body { font-family: Arial, sans-serif; font-size: 11px; color: #000; }
        .header { text-align: center; margin-bottom: 20px; }
        .header img { width: 60px; margin-bottom: 10px; }
        .header h1 { font-size: 16px; margin: 0; text-transform: uppercase; }
        .header h2 { font-size: 18px; margin: 3px 0; text-transform: uppercase; font-weight: bold; }
        .header p { font-size: 12px; margin: 2px 0; }
        .garis-kop { border-top: 2px solid #000; border-bottom: 1px solid #000; margin-top: 10px; margin-bottom: 20px; height: 3px; }

        .stats-table { width: 100%; margin-bottom: 20px; border-collapse: collapse; }
        .stats-table td { width: 25%; padding: 10px; border: 1px solid #000; text-align: center; background: #f9f9f9; }
        .stats-table h3 { margin: 0 0 5px 0; font-size: 11px; color: #333; text-transform: uppercase; }
        .stats-table p { margin: 0; font-size: 16px; font-weight: bold; }

        table.data { width: 100%; border-collapse: collapse; }
        table.data th, table.data td { border: 1px solid #000; padding: 6px 8px; }
        table.data th { background-color: #f2f2f2; text-align: center; font-weight: bold; }
        .text-right { text-align: right; }
        .text-center { text-align: center; }
    </style>
</head>
<body>
    <div class="header">
        <!-- Pastikan logo ada di public/images/logo-jambi.png -->
        <img src="{{ public_path('images/logo-jambi.png') }}" alt="Logo Kota Jambi">
        <h1>PAGUYUBAN OPBM KOTA JAMBI</h1>
        <h2>LAPORAN GLOBAL PAGUYUBAN</h2>
        <p>PERIODE: {{ strtoupper($summary['bulan_label']) }}</p>
        <div class="garis-kop"></div>
    </div>

    <table class="stats-table">
        <tr>
            <td><h3>Total RT</h3><p>{{ $summary['total_rt'] }}</p></td>
            <td><h3>Total KK</h3><p>{{ $summary['total_kk'] }}</p></td>
            <td><h3>Total Warga</h3><p>{{ $summary['total_warga'] }}</p></td>
            <td><h3>Setoran Diterima</h3><p>Rp {{ number_format($summary['total_setoran'], 0, ',', '.') }}</p></td>
        </tr>
    </table>

    <table class="data">
        <thead>
            <tr>
                <th width="5%">NO</th>
                <th width="25%">NAMA RT</th>
                <th width="25%">KETUA RT</th>
                <th width="20%">TOTAL SETORAN</th>
                <th width="15%">STATUS</th>
                <th width="15%">WAKTU SETOR</th>
            </tr>
        </thead>
        <tbody>
            @php $no = 1; @endphp
            @foreach($summary['rts'] as $rt)
            <tr>
                <td class="text-center">{{ $no++ }}</td>
                <td><strong>{{ $rt['nama_rt'] }}</strong></td>
                <td>{{ $rt['ketua'] }}</td>
                <td class="text-right">Rp {{ number_format($rt['total_disetor'], 0, ',', '.') }}</td>
                <td class="text-center">{{ str_replace('_', ' ', $rt['status']) }}</td>
                <td class="text-center">{{ $rt['tgl_setor'] }}</td>
            </tr>
            @endforeach
        </tbody>
    </table>
</body>
</html>