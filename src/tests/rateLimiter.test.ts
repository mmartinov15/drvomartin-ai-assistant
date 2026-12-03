import assert from "node:assert/strict";

import { createRateLimiter, getClientKey } from "../services/rateLimiter.js";

let passed = 0;
let failed = 0;

function test(name: string, fn: () => void) {
  try {
    fn();
    passed++;
    console.log(`PASS: ${name}`);
  } catch (error) {
    failed++;
    console.error(`FAIL: ${name}`);
    console.error(error);
  }
}

const validId = "a".repeat(64);

test("allows requests up to the limit", () => {
  const limiter = createRateLimiter(60_000, 3, () => 0);
  assert.equal(limiter.isLimited("x"), false);
  assert.equal(limiter.isLimited("x"), false);
  assert.equal(limiter.isLimited("x"), false);
  assert.equal(limiter.isLimited("x"), true);
});

test("limits each client separately", () => {
  const limiter = createRateLimiter(60_000, 1, () => 0);
  assert.equal(limiter.isLimited("client:a"), false);
  assert.equal(limiter.isLimited("client:a"), true);
  assert.equal(limiter.isLimited("client:b"), false);
});

test("resets after the time window", () => {
  let time = 0;
  const limiter = createRateLimiter(60_000, 1, () => time);
  assert.equal(limiter.isLimited("x"), false);
  assert.equal(limiter.isLimited("x"), true);
  time = 60_000;
  assert.equal(limiter.isLimited("x"), false);
});

test("removes expired entries when full", () => {
  let time = 0;
  const limiter = createRateLimiter(1_000, 5, () => time, 3);
  limiter.isLimited("a");
  limiter.isLimited("b");
  limiter.isLimited("c");
  time = 2_000;
  limiter.isLimited("d");
  assert.equal(limiter.size(), 1);
});

test("uses a valid client ID from WordPress", () => {
  const key = getClientKey({
    headers: { "x-client-id": validId },
    socket: { remoteAddress: "10.0.0.1" },
  } as never);
  assert.equal(key, `client:${validId}`);
});

test("falls back to IP for an invalid client ID", () => {
  const key = getClientKey({
    headers: { "x-client-id": "not-a-hash" },
    socket: { remoteAddress: "10.0.0.1" },
  } as never);
  assert.equal(key, "ip:10.0.0.1");
});

test("falls back to IP when the header is missing", () => {
  const key = getClientKey({
    headers: {},
    socket: { remoteAddress: "10.0.0.1" },
  } as never);
  assert.equal(key, "ip:10.0.0.1");
});

console.log("\n========== FINAL RESULTS ==========");
console.log(`Passed: ${passed}`);
console.log(`Failed: ${failed}`);

if (failed > 0) {
  process.exitCode = 1;
}
