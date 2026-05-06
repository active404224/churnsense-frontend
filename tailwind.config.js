/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#1E3A5F',
          light: '#2A4F7F',
          dark: '#14273F',
        },
        success: {
          DEFAULT: '#2E7D32',
          light: '#4CAF50',
          dark: '#1B5E20',
        },
        warning: {
          DEFAULT: '#F57C00',
          light: '#FF9800',
          dark: '#E65100',
        },
        danger: {
          DEFAULT: '#C62828',
          light: '#EF5350',
          dark: '#8E1D1D',
        },
        info: {
          DEFAULT: '#1565C0',
          light: '#42A5F5',
          dark: '#0D47A1',
        },
        neutral: {
          DEFAULT: '#F5F5F5',
          dark: '#E0E0E0',
        },
        'cross-sell': {
          DEFAULT: '#7B1FA2',
          light: '#AB47BC',
          dark: '#4A148C',
        },
        segment: {
          champion: '#2E7D32',
          loyal: '#1565C0',
          dormant: '#9E9E9E',
          risk: '#C62828',
        },
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'monospace'],
      },
    },
  },
  plugins: [],
};