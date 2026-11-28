/**
 * Pause & Vibe - Vite API Middleware Plugin
 * Seamlessly integrates the backend REST API directly into the Vite development server.
 */

import { handleApiRequest } from './api.js';

export function pauseVibeApiPlugin() {
  return {
    name: 'pause-and-vibe-api-middleware',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const urlObj = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
        
        // Only intercept /api routes
        if (!urlObj.pathname.startsWith('/api')) {
          return next();
        }

        // Buffer body if method is POST, PUT, or PATCH
        let body = null;
        if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
          try {
            const chunks = [];
            for await (const chunk of req) {
              chunks.push(chunk);
            }
            const rawBody = Buffer.concat(chunks).toString('utf8');
            if (rawBody.trim()) {
              body = JSON.parse(rawBody);
            }
          } catch (e) {
            console.warn('[API Middleware] JSON parse note:', e.message);
          }
        }

        // Dispatch request to handleApiRequest
        await handleApiRequest(req, res, urlObj, body);
      });
    }
  };
}
