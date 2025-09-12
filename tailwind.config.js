import daisyui from 'daisyui';

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{html,js,svelte,ts}'],
  theme: {
    extend: {
      colors: {
        primary: '#ea580c',
      },
      borderRadius: {
        'default': '1rem', // rounded-2xl par défaut
      },
      fontFamily: {
        'asimovian': ['Asimovian', 'sans-serif'], // Police pour le logo
      },
      fontSize: {
        'asimovian': ['2rem', { lineHeight: '2.5rem', fontWeight: '700' }], // Taille spécifique pour le logo
      }
    }
  },
  plugins: [
    daisyui
  ],
  daisyui: {
    themes: [
      {
        kpsull: {
          primary: '#ea580c',
          'primary-content': '#ffffff',
          secondary: '#ea580c', // Même couleur que primary car pas de couleur secondaire
          'secondary-content': '#ffffff',
          accent: '#ea580c',
          'accent-content': '#ffffff',
          neutral: '#2a2e37',
          'neutral-content': '#ffffff',
          'base-100': '#ffffff',
          'base-200': '#f2f2f2',
          'base-300': '#e5e6e6',
          'base-content': '#1f2937',
          info: '#3abff8',
          success: '#36d399',
          warning: '#fbbd23',
          error: '#f87272',
        }
      }
    ],
    base: false, // Désactive les styles de base pour personnaliser
    styled: true,
    utils: true,
  }
}
