import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        'sawaarifly-navy':  '#1B2D4F',
        'sawaarifly-amber': '#E8913A',

        success: '#2E7D32',
        error:   '#C62828',
        warning: '#F57F17',

        background: '#F8F9FA',
        surface:    '#FFFFFF',
      },
      fontFamily: {
        sans: ['Noto Sans', 'Inter', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        xs:   ['12px', { lineHeight: '16px' }],
        sm:   ['14px', { lineHeight: '20px' }],
        base: ['16px', { lineHeight: '24px' }],
        lg:   ['18px', { lineHeight: '28px' }],
        xl:   ['22px', { lineHeight: '32px' }],
        '2xl': ['28px', { lineHeight: '36px' }],
      },
      spacing: {
        '1':  '4px',
        '2':  '8px',
        '3':  '12px',
        '4':  '16px',
        '5':  '20px',
        '6':  '24px',
        '8':  '32px',
        '12': '48px',
      },
      borderRadius: {
        sm:   '4px',
        md:   '8px',
        lg:   '12px',
        xl:   '16px',
      },
      minWidth: {
        'mobile': '360px',
      },
    },
  },
  plugins: [],
}

export default config
