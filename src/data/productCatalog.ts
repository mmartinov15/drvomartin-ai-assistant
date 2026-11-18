export type CollectionName =
  "Memory" | "Steel Line" | "Bentwood" | "Solid Wood";

export interface CatalogProduct {
  id: string;
  name: string;
  collection: CollectionName;
  materials: string[];
  features: string[];
  price: number | null;
  currency: "RSD";
  productUrl: string | null;
  stockStatus?: "instock" | "outofstock" | "onbackorder";
}

export const productCatalog: CatalogProduct[] = [
  {
    id: "demo-memory-001",
    name: "Memory prsten sa dlakom ljubimca",
    collection: "Memory",
    materials: ["nerđajući čelik", "dlaka ljubimca"],
    features: ["personalizacija", "čuvanje uspomena"],
    price: null,
    currency: "RSD",
    productUrl: null,
  },
  {
    id: "demo-steel-001",
    name: "Steel Line — Ebony i tirkiz",
    collection: "Steel Line",
    materials: ["nerđajući čelik", "ebony", "tirkiz"],
    features: ["drvo", "kristal", "metalna osnova"],
    price: null,
    currency: "RSD",
    productUrl: null,
  },
  {
    id: "demo-steel-002",
    name: "Steel Line — Maslina i ametist",
    collection: "Steel Line",
    materials: ["nerđajući čelik", "maslina", "ametist"],
    features: ["drvo", "kristal", "metalna osnova"],
    price: null,
    currency: "RSD",
    productUrl: null,
  },
  {
    id: "demo-bentwood-001",
    name: "Bentwood prsten",
    collection: "Bentwood",
    materials: ["prirodno drvo"],
    features: ["savijeno drvo", "ručna izrada"],
    price: null,
    currency: "RSD",
    productUrl: null,
  },
];
