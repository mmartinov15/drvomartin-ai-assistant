import "dotenv/config";

import { processWooCustomerQuestion } from "../src/services/wooPipeline.js";
import { getProductMaterials } from "../src/services/productMaterials.js";
import { normalizeText } from "../src/utils/normalizeText.js";

import type {
  CollectionName,
  ProductType,
  ProductFeature,
  ProductPurpose,
} from "../src/data/productCatalog.js";

interface EvalCase {
  id: string;
  question: string;
  collection?: CollectionName;
  productType?: ProductType;
  features?: ProductFeature[];
  purposes?: ProductPurpose[];
  materials?: string[];
  excludedMaterials?: string[];
  excludedFeatures?: ProductFeature[];
  preferredName?: string;
  expectNoMatch?: boolean;
}

const cases: EvalCase[] = [
  {
    id: "E01",
    question: "Tražim drveni prsten.",
    productType: "ring",
    materials: ["prirodno drvo"],
  },
  {
    id: "E02",
    question: "Želim verenički prsten.",
    productType: "ring",
    purposes: ["engagement"],
    preferredName: "Moderna",
  },
  {
    id: "E03",
    question: "Želim verenički prsten od masline.",
    productType: "ring",
    purposes: ["engagement"],
    materials: ["maslina"],
    preferredName: "Moderna",
  },
  {
    id: "E04",
    question: "Tražim burme.",
    productType: "wedding_bands",
  },
  {
    id: "E05",
    question: "Želim prsten od savijenog drveta.",
    collection: "Bentwood",
    productType: "ring",
    materials: ["prirodno drvo"],
  },
  {
    id: "E06",
    question: "Tražim prsten od čelika i drveta.",
    collection: "Steel Line",
    productType: "ring",
    materials: ["nerđajući čelik", "prirodno drvo"],
  },
  {
    id: "E07",
    question: "Želim prsten sa tigrovim okom.",
    collection: "Steel Line",
    productType: "ring",
    features: ["crystal"],
    materials: ["tigrovo oko"],
  },
  {
    id: "E08",
    question: "Želim prsten sa dečjom kosom.",
    collection: "Steel Line",
    productType: "ring",
    features: ["memory"],
    materials: ["dečja kosa"],
  },
  {
    id: "E09",
    question: "Želim prsten geometrijskog oblika.",
    collection: "Bentwood",
    productType: "ring",
    features: ["geometry"],
  },
  {
    id: "E10",
    question: "Želim prsten od oraha sa epoxy smolom.",
    collection: "Bentwood",
    productType: "ring",
    features: ["epoxy"],
    materials: ["orah", "epoxy smola"],
  },
  {
    id: "E11",
    question: "Tražim prsten sa bakarnom žicom.",
    collection: "Bentwood",
    productType: "ring",
    features: ["wire"],
    materials: ["bakar"],
  },
  {
    id: "E12",
    question: "Želim prsten od belog hrasta.",
    productType: "ring",
    materials: ["beli hrast"],
  },
  {
    id: "E13",
    question: "Želim drveni prsten bez čelika.",
    productType: "ring",
    materials: ["prirodno drvo"],
    excludedMaterials: ["nerđajući čelik"],
  },
  {
    id: "E14",
    question: "Želim Steel Line prsten, ali ne Memory.",
    collection: "Steel Line",
    productType: "ring",
    excludedFeatures: ["memory"],
  },
  {
    id: "E15",
    question: "Želim prsten sa kosom deteta, ali bez dlake ljubimca.",
    collection: "Steel Line",
    productType: "ring",
    features: ["memory"],
    materials: ["dečja kosa"],
    excludedMaterials: ["dlaka ljubimca"],
  },
  {
    id: "E16",
    question: "Želim kutijicu za prsten.",
    productType: "ring_box",
  },
  {
    id: "E17",
    question: "Želim merač veličine prstena.",
    productType: "ring_sizer",
  },
  {
    id: "E18",
    question: "Želim Bentwood prsten sa ametistom.",
    expectNoMatch: true,
  },
];

interface EvalResult {
  id: string;
  question: string;
  status: "PASS" | "FAIL" | "ERROR";
  matches: number;
  bestProduct: string;
  durationMs: number;
  issues: string[];
}

