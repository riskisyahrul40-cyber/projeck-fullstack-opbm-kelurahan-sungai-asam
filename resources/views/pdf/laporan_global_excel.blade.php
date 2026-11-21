<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
<head>
    <meta http-equiv="Content-Type" content="text/html; charset=utf-8" />
    <style>
        table { border-collapse: collapse; font-family: Arial, sans-serif; font-size: 12px; }
        td, th { border: 1px solid #000; padding: 5px; }
        th { background-color: #f3f3f3; text-align: center; font-weight: bold; }
    </style>
</head>
<body>
    <table>
        <tr>
            <td colspan="6" style="border: none; font-size: 16px; font-weight: bold; text-align: center;">PAGUYUBAN OPBM KOTA JAMBI</td>
        </tr>
        <tr>
            <td colspan="6" style="border: none; font-size: 14px; font-weight: bold; text-align: center;">LAPORAN GLOBAL PAGUYUBAN</td>
        </tr>
        <tr>
            <td colspan="6" style="border: none; text-align: center;">PERIODE: {{ strtoupper($summary['bulan_label']) }}</td>
        </tr>
        <tr><td colspan="6" style="border: none;"></td></tr>
    </table>

    <table>
        <thead>
            <tr>
                <th width="50">NO</th>
                <th width="200">NAMA RT</th>
                <th width="200">KETUA RT</th>
                <th width="150">TOTAL SETORAN</th>
                <th width="100">STATUS</th>
                <th width="150">WAKTU SETOR</th>
            </tr>
        </thead>
        <tbody>
            @php $no = 1; @endphp
            @foreach($summary['rts'] as $rt)
            <tr>
                <td style="text-align: center;">{{ $no++ }}</td>
                <td>{{ $rt['nama_rt'] }}</td>
                <td>{{ $rt['ketua'] }}</td>
                <td style="text-align: right;">{{ number_format($rt['total_disetor'], 0, ',', '.') }}</td>
                <td style="text-align: center;">{{ str_replace('_', ' ', $rt['status']) }}</td>
                <td style="text-align: center;">{{ $rt['tgl_setor'] }}</td>
            </tr>
            @endforeach
        </tbody>
    </table>
</body>
</html>