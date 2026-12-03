import type { IncomingMessage } from "node:http";

interface RateRecord {
  count: number;
  resetAt: number;
}

export interface RateLimiter {
  isLimited(key: string): boolean;
  size(): number;
}

export function createRateLimiter(
  windowMs: number,
  maxRequests: number,
  now: () => number = Date.now,
  maxEntries = 10_000,
): RateLimiter {
  const records = new Map<string, RateRecord>();

  function removeExpired(currentTime: number) {
    for (const [key, record] of records) {
      if (currentTime >= record.resetAt) {
        records.delete(key);
      }
    }
  }

  function isLimited(key: string): boolean {
    const currentTime = now();

    // Prevent unbounded memory growth.
    if (records.size >= maxEntries) {
      removeExpired(currentTime);
    }

    const record = records.get(key);

    if (!record || currentTime >= record.resetAt) {
      records.set(key, { count: 1, resetAt: currentTime + windowMs });
      return false;
    }

    if (record.count >= maxRequests) {
      return true;
    }

    record.count++;
    return false;
  }

  return { isLimited, size: () => records.size };
}

// Anonymous visitor ID sent by the WordPress plugin:
// HMAC-SHA256 of the visitor IP (64 hex characters).
const CLIENT_ID_PATTERN = /^[a-f0-9]{64}$/;

/**
 * Returns the rate-limit key for a request.
 * Call only AFTER the API key is verified: the X-Client-Id
 * header is trusted because only the WordPress server knows the key.
 */
export function getClientKey(
  req: Pick<IncomingMessage, "headers" | "socket">,
): string {
  const clientId = req.headers["x-client-id"];

  if (typeof clientId === "string" && CLIENT_ID_PATTERN.test(clientId)) {
    return `client:${clientId}`;
  }

  return `ip:${req.socket.remoteAddress ?? "unknown"}`;
}
