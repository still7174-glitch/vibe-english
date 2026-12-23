import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default function config() {
  return {
    plugins: [react(), tailwindcss()],
  }
}
