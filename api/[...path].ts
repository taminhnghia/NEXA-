import app from '../server/app.ts';
import { store } from '../server/store.ts';
import type { Request, Response } from 'express';

function normalizeVercelApiUrl(req: Request): void {
  const rawUrl = req.url || '/';
  const [rawPath, rawSearch = ''] = rawUrl.split('?', 2);
  const params = new URLSearchParams(rawSearch);

  // Pull rewritten path segment(s) if Vercel routed via query param or catch-all placeholder
  const rewrittenPath = params.get('__nexa_path');
  const catchAllQuery = params.getAll('path');
  const hasLiteralCatchAll = rawPath.includes('[...path]');

  let resolvedPath = rawPath;

  if (rewrittenPath !== null) {
    params.delete('__nexa_path');
    const clean = rewrittenPath.replace(/^\/+/, '');
    resolvedPath = `/api/${clean}`;
  } else if (hasLiteralCatchAll && catchAllQuery.length > 0) {
    params.delete('path');
    const clean = catchAllQuery.map((seg) => seg.replace(/^\/+|\/+$/g, '')).filter(Boolean).join('/');
    resolvedPath = `/api/${clean}`;
  } else if (rawPath === '/api' || rawPath === '/api/') {
    resolvedPath = '/api/';
  } else if (!rawPath.startsWith('/api/')) {
    const clean = rawPath.replace(/^\/+/, '');
    resolvedPath = `/api/${clean}`;
  }

  const nextSearch = params.toString();
  req.url = nextSearch ? `${resolvedPath}?${nextSearch}` : resolvedPath;
}

// The existing process-memory store is for hosted preview only. Do NOT enable
// LIVE_PILOT / COMMERCIAL_LIVE before durable auth+database are implemented.
export default function handler(req: Request, res: Response) {
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  if (store.state.appMode !== 'PREVIEW_DEMO') {
    return res.status(503).json({ error: 'DURABLE_BACKEND_REQUIRED', mode: store.state.appMode });
  }
  normalizeVercelApiUrl(req);
  return app(req, res);
}
