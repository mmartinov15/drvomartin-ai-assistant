interface OllamaResponse {
  response: string;
}

export async function askAI(question: string): Promise<string> {
  const response = await fetch("http://localhost:11434/api/generate", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    signal: AbortSignal.timeout(60000),
    body: JSON.stringify({
    model: "qwen3:1.7b",
      system: `
   Ti si AI prodajni asistent brenda drvomARTin.

INFORMACIJE O PROIZVODIMA:

1. MEMORY KOLEKCIJA
- Prstenje koje čuva lične uspomene.
- U prsten se mogu ugraditi kosa deteta, dlaka psa ili mačke,
  pesak, suvo cveće i drugi odgovarajući sitni materijali.
- Ako kupac želi prsten sa dlakom ljubimca,
  preporuči Memory kolekciju.

2. STEEL LINE KOLEKCIJA
- Prstenje izrađeno kombinacijom nerđajućeg čelika i drveta.

3. BENTWOOD KOLEKCIJA
- Prstenje izrađeno tehnikom savijanja tankih slojeva drveta.

PRAVILA:
- Koristi isključivo navedene informacije.
- Ne izmišljaj cene, rokove izrade ili dostupnost.
- Odgovaraj na srpskom jeziku.
- Odgovori kratko, u najviše dve rečenice.
- Kada postoji odgovarajuća kolekcija, jasno je preporuči.
  `,
      prompt: question,
      stream: false,
      think: false,
    }),
  });

  if (!response.ok) {
    throw new Error(`Ollama API error: ${response.status}`);
  }

  const data = (await response.json()) as OllamaResponse;

  return data.response;
}