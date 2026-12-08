import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(async ({ command }) => {
  const plugins = [react()];

  // Only load backend dev API middleware when running `vite dev` (`serve`).
  // Production builds (`npm run build`) must never import server/* or DB modules.
  if (command === 'serve') {
    const { pauseVibeApiPlugin } = await import('./server/vitePlugin.js');
    plugins.push(pauseVibeApiPlugin());
  }

  return {
    plugins,
    server: {
      port: 5173,
      host: true
    }
  };
});
