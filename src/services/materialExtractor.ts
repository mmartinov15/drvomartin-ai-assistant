


function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/đ/g, "dj");
}

export function extractMaterialsFromName(
  productName: string
): string[] {
  const name = normalizeText(productName);
  const materials: string[] = [];

  const rules = [
    {
      material: "dlaka ljubimca",
      pattern: /\bdlak\w*\s+ljubimca\b/u
    },
    {
      material: "dečja kosa",
      pattern: /\bdecj\w*\s+kos\w*\b/u
    },
    {
      material: "amarant",
      pattern: /\bamarant\w*\b/u
    },
    {
      material: "tikovina",
      pattern: /\btikovin\w*\b/u
    }
  ];

  for (const rule of rules) {
    if (rule.pattern.test(name)) {
      materials.push(rule.material);
    }
  }

  return materials;
}
