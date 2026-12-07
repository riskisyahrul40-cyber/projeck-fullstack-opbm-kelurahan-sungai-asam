<table class="tanda-tangan">
    <tr>
        <td>
            <p>Mengetahui,</p>
            <p><strong>{{ $tandaTangan['mengetahui'] }}</strong></p>
            <div class="ruang-tanda-tangan"></div>
            <div class="nama-tanda-tangan">{{ $tandaTangan['nama_mengetahui'] ?? '(Nama Terang)' }}</div>
        </td>
        <td>
            <p>Kota Jambi, {{ now('Asia/Jakarta')->locale('id')->translatedFormat('j F Y') }}</p>
            <p><strong>{{ $tandaTangan['penyusun'] }}</strong></p>
            <div class="ruang-tanda-tangan"></div>
            <div class="nama-tanda-tangan">{{ $tandaTangan['nama_penyusun'] ?? '(Nama Terang)' }}</div>
        </td>
    </tr>
</table>
