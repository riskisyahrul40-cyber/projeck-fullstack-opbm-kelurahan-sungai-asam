<?php

namespace App\Services;

use Closure;
use OpenSpout\Common\Entity\Row;
use OpenSpout\Common\Entity\Style\Border;
use OpenSpout\Common\Entity\Style\BorderName;
use OpenSpout\Common\Entity\Style\BorderPart;
use OpenSpout\Common\Entity\Style\BorderWidth;
use OpenSpout\Common\Entity\Style\CellAlignment;
use OpenSpout\Common\Entity\Style\CellVerticalAlignment;
use OpenSpout\Common\Entity\Style\Style;
use OpenSpout\Writer\XLSX\Options;
use OpenSpout\Writer\XLSX\Options\PageOrientation;
use OpenSpout\Writer\XLSX\Options\PageSetup;
use OpenSpout\Writer\XLSX\Options\PaperSize;
use OpenSpout\Writer\XLSX\Writer;
use Symfony\Component\HttpFoundation\BinaryFileResponse;
use Throwable;

class LaporanSpreadsheet
{
    private int $nomor = 0;

    private Style $teks;

    private Style $tabel;

    private function __construct(private Writer $writer, private Options $options, private int $kolom)
    {
        $this->teks = (new Style)->withFontName('Calibri')->withFontSize(11)->withFontColor('17352C');
        $garis = new Border(...array_map(
            fn (BorderName $sisi) => new BorderPart($sisi, '97ACA1', BorderWidth::THIN),
            BorderName::cases(),
        ));
        $this->tabel = $this->teks->withBorder($garis)->withShouldWrapText(true)->withCellVerticalAlignment(CellVerticalAlignment::CENTER);
    }

    /**
     * @param  array<string, string>  $metadata
     * @param  list<int>  $lebar
     * @param  Closure(self): void  $isi
     * @param  array{mengetahui: string, nama_mengetahui: ?string, penyusun: string, nama_penyusun: ?string}  $tandaTangan
     */
    public static function unduh(string $namaFile, string $judul, string $unit, array $metadata, array $lebar, Closure $isi, array $tandaTangan, bool $logo = false): BinaryFileResponse
    {
        $path = tempnam(sys_get_temp_dir(), 'opbm-laporan-');
        abort_unless($path, 500);

        try {
            $options = new Options(pageSetup: new PageSetup(
                count($lebar) > 5 ? PageOrientation::LANDSCAPE : PageOrientation::PORTRAIT,
                PaperSize::A4,
                fitToWidth: 1,
            ));
            $writer = new Writer($options);
            $writer->openToFile($path);
            $sheet = $writer->getCurrentSheet();
            $sheet->setName('Laporan');
            foreach ($lebar as $kolom => $ukuran) {
                $sheet->setColumnWidth($ukuran, $kolom + 1);
            }

            $laporan = new self($writer, $options, count($lebar));
            $laporan->kop($judul, $unit, $metadata, $logo);
            $isi($laporan);
            $laporan->tandaTangan($tandaTangan);
            $writer->close();

            if ($logo) {
                LogoLaporanSpreadsheet::tambahkan($path, public_path('images/logo-jambi.png'));
            }
        } catch (Throwable $error) {
            unlink($path);

            throw $error;
        }

        return response()->download($path, $namaFile, [
            'Content-Type' => 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            'Cache-Control' => 'private, no-store',
        ])->deleteFileAfterSend();
    }

