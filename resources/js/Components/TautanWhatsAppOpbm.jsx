const pesan = 'Halo, Pak Ketua RT 15. Saya warga Sungai Asam RT 15 dan ingin membuat akun OPBM. Mohon bantuan untuk mendaftarkan NIK saya. Bagaimana cara verifikasi data saya? Terima kasih.';

export default function TautanWhatsAppOpbm({ nomor, className = '' }) {
    if (!nomor) return null;

    return (
        <a
            href={`https://wa.me/${nomor}?text=${encodeURIComponent(pesan)}`}
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex min-h-11 items-center justify-center rounded-full border border-emerald-700/20 bg-white px-4 py-2 text-center text-sm font-semibold text-emerald-800 hover:bg-emerald-50 ${className}`}
        >
            Minta Pendaftaran via WhatsApp
        </a>
    );
}
