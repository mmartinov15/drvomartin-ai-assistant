export type CollectionName =
  "Memory" | "Steel Line" | "Bentwood" | "Solid Wood" | "Other";

export type ProductType =
  "ring" | "wedding_bands" | "ring_box" | "ring_sizer" | "other";

export type ProductFeature =
  "standard" | "epoxy" | "wire" | "geometry" | "crystal" | "memory";

export type ProductPurpose =
  "engagement" | "wedding" | "gift" | "memory" | "personal";

export interface CatalogAttribute {
  name: string;
  slug?: string;
  options: string[];
  isVariation: boolean;
}

export interface CatalogCategory {
  id: number;
  name: string;
  slug: string;
}

export interface CatalogProduct {
  id: string;
  name: string;
  collection: CollectionName;

  productType?: ProductType;
  productFeatures?: ProductFeature[];
  purposes?: ProductPurpose[];

  materials: string[];
  features: string[];

  categories?: CatalogCategory[];
  attributes?: CatalogAttribute[];

  woodTypes?: string[];
  innerWoodTypes?: string[];
  deluxeWoodTypes?: string[];
  weddingBandOptions?: string[];
  sizeOptions?: string[];
  wireOptions?: string[];
  finishOptions?: string[];
  resinColors?: string[];
  edgeOptions?: string[];

  imageUrl?: string | null;
  description?: string;

  wooType?: string;
  variationIds?: number[];

  price: number | null;
  currency: "RSD";
  productUrl: string | null;

  stockStatus?: "instock" | "outofstock" | "onbackorder";
}

export const productCatalog: CatalogProduct[] = [
  {
    id: "demo-memory-001",
    name: "Memory prsten sa dlakom ljubimca",
    collection: "Steel Line",
    productType: "ring",
    productFeatures: ["memory"],
    purposes: ["memory", "personal", "gift", "engagement"],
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
    productType: "ring",
    productFeatures: ["crystal"],
    purposes: ["personal", "gift", "engagement"],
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
    productType: "ring",
    productFeatures: ["crystal"],
    purposes: ["personal", "gift", "engagement"],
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
    productType: "ring",
    productFeatures: ["standard"],
    purposes: ["personal", "gift", "engagement"],
    materials: ["prirodno drvo"],
    features: ["savijeno drvo", "ručna izrada"],
    price: null,
    currency: "RSD",
    productUrl: null,
  },
];
