export type MaterialType =
  "wood" | "metal" | "crystal" | "resin" | "memory" | "other";

export interface MaterialDefinition {
  name: string;
  type: MaterialType;
  aliases: string[];
}

export const materialDictionary: MaterialDefinition[] = [
  // WOOD
  {
    name: "ebony",
    type: "wood",
    aliases: [
      "ebony",
      "eboni",
      "ebonija",
      "ebanovina",
      "ebanovine",
      "ebanovinom",
    ],
  },
  {
    name: "maslina",
    type: "wood",
    aliases: [
      "maslina",
      "masline",
      "maslinom",
      "maslinovo",
      "maslinovog",
      "maslinovim",
      "maslinu",
    ],
  },
  {
    name: "orah",
    type: "wood",
    aliases: ["orah", "oraha", "orahom", "orahovo"],
  },
  {
    name: "američki orah",
    type: "wood",
    aliases: ["američki orah", "američkog oraha", "američkim orahom"],
  },
  {
    name: "mahagoni",
    type: "wood",
    aliases: ["mahagoni", "mahagonija", "mahagonijem"],
  },
  {
    name: "zebrano",
    type: "wood",
    aliases: ["zebrano", "zebrana", "zebranom"],
  },
  {
    name: "tikovina",
    type: "wood",
    aliases: ["tikovina", "tikovine", "tikovinom", "tikovo", "tikovog"],
  },
  {
    name: "ruža",
    type: "wood",
    aliases: ["ruža", "ruže", "ružino drvo", "ružinog drveta", "rosewood"],
  },
  {
    name: "sandalovina",
    type: "wood",
    aliases: ["sandalovina", "sandalovine", "sandalovinom", "sandalwood"],
  },
  {
    name: "trešnja",
    type: "wood",
    aliases: ["trešnja", "trešnje", "trešnjom", "trešnjino", "trešnjinog"],
  },
  {
    name: "divlja trešnja",
    type: "wood",
    aliases: ["divlja trešnja", "divlje trešnje", "divljom trešnjom"],
  },
  {
    name: "bagrem",
    type: "wood",
    aliases: ["bagrem", "bagrema", "bagremom"],
  },
  {
    name: "hrast",
    type: "wood",
    aliases: ["hrast", "hrasta", "hrastom", "hrastovo", "hrastovog"],
  },
  {
    name: "beli hrast",
    type: "wood",
    aliases: ["beli hrast", "belog hrasta", "belim hrastom"],
  },
  {
    name: "bukva",
    type: "wood",
    aliases: ["bukva", "bukve", "bukvom", "bukovo"],
  },
  {
    name: "bela bukva",
    type: "wood",
    aliases: ["bela bukva", "bele bukve", "belom bukvom"],
  },
  {
    name: "jasen",
    type: "wood",
    aliases: ["jasen", "jasena", "jasenom"],
  },
  {
    name: "brest",
    type: "wood",
    aliases: ["brest", "bresta", "brestom"],
  },
  {
    name: "amarant",
    type: "wood",
    aliases: ["amarant", "amaranta", "amarantom"],
  },
  {
    name: "bor",
    type: "wood",
    aliases: ["bor", "bora", "borom"],
  },
  {
    name: "breza",
    type: "wood",
    aliases: ["breza", "breze", "brezom"],
  },
  {
    name: "lipa",
    type: "wood",
    aliases: ["lipa", "lipe", "lipom"],
  },

  // METALS
  {
    name: "nerđajući čelik",
    type: "metal",
    aliases: [
      "nerđajući čelik",
      "nerđajućeg čelika",
      "čelik",
      "čeliku",
      "čeličnog",
      "čeličnim",
      "čelika",
      "čelikom",
      "čelični",
      "inox",
      "stainless steel",
    ],
  },
  {
    name: "bakar",
    type: "metal",
    aliases: ["bakar", "bakra", "bakrom", "bakarna", "bakarnom", "bakarne"],
  },
  {
    name: "mesing",
    type: "metal",
    aliases: ["mesing", "mesinga", "mesingom", "mesingana", "mesinganom"],
  },
  {
    name: "aluminijum",
    type: "metal",
    aliases: [
      "aluminijum",
      "aluminijuma",
      "aluminijumom",
      "aluminijumska",
      "aluminijumskom",
    ],
  },

  // CRYSTALS
  {
    name: "ametist",
    type: "crystal",
    aliases: ["ametist", "ametista", "ametistom"],
  },
  {
    name: "tirkiz",
    type: "crystal",
    aliases: ["tirkiz", "tirkiza", "tirkizom"],
  },
  {
    name: "tigrovo oko",
    type: "crystal",
    aliases: ["tigrovo oko", "tigrovog oka", "tigrovim okom"],
  },
  {
    name: "aventurin",
    type: "crystal",
    aliases: ["aventurin", "aventurina", "aventurinom"],
  },
  {
    name: "rozenkvarc",
    type: "crystal",
    aliases: [
      "rozenkvarc",
      "rozen kvarc",
      "roze kvarc",
      "ružičasti kvarc",
      "rozenkvarca",
      "rozenkvarcom",
    ],
  },
  {
    name: "gorski kristal",
    type: "crystal",
    aliases: ["gorski kristal", "gorskog kristala", "gorskim kristalom"],
  },

  // RESIN
  {
    name: "epoxy smola",
    type: "resin",
    aliases: [
      "smolu",
      "epoksidne smole",
      "epoksidnom smolom",
      "epoxy",
      "epoksi",
      "smola",
      "smole",
      "smolom",
      "epoksidna smola",
    ],
  },

  // MEMORY
  // MEMORY
  {
    name: "dlaka ljubimca",
    type: "memory",
    aliases: [
      "dlaka ljubimca",
      "dlakom ljubimca",
      "dlaku ljubimca",
      "dlake ljubimca",
      "dlaka psa",
      "dlakom psa",
      "dlaku psa",
      "dlake psa",
      "dlaka mačke",
      "dlakom mačke",
      "dlaku mačke",
      "dlake mačke",
      "dlakom svog psa",
      "dlakom svoje mačke",
      "dlaka",
      "dlake",
      "dlaku",
      "dlakom",
      "dlaci",
    ],
  },
  {
    name: "dečja kosa",
    type: "memory",
    aliases: [
      "dečja kosa",
      "dečjom kosom",
      "dečje kose",
      "dečju kosu",
      "dečjoj kosi",
      "dečija kosa",
      "dečiju kosu",
      "dečije kose",
      "dečijom kosom",
      "dečijoj kosi",
      "kosa deteta",
      "kose deteta",
      "kosu deteta",
      "kosom deteta",
      "kosi deteta",
      "kosom svog deteta",
    ],
  },
  {
    name: "pesak",
    type: "memory",
    aliases: ["pesak", "peska", "pesku", "peskom"],
  },
  {
    name: "perje",
    type: "memory",
    aliases: [
      "perje",
      "perja",
      "perju",
      "perjem",
      "pero",
      "pera",
      "peru",
      "perom",
    ],
  },
  // GENERIC
  {
    name: "prirodno drvo",
    type: "wood",
    aliases: [
      "drvo",
      "drveta",
      "drvetom",
      "drveni",
      "drvena",
      "drvenog",
      "prirodno drvo",
      "drvenim",
      "drvene",
      "drvenih",
    ],
  },
];
