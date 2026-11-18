
import "dotenv/config";
import assert from "node:assert/strict";
import { fetchWooProducts } from "../services/woocommerceClient.js";

async function runTests() {
  // Test 1: HTTP 500
  const serverErrorFetch = async () =>
    new Response("Internal Server Error", { status: 500 });

  await assert.rejects(
    () => fetchWooProducts(1, 20, serverErrorFetch as typeof fetch),
    /WooCommerce API request failed: HTTP 500/,
  );

  console.log("PASS: HTTP 500 error handling");

  // Test 2: Timeout
  const timeoutFetch = async () => {
    throw new DOMException(
      "The operation was aborted due to timeout",
      "TimeoutError",
    );
  };

  await assert.rejects(
    () => fetchWooProducts(1, 20, timeoutFetch as typeof fetch),
    (error: unknown) =>
      error instanceof DOMException &&
      error.name === "TimeoutError",
  );

  console.log("PASS: API timeout handling");

  // Test 3: Invalid API response
  const invalidResponseFetch = async () =>
    new Response(JSON.stringify({ error: "Invalid data" }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });

  await assert.rejects(
    () => fetchWooProducts(1, 20, invalidResponseFetch as typeof fetch),
    /Unexpected WooCommerce API response/,
  );

  console.log("PASS: Invalid API response handling");
}

runTests().catch((error) => {
  console.error("FAIL:", error);
  process.exitCode = 1;
});
