
import assert from "node:assert/strict";
import { createCatalogCache } from "../services/catalogCache.js";

async function runTests() {
  let currentTime = 1000;
  let fetchCount = 0;
  let shouldFail = false;

  const cache = createCatalogCache(
    async () => {
      fetchCount++;

      if (shouldFail) {
        throw new Error("Simulated WooCommerce failure");
      }

      return ["product-1", "product-2"];
    },
    5000,
    () => currentTime,
  );

  // Test 1: Initial fetch
  const first = await cache.get();

  assert.equal(fetchCount, 1);
  assert.equal(first.length, 2);
  console.log("PASS: Initial catalog fetch");

  // Test 2: Cache hit
  const second = await cache.get();

  assert.equal(fetchCount, 1);
  assert.deepEqual(second, first);
  console.log("PASS: Cached catalog reused");

  // Test 3: Cache expiration
  currentTime += 6000;

  await cache.get();

  assert.equal(fetchCount, 2);
  console.log("PASS: Catalog refreshed after TTL expiration");

  // Test 4: Failed refresh
  currentTime += 6000;
  shouldFail = true;

  await assert.rejects(
    cache.get(),
    /Simulated WooCommerce failure/,
  );

  assert.equal(fetchCount, 3);

  shouldFail = false;

  await cache.get();

  assert.equal(fetchCount, 4);
  console.log("PASS: Cache recovers after failed refresh");


  // Test 5: Concurrent requests share one fetch
  let concurrentFetchCount = 0;

  const concurrentCache = createCatalogCache(
    async () => {
      concurrentFetchCount++;

      await new Promise((resolve) => setTimeout(resolve, 50));

      return ["product-1"];
    },
    5000,
  );

  const [resultA, resultB] = await Promise.all([
    concurrentCache.get(),
    concurrentCache.get(),
  ]);

  assert.equal(concurrentFetchCount, 1);
  assert.deepEqual(resultA, resultB);

  console.log("PASS: Concurrent requests share one fetch");

}

runTests().catch((error) => {
  console.error("FAIL:", error);
  process.exitCode = 1;
});
