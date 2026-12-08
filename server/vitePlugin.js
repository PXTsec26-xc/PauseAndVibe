/**
 * Pause & Vibe - Vite API Middleware Plugin
 * Seamlessly integrates the backend REST API directly into the Vite development server.
 * Lazily imports API handlers inside the dev middleware so config loading stays side-effect-free.
 */

export function pauseVibeApiPlugin() {
  let apiHandlerPromise = null;

  const getApiHandler = () => {
    if (!apiHandlerPromise) {
      apiHandlerPromise = import('./api.js').then((mod) => mod.handleApiRequest);
    }
    return apiHandlerPromise;
  };

  return {
    name: 'pause-and-vibe-api-middleware',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const urlObj = new URL(req.url, `http://${req.headers.host || 'localhost'}`);

        // Only intercept /api routes
        if (!urlObj.pathname.startsWith('/api')) {
          return next();
        }

        // Buffer body if method is POST, PUT, PATCH, or DELETE (1 MB limit)
        let body = null;
        if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
          try {
            const chunks = [];
            let totalBytes = 0;
            for await (const chunk of req) {
              totalBytes += chunk.length;
              if (totalBytes > 1024 * 1024) {
                res.statusCode = 413;
                res.setHeader('Content-Type', 'application/json; charset=utf-8');
                res.end(JSON.stringify({ success: false, error: 'Request payload exceeds maximum limit.' }));
                return;
              }
              chunks.push(chunk);
            }
            const rawBody = Buffer.concat(chunks).toString('utf8');
            if (rawBody.trim()) {
              body = JSON.parse(rawBody);
            }
          } catch (e) {
            res.statusCode = 400;
            res.setHeader('Content-Type', 'application/json; charset=utf-8');
            res.end(JSON.stringify({ success: false, error: 'Invalid JSON request body.' }));
            return;
          }
        }

        // Lazily dispatch request to handleApiRequest
        const handleApiRequest = await getApiHandler();
        await handleApiRequest(req, res, urlObj, body);
      });
    }
  };
}
