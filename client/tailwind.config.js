/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        sand: '#F8F6F1',
        pine: {
          DEFAULT: '#16302B',
          deep: '#102420',
          soft: '#1F403A',
          muted: '#2C524B',
        },
        terracotta: {
          DEFAULT: '#D96B43',
          hover: '#C45A34',
          soft: '#F7E7E0',
        },
        sage: {
          DEFAULT: '#E8EFEA',
          deep: '#D4E2D8',
        },
        ink: '#1E2421',
        stone: {
          muted: '#5F6B66',
        },
        hairline: '#E5E2DA',
      },
      fontFamily: {
        serif: ['Fraunces', 'Georgia', 'serif'],
        sans: ['Plus Jakarta Sans', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        editorial: '24px',
        card: '20px',
      },
      boxShadow: {
        soft: '0 8px 30px -12px rgba(22, 48, 43, 0.08)',
        elevated: '0 20px 50px -20px rgba(22, 48, 43, 0.16)',
        glass: '0 12px 40px -12px rgba(16, 36, 32, 0.28)',
      },
    },
  },
  plugins: [],
};
