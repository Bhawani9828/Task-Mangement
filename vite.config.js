import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'


// https://vite.dev/config/
export default defineConfig({
  plugins: [react(),
    tailwindcss(),
   
  ],

  build: {
    chunkSizeWarningLimit: 500, 
    rollupOptions: {
      output: {
        manualChunks: {
          reactLibs: ["react", "react-dom", "react-router-dom"],
          firebase: ["firebase/app", "firebase/auth", "firebase/firestore", "firebase/messaging"],
          antd: ["antd"],
          utils: ["lodash", "dayjs"],
        },
      },
    },
  },
})
