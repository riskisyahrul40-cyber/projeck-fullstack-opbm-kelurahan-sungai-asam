<?php

namespace App\Services;

use DOMDocument;
use RuntimeException;
use ZipArchive;

class LogoLaporanSpreadsheet
{
    private const SHEET_NS = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';

    private const REL_NS = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';

    private const TYPE_NS = 'http://schemas.openxmlformats.org/package/2006/content-types';

    public static function tambahkan(string $path, string $logo): void
    {
        $zip = new ZipArchive;
        if ($zip->open($path) !== true) {
            throw new RuntimeException('File laporan tidak bisa dibuka untuk menyimpan logo.');
        }

        try {
            $sheet = self::bacaXml($zip, 'xl/worksheets/sheet1.xml');
            $drawing = $sheet->createElementNS(self::SHEET_NS, 'drawing');
            $drawing->setAttributeNS(self::REL_NS, 'r:id', 'rIdLogo');
            $sheet->documentElement->appendChild($drawing);

            $types = self::bacaXml($zip, '[Content_Types].xml');
            $png = $types->createElementNS(self::TYPE_NS, 'Default');
            $png->setAttribute('Extension', 'png');
            $png->setAttribute('ContentType', 'image/png');
            $types->documentElement->insertBefore($png, $types->documentElement->firstChild);
            $part = $types->createElementNS(self::TYPE_NS, 'Override');
            $part->setAttribute('PartName', '/xl/drawings/drawing1.xml');
            $part->setAttribute('ContentType', 'application/vnd.openxmlformats-officedocument.drawing+xml');
            $types->documentElement->appendChild($part);

            if (! $zip->addFile($logo, 'xl/media/logo-jambi.png')
                || ! $zip->addFromString('[Content_Types].xml', $types->saveXML())
                || ! $zip->addFromString('xl/worksheets/sheet1.xml', $sheet->saveXML())
                || ! $zip->addFromString('xl/worksheets/_rels/sheet1.xml.rels', self::relasi('rIdLogo', 'drawing', '../drawings/drawing1.xml'))
                || ! $zip->addFromString('xl/drawings/_rels/drawing1.xml.rels', self::relasi('rId1', 'image', '../media/logo-jambi.png'))
                || ! $zip->addFromString('xl/drawings/drawing1.xml', self::drawing())) {
                throw new RuntimeException('Logo Kota Jambi tidak bisa disimpan dalam laporan.');
            }
        } finally {
            if (! $zip->close()) {
                throw new RuntimeException('File Excel tidak bisa diselesaikan.');
            }
        }
    }

    private static function bacaXml(ZipArchive $zip, string $entry): DOMDocument
    {
        $xml = $zip->getFromName($entry);
        $dokumen = new DOMDocument;
        if ($xml === false || ! $dokumen->loadXML($xml, LIBXML_NONET)) {
            throw new RuntimeException('Struktur laporan Excel tidak bisa dibaca.');
        }

        return $dokumen;
    }

    private static function relasi(string $id, string $jenis, string $target): string
    {
        return '<?xml version="1.0" encoding="UTF-8"?>'
            .'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
            .'<Relationship Id="'.$id.'" Type="'.self::REL_NS.'/'.$jenis.'" Target="'.$target.'"/>'
            .'</Relationships>';
    }

    private static function drawing(): string
    {
        return <<<'XML'
            <?xml version="1.0" encoding="UTF-8"?>
            <xdr:wsDr xmlns:xdr="http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
              <xdr:oneCellAnchor>
                <xdr:from><xdr:col>0</xdr:col><xdr:colOff>100000</xdr:colOff><xdr:row>0</xdr:row><xdr:rowOff>40000</xdr:rowOff></xdr:from>
                <xdr:ext cx="500000" cy="600000"/>
                <xdr:pic>
                  <xdr:nvPicPr><xdr:cNvPr id="1" name="Logo Kota Jambi" descr="Logo Kota Jambi"/><xdr:cNvPicPr/></xdr:nvPicPr>
                  <xdr:blipFill><a:blip r:embed="rId1"/><a:stretch><a:fillRect/></a:stretch></xdr:blipFill>
                  <xdr:spPr>
                    <a:xfrm><a:off x="100000" y="40000"/><a:ext cx="500000" cy="600000"/></a:xfrm>
                    <a:prstGeom prst="rect"><a:avLst/></a:prstGeom>
                  </xdr:spPr>
                </xdr:pic>
                <xdr:clientData/>
              </xdr:oneCellAnchor>
            </xdr:wsDr>
            XML;
    }
}
