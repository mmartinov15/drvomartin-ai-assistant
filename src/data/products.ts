export interface ProductCollection {
    name: string;
    description: string;
    materials: string[];
    features: string[];
}

export const productCollections: ProductCollection[] = [
    {
        name: "Memory",
        description: "Personalizovano prstenje koje čuva uspomene.",
        materials: ["nerđajući čelik", "drvo", "epoxy smola"],
        features:  [
      "Mogućnost ugradnje kose",
      "Mogućnost ugradnje dlake ljubimca",
      "Mogućnost ugradnje peska",
      "Mogućnost ugradnje sitnih uspomena"
    ]
    },
    {
        name: "Steel Line",
        description: "Elegantno i moderno prstenje od nerđajućeg čelika i drveta.",
        materials: ["nerđajući čelik", "drvo"],
        features: ["Metalna osnova", "Drveni detalji", "različite vrste drveta"]
    },
    {
        name:"Bentwood",
        description: "Rucno izradjeno prstenje od savijenog drveta.",
        materials: ["drvo"],
        features: ["Rucno izradjeno", "Savijeno drvo", "Razlicite vrste drveta"]
    }
];

export function getCollection(
  name: string
): ProductCollection | null {
  return (
    productCollections.find(
      (collection) => collection.name === name
    ) ?? null
  );
}