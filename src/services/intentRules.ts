
export function detectPurchaseIntent(
  question: string
): "product_recommendation" | null {
  const normalized = question
    .toLowerCase()
    .normalize("NFC");

  // Razdvajamo rečenice da negacija u jednoj
  // ne utiče na pozitivan zahtev u drugoj.
  const sentences = normalized.split(/[.!?]+/);

  for (const sentence of sentences) {
    const text = sentence.trim();

    // Jasno izražena namera da kupac traži prsten.
   
const wantsRing =
  /(?:^|[^\p{L}])(?:želim|tražim|hoću)(?!\p{L}).*\bprsten\w*/u.test(text);

const wantsMemory =
  /(?:^|[^\p{L}])želim da sačuvam(?!\p{L}).*\bu prsten\w*/u.test(text);

    // Odbijanje na početku iste rečenice.
    const rejected =
      /^\s*ne\s+(?:želim|tražim|hoću)\b/u.test(text);

    if ((wantsRing || wantsMemory) && !rejected) {
      return "product_recommendation";
    }
  }

  return null;
}
