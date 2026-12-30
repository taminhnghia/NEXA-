import app from '../server/app.ts';
import { store } from '../server/store.ts';
import type { Request, Response } from 'express';

// The existing process-memory store is for hosted preview only. Do NOT enable
// LIVE_PILOT / COMMERCIAL_LIVE before durable auth+database are implemented.
export default function handler(req: Request, res: Response) {
  if (store.state.appMode !== 'PREVIEW_DEMO') {
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    return res.status(503).json({ error: 'DURABLE_BACKEND_REQUIRED', mode: store.state.appMode });
  }
  return app(req, res);
}
