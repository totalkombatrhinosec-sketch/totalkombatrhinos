import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return;
          if (id.includes('react-dom') || id.includes('react-router-dom') || id.includes('/react/')) {
            return 'vendor-react';
          }
          if (id.includes('jspdf')) {
            return 'vendor-pdf';
          }
          if (id.includes('recharts')) {
            return 'vendor-charts';
          }
          if (id.includes('leaflet')) {
            return 'vendor-maps';
          }
          if (id.includes('html5-qrcode') || id.includes('react-qr-code')) {
            return 'vendor-qr';
          }
          if (id.includes('sweetalert2') || id.includes('react-icons') || id.includes('lucide-react')) {
            return 'vendor-ui';
          }
        },
      },
    },
  },
})
