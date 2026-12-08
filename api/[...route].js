/**
 * Pause & Vibe - Vercel Serverless API Catch-All Handler
 * Routes all /api/* requests through the unified REST API dispatcher.
 */

import { handleApiRequest } from '../server/api.js';

const MAX_BODY_BYTES = 1024 * 1024; // 1 MB payload limit

async function parseRequestBody(req) {
  if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
    return null;
  }

  if (req.body !== undefined) {
    if (typeof req.body === 'object' && req.body !== null) return req.body;
    if (typeof req.body === 'string') {
      if (!req.body.trim()) return null;
      try {
        return JSON.parse(req.body);
      } catch {
        const err = new Error('Invalid JSON request body.');
        err.statusCode = 400;
        throw err;
      }
    }
    return null;
  }

  const chunks = [];
  let totalBytes = 0;
  for await (const chunk of req) {
    totalBytes += chunk.length;
    if (totalBytes > MAX_BODY_BYTES) {
      const err = new Error('Request payload exceeds maximum limit.');
      err.statusCode = 413;
      throw err;
    }
    chunks.push(chunk);
  }
  const rawBody = Buffer.concat(chunks).toString('utf8');
  if (!rawBody.trim()) return null;
  try {
    return JSON.parse(rawBody);
  } catch {
    const err = new Error('Invalid JSON request body.');
    err.statusCode = 400;
    throw err;
  }
}

export default async function handler(req, res) {
  const host = req.headers?.host || 'localhost';
  const proto = req.headers?.['x-forwarded-proto'] || 'https';
  const urlObj = new URL(req.url || '/', `${proto}://${host}`);

  let body = null;
  try {
    body = await parseRequestBody(req);
  } catch (err) {
    res.statusCode = err.statusCode || 400;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.end(JSON.stringify({ success: false, error: err.message }));
    return;
  }

  await handleApiRequest(req, res, urlObj, body);
}
