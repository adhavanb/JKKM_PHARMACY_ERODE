/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: "rgb(var(--color-primary, 108 59 255) / <alpha-value>)",       
        secondary: "rgb(var(--color-secondary, 26 115 232) / <alpha-value>)",     
        accent: "rgb(var(--color-accent, 0 212 255) / <alpha-value>)",        
        dark: "rgb(var(--color-dark, 16 24 40) / <alpha-value>)",          
        light: "rgb(var(--color-light, 248 250 252) / <alpha-value>)",         
      },
      fontFamily: {
        sans: ["Manrope", "sans-serif"],
        poppins: ["Poppins", "sans-serif"],
        outfit: ["Outfit", "sans-serif"],
        manrope: ["Manrope", "sans-serif"],
      },
      animation: {
        'scroll-left': 'scroll-left 25s linear infinite',
      },
      keyframes: {
        'scroll-left': {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        }
      }
    },
  },
  plugins: [],
}