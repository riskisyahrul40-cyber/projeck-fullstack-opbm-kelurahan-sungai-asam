import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { useState } from 'react';

export default function ForgotPassword() {
    const { flash } = usePage().props;
    const [step, setStep] = useState(flash?.password_baru ? 'success' : 'input');

    const { data, setData, post, processing, errors } = useForm({
        identifier: '',
    });

    const submit = (e) => {
        e.preventDefault();
        post('/forgot-password', {
            onSuccess: (page) => {
                if (page.props.flash?.password_baru) {
                    setStep('success');
                }
            },
        });
    };

    return (
        <>
            <Head title="Lupa Password — OPBM" />

            <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 md:p-8 font-sans">
                
                {/* ═══ CARD CONTAINER (Split Screen) ═══ */}
                <div className="w-full max-w-6xl bg-white rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col lg:flex-row min-h-[700px]">
                    
                    {/* ═══ KIRI: VISUAL & BRANDING ═══ */}
                    <div className="hidden lg:flex lg:w-1/2 relative bg-gradient-to-br from-emerald-800 via-emerald-700 to-teal-900 p-12 flex-col justify-between overflow-hidden">
                        <div className="absolute top-0 right-0 -mt-20 -mr-20 w-80 h-80 bg-emerald-400 rounded-full mix-blend-multiply filter blur-[80px] opacity-40"></div>
                        <div className="absolute bottom-0 left-0 -mb-20 -ml-20 w-80 h-80 bg-teal-400 rounded-full mix-blend-multiply filter blur-[80px] opacity-40"></div>
                        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.2'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")` }}></div>

                        <div className="relative z-10">
                            <div className="w-16 h-16 bg-white/20 backdrop-blur-md rounded-2xl border border-white/30 flex items-center justify-center mb-8 shadow-xl">
                                <span className="text-3xl drop-shadow-md">♻️</span>
                            </div>
                            <h1 className="text-4xl md:text-5xl font-black text-white leading-tight tracking-tight">
                                Jangan Panik,<br/>
                                <span className="text-emerald-300">Akses Bisa Dipulihkan.</span>
                            </h1>
                            <p className="text-emerald-100 mt-4 max-w-md font-medium text-lg">
                                Sistem keamanan OPBM memastikan data Anda tetap aman. Ikuti langkah mudah untuk mengatur ulang kata sandi.
                            </p>
                        </div>

                        <div className="relative z-10 mt-12">
                            <p className="text-emerald-300/80 text-xs font-bold tracking-widest uppercase">
                                Program Pemerintah Kota Jambi
                            </p>
                        </div>
                    </div>

                    {/* ═══ KANAN: KONTEN (Input / Sukses) ═══ */}
                    <div className="w-full lg:w-1/2 p-8 md:p-12 lg:p-16 flex flex-col justify-center bg-white relative">
                        
                        {/* ─── STEP 1: INPUT FORM ─── */}
                        {step === 'input' && (
                            <div className="animate-fade-in w-full max-w-sm mx-auto">
                                <div className="text-center mb-8">
                                    <div className="w-20 h-20 bg-emerald-50 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-4 shadow-inner text-4xl">
                                        🔑
                                    </div>
                                    <h2 className="text-3xl font-black text-slate-800 tracking-tight">Lupa Password?</h2>
                                    <p className="text-slate-500 mt-2 font-medium">
                                        Masukkan NIK atau No HP yang terdaftar. Sistem akan mereset password Anda secara otomatis.
                                    </p>
                                </div>

                                <form onSubmit={submit} className="space-y-5">
                                    <div>
                                        <label className="block text-sm font-bold text-slate-700 mb-2">NIK / No Handphone</label>
                                        <div className="relative">
                                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                                <svg className="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                                            </div>
                                            <input
                                                type="text"
                                                value={data.identifier}
                                                onChange={(e) => setData('identifier', e.target.value)}
                                                placeholder="NIK 16 digit atau No HP"
                                                className="w-full pl-11 pr-4 py-3.5 border-2 border-slate-200 rounded-xl focus:border-emerald-500 focus:ring-0 outline-none transition-colors bg-slate-50 focus:bg-white text-slate-800 font-bold"
                                                autoFocus
                                                required
                                            />
                                        </div>
                                        {errors.identifier && (
                                            <p className="mt-2 text-sm text-red-600 font-bold flex items-center gap-1">
                                                <span>⚠️</span> {errors.identifier}
                                            </p>
                                        )}
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 disabled:opacity-50 text-white py-4 rounded-xl font-black shadow-lg shadow-emerald-500/30 transition-all transform hover:-translate-y-0.5 flex items-center justify-center gap-2"
                                    >
                                        {processing ? (
                                            <>
                                                <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                                                </svg>
                                                Memproses...
                                            </>
                                        ) : (
                                            <>
                                                Lanjutkan Reset
                                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                                                </svg>
                                            </>
                                        )}
                                    </button>
                                </form>

                                <div className="mt-6 p-4 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-3">
                                    <span className="text-xl">💡</span>
                                    <p className="text-xs text-amber-800 font-medium leading-relaxed">
                                        <strong>Info:</strong> Jika NIK/No HP tidak terdaftar, silakan hubungi Bendahara RT Anda.
                                    </p>
                                </div>

                                <div className="mt-8 pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-center gap-4">
                                    <Link href="/login" className="inline-flex items-center gap-2 text-sm font-bold text-slate-600 hover:text-emerald-600 transition-colors bg-slate-50 px-4 py-2 rounded-lg hover:bg-emerald-50">
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" /></svg>
                                        Kembali ke Login
                                    </Link>
                                    <Link href="/" className="inline-flex items-center gap-2 text-sm font-bold text-slate-600 hover:text-emerald-600 transition-colors bg-slate-50 px-4 py-2 rounded-lg hover:bg-emerald-50">
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>
                                        Beranda
                                    </Link>
                                </div>
                            </div>
                        )}

                        {/* ─── STEP 2: SUCCESS ─── */}
                        {step === 'success' && (
                            <div className="animate-fade-in text-center w-full max-w-sm mx-auto">
                                <div className="w-24 h-24 mx-auto bg-emerald-50 rounded-full flex items-center justify-center mb-6 shadow-inner">
                                    <span className="text-5xl">✅</span>
                                </div>
                                <h2 className="text-2xl font-black text-slate-800">Password Baru Dibuat!</h2>
                                <p className="text-sm text-slate-500 mt-2 font-medium">
                                    Catat password baru di bawah ini, lalu login kembali.
                                </p>

                                {flash?.password_baru ? (
                                    <div className="mt-6 bg-gradient-to-br from-emerald-50 to-teal-50 border-2 border-emerald-200 rounded-2xl p-6 shadow-sm relative overflow-hidden">
                                        <div className="absolute top-0 right-0 w-16 h-16 bg-emerald-100 rounded-bl-full pointer-events-none"></div>
                                        <p className="text-xs text-emerald-700 font-black uppercase tracking-widest mb-2 flex items-center justify-center gap-2">
                                            <span className="text-lg">🔑</span> Password Baru Anda
                                        </p>
                                        <p className="text-3xl font-black text-emerald-800 font-mono tracking-wider break-all mb-4">
                                            {flash.password_baru}
                                        </p>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                navigator.clipboard.writeText(flash.password_baru);
                                                alert('Password berhasil disalin!');
                                            }}
                                            className="bg-white text-emerald-700 border border-emerald-200 px-4 py-2 rounded-lg text-xs font-bold shadow-sm hover:bg-emerald-50 transition-colors flex items-center gap-2 mx-auto"
                                        >
                                            📋 Salin Password
                                        </button>
                                    </div>
                                ) : (
                                    <div className="mt-6 bg-amber-50 border border-amber-200 rounded-2xl p-5">
                                        <p className="text-sm text-amber-800 font-medium">
                                            ⚠️ Password tidak dapat ditampilkan. Silakan ulangi proses atau hubungi Bendahara RT.
                                        </p>
                                    </div>
                                )}

                                {flash?.wa_link && (
                                    <a
                                        href={flash.wa_link}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center justify-center gap-2 mt-6 w-full bg-[#25D366] hover:bg-[#1DA851] text-white px-6 py-3.5 rounded-xl font-bold shadow-lg shadow-green-200 transition-all transform hover:-translate-y-0.5"
                                    >
                                        <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                                            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                                        </svg>
                                        Kirim ke WhatsApp
                                    </a>
                                )}

                                <Link
                                    href="/login"
                                    className="block mt-6 w-full bg-slate-800 hover:bg-slate-900 text-white px-8 py-4 rounded-xl font-black shadow-lg transition-all transform hover:-translate-y-0.5"
                                >
                                    Login Sekarang
                                </Link>
                            </div>
                        )}

                    </div>
                </div>
            </div>
        </>
    );
}