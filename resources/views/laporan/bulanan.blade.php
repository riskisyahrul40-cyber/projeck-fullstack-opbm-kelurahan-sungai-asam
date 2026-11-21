<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Laporan Bulanan OPBM</title>
    <style>
        @page {
            margin-top: 3cm;
            margin-bottom: 4cm;
            margin-left: 3cm;
            margin-right: 4cm;
        }

        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
            font-family: 'DejaVu Sans', Arial, sans-serif;
            font-size: 11px;
            color: #000;
            line-height: 1.5;
        }

        /* ═══ KOP SURAT ═══ */
        .kop {
            width: 100%;
            border-bottom: 3px double #000;
            padding-bottom: 8px;
            margin-bottom: 15px;
        }
        .kop table {
            width: 100%;
            border-collapse: collapse;
        }
        .kop td {
            border: none;
            padding: 0;
            vertical-align: middle;
        }
        .kop .logo-cell {
            width: 90px;
            text-align: center;
        }
        .kop .logo-cell img {
            width: 80px;
            height: auto;
        }
        .kop .text-cell {
            text-align: center;
            padding-right: 90px;
        }
        .kop .pemda {
            font-size: 14px;
            font-weight: bold;
            letter-spacing: 1px;
            color: #000;
        }
        .kop .dinas {
            font-size: 16px;
            font-weight: bold;
            letter-spacing: 1px;
            color: #000;
            margin-top: 2px;
        }
        .kop .opbm {
            font-size: 13px;
            font-weight: bold;
            color: #000;
            margin-top: 2px;
        }
        .kop .alamat {
            font-size: 10px;
            color: #333;
            margin-top: 3px;
            font-style: italic;
        }

        /* ═══ INFO SURAT ═══ */
        .info-surat {
            width: 100%;
            margin-bottom: 20px;
        }
        .info-surat table {
            width: 100%;
            border-collapse: collapse;
        }
        .info-surat td {
            border: none;
            padding: 2px 0;
            vertical-align: top;
            font-size: 11px;
        }
        .info-surat .label {
            width: 90px;
        }
        .info-surat .titik {
            width: 10px;
        }
        .info-surat .tanggal {
            text-align: right;
            width: 40%;
        }

        /* ═══ TUJUAN SURAT ═══ */
        .tujuan {
            margin-bottom: 15px;
            font-size: 11px;
        }
        .tujuan p {
            margin: 0;
            line-height: 1.6;
        }

        /* ═══ PEMBUKAAN ═══ */
        .pembuka {
            margin-bottom: 15px;
            font-size: 11px;
            text-align: justify;
            line-height: 1.7;
        }

        /* ═══ SECTION ═══ */
        .section {
            margin-bottom: 15px;
        }
        .section-title {
            font-size: 11px;
            font-weight: bold;
            color: #000;
            margin-bottom: 6px;
            text-transform: uppercase;
        }
        .section-subtitle {
            font-size: 11px;
            font-weight: bold;
            color: #000;
            margin: 10px 0 4px;
        }

        /* ═══ TABLE ═══ */
        table.data {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 10px;
        }
        table.data th {
            background: #e5e5e5;
            padding: 6px 5px;
            text-align: center;
            border: 1px solid #000;
            font-size: 10px;
            font-weight: bold;
            color: #000;
        }
        table.data td {
            padding: 5px;
            border: 1px solid #333;
            font-size: 10px;
            color: #000;
            vertical-align: top;
        }
        table.data tr:nth-child(even) td {
            background: #f9f9f9;
        }
        table.data .text-right { text-align: right; }
        table.data .text-center { text-align: center; }
        table.data .text-bold { font-weight: bold; }
        table.data tfoot td {
            background: #e5e5e5;
            font-weight: bold;
        }

        /* ═══ RINGKASAN INFO (label:value) ═══ */
        table.ringkasan {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 10px;
        }
        table.ringkasan td {
            border: 1px solid #333;
            padding: 6px 8px;
            font-size: 10px;
            vertical-align: top;
        }
        table.ringkasan td.label {
            background: #f0f0f0;
            width: 60%;
            color: #333;
        }
        table.ringkasan td.value {
            text-align: right;
            font-weight: bold;
            width: 40%;
            color: #000;
        }

        /* ═══ BADGE ═══ */
        .badge {
            font-size: 9px;
            font-weight: bold;
            color: #000;
        }

        /* ═══ PENUTUP ═══ */
        .penutup {
            margin-top: 20px;
            font-size: 11px;
            line-height: 1.7;
        }

        /* ═══ TANDA TANGAN ═══ */
        .ttd {
            margin-top: 30px;
            width: 100%;
        }
        .ttd .kanan {
            width: 45%;
            text-align: center;
            margin-left: auto;
            float: right;
        }
        .ttd .tempat-tgl {
            font-size: 11px;
            color: #000;
            margin-bottom: 4px;
        }
        .ttd .jabatan {
            font-size: 11px;
            color: #000;
            margin-bottom: 4px;
        }
        .ttd .space {
            height: 60px;
        }
        .ttd .nama {
            font-size: 11px;
            font-weight: bold;
            color: #000;
            text-decoration: underline;
        }
        .ttd .nik {
            font-size: 10px;
            color: #000;
        }

        .clearfix::after {
            content: "";
            display: table;
            clear: both;
        }
    </style>
