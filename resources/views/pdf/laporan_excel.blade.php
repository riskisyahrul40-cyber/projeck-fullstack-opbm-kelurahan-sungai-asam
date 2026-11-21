<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
<head>
    <meta http-equiv="Content-Type" content="text/html; charset=UTF-8">
    <title>Laporan Keuangan</title>
    <style>
        body { font-family: Arial, sans-serif; font-size: 11pt; }
        .header { text-align: center; margin-bottom: 20px; }
        .header h1 { font-size: 14pt; margin: 0; text-transform: uppercase; }
        .header h2 { font-size: 16pt; margin: 3px 0; text-transform: uppercase; font-weight: bold; }
        .header h3 { font-size: 12pt; margin: 15px 0 0 0; text-transform: uppercase; }
        .header p { font-size: 11pt; margin: 2px 0; }
        
        table { width: 100%; border-collapse: collapse; margin-top: 10px; }
        th, td { border: 1px solid #000; padding: 5px; }
        th { background-color: #f3f3f3; text-align: center; font-weight: bold; }
        
        .text-center { text-align: center; }
        .text-right { text-align: right; }
        .font-bold { font-weight: bold; }
        .indent { padding-left: 15px; }
        .bg-gray { background-color: #f9f9f9; }
    </style>
</head>
<body>

    <div class="header">
        <h1>PEMERINTAH PROVINSI JAMBI</h1>
        <h2>SUNGAI ASAM RT 15</h2>
        <h3>LAPORAN KEUANGAN RT</h3>
        <p>PERIODE: {{ strtoupper($data['bulan_label']) }}</p>
    </div>

    <table>
        <thead>
            <tr>
                <th width="5%">NO</th>
                <th width="45%">URAIAN</th>
                <th width="10%">REF</th>
                <th width="20%">TAHUN INI</th>
                <th width="20%">TAHUN LALU</th>
            </tr>
        </thead>
        <tbody>
            <!-- A. PENDAPATAN -->
            <tr class="bg-gray">
                <td class="text-center font-bold">A.</td>
                <td colspan="4" class="font-bold">PENDAPATAN RT</td>
            </tr>
            
            @php $no = 1; @endphp
            @foreach($data['pemasukan'] as $p)
                @php 
                    $lalu = $data['pemasukan_lalu']->firstWhere('jenis', $p->jenis); 
                    $label = str_replace('_', ' ', $p->jenis);
                @endphp
                <tr>
                    <td class="text-center">{{ $no++ }}</td>
                    <td class="indent">{{ $label }}</td>
                    <td class="text-center">4.1</td>
                    <td class="text-right">Rp {{ number_format($p->total, 2, ',', '.') }}</td>
                    <td class="text-right">Rp {{ number_format($lalu->total ?? 0, 2, ',', '.') }}</td>
                </tr>
            @endforeach

            <!-- Tambahan Baris Kas Masuk Manual -->
            @if(isset($data['kas_masuk']) && $data['kas_masuk'] > 0)
            <tr>
                <td class="text-center">{{ $no++ }}</td>
                <td class="indent">Kas Masuk Manual</td>
                <td class="text-center">4.2</td>
                <td class="text-right">Rp {{ number_format($data['kas_masuk'], 2, ',', '.') }}</td>
                <td class="text-right">Rp 0,00</td>
            </tr>
            @endif

            <tr class="bg-gray">
                <td></td>
                <td class="text-right font-bold">JUMLAH PENDAPATAN</td>
                <td></td>
                <td class="text-right font-bold">Rp {{ number_format($data['total_pemasukan'], 2, ',', '.') }}</td>
                <td class="text-right font-bold">Rp {{ number_format($data['total_pemasukan_lalu'], 2, ',', '.') }}</td>
            </tr>

            <!-- B. BELANJA / PENGELUARAN -->
            <tr class="bg-gray">
                <td class="text-center font-bold">B.</td>
                <td colspan="4" class="font-bold">BELANJA / PENGELUARAN</td>
            </tr>
            <tr>
                <td class="text-center">1</td>
                <td class="indent">Setoran ke Paguyuban</td>
                <td class="text-center">5.1</td>
                <td class="text-right">Rp {{ number_format($data['total_setor'], 2, ',', '.') }}</td>
                <td class="text-right">Rp {{ number_format($data['pengeluaran_lalu'] - ($data['kas_keluar'] ?? 0), 2, ',', '.') }}</td>
            </tr>

            <!-- Tambahan Baris Kas Keluar Manual -->
            @if(isset($data['kas_keluar']) && $data['kas_keluar'] > 0)
            <tr>
                <td class="text-center">2</td>
                <td class="indent">Kas Keluar Manual</td>
                <td class="text-center">5.2</td>
                <td class="text-right">Rp {{ number_format($data['kas_keluar'], 2, ',', '.') }}</td>
                <td class="text-right">Rp 0,00</td>
            </tr>
            @endif
            
            <tr class="bg-gray">
                <td></td>
                <td class="text-right font-bold">JUMLAH BELANJA</td>
                <td></td>
                <td class="text-right font-bold">Rp {{ number_format($data['total_pengeluaran'], 2, ',', '.') }}</td>
                <td class="text-right font-bold">Rp {{ number_format($data['pengeluaran_lalu'], 2, ',', '.') }}</td>
            </tr>

            <!-- SISA SALDO -->
            <tr>
                <td colspan="3" class="text-right font-bold">SISA SALDO KAS RT</td>
                <td class="text-right font-bold">Rp {{ number_format($data['saldo'], 2, ',', '.') }}</td>
                <td class="text-right font-bold">Rp {{ number_format($data['saldo_lalu'], 2, ',', '.') }}</td>
            </tr>
        </tbody>
    </table>

    <table style="border: none; margin-top: 30px; width: 100%;">
        <tr style="border: none;">
            <td style="border: none; width: 50%; text-align: center;">
                <p>Mengetahui,<br>Ketua RT</p>
                <br><br><br><br>
                <p style="text-decoration: underline;">( ......................................... )</p>
            </td>
            <td style="border: none; width: 50%; text-align: center;">
                <p>{{ $data['bulan_label'] }}, {{ date('Y') }}<br>Bendahara RT</p>
                <br><br><br><br>
                <p style="text-decoration: underline;">( {{ Auth::user()->nama }} )</p>
            </td>
        </tr>
    </table>

</body>
</html>