import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        arabic: ['Tajawal', 'Noto Naskh Arabic', 'sans-serif'],
        english: ['Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        amazon: {
          orange: '#FF9900',
          dark: '#1A1A1A',
          light: '#F3F3F3',
          green: '#0F0F0F',
        },
      },
      screens: {
        xs: '475px',
      },
    },
  },
  plugins: [],
}

export default config