</head>
<body>

    {{-- ═══ KOP SURAT ═══ --}}
    <div class="kop">
        <table>
            <tr>
                @if(file_exists(public_path('images/logo-jambi.png')))
                    <td class="logo-cell">
                        <img src="{{ public_path('images/logo-jambi.png') }}" alt="Logo">
                    </td>
                @endif
                <td class="text-cell">
                    <div class="pemda">PEMERINTAH KOTA JAMBI</div>
                    <div class="dinas">DINAS LINGKUNGAN HIDUP</div>
                    <div class="opbm">OPERATOR PENGUMPUL SAMPAH BERBASIS MASYARAKAT (OPBM)</div>
                    <div class="alamat">
                        {{ $pengaturan->nama_rt }}@if($pengaturan->nama_rw) / {{ $pengaturan->nama_rw }}@endif
                        @if($pengaturan->alamat_sekretariat) — {{ $pengaturan->alamat_sekretariat }}@endif
                    </div>
                </td>
            </tr>
        </table>
    </div>

    {{-- ═══ INFO SURAT ═══ --}}
    <div class="info-surat">
        <table>
            <tr>
                <td class="label">Nomor</td>
                <td class="titik">:</td>
                <td>{{ str_pad(now()->format('m'), 2, '0', STR_PAD_LEFT) }}/OPBM/{{ $pengaturan->nama_rt }}/{{ now()->format('Y') }}</td>
                <td class="tanggal">Jambi, {{ now()->translatedFormat('d F Y') }}</td>
            </tr>
            <tr>
                <td class="label">Lampiran</td>
                <td class="titik">:</td>
                <td>-</td>
                <td></td>
            </tr>
            <tr>
                <td class="label">Perihal</td>
                <td class="titik">:</td>
                <td><strong>Laporan Bulanan OPBM — {{ $bulan_label }}</strong></td>
                <td></td>
            </tr>
        </table>
    </div>

    {{-- ═══ TUJUAN ═══ --}}
    <div class="tujuan">
        <p>Kepada:</p>
        <p>Yth. <strong>Seluruh Warga {{ $pengaturan->nama_rt }}@if($pengaturan->nama_rw) / {{ $pengaturan->nama_rw }}@endif</strong></p>
        <p>di- Tempat</p>
    </div>

    {{-- ═══ PEMBUKAAN ═══ --}}
    <div class="pembuka">
        <p>Dengan hormat,</p>
        <br>
        <p>
            Sehubungan telah dilaksanakannya pengelolaan sampah dan iuran bulanan OPBM
            di {{ $pengaturan->nama_rt }}@if($pengaturan->nama_rw) / {{ $pengaturan->nama_rw }}@endif
            untuk periode <strong>{{ $bulan_label }}</strong>, maka dengan ini kami sampaikan laporan sebagai berikut:
        </p>
    </div>

    {{-- ═══ A. RINGKASAN UMUM ═══ --}}
    <div class="section">
        <div class="section-title">A. Ringkasan Umum</div>
        <table class="ringkasan">
            <tr>
                <td class="label">Total KK Aktif</td>
                <td class="value">{{ \App\Models\Keluarga::where('status', 'AKTIF')->count() }} KK</td>
            </tr>
            <tr>
                <td class="label">Total Warga</td>
                <td class="value">{{ \App\Models\AnggotaKeluarga::where('status', 'AKTIF')->count() }} orang</td>
            </tr>
            <tr>
                <td class="label">Akun Warga Terdaftar</td>
                <td class="value">{{ \App\Models\User::where('role', 'warga')->count() }} akun</td>
            </tr>
        </table>
    </div>

    {{-- ═══ B. RINGKASAN PER KATEGORI ═══ --}}
    <div class="section">
        <div class="section-title">B. Ringkasan Per Kategori Pembayaran</div>

        @php
            $kategoriLabels = [
                'IURAN_SAMPAH' => 'Iuran Sampah',
                'SUMBANGAN' => 'Sumbangan',
                'DENDA' => 'Denda',
                'KEGIATAN_RT' => 'Kegiatan RT',
                'KEBERSIHAN' => 'Kebersihan',
            ];
            $totalSemua = 0;
            $totalTransaksi = 0;
        @endphp

        <table class="data">
            <thead>
                <tr>
                    <th style="width: 30px;">No</th>
                    <th>Kategori</th>
                    <th style="width: 110px;">Total (Rp)</th>
                    <th style="width: 80px;">Transaksi</th>
                </tr>
            </thead>
            <tbody>
                @foreach($kategoriLabels as $key => $label)
                    @php
                        $data = $per_kategori[$key] ?? ['total' => 0, 'jumlah' => 0];
                        $totalSemua += $data['total'];
                        $totalTransaksi += $data['jumlah'];
                    @endphp
                    <tr>
                        <td class="text-center">{{ $loop->iteration }}</td>
                        <td>{{ $label }}</td>
                        <td class="text-right">{{ number_format($data['total'], 0, ',', '.') }}</td>
                        <td class="text-center">{{ $data['jumlah'] }}x</td>
                    </tr>
                @endforeach
            </tbody>
            <tfoot>
                <tr>
                    <td colspan="2" class="text-center">TOTAL</td>
                    <td class="text-right">{{ number_format($totalSemua, 0, ',', '.') }}</td>
                    <td class="text-center">{{ $totalTransaksi }}x</td>
                </tr>
            </tfoot>
        </table>
    </div>

    {{-- ═══ C. RINGKASAN IURAN SAMPAH ═══ --}}
    <div class="section">
        <div class="section-title">C. Ringkasan Iuran Sampah</div>

        <table class="ringkasan">
            <tr>
                <td class="label">Target Iuran Sampah</td>
                <td class="value">Rp {{ number_format($iuran_stats['total_target'], 0, ',', '.') }}</td>
            </tr>
            <tr>
                <td class="label">Total Terkumpul</td>
                <td class="value">Rp {{ number_format($iuran_stats['total_lunas'], 0, ',', '.') }}</td>
            </tr>
            <tr>
                <td class="label">Jumlah KK Sudah Bayar</td>
                <td class="value">{{ $iuran_stats['jumlah_lunas'] }} KK</td>
            </tr>
            <tr>
                <td class="label">Jumlah KK Belum Bayar</td>
                <td class="value">{{ $iuran_stats['jumlah_belum'] }} KK</td>
            </tr>
        </table>

        <div class="section-subtitle">Rincian Metode Pembayaran:</div>
        <table class="data">
            <thead>
                <tr>
                    <th>Metode Pembayaran</th>
                    <th style="width: 150px;">Total (Rp)</th>
                </tr>
            </thead>
            <tbody>
                <tr>
                    <td>Cash (Tunai)</td>
                    <td class="text-right">{{ number_format($per_metode['CASH'], 0, ',', '.') }}</td>
                </tr>
                <tr>
                    <td>Transfer Bank</td>
                    <td class="text-right">{{ number_format($per_metode['TRANSFER'], 0, ',', '.') }}</td>
                </tr>
                <tr>
                    <td>QRIS</td>
                    <td class="text-right">{{ number_format($per_metode['QRIS'], 0, ',', '.') }}</td>
                </tr>
            </tbody>
        </table>
    </div>

    {{-- ═══ D. DETAIL PER KATEGORI ═══ --}}
    <div class="section">
        <div class="section-title">D. Detail Per Kategori</div>

        @php $adaData = false; @endphp

        @foreach($kategoriLabels as $key => $label)
            @php
                $items = $detail_per_kategori[$key] ?? [];
            @endphp

            @if(count($items) > 0)
                @php $adaData = true; @endphp

                <div class="section-subtitle">D.{{ $loop->iteration }}. {{ $label }}</div>
                <table class="data">
                    <thead>
                        <tr>
                            <th style="width: 25px;">No</th>
                            <th>Nama KK</th>
                            <th style="width: 100px;">NIK</th>
                            <th>Judul / Keterangan</th>
                            <th style="width: 75px;">Jumlah (Rp)</th>
                            <th style="width: 65px;">Status</th>
                            <th style="width: 55px;">Metode</th>
                            <th style="width: 55px;">Tgl</th>
                        </tr>
                    </thead>
                    <tbody>
                        @foreach($items as $i => $item)
                            <tr>
                                <td class="text-center">{{ $i + 1 }}</td>
                                <td class="text-bold">{{ $item['nama_kk'] }}</td>
                                <td>{{ $item['nik_kk'] }}</td>
                                <td>{{ $item['judul'] ?? '-' }}</td>
                                <td class="text-right">{{ number_format($item['jumlah'], 0, ',', '.') }}</td>
                                <td class="text-center">{{ $item['status'] }}</td>
                                <td class="text-center">{{ $item['metode'] ?? '-' }}</td>
                                <td class="text-center">{{ $item['tgl_bayar'] ?? '-' }}</td>
                            </tr>
                        @endforeach
                    </tbody>
                </table>
            @endif
        @endforeach

        @if(!$adaData)
            <p style="font-size: 10px; font-style: italic; color: #666;">Tidak ada data untuk periode ini.</p>
        @endif
    </div>

    {{-- ═══ E. SETORAN SAMPAH ═══ --}}
    <div class="section">
        <div class="section-title">E. Ringkasan Setoran Sampah</div>

        <table class="ringkasan">
            <tr>
                <td class="label">Total Setoran</td>
                <td class="value">{{ $setoran_stats['total_setoran'] }}x</td>
            </tr>
            <tr>
                <td class="label">Total Berat Sampah</td>
                <td class="value">{{ $setoran_stats['total_kg'] }} kg</td>
            </tr>
            <tr>
                <td class="label">Total Poin Terkumpul</td>
                <td class="value">{{ $setoran_stats['total_poin'] }} poin</td>
            </tr>
        </table>

        @if($setoran_stats['total_setoran'] > 0)
            <div class="section-subtitle">Rincian per Jenis Sampah:</div>
            <table class="data">
                <thead>
                    <tr>
                        <th>Jenis Sampah</th>
                        <th style="width: 100px;">Setoran</th>
                        <th style="width: 100px;">Berat</th>
                        <th style="width: 80px;">Poin</th>
                    </tr>
                </thead>
                <tbody>
                    @foreach($per_jenis as $jenis => $data)
                        <tr>
                            <td>{{ $jenis }}</td>
                            <td class="text-center">{{ $data['jumlah'] }}x</td>
                            <td class="text-right">{{ $data['kg'] }} kg</td>
                            <td class="text-right">{{ $data['poin'] }}</td>
                        </tr>
                    @endforeach
                </tbody>
            </table>
        @endif
    </div>

    {{-- ═══ F. KK BELUM BAYAR ═══ --}}
    @if(count($belum_bayar) > 0)
        <div class="section">
            <div class="section-title">F. Daftar KK Belum Bayar Iuran Sampah</div>
            <table class="data">
                <thead>
                    <tr>
                        <th style="width: 30px;">No</th>
                        <th>Nama KK</th>
                        <th style="width: 110px;">NIK</th>
                        <th style="width: 90px;">Jumlah (Rp)</th>
                        <th style="width: 80px;">Status</th>
                    </tr>
                </thead>
                <tbody>
                    @foreach($belum_bayar as $i => $k)
                        <tr>
                            <td class="text-center">{{ $i + 1 }}</td>
                            <td class="text-bold">{{ $k['nama_kk'] }}</td>
                            <td>{{ $k['nik_kk'] }}</td>
                            <td class="text-right">{{ number_format($k['jumlah'], 0, ',', '.') }}</td>
                            <td class="text-center">{{ $k['status'] }}</td>
                        </tr>
                    @endforeach
                </tbody>
            </table>
        </div>
    @endif

    {{-- ═══ G. TOP PENYETOR ═══ --}}
    @if(count($top_penyetor) > 0)
        <div class="section">
            <div class="section-title">G. Top 5 Penyetor Sampah</div>
            <table class="data">
                <thead>
                    <tr>
                        <th style="width: 35px;">Rank</th>
                        <th>Nama Penyetor</th>
                        <th>Keluarga</th>
                        <th style="width: 70px;">Setoran</th>
                        <th style="width: 70px;">Berat</th>
                        <th style="width: 60px;">Poin</th>
                    </tr>
                </thead>
                <tbody>
                    @foreach($top_penyetor as $i => $p)
                        <tr>
                            <td class="text-center text-bold">{{ $i + 1 }}</td>
                            <td class="text-bold">{{ $p['nama'] }}</td>
                            <td>{{ $p['nama_kk'] }}</td>
                            <td class="text-center">{{ $p['jumlah_setoran'] }}x</td>
                            <td class="text-right">{{ $p['total_kg'] }} kg</td>
                            <td class="text-right text-bold">{{ $p['total_poin'] }}</td>
                        </tr>
                    @endforeach
                </tbody>
            </table>
        </div>
    @endif

    {{-- ═══ PENUTUP ═══ --}}
    <div class="penutup">
        <p>
            Demikian laporan ini kami sampaikan. Atas perhatian dan kerja sama
            seluruh warga, kami ucapkan terima kasih.
        </p>
    </div>

    {{-- ═══ TANDA TANGAN ═══ --}}
    <div class="ttd clearfix">
        <div class="kanan">
            <div class="tempat-tgl">Jambi, {{ now()->translatedFormat('d F Y') }}</div>
            <div class="jabatan">Bendahara {{ $pengaturan->nama_rt }}@if($pengaturan->nama_rw) / {{ $pengaturan->nama_rw }}@endif</div>
            <div class="space"></div>
            <div class="nama">{{ auth()->user()->nama ?? 'Bendahara RT' }}</div>
            <div class="nik">NIK. {{ auth()->user()?->anggota?->nik ?? '..............................' }}</div>
        </div>
    </div>

</body>
</html>