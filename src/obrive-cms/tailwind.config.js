/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{ts,tsx}",
    "./public/**/*.{html,js}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        "primary-dark": "var(--color-primary-dark)",
        "primary": "var(--color-primary)",
        "accent": "var(--color-accent)",
        "background": "var(--color-background)",
        "white": "var(--color-white)",
        "main-text": "var(--color-main-text)",
        "secondary-text": "var(--color-secondary-text)",
        "border": "var(--color-border)",
        "light-mint": "var(--color-light-mint)",
      },
    },
  },
  plugins: [],
}