async function evaluate(testCase: EvalCase): Promise<EvalResult> {
  const start = Date.now();
  const issues: string[] = [];

  console.log(`\n========== ${testCase.id} ==========`);
  console.log("Question:", testCase.question);

  try {
    const result = await processWooCustomerQuestion(testCase.question);

    const matches = result.matchedProducts;
    const best = matches[0]?.product;

    console.log("Classification:", result.classification);

    console.log("Reply:", result.reply);
    console.log("Total matches:", matches.length);

    console.table(
      matches.slice(0, 5).map((match) => ({
        id: match.product.id,
        product: match.product.name,
        collection: match.product.collection,
        type: match.product.productType,
        features: match.product.productFeatures?.join(", "),
        score: match.score,
        stock: match.product.stockStatus,
        matched: match.matchedTerms.join(", "),
      })),
    );

    if (result.classification.intent !== "product_recommendation") {
      issues.push("Incorrect intent");
    }

    if (!result.reply.trim()) {
      issues.push("Empty response");
    }

    if (testCase.expectNoMatch) {
      if (matches.length !== 0) {
        issues.push("Incompatible combination returned products");
      }

      if (!result.reply.includes("Nisam pronašao proizvod")) {
        issues.push("Missing no-match response");
      }
    } else {
      if (!best) {
        issues.push("No matching products");
      }

      for (const match of matches) {
        const product = match.product;
        const materials = getProductMaterials(product);

        if (testCase.collection && product.collection !== testCase.collection) {
          issues.push(`Incorrect collection: ${product.id}`);
        }

        if (
          testCase.productType &&
          product.productType !== testCase.productType
        ) {
          issues.push(`Incorrect product type: ${product.id}`);
        }

        for (const feature of testCase.features ?? []) {
          if (!product.productFeatures?.includes(feature)) {
            issues.push(`Missing feature ${feature}: ${product.id}`);
          }
        }

        for (const feature of testCase.excludedFeatures ?? []) {
          if (product.productFeatures?.includes(feature)) {
            issues.push(`Excluded feature ${feature}: ${product.id}`);
          }
        }

        for (const material of testCase.materials ?? []) {
          if (
            !materials.searchable.some(
              (value) => normalizeText(value) === normalizeText(material),
            )
          ) {
            issues.push(`Missing material ${material}: ${product.id}`);
          }
        }

        for (const material of testCase.excludedMaterials ?? []) {
          if (
            materials.fixed.some(
              (value) => normalizeText(value) === normalizeText(material),
            )
          ) {
            issues.push(`Excluded material ${material}: ${product.id}`);
          }
        }
      }

      for (const purpose of testCase.purposes ?? []) {
        if (!result.classification.purposes.includes(purpose)) {
          issues.push(`Missing classified purpose: ${purpose}`);
        }

        if (best && !best.purposes?.includes(purpose)) {
          issues.push(`Best product missing purpose: ${purpose}`);
        }
      }

      if (
        testCase.preferredName &&
        best &&
        !normalizeText(best.name).includes(
          normalizeText(testCase.preferredName),
        )
      ) {
        issues.push(
          `Preferred model not ranked first: ${testCase.preferredName}`,
        );
      }

      if (best) {
        console.log("Best product details:", {
          id: best.id,
          name: best.name,
          materials: getProductMaterials(best),
          attributes: best.attributes,
          price: best.price,
          url: best.productUrl,
          stock: best.stockStatus,
        });

        if (!best.productUrl) {
          issues.push("Missing product URL");
        } else if (!result.reply.includes(best.productUrl)) {
          issues.push("Product URL missing from reply");
        }

        if (best.price !== null) {
          const expectedPrice = `${best.price.toLocaleString("sr-RS")} ${best.currency}`;

          if (!result.reply.includes(expectedPrice)) {
            issues.push("Incorrect or missing price");
          }
        }

        if (
          best.stockStatus === "outofstock" &&
          !result.reply.includes("nije označen kao dostupan na stanju")
        ) {
          issues.push("Missing availability warning");
        }
      }
    }

    const status = issues.length === 0 ? "PASS" : "FAIL";

    console.log("Status:", status);

    if (issues.length > 0) {
      console.log("Issues:", issues);
    }

    return {
      id: testCase.id,
      question: testCase.question,
      status,
      matches: matches.length,
      bestProduct: best?.name ?? "-",
      durationMs: Date.now() - start,
      issues,
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);

    console.error("ERROR:", message);

    return {
      id: testCase.id,
      question: testCase.question,
      status: "ERROR",
      matches: 0,
      bestProduct: "-",
      durationMs: Date.now() - start,
      issues: [message],
    };
  }
}

async function run() {
  const results: EvalResult[] = [];

  for (const testCase of cases) {
    results.push(await evaluate(testCase));
  }

  console.log("\n========== EVALUATION SUMMARY ==========");

  console.table(
    results.map((result) => ({
      id: result.id,
      status: result.status,
      matches: result.matches,
      bestProduct: result.bestProduct,
      durationMs: result.durationMs,
      issues: result.issues.length,
    })),
  );

  const passed = results.filter((result) => result.status === "PASS").length;

  const failed = results.filter((result) => result.status === "FAIL").length;

  const errors = results.filter((result) => result.status === "ERROR").length;

  console.log(`Passed: ${passed}`);
  console.log(`Failed: ${failed}`);
  console.log(`Errors: ${errors}`);
  console.log(`Total: ${results.length}`);

  console.log(`Success rate: ${((passed / results.length) * 100).toFixed(1)}%`);

  console.log("\n========== FAILED CASES ==========");

  for (const result of results) {
    if (result.status !== "PASS") {
      console.log({
        id: result.id,
        question: result.question,
        issues: result.issues,
      });
    }
  }

  if (failed > 0 || errors > 0) {
    process.exitCode = 1;
  }
}

run().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
