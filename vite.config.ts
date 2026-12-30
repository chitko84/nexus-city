import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          minSize: 20_000,
          maxSize: 480_000,
          groups: [
            {
              name: 'three-runtime',
              test: /node_modules[\\/](@react-three|three|three-stdlib|camera-controls|maath|@pmndrs)[\\/]/,
            },
            {
              name: 'react-runtime',
              test: /node_modules[\\/](react|react-dom|scheduler|zustand)[\\/]/,
            },
          ],
        },
      },
    },
  },
})
