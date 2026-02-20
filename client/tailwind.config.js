/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Dark olive/charcoal as primary
        primary: {
          50: '#e8ede9',
          100: '#d1dbd3',
          200: '#a9b8ac',
          300: '#758173',  // dusty-olive-2
          400: '#647a67',  // dusty-olive
          500: '#3c433b',  // charcoal-brown
          600: '#1f241f',  // carbon-black
          700: '#181c18',
          800: '#101310',
          900: '#020402',  // black
        },
        // Tea green/celadon as accent
        accent: {
          50: '#f0f7f1',
          100: '#e1efe3',
          200: '#c6dec6',  // tea-green-2
          300: '#c5efcb',  // tea-green
          400: '#b8d2b3',  // celadon-2
          500: '#a9c5a0',  // celadon
          600: '#8fa38a',  // muted-teal
          700: '#758173',  // dusty-olive-2
          800: '#647a67',  // dusty-olive
          900: '#3c433b',  // charcoal-brown
        },
        // Light tea-green tones for backgrounds
        sage: {
          50: '#f5faf6',
          100: '#ecf5ed',
          200: '#dfeee0',
          300: '#c6dec6',  // tea-green-2
          400: '#b8d2b3',  // celadon-2
          500: '#a9c5a0',  // celadon
          600: '#8fa38a',  // muted-teal
          700: '#758173',
          800: '#647a67',
          900: '#3c433b',
        },
        // Flash sale - using a warm coral that contrasts with green
        flash: {
          DEFAULT: '#e07a5f',
          light: '#f4d4cb',
          dark: '#c65d45',
        },
        // Deal/Success - using the tea-green
        deal: {
          DEFAULT: '#a9c5a0',
          light: '#c5efcb',
          dark: '#8fa38a',
        },
        // Status colors (adjusted to match theme)
        status: {
          pending: '#f4d03f',
          processing: '#8fa38a',
          completed: '#a9c5a0',
          failed: '#e07a5f',
          cancelled: '#758173',
        },
        // E-commerce specific
        rating: '#f4d03f',
        background: '#c6dec6',
      },
      animation: {
        'pulse-fast': 'pulse 1s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'flash-pulse': 'flash-pulse 2s ease-in-out infinite',
        'card-lift': 'card-lift 0.2s ease-out forwards',
        'price-bounce': 'price-bounce 0.3s ease-in-out',
        'urgency-shake': 'urgency-shake 0.5s ease-in-out',
        'fade-in': 'fade-in 0.3s ease-out',
        'slide-up': 'slide-up 0.3s ease-out',
      },
      keyframes: {
        'flash-pulse': {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(255, 107, 107, 0.4)' },
          '50%': { boxShadow: '0 0 0 10px rgba(255, 107, 107, 0)' },
        },
        'card-lift': {
          from: { transform: 'translateY(0)' },
          to: { transform: 'translateY(-4px)' },
        },
        'price-bounce': {
          '0%, 100%': { transform: 'scale(1)' },
          '50%': { transform: 'scale(1.05)' },
        },
        'urgency-shake': {
          '0%, 100%': { transform: 'translateX(0)' },
          '25%': { transform: 'translateX(-2px)' },
          '75%': { transform: 'translateX(2px)' },
        },
        'fade-in': {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        'slide-up': {
          from: { opacity: '0', transform: 'translateY(10px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
      },
      boxShadow: {
        'card': '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
        'card-hover': '0 8px 16px 0 rgba(0, 0, 0, 0.1)',
        'navbar': '0 2px 4px 0 rgba(0, 0, 0, 0.1)',
      },
    },
  },
  plugins: [
    require('@tailwindcss/forms'),
  ],
}
