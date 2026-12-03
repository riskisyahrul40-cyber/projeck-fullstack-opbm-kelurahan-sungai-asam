<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Laporan Keuangan Kas RT</title>
    <style>
        body { font-family: Arial, sans-serif; font-size: 12pt; color: #000; }
        h2 { text-align: center; margin-bottom: 5px; }
        p.sub { text-align: center; color: #555; margin-top: 0; margin-bottom: 20px; }
        table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
        th, td { border: 1px solid #ccc; padding: 8px; text-align: left; }
        th { background-color: #f2f2f2; font-weight: bold; }
        .text-right { text-align: right; }
        .text-center { text-align: center; }
        .fw-bold { font-weight: bold; }
        .bg-green { background-color: #d1fae5; }
        .bg-red { background-color: #fecdd3; }
    </style>
</head>
<body>
    <h2>LAPORAN KEUANGAN KAS RT</h2>
    <p class="sub">Periode: {{ $bulan_label }}</p>

    <h3>Rincian Pemasukan (Uang Masuk)</h3>
    <table>
        <thead>
            <tr>
                <th>Sumber / Jenis</th>
                <th class="text-center">Jumlah Transaksi</th>
                <th class="text-right">Total (Rp)</th>
            </tr>
        </thead>
        <tbody>
            @foreach($laporan['masuk']['iuran'] as $jenis => $item)
            <tr>
                <td>{{ str_replace('_', ' ', $jenis) }}</td>
                <td class="text-center">{{ $item['count'] }}x</td>
                <td class="text-right">{{ number_format($item['total'], 0, ',', '.') }}</td>
            </tr>
            @endforeach
            @if($laporan['masuk']['manual'] > 0)
            <tr>
                <td>Kas Manual (Lainnya)</td>
                <td class="text-center">-</td>
                <td class="text-right">{{ number_format($laporan['masuk']['manual'], 0, ',', '.') }}</td>
            </tr>
            @endif
        </tbody>
        <tfoot>
            <tr class="fw-bold bg-green">
                <td colspan="2">TOTAL PEMASUKAN</td>
                <td class="text-right">{{ number_format($stats['total_masuk'], 0, ',', '.') }}</td>
            </tr>
        </tfoot>
    </table>

    <h3>Rincian Pengeluaran (Uang Keluar)</h3>
    <table>
        <thead>
            <tr>
                <th>Sumber / Jenis</th>
                <th class="text-center">Jumlah Transaksi</th>
                <th class="text-right">Total (Rp)</th>
            </tr>
        </thead>
        <tbody>
            @if($laporan['keluar']['setoran'] > 0)
            <tr>
                <td>Setoran ke Paguyuban</td>
                <td class="text-center">-</td>
                <td class="text-right">{{ number_format($laporan['keluar']['setoran'], 0, ',', '.') }}</td>
            </tr>
            @endif
            @if($laporan['keluar']['manual'] > 0)
            <tr>
                <td>Kas Manual (Lainnya)</td>
                <td class="text-center">-</td>
                <td class="text-right">{{ number_format($laporan['keluar']['manual'], 0, ',', '.') }}</td>
            </tr>
            @endif
        </tbody>
        <tfoot>
            <tr class="fw-bold bg-red">
                <td colspan="2">TOTAL PENGELUARAN</td>
                <td class="text-right">{{ number_format($stats['total_keluar'], 0, ',', '.') }}</td>
            </tr>
        </tfoot>
    </table>

    <table style="width: 50%; margin-left: auto;">
        <tr class="fw-bold">
            <td>SALDO AKHIR</td>
            <td class="text-right">Rp {{ number_format($stats['saldo'], 0, ',', '.') }}</td>
        </tr>
    </table>
</body>
</html>