export const businessRules = {
  contact: {
    phone: "+381 63 875 2008",
    email: "info@drvomartin.com",
    instagram: "@drvo.martin",
    hours: "pon–pet od 9 do 17h",
  },

  urls: {
    contact: "https://drvomartin.com/kontaktirajte-nas/",
    weddingBands: "https://drvomartin.com/kategorija-proizvoda/burme/",
    shop: "https://drvomartin.com/shop/",
    ringSizer: "https://drvomartin.com/product/merac-za-prstenje/",
    engagementModel: "https://drvomartin.com/product/prsten-moderna/",
    bentwoodRings: "https://drvomartin.com/kategorija-proizvoda/prstenje/bentwood-prstenje/",
    wireRings: "https://drvomartin.com/kategorija-proizvoda/prstenje/bentwood-prstenje/bentwood-sa-zicom/",
    epoxyRings: "https://drvomartin.com/kategorija-proizvoda/prstenje/bentwood-prstenje/bentwood-epoxy/",
    geometry: "https://drvomartin.com/kategorija-proizvoda/prstenje/bentwood-prstenje/geometrija/",
    steelRings: "https://drvomartin.com/kategorija-proizvoda/prstenje/steel-line-prstenje-sa-drvetom/",
    bentwoodBands: "https://drvomartin.com/kategorija-proizvoda/burme/bentwood-burme/",
    wireBands: "https://drvomartin.com/kategorija-proizvoda/burme/bentwood-burme/bentwood-sa-zicom-burme/",
    epoxyBands: "https://drvomartin.com/kategorija-proizvoda/burme/bentwood-burme/bentwood-epoxy-burme/",
    steelBands: "https://drvomartin.com/kategorija-proizvoda/burme/metal-i-drvo-burme/",
  },

  memory: {
    requiresContact: true,
    contactMessage:
      "Za izradu Memory prstena potrebno je da nas kontaktirate kako bismo se dogovorili o detaljima personalizacije i izrade.",
  },

  customOrders: {
    enabled: true,
    requiresContact: true,
    guaranteeManufacturing: false,
    contactMessage:
      "Tražena kombinacija trenutno nije dostupna u našem online katalogu. Kontaktirajte nas kako bismo utvrdili mogućnost izrade prema vašim željama.",
  },

  ringSizer: {
    isFree: true,
    standaloneOrderAllowed: true,
    message:
      "Merač veličine prstena je besplatan i možete ga poručiti samostalno, bez kupovine prstena.",
  },

  engagement: {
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
