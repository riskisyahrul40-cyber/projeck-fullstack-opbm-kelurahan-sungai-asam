<html xmlns:x="urn:schemas-microsoft-com:office:excel">
<head>
    <meta http-equiv="Content-Type" content="text/html; charset=utf-8" />
    <style>
        table { border-collapse: collapse; width: 100%; font-family: sans-serif; }
        th, td { border: 1px solid #000; padding: 8px; }
        th { background-color: #f2f2f2; font-weight: bold; }
        .text-right { text-align: right; }
        .text-center { text-align: center; }
        .bg-green { background-color: #d1fae5; }
        .bg-red { background-color: #fecdd3; }
    </style>
</head>
<body>
    <h3>LAPORAN KEUANGAN KAS RT</h3>
    <p>Periode: {{ $bulan_label }}</p>

    <h4>Rincian Pemasukan (Uang Masuk)</h4>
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
            <tr class="bg-green">
                <td colspan="2"><b>TOTAL PEMASUKAN</b></td>
                <td class="text-right"><b>{{ number_format($stats['total_masuk'], 0, ',', '.') }}</b></td>
            </tr>
        </tfoot>
    </table>

    <br>

    <h4>Rincian Pengeluaran (Uang Keluar)</h4>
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
            <tr class="bg-red">
                <td colspan="2"><b>TOTAL PENGELUARAN</b></td>
                <td class="text-right"><b>{{ number_format($stats['total_keluar'], 0, ',', '.') }}</b></td>
            </tr>
        </tfoot>
    </table>

    <br>

    <table style="width: 50%;">
        <tr class="bg-green">
            <td><b>SALDO AKHIR</b></td>
            <td class="text-right"><b>Rp {{ number_format($stats['saldo'], 0, ',', '.') }}</b></td>
        </tr>
    </table>
</body>
</html>