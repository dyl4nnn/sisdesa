/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        desa: {
          50: '#faf7f2',  // Latar belakang linen hangat yang sangat soft
          100: '#f0e7db', // Warna krem pasir lembut untuk card / kotak data
          500: '#cca085', // Muted terracotta terang (Aman untuk focus border)
          600: '#b58366', // Terracotta lembut untuk aksen / info sekunder
          700: '#966447', // Warna Tanah Liat Utama (Header, Navigasi, & Tombol Utama)
          800: '#7d4f34', // Cokelat tanah medium (Efek hover tombol)
          900: '#4d2f1e', // Cokelat batang pohon gelap (Sempurna untuk Footer)
        }
      }
    }
  }, 
  plugins: [],
}