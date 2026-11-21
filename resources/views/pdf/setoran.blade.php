<!DOCTYPE html>
<html>
<head>
    <title>Laporan Setoran</title>
    <style>
        body { font-family: sans-serif; font-size: 12px; }
        table { width: 100%; border-collapse: collapse; margin-top: 20px; }
        th, td { border: 1px solid #ccc; padding: 8px; text-align: left; }
        th { background: #f0f0f0; }
        .text-right { text-align: right; }
        .header { text-align: center; margin-bottom: 30px; }
    </style>
</head>
<body>
    <div class="header">
        <h2>Laporan Setoran RT ke Paguyuban</h2>
        <p>Periode: {{ $bulan }}</p>
    </div>
    <table>
        <thead>
            <tr>
                <th>No</th>
                <th>RT</th>
                <th class="text-right">Cash (Rp)</th>
                <th class="text-right">Transfer (Rp)</th>
                <th class="text-right">QRIS (Rp)</th>
                <th class="text-right">Total (Rp)</th>
                <th>Status</th>
            </tr>
        </thead>
        <tbody>
            @foreach($setorans as $i => $s)
            <tr>
                <td>{{ $i + 1 }}</td>
                <td>{{ $s['rt'] }}</td>
                <td class="text-right">{{ number_format($s['total_cash'], 0, ',', '.') }}</td>
                <td class="text-right">{{ number_format($s['total_transfer'], 0, ',', '.') }}</td>
                <td class="text-right">{{ number_format($s['total_qris'], 0, ',', '.') }}</td>
                <td class="text-right"><strong>{{ number_format($s['total_disetor'], 0, ',', '.') }}</strong></td>
                <td>{{ $s['status'] }}</td>
            </tr>
            @endforeach
        </tbody>
    </table>
</body>
</html>