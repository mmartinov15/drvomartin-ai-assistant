export const businessRules = {
  urls: {
    contact: "https://drvomartin.com/kontaktirajte-nas/",
    weddingBands: "https://drvomartin.com/kategorija-proizvoda/burme/",
  },

  memory: {
    requiresContact: true,
    contactMessage:
      "Za izradu Memory prstena potrebno je da nas kontaktirate kako bismo se dogovorili o detaljima personalizacije i izrade.",
  },

  customOrders: {
    enabled: true,
    requiresContact: true,
    GuaranteeManufacturing: true,
    contactMessage:
      "Tražena kombinacija trenutno nije dostupna u našem online katalogu. Kontaktirajte nas kako bismo utvrdili mogućnost izrade prema vašim željama.",
  },
  ringSizer: {
    isFree: true,
    standalineOrderAllowed: true,
    message:
      "Merač veličine prstena je besplatan i možete ga poručiti samostalno, bez kupovine prstena.",
  },
  engagment: {
    preferredModel: "Moderna",
    askForMaterial: true,
    askForSize: true,
  },
  weddingBands: {
    allowCategoryRecommendation: true,
  },
  generalRingRecommendation: {
    askForPreferences: true,
  },
  variableProducts: {
    explainSelectableMaterials: true,
    requireFinalPriceVerification: true,
  },
  unavailableProducts: {
    requiresContact: true,
    contactMessage:
      "Kontaktirajte nas radi provere dostupnosti i mogućnosti izrade ovog modela.",
  },
} as const;
