import type { Route } from "./+types/shop.route";
import { ExternalLink } from "lucide-react";
import {
  getAffiliateUrl,
  getProductImageUrl,
  products,
  type Product,
  type ProductCategory,
} from "~/data/products";

export const headers: Route.HeadersFunction = () => ({
  "Cache-Control":
    "public, max-age=300, s-maxage=3600, stale-while-revalidate=86400",
});

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Shop - Juniper Wildlife Wiki" },
    {
      name: "description",
      content:
        "Wildlife rehabilitation supplies recommended by Juniper. Affiliate links to formula, feeding tools, housing, and more.",
    },
  ];
}

const CATEGORY_LABELS: Record<ProductCategory, string> = {
  formula: "Formula & Nutrition",
  feeding: "Feeding Supplies",
  housing: "Housing & Enclosures",
  heating: "Heating & Brooders",
  medical: "Medical & First Aid",
  cleaning: "Cleaning & Sanitation",
  handling: "Handling & PPE",
  books: "Reference Books",
  other: "Other",
};

const CATEGORY_ORDER: ProductCategory[] = [
  "formula",
  "feeding",
  "housing",
  "heating",
  "medical",
  "cleaning",
  "handling",
  "books",
  "other",
];

export default function Shop() {
  const grouped = new Map<ProductCategory, Product[]>();
  for (const product of products) {
    const key = product.category ?? "other";
    if (!grouped.has(key)) grouped.set(key, []);
    grouped.get(key)!.push(product);
  }

  const sections = CATEGORY_ORDER.filter((c) => grouped.has(c)).map((c) => ({
    category: c,
    items: grouped.get(c)!,
  }));

  return (
    <div className="max-w-5xl mx-auto w-full">
      <header className="mb-8">
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight">Shop</h1>
        <p className="text-lg text-text-muted mt-3 max-w-2xl">
          Tools and supplies commonly used by wildlife rehabbers. Every link is
          an affiliate link — your price is the same, and a small share of each
          purchase supports Juniper.
        </p>
        <p className="text-xs text-text-muted/80 italic mt-4">
          As an Amazon Associate, Juniper earns from qualifying purchases.
        </p>
      </header>

      <div className="flex flex-col gap-12">
        {sections.map(({ category, items }) => (
          <section key={category}>
            <h2 className="text-2xl font-bold mb-4">
              {CATEGORY_LABELS[category]}
            </h2>
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 list-none p-0 m-0">
              {items.map((product) => (
                <ProductCard key={product.asin} product={product} />
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}

function ProductCard({ product }: { product: Product }) {
  return (
    <li className="flex flex-col rounded-lg border border-border bg-background overflow-hidden hover:border-text-muted transition-colors">
      <a
        href={getAffiliateUrl(product.asin)}
        target="_blank"
        rel="nofollow sponsored noopener noreferrer"
        className="flex flex-col h-full group"
      >
        <div className="relative aspect-square bg-white border-b border-border">
          <img
            src={getProductImageUrl(product.asin)}
            alt={product.name}
            loading="lazy"
            className="absolute inset-0 w-full h-full object-contain p-4"
          />
        </div>
        <div className="flex flex-col flex-1 p-4 gap-2">
          <h3 className="text-sm font-semibold leading-snug line-clamp-3 group-hover:underline">
            {product.name}
          </h3>
          <p className="text-xs text-text-muted leading-relaxed line-clamp-4">
            {product.description}
          </p>
          <span className="mt-auto pt-2 inline-flex items-center gap-1.5 text-xs font-medium">
            View on Amazon
            <ExternalLink className="w-3 h-3" />
          </span>
        </div>
      </a>
    </li>
  );
}
