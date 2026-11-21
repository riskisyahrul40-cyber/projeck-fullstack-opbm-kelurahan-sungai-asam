/** @type {import('tailwindcss').Config} */
export default {
    content: [
        './resources/**/*.blade.php',
        './resources/**/*.js',
        './resources/**/*.jsx',
    ],
    theme: {
        // ⭐ 1. Menambahkan Font Premium (Opsional, pastikan font di-load di app.blade.php)
        fontFamily: {
            sans: ['"Plus Jakarta Sans"', 'Inter', 'sans-serif'],
        },
        container: {
            center: true,
            padding: '1rem',
            screens: {
                '2xl': '1400px',
            },
        },
        extend: {
            // ⭐ 2. Warna Primary (Hijau OPBM)
            colors: {
                primary: {
                    50: '#f0fdf4',
                    100: '#dcfce7',
                    200: '#bbf7d0',
                    300: '#86efac',
                    400: '#4ade80',
                    500: '#22c55e',
                    600: '#16a34a',
                    700: '#15803d',
                    800: '#166534',
                    900: '#14532d',
                    950: '#052e16', // Tambahan hijau sangat gelap
                },
            },
            
            // ⭐ 3. Shadow Mewah (Bayangan Halus untuk Card/Modal)
            boxShadow: {
                'soft': '0 4px 20px -2px rgba(0, 0, 0, 0.05)',
                'premium': '0 10px 40px -10px rgba(0,0,0,0.08)',
                'glow': '0 0 20px rgba(34, 197, 94, 0.4)', // Efek menyala hijau
                'glass': '0 8px 32px 0 rgba(31, 38, 135, 0.07)',
            },

            // ⭐ 4. Lengkungan Ekstra (Untuk UI Modern)
            borderRadius: {
                '4xl': '2rem',
                '5xl': '2.5rem',
            },

            // ⭐ 5. Animasi Tambahan
            keyframes: {
                blob: {
                    '0%, 100%': { transform: 'translate(0, 0) scale(1)' },
                    '33%': { transform: 'translate(30px, -50px) scale(1.1)' },
                    '66%': { transform: 'translate(-20px, 20px) scale(0.9)' },
                },
                'fade-in-up': {
                    '0%': { opacity: '0', transform: 'translateY(20px)' },
                    '100%': { opacity: '1', transform: 'translateY(0)' },
                },
                // Animasi melayang untuk kartu
                float: {
                    '0%, 100%': { transform: 'translateY(0)' },
                    '50%': { transform: 'translateY(-15px)' },
                },
                // Animasi kedip halus
                'pulse-slow': {
                    '0%, 100%': { opacity: '1' },
                    '50%': { opacity: '.6' },
                },
                shimmer: {
                    '100%': { transform: 'translateX(100%)' },
                }
            },
            animation: {
                blob: 'blob 7s infinite',
                'fade-in-up': 'fade-in-up 0.6s ease-out',
                float: 'float 6s ease-in-out infinite', // ⭐ Animasi Float
                'pulse-slow': 'pulse-slow 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
                shimmer: 'shimmer 2s infinite',
            },
            animationDelay: {
                2000: '2s',
                4000: '4s',
                6000: '6s',
            },
        },
    },
    plugins: [],
};