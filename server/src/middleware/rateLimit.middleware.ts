import rateLimit from 'express-rate-limit';
import { Request, Response } from 'express';
import { config } from '../config/environment';
import { HTTP_STATUS } from '../config/constants';

const jsonHandler = (message: string) => (_req: Request, res: Response) => {
  res.status(HTTP_STATUS.TOO_MANY_REQUESTS).json({ success: false, message });
};

export const generalLimiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.maxRequests,
  standardHeaders: true,
  legacyHeaders: false,
  handler: jsonHandler('Too many requests from this IP, please try again later'),
  // Skip authenticated requests (have their own auth-level protection),
  // SSE connections, and auth routes (which have their own authLimiter).
  //
  // ESP meters authenticate with X-API-Key, not Authorization, so they must be
  // skipped explicitly. Each ESP polls /relay-command every 5 s and POSTs readings
  // every 10 s (~1,080 req/h), and all meters reach us from the same IP (shared
  // NAT and/or the bluewatt-api proxy). Counting them here let only 100 requests
  // through per 15 min for ALL meters combined, so every device showed "Offline"
  // for ~12 of every 15 minutes. Data routes keep the per-device deviceDataLimiter.
  skip: (req) =>
    !!req.headers.authorization ||
    !!req.headers['x-api-key'] ||
    req.path.includes('/sse/') ||
    req.path.includes('/auth/'),
});

export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 50,
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  handler: jsonHandler('Too many authentication attempts, please try again later'),
});

export const deviceDataLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 1000,
  standardHeaders: true,
  legacyHeaders: false,
  handler: jsonHandler('Too many data submissions, please slow down'),
  keyGenerator: (req) => {
    return req.deviceId?.toString() || req.ip || 'unknown';
  },
});
