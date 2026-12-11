export type ProductCategory =
  | "formula"
  | "feeding"
  | "housing"
  | "heating"
  | "medical"
  | "cleaning"
  | "handling"
  | "books"
  | "other";

export type Product = {
  asin: string;
  name: string;
  description: string;
  category: ProductCategory;
};

export const products: Product[] = [
  {
    asin: "B00EFX23LM",
    name: "Fox Valley Day-One 20/50 Formula for Squirrels (1 lb)",
    description:
      "Species-specific milk replacer formulated for orphaned squirrels. The 20/50 protein-fat ratio is widely used by rehabbers for eyes-closed and eyes-open age groups.",
    category: "formula",
  },
  {
    asin: "B00SQIHIJO",
    name: "Miracle Nipple Mini (2-pack with syringe)",
    description:
      "Soft silicone nipples sized for pinkies and small mammals. Threads onto a 1cc syringe to give precise control while feeding fragile orphans.",
    category: "feeding",
  },
  {
    asin: "B0DVM98NJD",
    name: "Yalomi 1mL Luer Slip Syringes (100-pack, no needle)",
    description:
      "Sterile, individually wrapped 1cc syringes. Luer slip tip pairs with Miracle Nipples for everyday hand-feeding.",
    category: "feeding",
  },
  {
    asin: "B0DVLZY7XH",
    name: "Yalomi 1mL Luer Lock Syringes (100-pack, no needle)",
    description:
      "Sterile 1cc syringes with a locking tip — useful for tube-feeding adapters and any setup where a slip-fit could pop loose.",
    category: "feeding",
  },
  {
    asin: "B0BWQDZHRG",
    name: "Repti-Zoo Glass Terrarium with Front Opening",
    description:
      "Front-opening glass enclosure with screen ventilation. Useful for short-term holding of reptiles, amphibians, and small mammals during intake or observation.",
    category: "housing",
  },
  {
    asin: "B07PK5WBVT",
    name: "Brinsea TLC-40 Advance Intensive Care Brooder",
    description:
      "Professional intensive-care brooder with regulated heat and humidity. Used by rehab clinics for neonates, hypothermic patients, and post-surgical recovery.",
    category: "heating",
  },
  {
    asin: "B09G77B43V",
    name: "Van Ness Calm Carrier with Drawer",
    description:
      "Hard-sided carrier with a top-loading drawer — easier and less stressful access than a typical front-loading carrier when transporting recovering wildlife.",
    category: "housing",
  },
  {
    asin: "B001NJ0DAY",
    name: "MidWest Critter Nation Single-Unit Cage",
    description:
      "Roomy, multi-level cage commonly repurposed for squirrel, opossum, and small-mammal pre-release housing. Removable trays simplify cleaning.",
    category: "housing",
  },
  {
    asin: "B0CQ8VVQHR",
    name: "Fox Valley Day-One 34/40 Formula for Coyotes (1 lb)",
    description:
      "Species-specific 34/40 protein-fat formula for orphaned coyote pups. Higher protein content matches canid milk composition more closely than generic mammal replacers.",
    category: "formula",
  },
  {
    asin: "B0CQ8RY13B",
    name: "Fox Valley Day-One 30/50 Formula for Beavers (1 lb)",
    description:
      "Species-specific 30/50 protein-fat formula for orphaned beavers. Higher fat content matches beaver milk composition more closely than generic mammal replacers.",
    category: "formula",
  },
  {
    asin: "B09J1NX99Y",
    name: "Fox Valley Day-One 32/40 Formula for Squirrels, Rabbits & Opossums",
    description:
      "All-purpose 32/40 protein-fat blend covering three of the most common rehab admits: squirrels, cottontails, and opossums. A reliable pantry staple.",
    category: "formula",
  },
  {
    asin: "B07CBKJXWD",
    name: "Pedialyte Oral Electrolyte Solution (variety pack)",
    description:
      "Unflavored Pedialyte is the standard rehydration solution for dehydrated wildlife on intake. Always rehydrate before introducing formula.",
    category: "medical",
  },
  {
    asin: "B0DCJYYTLW",
    name: "Soft Flannel Pet Blankets",
    description:
      "Soft, washable flannel blankets used as nesting material and warm bedding inside enclosures, carriers, and incubators.",
    category: "housing",
  },
  {
    asin: "B09SLDHH3F",
    name: "Fleece Pet Blankets (multi-pack)",
    description:
      "Multi-pack of small fleece blankets — keep a deep stack on hand for bedding rotations, soiled-laundry cycles, and emergency intake.",
    category: "housing",
  },
  {
    asin: "B0FGJRG152",
    name: "Washable Cage Liner / Critter Bedding Set",
    description:
      "Reusable, washable cage liners. Replaces disposable bedding for cost savings and reduces dust exposure for respiratory-sensitive patients.",
    category: "cleaning",
  },
  {
    asin: "B0CFQK6HLL",
    name: "Tierecare Small Animal Hide-Out",
    description:
      "Enclosed hide-out for small mammals. Reducing visual exposure lowers stress and supports faster recovery in pre-release housing.",
    category: "housing",
  },
  {
    asin: "B0GJ6RLDQV",
    name: "Carbonized Wood Squirrel Nest Box",
    description:
      "Outdoor squirrel nest box with carbonized wood for weather and predator resistance. Useful for soft-release setups in enclosed flight cages.",
    category: "housing",
  },
  {
    asin: "B0CM9R4JWW",
    name: "Borneo Small Animal Cage for Squirrels",
    description:
      "Wire small-animal cage suitable for juvenile squirrels in pre-release conditioning. Pair with branches and nest boxes for enrichment.",
    category: "housing",
  },
  {
    asin: "B0CD1XJXZF",
    name: "LIMIO 6-Piece Bird Perch Set",
    description:
      "Variety set of natural-wood perches at different diameters — good for songbird foot conditioning during rehab and pre-release flight cages.",
    category: "housing",
  },
  {
    asin: "B09MLLDN7C",
    name: "Qulable Digital Precision Scale",
    description:
      "Compact gram-accurate scale for daily weight checks on small patients. Tracking weight is the single best indicator of feeding adequacy in neonates.",
    category: "medical",
  },
  {
    asin: "B0CZC8WRPQ",
    name: "Veterinary / Livestock Weighing Scale",
    description:
      "Larger-capacity scale for adult mammals and birds. Useful when patients outgrow gram-level precision scales.",
    category: "medical",
  },
];

const AFFILIATE_TAG = import.meta.env.VITE_AMAZON_AFFILIATE_TAG ?? "";

export function getAffiliateUrl(asin: string): string {
  const base = `https://www.amazon.com/dp/${asin}`;
  return AFFILIATE_TAG ? `${base}?tag=${AFFILIATE_TAG}` : base;
}

export function getProductImageUrl(asin: string): string {
  return `/products/${asin}.jpg`;
}

function hashSeed(seed: string): number {
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function mulberry32(seed: number): () => number {
  let t = seed;
  return () => {
    t = (t + 0x6d2b79f5) >>> 0;
    let r = t;
    r = Math.imul(r ^ (r >>> 15), r | 1);
    r ^= r + Math.imul(r ^ (r >>> 7), r | 61);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

export function pickProducts(seed: string, count: number): Product[] {
  if (products.length === 0) return [];
  const rng = mulberry32(hashSeed(seed));
  const pool = [...products];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, Math.min(count, pool.length));
}
