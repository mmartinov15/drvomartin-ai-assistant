import assert from "node:assert/strict";

import { matchCategoryRequest } from "../services/categoryRouter.js";
import { businessRules } from "../data/businessRules.js";

const { urls } = businessRules;

// Real customer questions from testing on staging (10 Dec 2026).
const cases: Array<[string, string, string]> = [
  ["treba mi prsten sa zicom", "wire", urls.wireRings],
  ["burme sa žicom", "wire", urls.wireBands],
  ["čelik i drvo", "steel_line", urls.steelRings],
  ["burme od čelika i drveta", "steel_line", urls.steelBands],
  ["treba mi verenički prsten", "engagement", urls.engagementModel],
  ["prsten za veridbu", "engagement", urls.geometry],
  ["drveni", "bentwood", urls.bentwoodRings],
  ["prsten sa epoxy smolom", "epoxy", urls.epoxyRings],
  ["geometrijski prsten", "geometry", urls.geometry],
];

for (const [question, route, url] of cases) {
  const result = matchCategoryRequest(question);

  assert.equal(result?.route, route, `route for "${question}"`);
  assert.ok(result?.answer.includes(url), `link for "${question}"`);
}

// These need the product matcher, not a category link.
const notRouted = [
  "prsten sa zicom od oraha",
  "prsten sa ametistom",
  "steel line memory prsten",
  "želim da pogledam burme",
  "prsten bez žice",
];

for (const question of notRouted) {
  assert.equal(matchCategoryRequest(question), null, `"${question}"`);
}

console.log(`categoryRouter: ${cases.length + notRouted.length} cases passed`);
