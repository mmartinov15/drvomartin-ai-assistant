
export function detectCollection(
  question: string
): string | null {
  const normalized = question
    .toLowerCase()
    .normalize("NFC");

  const memoryPatterns = [
    /\bdlak\w*/u,
    /\bkos(?:a|e|i|u|om)\b/u,
    /\bpes(?:ak|ka|ku|kom)\b/u,
    /\bperj\w*/u,
    /\buspomen\w*/u,
  ];

  const isMemory = memoryPatterns.some(
    (pattern) => pattern.test(normalized)
  );

  if (isMemory) {
    return "Memory";
  }

  return null;
}


export function rejectsMemory(question: string): boolean {
  const normalized = question
    .toLowerCase()
    .normalize("NFC");

  const rejectionPatterns = [
    /\bne želim\b.*\b(dlak\w*|kos(?:a|e|i|u|om)|uspomen\w*)/u,
    /\bne bih\b.*\b(dlak\w*|kos(?:a|e|i|u|om)|uspomen\w*)/u,
    /\bbez\b\s+(dlak\w*|kos(?:a|e|i|u|om)|uspomen\w*)/u,
  ];

  return rejectionPatterns.some(
    (pattern) => pattern.test(normalized)
  );
}