    /**
     * @param  list<string|int|float|null>  $nilai
     * @param  list<int>  $kolomRupiah  Indeks kolom berbasis nol.
     */
    public function baris(array $nilai, string $jenis = 'data', array $kolomRupiah = []): void
    {
        if ($jenis === 'jeda') {
            $this->tulis(["\u{00A0}"], $this->teks, 7);

            return;
        }

        $gaya = match ($jenis) {
            'kepala' => $this->tabel->withFontBold(true)->withFontColor('FFFFFF')->withBackgroundColor('065F46'),
            'bagian', 'jumlah' => $this->tabel->withFontBold(true)->withFontColor('065F46')->withBackgroundColor('DCFCE7'),
            default => $this->tabel->withBackgroundColor($this->nomor % 2 === 0 ? 'F2F8F4' : 'FFFFFF'),
        };

        $nilai = array_pad($nilai, $this->kolom, '');
        $gayaRupiah = $gaya->withFormat('"Rp" #,##0.00;("Rp" #,##0.00);"Rp" 0.00');
        $gayaKolom = array_map(fn (int $index) => in_array($index, $kolomRupiah, true) ? $gayaRupiah : $gaya, array_keys($nilai));
        $nilai = array_map(fn ($isi) => $isi ?? '', $nilai);
        $this->writer->addRow(Row::fromValuesWithStyles($nilai, $gayaKolom, $jenis === 'data' ? 30 : 24));
        $this->nomor++;
    }

    /** @param array<string, string> $metadata */
    private function kop(string $judul, string $unit, array $metadata, bool $logo): void
    {
        $sisiAwal = $logo ? 1 : 0;
        $sisiAkhir = $this->kolom - 1;
        if ($logo) {
            $this->options->mergeCells(0, 1, 0, 3);
        }

        foreach ([
            ['OPBM KOTA JAMBI', 21, $this->teks->withFontBold(true)->withFontColor('065F46')->withFontSize(14)],
            [$judul, 22, $this->teks->withFontBold(true)->withFontSize(15)],
            [$unit, 18, $this->teks],
        ] as [$teks, $tinggi, $gaya]) {
            $this->options->mergeCells($sisiAwal, $this->nomor + 1, $sisiAkhir, $this->nomor + 1);
            $this->tulis($logo ? ['', $teks] : [$teks], $gaya, $tinggi);
        }

        foreach ($metadata + ['Dicetak' => now('Asia/Jakarta')->format('d/m/Y H:i').' WIB'] as $label => $nilai) {
            $this->options->mergeCells(1, $this->nomor + 1, $sisiAkhir, $this->nomor + 1);
            $this->tulis([$label, $nilai], $this->teks);
        }

        $this->baris([], 'jeda');
    }

    /** @param array{mengetahui: string, nama_mengetahui: ?string, penyusun: string, nama_penyusun: ?string} $tandaTangan */
    private function tandaTangan(array $tandaTangan): void
    {
        $this->baris([], 'jeda');
        $tengah = intdiv($this->kolom, 2);
        $gaya = $this->teks->withCellAlignment(CellAlignment::CENTER)->withShouldWrapText(true);
        $garisNama = $gaya->withFontBold(true)->withBorder(new Border(new BorderPart(BorderName::TOP, '97ACA1', BorderWidth::THIN)));
        foreach ([
            ['Mengetahui,', 'Kota Jambi, '.now('Asia/Jakarta')->locale('id')->translatedFormat('j F Y'), 20, $gaya],
            [$tandaTangan['mengetahui'], $tandaTangan['penyusun'], 20, $gaya],
            ["\u{00A0}", '', 56, $gaya],
            [$tandaTangan['nama_mengetahui'] ?? '(Nama Terang)', $tandaTangan['nama_penyusun'] ?? '(Nama Terang)', 23, $garisNama],
        ] as [$kiri, $kanan, $tinggi, $style]) {
            $row = $this->nomor + 1;
            $this->options->mergeCells(0, $row, $tengah - 1, $row);
            $this->options->mergeCells($tengah, $row, $this->kolom - 1, $row);
            $nilai = array_fill(0, $this->kolom, '');
            $nilai[0] = $kiri;
            $nilai[$tengah] = $kanan;
            $this->tulis($nilai, $style, $tinggi);
        }
    }

    /** @param list<string> $nilai */
    private function tulis(array $nilai, Style $gaya, float $tinggi = 18): void
    {
        $this->writer->addRow(Row::fromValuesWithStyle($nilai, $gaya, $tinggi));
        $this->nomor++;
    }
}
