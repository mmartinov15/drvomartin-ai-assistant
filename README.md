# drvomARTin AI Shopping Assistant

An AI shopping assistant for [drvomartin.com](https://drvomartin.com), a WooCommerce store that sells handmade wooden rings and wedding bands. Customers ask questions in Serbian. The assistant works out what they want, finds matching products in the live catalog, and replies with real product links. When a request needs a human (a personalised Memory ring, an out-of-stock model, a custom order), it sends the customer to the contact page.

Built as the main project of a six-week Forward Deployed AI Engineer program. The focus is on reliability over cleverness: **the LLM interprets the customer, and code decides what is true.**

DEMO link 'https://www.loom.com/share/630be058779b4f789e0b5d0b1c20ba77'

---

## The business problem

- Customers describe what they want in their own words ("a ring with my dog's fur", "steel, but no crystals", "wedding bands that aren't Bentwood").
- The catalog has three product lines with rules that aren't obvious from product names. For example, Memory rings and real crystals exist only in the Steel Line collection, and turquoise _resin_ is not a turquoise _crystal_.
- A generic chatbot would invent prices, delivery times and products that don't exist. In a jewelry shop, a wrong promise costs a sale or a refund.

**Goal:** answer common product questions instantly and correctly, and hand everything uncertain to a human.

---

## How it works

```mermaid
flowchart LR
    A[Customer on drvomartin.com] --> B[WordPress plugin<br/>chat widget]
    B -->|server-side call<br/>with API key| C[Node.js API<br/>/api/chat]
    C --> D[LLM classifier<br/>intent, collection, features]
    D --> E[Deterministic rules<br/>negations, exclusions,<br/>collection conflicts]
    E --> F[Product matcher<br/>live WooCommerce catalog]
    F --> G[Response decision<br/>recommend / clarify /<br/>contact / custom order]
    G --> H[Reply built from<br/>business rules + real products]
    H --> B
```

**Request flow**

1. **WordPress plugin** (`drvomartin-ai-chat/`): renders the chat widget and forwards questions to the API from the server. The API key never reaches the browser.
2. **API** (`src/server.ts`): API-key check with a timing-safe compare, CORS allowlist, per-visitor and global rate limiting (`rateLimiter.ts`), 4 KB body limit, input validation.
3. **Classification** (`src/services/classifier.ts`): the LLM returns strict JSON (intent, collection, product type, features, purposes, confidence), validated with Zod. Wrong or malformed output is rejected, not passed on.
4. **Deterministic layer** (`src/services/pipeline.ts`, `negativePreferences.ts`, `requestConstraints.ts`, `productRules.ts`): finds explicit rejections ("bez perja", "ali ne Memory"), applies product rules (Memory → Steel Line) and resolves conflicts. **Explicit customer exclusions always override the model.**
5. **Catalog matching** (`productMatcher.ts`, `wooPipeline.ts`): read-only WooCommerce REST API over HTTPS, mapped to an internal product model and cached for 5 minutes.
6. **Response decision** (`responseDecision.ts`): one of `product_recommendation`, `clarification`, `category_recommendation`, `contact_required`, `custom_order` or `informational`.
7. **Reply** (`businessResponseBuilder.ts`): built from configured business rules (`src/data/businessRules.ts`) and real product data. The LLM only writes free text for informational questions, where no catalog fact is at stake.

---

## Key design decisions

| Decision                                                    | Why                                                                                                                                                                                                                          |
| ----------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **LLM for understanding, code for facts**                   | Prices, availability and product rules come from the catalog and from configuration, never from the model. This removes the most expensive kind of hallucination.                                                            |
| **Structured output + Zod validation**                      | Every model response is checked against a schema. Invalid JSON or values outside the schema become handled errors, not wrong answers.                                                                                        |
| **Deterministic override of negations**                     | Small models often miss "I _don't_ want X". Rejections are detected with rules and always win over the model's guess.                                                                                                        |
| **Swappable provider** (`AI_PROVIDER=ollama \| openrouter`) | Local Ollama (`qwen3:1.7b`) for free, private development. OpenRouter (default `gpt-4o-mini`) when quality and latency matter. Same schema, same code path.                                                                  |
| **Structured catalog matching instead of vector search**    | The product data is already structured (categories, attributes, stock status). Matching on those fields is exact, explainable and testable. Semantic retrieval is planned for unstructured content (FAQ, care instructions). |
| **Human-in-the-loop by design**                             | Memory rings, custom combinations and out-of-stock items always go to the contact page. The assistant never confirms an order or promises a delivery time.                                                                   |
| **Secrets stay on the server**                              | WooCommerce keys and the chat API key live in `.env` on the backend. The browser only talks to WordPress.                                                                                                                    |

---

## Evaluation

The project has development, holdout and live-catalog evaluation sets, plus unit tests for each rule module.

| Evaluation                                                  | Result                              | Notes                                                                                     |
| ----------------------------------------------------------- | ----------------------------------- | ----------------------------------------------------------------------------------------- |
| Live WooCommerce catalog (`evals/runWooCatalogEvals.ts`)    | **18/18 passed**                    | Real products: collection, type, materials, exclusions, preferred models                  |
| Holdout classification (`evals/run.ts holdout`, qwen3:1.7b) | Intent **100%**, collection **80%** | 10 unseen questions; average latency ~7.3 s, max 18.4 s                                   |
| Response consistency validator | **12/12** | Was 6/7: it missed rephrased recommendations. Now covers advice and "best choice" wording, negation and sentence boundaries |
| Memory rejection rules                                      | **20/20**                           | Fixed by adding "perje" forms to the material dictionary (was 19/20)                      |

Failed cases and their causes are written up in `evals/results/`. The limitations are documented rather than hidden.

---

## Getting started

**Requirements:** Node.js 20+, npm, and either [Ollama](https://ollama.com) with `qwen3:1.7b` or an OpenRouter API key. WooCommerce REST API keys (read-only) are needed for the live catalog.

```bash
git clone <repo-url>
cd drvomartin-ai-assistant
npm install
cp .env.example .env   # then fill in your values
```

**Environment variables**

| Variable                                                   | Purpose                                                      |
| ---------------------------------------------------------- | ------------------------------------------------------------ |
| `AI_PROVIDER`                                              | `ollama` (default) or `openrouter`                           |
| `OPENROUTER_API_KEY`                                       | Required when using OpenRouter                               |
| `OPENROUTER_MODEL`                                         | Optional, default `openai/gpt-4o-mini`                       |
| `WOOCOMMERCE_URL`                                          | Store URL (HTTPS only)                                       |
| `WOOCOMMERCE_CONSUMER_KEY` / `WOOCOMMERCE_CONSUMER_SECRET` | Read-only WooCommerce API keys                               |
| `CHAT_API_KEY`                                             | Shared secret between WordPress and the API (32+ characters) |
| `PORT` / `HOST`                                            | Default `3000` / `127.0.0.1`                                 |

**Run**

```bash
npm run dev          # start the API in development (tsx)
npm run build        # compile TypeScript to dist/
npm start            # run the compiled server
npm run typecheck    # type check without building
```

**Test and evaluate**

```bash
npm test                                        # unit tests (offline, no AI or store needed)
npm run test:integration                        # tests that call the AI model or live WooCommerce
npm run test:all                                # everything
npx tsx src/tests/memoryRejection.test.ts       # any single test file
npx tsx evals/run.ts development                # classification eval
npx tsx evals/run.ts holdout                    # holdout eval
npx tsx evals/runWooCatalogEvals.ts             # live catalog eval
```

**Example request**

```bash
curl -X POST http://127.0.0.1:3000/api/chat \
  -H "Content-Type: application/json" \
  -H "X-API-Key: $CHAT_API_KEY" \
  -d '{"question": "Tražim burme od čelika i drveta, ali bez kristala."}'
```

---

## Project structure

```
src/
  server.ts               HTTP API: auth, CORS, rate limit, validation
  services/
    classifier.ts         LLM classification (Ollama / OpenRouter)
    pipeline.ts           Orchestration: classify → rules → match → decide → reply
    negativePreferences.ts, requestConstraints.ts, productRules.ts
    productMatcher.ts     Scoring products against the request
    responseDecision.ts   Which kind of answer to give
    businessResponseBuilder.ts
    woocommerceClient.ts, wooProductMapper.ts, wooPipeline.ts, catalogCache.ts
  data/                   Business rules, material dictionary, catalog types
  schemas/                Zod schemas for model output
  tests/                  Unit tests per module
evals/                    Evaluation datasets, runners and results
drvomartin-ai-chat/       WordPress plugin (chat widget + server-side proxy)
```

---

## Known limitations

- **Small evaluation sets** (10 development, 10 holdout, 18 catalog cases), each run once. The results show direction, not statistical confidence.
- **Rate limiting is in memory**, so it works for one server instance only. Scaling out would need a shared store such as Redis.
- **The small local model is slow** (about 7 s average) and misses rarer phrasings ("dlaka mačke", wood-bending → Bentwood). The rule layer covers known cases, not unknown ones.
- **Rule-based language handling** (negations, materials, recommendation phrases) covers known phrasings only. New wording needs new entries, so the consistency validator is a safety net, not a guarantee.
- **Single-turn answers.** Each message is answered on its own; a follow-up such as "size 56, olive" is not linked to the previous question yet.
- **Serbian only.**

## Roadmap

- [x] One `npm test` command (unit and integration suites separated)
- [ ] CI on every push
- [ ] Expand the evaluation set to 40+ cases (ambiguous, adversarial, no-answer)
- [ ] Prompt-injection and "I don't know" guardrail tests
- [ ] Semantic retrieval for FAQ and care content
- [x] Per-visitor rate limiting: WordPress sends an anonymous HMAC visitor ID, plus a global safety limit
- [ ] Cost and latency comparison: local model vs hosted model

---

**Author:** Marina Martinov. Forward Deployed AI Engineer program project, 2026.
