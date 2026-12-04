export interface SheetMaterial {
  id: string;
  name: string;
  prices: {
    [width: string]: number; // 6", 9", 12", 18", 24", 30", 36"
  };
}

export interface AccessoryItem {
  id: string;
  name: string;
  unit: string;
  price: number;
}

export const SHEET_ITEMS = [
  "Gutters",
  "Barge Flashing",
  "Down Pipe",
  "Wall Flashing",
  "End Cap",
  "Valley Gutter",
  "Ridge Cover",
  "Valance Board",
  "Roofing Sheet",
  "Cladding Sheet",
  "Curve Roofing Sheet"
];

export const WIDTH_OPTIONS = ['6"', '9"', '12"', '18"', '24"', '30"', '36"'];

export const MATERIAL_PRICES: SheetMaterial[] = [
  {
    id: "union-supermet",
    name: "Union Steel Supermet",
    prices: {
      '6"': 126,
      '9"': 190,
      '12"': 255,
      '18"': 380,
      '24"': 510,
      '30"': 635,
      '36"': 760,
    },
  },
  {
    id: "union-tmr",
    name: "Union Steel TMR",
    prices: {
      '6"': 125,
      '9"': 185,
      '12"': 250,
      '18"': 370,
      '24"': 500,
      '30"': 620,
      '36"': 740,
    },
  },
  {
    id: "n-steel",
    name: "N Steel Jenne / Vietnam",
    prices: {
      '6"': 85,
      '9"': 125,
      '12"': 170,
      '18"': 250,
      '24"': 340,
      '30"': 425,
      '36"': 500,
    },
  },
];

export const ACCESSORY_ITEMS: AccessoryItem[] = [
  { id: "nozzle-us", name: "E/C Nozzle U/Steel", unit: "Pcs", price: 220 },
  { id: "nozzle-ns", name: "E/C Nozzle N/Steel (TMR)", unit: "Pcs", price: 200 },
  { id: "bracket-6", name: "Gutter Bracket 6\"", unit: "Pcs", price: 70 },
  { id: "bracket-8", name: "Gutter Bracket 8\"", unit: "Pcs", price: 130 },
  { id: "silicone", name: "Silicone", unit: "Tube", price: 950 },
  { id: "rivet-husky", name: "Rivet Box (Husky)", unit: "Box", price: 1500 },
  { id: "tapping-1", name: "Self Tapping 1\"", unit: "Pcs", price: 20 },
  { id: "tapping-1.5", name: "Self Tapping 1 1/2\"", unit: "Pcs", price: 22 },
  { id: "tapping-2", name: "Self Tapping 2\"", unit: "Pcs", price: 26 },
  { id: "ss-nail-1", name: "S.S Nail 1\"", unit: "Pcs", price: 45 },
  { id: "cup-set", name: "Cup Set", unit: "Set", price: 1500 },
  { id: "fiber-cup", name: "Fiber Cup", unit: "Pcs", price: 4200 },
  { id: "rib-cap-us", name: "Rib Cap (U/S)", unit: "Pcs", price: 40 },
  { id: "rib-cap-ns", name: "Rib Cap (N/S)", unit: "Pcs", price: 35 },
  { id: "rib-cap-coil", name: "Rib Cap (Coil)", unit: "Pcs", price: 30 },
];

