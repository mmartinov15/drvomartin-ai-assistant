import "dotenv/config";
import { createServer } from "node:http";
import { answerCustomer } from "./services/customerAssistant.js";
import { timingSafeEqual } from "node:crypto";

const PORT = Number(process.env.PORT ?? 3000);
const HOST = process.env.HOST ?? "127.0.0.1";

if (!Number.isInteger(PORT) || PORT < 0 || PORT > 65535) {
  throw new Error("Invalid PORT configuration");
}

const MAX_BODY_BYTES = 4096;

const ALLOWED_ORIGINS = new Set([
  "https://drvomartin.com",
  "https://www.drvomartin.com",
]);

const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 10;

const requestCounts = new Map<string, { count: number; resetAt: number }>();

const CHAT_API_KEY = process.env.CHAT_API_KEY;

if (!CHAT_API_KEY || CHAT_API_KEY.length < 32) {
  throw new Error("CHAT_API_KEY must contain at least 32 characters");
}

function isAuthorized(value: string | undefined): boolean {
  if (!value) return false;

  const provided = Buffer.from(value, "utf8");
  const expected = Buffer.from(CHAT_API_KEY!, "utf8");

  return (
    provided.length === expected.length && timingSafeEqual(provided, expected)
  );
}

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const record = requestCounts.get(ip);

  if (!record || now >= record.resetAt) {
    requestCounts.set(ip, {
      count: 1,
      resetAt: now + RATE_LIMIT_WINDOW_MS,
    });
    return false;
  }

  if (record.count >= RATE_LIMIT_MAX_REQUESTS) {
    return true;
  }

  record.count++;
  return false;
}

function sendJson(
  res: import("node:http").ServerResponse,
  status: number,
  data: unknown,
) {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
  });
  res.end(JSON.stringify(data));
}

const server = createServer(async (req, res) => {
  const origin = req.headers.origin;

  if (origin) {
    if (!ALLOWED_ORIGINS.has(origin)) {
      sendJson(res, 403, { error: "Origin not allowed" });
      return;
    }

    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
  }

  if (req.url === "/api/chat" && req.method === "OPTIONS") {
    res.writeHead(204, {
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Access-Control-Max-Age": "600",
    });
    res.end();
    return;
  }

  if (req.url === "/health" && req.method === "GET") {
    sendJson(res, 200, { status: "ok" });
    return;
  }

  if (req.url === "/api/chat" && req.method === "POST") {
    if (!isAuthorized(req.headers["x-api-key"] as string | undefined)) {
      sendJson(res, 401, { error: "Unauthorized" });
      return;
    }

    const ip = req.socket.remoteAddress ?? "unknown";

    if (isRateLimited(ip)) {
      sendJson(res, 429, {
        error: "Too many requests. Please try again later.",
      });
      return;
    }

    try {
      let body = "";
      let bodyBytes = 0;

      for await (const chunk of req) {
        bodyBytes += chunk.length;

        if (bodyBytes > MAX_BODY_BYTES) {
          sendJson(res, 413, { error: "Request too large" });
          return;
        }

        body += chunk.toString("utf8");
      }

      let data: unknown;

      try {
        data = JSON.parse(body);
      } catch {
        sendJson(res, 400, { error: "Invalid JSON" });
        return;
      }

      if (
        typeof data !== "object" ||
        data === null ||
        !("question" in data) ||
        typeof data.question !== "string" ||
        data.question.trim().length === 0 ||
        data.question.length > 1000
      ) {
        sendJson(res, 400, {
          error: "Question must be a non-empty string of up to 1000 characters",
        });
        return;
      }

      const result = await answerCustomer(data.question.trim());

      sendJson(res, result.success ? 200 : 503, result);
    } catch (error) {
      console.error("Chat API error:", error);

      if (!res.headersSent) {
        sendJson(res, 500, { error: "Internal server error" });
      }
    }

    return;
  }

  sendJson(res, 404, { error: "Not found" });
});

server.listen(PORT, HOST, () => {
  console.log(`AI Assistant API listening on ${HOST}:${PORT}`);
});
