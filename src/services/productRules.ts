
export function detectCollection(
  question: string
): string | null {
  const text = question.toLowerCase();

  const memoryKeywords = [
    "dlaka",
    "dlakom",
    "kosa",
    "kosom",
    "uspomena",
    "pesak",
    "perje",
  ];

  const isMemory = memoryKeywords.some(
    (keyword) => text.includes(keyword)
  );

  if (isMemory) {
    return "Memory";
  }

  return null;
}
