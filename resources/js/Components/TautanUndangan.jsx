import { tombol, tombolRingan } from '@/Components/PanelOperasional';

export default function TautanUndangan({ undangan }) {
    return (
        <div className="flex flex-wrap items-center gap-2">
            <a href={undangan.lihat} target="_blank" rel="noreferrer" className={tombol}>Lihat PDF</a>
            <a href={undangan.unduh} className={tombolRingan}>Unduh</a>
        </div>
    );
}
