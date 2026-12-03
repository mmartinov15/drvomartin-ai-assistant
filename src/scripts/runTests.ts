import { readdirSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { join } from "node:path";

// Tests that need a running AI model (Ollama/OpenRouter)
// or the live WooCommerce store.
const INTEGRATION_TESTS = new Set([
  "ai.test.ts",
  "classifier.test.ts",
  "negativeRequest.test.ts",
  "openrouterClassifier.test.ts",
  "responseGenerator.test.ts",
  "wooPipeline.test.ts",
  "wooProductMapper.test.ts",
  "wooProductMatcher.test.ts",
]);

const mode = process.argv[2] ?? "unit";

if (!["unit", "integration", "all"].includes(mode)) {
  throw new Error("Invalid mode. Use unit, integration or all.");
}

const testDir = join("src", "tests");

const files = readdirSync(testDir)
  .filter((file) => file.endsWith(".test.ts"))
  .filter((file) => {
    if (mode === "all") return true;
    const isIntegration = INTEGRATION_TESTS.has(file);
    return mode === "integration" ? isIntegration : !isIntegration;
  })
  .sort();

const failed: string[] = [];

for (const file of files) {
  console.log(`\n▶ ${file}`);

  const result = spawnSync(
    process.execPath,
    ["--import", "tsx", join(testDir, file)],
    { stdio: "inherit" },
  );

  if (result.status !== 0) {
    failed.push(file);
  }
}

console.log("\n========== TEST SUMMARY ==========");
console.log(`Mode: ${mode}`);
console.log(`Files: ${files.length}`);
console.log(`Passed: ${files.length - failed.length}`);
console.log(`Failed: ${failed.length}`);

for (const file of failed) {
  console.log(`  ✗ ${file}`);
}

if (failed.length > 0) {
  process.exitCode = 1;
}
