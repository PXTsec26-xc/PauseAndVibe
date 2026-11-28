import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { pauseVibeApiPlugin } from './server/vitePlugin.js';

export default defineConfig({
  plugins: [react(), pauseVibeApiPlugin()],
  server: {
    port: 5173,
    host: true
  }
});
