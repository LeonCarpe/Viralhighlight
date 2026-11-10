/** @type {import('tailwindcss').Config} */
// Editorial palette: warm neutrals + ink, lime and orange accents.
// Cool greys and the blue/purple families are remapped so existing utility classes pick up the brand.
const warm = {
    50: '#f1eee7',
    100: '#e7e1d6',
    200: '#d9d2c5',
    300: '#c5bdaf',
    400: '#a39c90',
    500: '#77736b',
    600: '#5f5b54',
    700: '#45423c',
    800: '#35332f',
    900: '#292824',
    950: '#1e1d1a',
}
const brand = {
    50: '#f6fbe0',
    100: '#eef8c4',
    200: '#e0f593',
    300: '#c8f451',
    400: '#c8f451',
    500: '#5f7a16',
    600: '#292824',
    700: '#1e1d1a',
    800: '#191815',
    900: '#141310',
    950: '#0d0c0a',
}
const accent = {
    50: '#fff3ec',
    100: '#ffe3d2',
    200: '#ffc8a8',
    300: '#ffab7c',
    400: '#ff9960',
    500: '#ff8748',
    600: '#ef6a26',
    700: '#c8521a',
    800: '#9f421a',
    900: '#80381a',
    950: '#451a0a',
}

module.exports = {
    darkMode: 'class',
    content: [
        './pages/**/*.{js,ts,jsx,tsx,mdx}',
        './components/**/*.{js,ts,jsx,tsx,mdx}',
        './app/**/*.{js,ts,jsx,tsx,mdx}',
        './lib/**/*.{js,ts,jsx,tsx,mdx}',
    ],
    theme: {
        extend: {
            fontFamily: {
                sans: ['var(--font-vh-body)', 'system-ui', 'sans-serif'],
                display: ['var(--font-vh-display)', 'system-ui', 'sans-serif'],
                mono: ['var(--font-vh-mono)', 'ui-monospace', 'monospace'],
            },
            colors: {
                white: '#fffdf8',
                brand,
                accent,
                orange: accent,
                slate: warm,
                zinc: warm,
                gray: warm,
                blue: brand,
                indigo: brand,
                violet: brand,
                purple: brand,
                sky: brand,
                cyan: brand,
            },
            borderRadius: {
                md: '2px',
                lg: '2px',
                xl: '3px',
                '2xl': '4px',
                '3xl': '6px',
            },
            backgroundImage: {
                'gradient-hero': 'linear-gradient(135deg, #1e1d1a 0%, #292824 100%)',
                'gradient-mesh':
                    'radial-gradient(ellipse at 20% 30%, rgba(200,244,81,0.15) 0%, transparent 50%), radial-gradient(ellipse at 80% 70%, rgba(255,135,72,0.1) 0%, transparent 50%)',
                'gradient-brand': 'linear-gradient(135deg, #292824 0%, #45423c 100%)',
                'gradient-cta': 'linear-gradient(135deg, #1e1d1a 0%, #292824 100%)',
                'grid-white':
                    'linear-gradient(to right, rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.06) 1px, transparent 1px)',
                'grid-dark':
                    'linear-gradient(to right, rgba(0,0,0,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(0,0,0,0.04) 1px, transparent 1px)',
            },
            backgroundSize: {
                grid: '64px 64px',
            },
            boxShadow: {
                xs: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
                soft: '0 2px 8px 0 rgba(0, 0, 0, 0.06), 0 0 1px 0 rgba(0, 0, 0, 0.06)',
                medium: '0 4px 16px 0 rgba(0, 0, 0, 0.08), 0 1px 3px 0 rgba(0, 0, 0, 0.06)',
                strong: '0 8px 32px 0 rgba(0, 0, 0, 0.12), 0 2px 8px 0 rgba(0, 0, 0, 0.08)',
                'brand-sm': '3px 3px 0 rgba(41, 40, 36, 0.16)',
                'brand-md': '5px 5px 0 rgba(41, 40, 36, 0.16)',
                'brand-lg': '8px 8px 0 rgba(41, 40, 36, 0.16)',
                card: '0 0 0 0 transparent',
                'card-hover': '6px 6px 0 rgba(41, 40, 36, 0.12)',
                'inner-brand': 'inset 0 0 0 1px rgba(41, 40, 36, 0.2)',
            },
            animation: {
                'fade-in': 'fadeIn 0.5s ease-out',
                'fade-up': 'fadeUp 0.6s ease-out',
                'slide-up': 'slideUp 0.4s ease-out',
                'slide-in-right': 'slideInRight 0.4s ease-out',
                'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
                float: 'float 6s ease-in-out infinite',
                'float-slow': 'float 9s ease-in-out infinite',
                shimmer: 'shimmer 2.5s linear infinite',
                'ping-slow': 'ping 2s cubic-bezier(0, 0, 0.2, 1) infinite',
            },
            keyframes: {
                fadeIn: {
                    '0%': { opacity: '0' },
                    '100%': { opacity: '1' },
                },
                fadeUp: {
                    '0%': { opacity: '0', transform: 'translateY(20px)' },
                    '100%': { opacity: '1', transform: 'translateY(0)' },
                },
                slideUp: {
                    '0%': { transform: 'translateY(20px)', opacity: '0' },
                    '100%': { transform: 'translateY(0)', opacity: '1' },
                },
                slideInRight: {
                    '0%': { transform: 'translateX(24px)', opacity: '0' },
                    '100%': { transform: 'translateX(0)', opacity: '1' },
                },
                float: {
                    '0%, 100%': { transform: 'translateY(0px)' },
                    '50%': { transform: 'translateY(-10px)' },
                },
                shimmer: {
                    '0%': { backgroundPosition: '-200% 0' },
                    '100%': { backgroundPosition: '200% 0' },
                },
            },
            letterSpacing: {
                tighter: '-0.04em',
                tight: '-0.025em',
            },
        },
    },
    plugins: [],
}
