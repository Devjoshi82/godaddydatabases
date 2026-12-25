import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          midnight: '#1a1a2e',
          deep: '#16213e',
          blue: '#0f3460',
          gold: '#efc07b',
        },
        bg: {
          main: '#F6F7FA',
          white: '#FFFFFF',
          soft: '#EEF1F6',
        },
        ink: {
          primary: '#1a1a2e',
          body: '#2D3748',
          secondary: '#64748B',
        },
        line: {
          DEFAULT: '#E2E6EE',
        },
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
        display: ['var(--font-inter-tight)', 'var(--font-inter)', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

export default config;
