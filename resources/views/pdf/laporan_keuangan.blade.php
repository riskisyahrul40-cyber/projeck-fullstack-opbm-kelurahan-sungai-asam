<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <title>Laporan Keuangan RT</title>
    @include('pdf.laporan_gaya')
</head>
<body>
    @php
        $rupiah = fn ($jumlah) => 'Rp '.number_format($jumlah, fmod((float) $jumlah, 1.0) === 0.0 ? 0 : 2, ',', '.');
    @endphp
    <table class="kop">
        <tr><td>
            <div class="instansi">OPBM KOTA JAMBI</div>
            <h1>Laporan Keuangan RT</h1>
            <p>{{ $data['rt'] }} · Operator Pengumpul Sampah Berbasis Masyarakat</p>
        </td></tr>
    </table>
    <table class="info">
        <tr><th>Periode</th><td>{{ $data['bulan_label'] }}</td></tr>
        <tr><th>Jenis Iuran</th><td>{{ $jenisLabel }}</td></tr>
        <tr><th>Dicetak</th><td>{{ now('Asia/Jakarta')->format('d/m/Y H:i') }} WIB</td></tr>
    </table>
    <table class="stats">
        <tr><th>Pendapatan</th><th>Pengeluaran</th><th>Saldo Periode</th><th>Tunggakan Iuran</th></tr>
        <tr><td>{{ $rupiah($data['total_pemasukan']) }}</td><td>{{ $rupiah($data['total_pengeluaran']) }}</td><td>{{ $rupiah($data['saldo']) }}</td><td>{{ $rupiah($data['total_tunggakan']) }}</td></tr>
    </table>
    <h2>Rincian Keuangan</h2>
    <table class="data">
        <thead>
            <tr>
                <th class="nomor" style="width: 6%">No.</th>
                <th style="width: 42%">Uraian</th>
                <th class="nomor" style="width: 9%">Ref.</th>
                <th class="amount" style="width: 21%">{{ $data['bulan_label'] }}</th>
                <th class="amount" style="width: 22%">{{ $data['bulan_lalu_label'] }}</th>
            </tr>
        </thead>
        <tbody>
            @foreach ($rincian as [$jenis, $nilai])
                @if ($jenis === 'bagian')
                    <tr class="bagian"><td colspan="5">{{ $nilai[1] }}</td></tr>
                @else
                    <tr class="{{ $jenis }}">
                        <td class="nomor">{{ $nilai[0] }}</td>
                        <td>{{ $nilai[1] }}</td>
                        <td class="nomor">{{ $nilai[2] }}</td>
                        <td class="amount">{{ $rupiah($nilai[3]) }}</td>
                        <td class="amount">{{ $rupiah($nilai[4]) }}</td>
                    </tr>
                @endif
            @endforeach
        </tbody>
    </table>
    @include('pdf.laporan_tanda_tangan')
    <footer class="footer">Laporan Keuangan · {{ $data['rt'] }} · OPBM Kota Jambi</footer>
</body>
</html>
