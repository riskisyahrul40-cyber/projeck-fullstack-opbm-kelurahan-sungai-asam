<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <title>Laporan Global Paguyuban</title>
    @include('pdf.laporan_gaya')
</head>
<body>
    @php
        $rupiah = fn ($jumlah) => $jumlah === null ? '—' : 'Rp '.number_format($jumlah, fmod((float) $jumlah, 1.0) === 0.0 ? 0 : 2, ',', '.');
    @endphp
    <table class="kop">
        <tr>
            <td class="logo"><img src="{{ public_path('images/logo-jambi.png') }}" alt="Logo Kota Jambi"></td>
            <td>
                <div class="instansi">OPBM KOTA JAMBI</div>
                <h1>Laporan Global Paguyuban</h1>
                <p>Operator Pengumpul Sampah Berbasis Masyarakat</p>
            </td>
            <td class="logo"></td>
        </tr>
    </table>
    <table class="info">
        <tr><th>Periode</th><td>{{ $summary['bulan_label'] }}</td></tr>
        <tr><th>Cakupan</th><td>{{ $summary['rt_label'] }} · {{ $summary['status_label'] }}</td></tr>
        <tr><th>Dicetak</th><td>{{ now('Asia/Jakarta')->format('d/m/Y H:i') }} WIB</td></tr>
    </table>
    <table class="stats">
        <tr><th>Total RT</th><th>KK / Unit</th><th>Total Warga</th><th>Setoran Diterima</th></tr>
        <tr><td>{{ $summary['total_rt'] }}</td><td>{{ $summary['total_kk'] }}</td><td>{{ $summary['total_warga'] }}</td><td>{{ $rupiah($summary['total_setoran']) }}</td></tr>
    </table>
    <h2>Rincian Setoran per RT</h2>
    <table class="data">
        <thead>
            <tr>
                <th class="nomor" style="width: 5%">No.</th>
                <th style="width: 15%">RT</th><th style="width: 14%">Ketua RT</th>
                <th class="amount" style="width: 14%">Pengajuan</th><th class="amount" style="width: 14%">Diterima</th>
                <th class="amount" style="width: 12%">Selisih</th><th style="width: 13%">Status</th>
                <th style="width: 13%">Waktu Setor</th>
            </tr>
        </thead>
        <tbody>
            @forelse ($summary['rts'] as $rt)
                <tr>
                    <td class="nomor">{{ $loop->iteration }}</td>
                    <td><strong>{{ $rt['nama_rt'] }}</strong></td><td>{{ $rt['ketua'] }}</td>
                    <td class="amount">{{ $rupiah($rt['total_disetor']) }}</td><td class="amount">{{ $rupiah($rt['nominal_diterima']) }}</td>
                    <td class="amount">{{ $rupiah($rt['selisih']) }}</td>
                    <td><strong>{{ $statusLabels[$rt['status']] }}</strong></td><td>{{ $rt['tgl_setor'] ?? '—' }}</td>
                </tr>
            @empty
                <tr><td colspan="8">Tidak ada RT yang sesuai dengan filter laporan.</td></tr>
            @endforelse
        </tbody>
    </table>
    <p class="catatan">Selisih menunjukkan nominal diterima dikurangi nominal pengajuan. Waktu setor ditampilkan dalam WIB.</p>
    @include('pdf.laporan_tanda_tangan')
    <footer class="footer">Laporan Setoran · Paguyuban OPBM Kota Jambi</footer>
</body>
</html>
