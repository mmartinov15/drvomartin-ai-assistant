import { businessRules } from "./businessRules.js";

/**
 * Verified store facts, confirmed by the shop owner (Dec 2026).
 * The assistant answers general questions ONLY from these entries.
 * Order matters: the first matching topic wins, so specific topics
 * (resizing, shipping abroad) come before general ones (size, delivery).
 */

export interface StoreFaqEntry {
  topic: string;
  // Patterns run on normalized text: lowercase, no diacritics, đ → dj.
  patterns: RegExp[];
  answer: string;
}

const { phone, email, instagram, hours } = businessRules.contact;
const { contact, shop, ringSizer } = businessRules.urls;

export const storeFaq: StoreFaqEntry[] = [
  {
    topic: "metals",
    patterns: [/\bzlat\w*/u, /\bsrebr\w*/u, /\bplatin\w*/u],
    answer:
      "Ne radimo zlato i srebro. Naše prstenje je od drveta i kombinacija sa drvetom: " +
      "drvo i nerđajući čelik (Steel Line), drvo i smola, i drvo sa metalnom žicom (Bentwood). " +
      `Pogledajte ponudu: ${shop}`,
  },
  {
    topic: "engraving",
    patterns: [/\bgravir\w*/u, /\bugravir\w*/u],
    answer:
      "Graviranje ne radimo. Ako želite prsten sa ličnom uspomenom, " +
      `pogledajte Memory prstenje ili nam pišite: ${contact}`,
  },
  {
    topic: "resizing",
    patterns: [
      /\b(promen|menja)\w*\s+(\w+\s+)?velicin\w*/u,
      /\bvelicin\w*\s+(\w+\s+)?(promen|menja)\w*/u,
      /\b(prosir|suz|smanj|povecat|povecav)\w*/u,
    ],
    answer:
      "Veličina se ne može menjati posle izrade. Svaki prsten se pravi posebno, " +
      "pa druga veličina znači izradu novog prstena. Zato je važno da veličinu tačno izmerite pre porudžbine.",
  },
  {
    topic: "ring_size",
    patterns: [/\bvelicin\w*/u, /\bizmer\w*/u, /\bmerac\w*/u, /\bmerenj\w*/u],
    answer:
      "Veličinu možete odrediti na 3 načina:\n" +
      `1. Poručite naš besplatan merač: ${ringSizer}\n` +
      "2. Izmerite prst u zlatari.\n" +
      "3. Koristite aplikaciju za merenje veličine prstena (Google Play ili App Store).\n" +
      "Radimo EU veličine od 41 do 68, a i međuveličine (npr. 41,5): za njih nas kontaktirajte. " +
      "Veličina se kasnije ne može menjati, pa je važno da je tačno izmerite.",
  },
  {
    topic: "shipping_abroad",
    patterns: [
      /\binostran\w*/u,
      /\bvan srbij\w*/u,
      /\b(hrvatsk|zagreb|bosn|sarajev|crn\w* gor|podgoric|slovenij|ljubljan|makedonij|skopj|nemack|austrij|evrop)\w*/u,
    ],
    answer:
      "U inostranstvo šaljemo kada postoji direktna autobuska linija iz Beograda (na primer Zagreb), " +
      "jer je to za nas najsigurnije. Plaćanje je tada unapred, karticom ili uplatom na račun. " +
      `Pišite nam za vaš grad: ${contact}`,
  },
  {
    topic: "payment",
    patterns: [/\bplac\w*/u, /\bplat(i|im|imo|ite|iti)\b/u, /\bpouzec\w*/u, /\bkartic\w*/u, /\buplat\w*/u],
    answer:
      "U Srbiji se plaća pouzećem. Za slanje u inostranstvo plaćanje je unapred, karticom ili uplatom na račun.",
  },
  {
    topic: "delivery",
    patterns: [
      /\bdostav\w*/u,
      /\bisporuk\w*/u,
      /\bpostarin\w*/u,
      /\bkurir\w*/u,
      /\brok\w*/u,
      /\bkoliko traje\b/u,
      /\bkada (stize|ce stici|mogu da dobijem)\b/u,
    ],
    answer:
      "Izrada traje oko 10 radnih dana. Šaljemo Post Ekspresom: isporuka traje 2–3 radna dana " +
      "od završetka prstena, a dostava košta oko 600 dinara.",
  },
  {
    topic: "returns",
    patterns: [
      /\bpovra\w*/u,
      /\bvratit\w*/u,
      /\breklamac\w*/u,
      /\bgarancij\w*/u,
      /\bzamen\w*/u,
    ],
    answer:
      "Svaki prsten izrađujemo po meri, pa vam pre slanja uvek pošaljemo fotografiju gotovog prstena " +
      "da potvrdite kako izgleda. Ako vremenom prsten izgubi sjaj, možete nam ga poslati na doradu. " +
      `Za sva pitanja posle kupovine javite nam se: ${phone}, ${email}.`,
  },
  {
    topic: "ordering",
    patterns: [
      /\bporuc\w*/u,
      /\bnaruc\w*/u,
      /\bkako (da|mogu da) kupi\w*/u,
      /\bkupovin\w*/u,
    ],
    answer:
      "Gotov model poručujete direktno na sajtu: izaberete model i veličinu i dodate ga u korpu. " +
      "Za poseban dizajn pišite nam preko kontakt forme, mejla ili poruke, odgovaramo lično u roku od 24h. " +
      `Kontakt: ${contact}`,
  },
  {
    topic: "location",
    patterns: [
      /\bgde se nalaz\w*/u,
      /\bgde ste\b/u,
      /\blokacij\w*/u,
      /\badres\w*/u,
      /\batelje\w*/u,
      /\bradno vreme\b/u,
    ],
    answer:
      `Naš atelje je u Šušari kod Vršca. Radimo ${hours}. ` +
      `Prstenje šaljemo na vašu adresu, a za dogovor nas pozovite na ${phone} ili pišite na ${email}.`,
  },
  {
    topic: "contact",
    patterns: [
      /\bkontakt\w*/u,
      /\btelefon\w*/u,
      /\bbroj\w*/u,
      /\bmejl\w*/u,
      /\be-?mail\w*/u,
      /\bpozov\w*/u,
      /\bjavi\w*/u,
    ],
    answer:
      `Pozovite nas na ${phone} ili pišite na ${email}. Na Instagramu smo ${instagram}. ` +
      `Radimo ${hours}, a poruku možete poslati i preko sajta: ${contact}`,
  },
  {
    topic: "prices",
    patterns: [/\bcen\w*/u, /\bkosta\w*/u, /\bkoliko je\b/u],
    answer:
      "Cene zavise od modela i materijala i navedene su na stranici svakog proizvoda. " +
      `Pogledajte ponudu: ${shop}. Ako tražite konkretan model, napišite koji vas zanima.`,
  },
];
