export interface ProductCollection {
  name: string;
  description: string;
  materials: string[];
  features: string[];
}

export const productCollections: ProductCollection[] = [
  {
    name: "Steel Line",
    description: "Prstenje i burme sa osnovom od nerđajućeg čelika.",
    materials: [
      "nerđajući čelik",
      "prirodno drvo",
      "kristali",
      "poludrago kamenje",
    ],
    features: [
      "Metalna osnova",
      "Modeli sa prirodnim drvetom",
      "Modeli sa kristalima i poludragim kamenjem",
      "Memory modeli sa ličnim uspomenama",
    ],
  },
  {
    name: "Bentwood",
    description: "Ručno izrađeno prstenje i burme od savijenih slojeva drveta.",
    materials: ["prirodno drvo"],
    features: [
      "Ručna izrada",
      "Standardni modeli",
      "Modeli sa epoxy smolom",
      "Modeli sa metalnom žicom",
      "Geometrijski modeli",
      "Različite vrste drveta",
    ],
  },
];

export const memoryProductContext = {
  name: "Memory",
  collection: "Steel Line",
  description:
    "Personalizovani modeli prstenja i burmi koji čuvaju lične uspomene.",
  features: [
    "Mogućnost ugradnje kose",
    "Mogućnost ugradnje dlake ljubimca",
    "Mogućnost ugradnje peska",
    "Mogućnost ugradnje perja",
  ],
};

export function getCollection(name: string): ProductCollection | null {
  const collectionName = name === "Memory" ? "Steel Line" : name;

  return (
    productCollections.find(
      (collection) => collection.name === collectionName,
    ) ?? null
  );
}
