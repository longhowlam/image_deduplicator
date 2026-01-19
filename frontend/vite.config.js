import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
    plugins: [react()],
    server: {
        proxy: {
            '/images': 'http://localhost:8000',
            '/deduplicate': 'http://localhost:8000',
            '/delete': 'http://localhost:8000'
        }
    }
})
