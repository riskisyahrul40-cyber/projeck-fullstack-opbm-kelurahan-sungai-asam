<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <title>Kuitansi OPBM</title>
    <style>
        @page { margin: 30pt; }
        body { font-family: "DejaVu Sans", sans-serif; font-size: 10pt; color: #17352c; }
        .header { border-bottom: 2pt solid #047857; padding: 0 0 13pt; margin-bottom: 16pt; }
        h1 { margin: 0 0 4pt; font-size: 21pt; }
        p { margin: 4pt 0; }
        .reference { color: #436158; font-size: 8.5pt; word-wrap: break-word; }
        table { width: 100%; border-collapse: collapse; margin: 15pt 0; }
        th, td { border-bottom: 1pt solid #dcece4; padding: 8pt 0; text-align: left; vertical-align: top; }
        th { width: 36%; color: #436158; font-weight: normal; }
        .paid { background: #e6f6ed; padding: 12pt; margin-top: 17pt; }
        .amount { font-size: 20pt; font-weight: bold; color: #065f46; margin-top: 4pt; }
        .footer { margin-top: 17pt; color: #436158; font-size: 8.5pt; }
    </style>
</head>
<body>
    <div class="header">
        <p><strong>OPBM</strong> &nbsp;{{ $iuran->keluarga->rt?->nama_rt }}</p>
        <h1>Kuitansi Pembayaran</h1>
        <p class="reference">Nomor {{ 'OPBM-'.strtoupper($iuran->id) }}</p>
    </div>

    <table>
        <tr><th>Nama keluarga / usaha</th><td>{{ $iuran->keluarga->nama_kk }}</td></tr>
        <tr><th>Tagihan</th><td>{{ $iuran->namaLengkap() }}</td></tr>
        <tr><th>Periode</th><td>{{ $iuran->bulan->locale('id')->translatedFormat('F Y') }}</td></tr>
        <tr>
            <th>{{ !$iuran->tgl_bayar && $iuran->tgl_verifikasi ? 'Waktu konfirmasi' : 'Waktu pembayaran' }}</th>
            <td>{{ $iuran->waktuPembayaran()?->locale('id')->translatedFormat('j F Y, H:i:s') ?? 'Tidak tercatat' }}{{ $iuran->waktuPembayaran() ? ' WIB' : '' }}</td>
        </tr>
        <tr><th>Metode pembayaran</th><td>{{ $iuran->metode ?? ($iuran->payment_type ? strtoupper(str_replace('_', ' ', $iuran->payment_type)) : 'Tidak tercatat') }}</td></tr>
    </table>

    <div class="paid">
        <strong>Total dibayar · LUNAS</strong>
        <div class="amount">Rp {{ number_format((float) $iuran->jumlah, fmod((float) $iuran->jumlah, 1) === 0.0 ? 0 : 2, ',', '.') }}</div>
    </div>

    <p class="footer">Kuitansi ini diterbitkan oleh OPBM berdasarkan pembayaran yang tercatat lunas.</p>
</body>
</html>
