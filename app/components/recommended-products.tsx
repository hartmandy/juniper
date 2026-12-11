import { ArrowRight, ExternalLink } from "lucide-react";
import { Link } from "react-router";
import {
  getAffiliateUrl,
  getProductImageUrl,
  pickProducts,
  type Product,
} from "~/data/products";

interface RecommendedProductsProps {
  seed: string;
  count?: number;
}

export function RecommendedProducts({
  seed,
  count = 3,
}: RecommendedProductsProps) {
  const picks = pickProducts(seed, count);

  if (picks.length === 0) return null;

  return (
    <section className="max-w-3xl mx-auto w-full mt-16 pt-12 border-t border-border">
      <header className="mb-2">
        <h2 className="text-2xl font-bold">Recommended Supplies</h2>
        <p className="text-sm text-text-muted mt-1">
          Tools and supplies commonly used by wildlife rehabbers.
        </p>
      </header>

      <p className="text-xs text-text-muted/80 italic mb-6">
        As an Amazon Associate, Juniper earns from qualifying purchases. Links
        below are affiliate links — your price is unchanged.
      </p>

      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 list-none p-0 m-0">
        {picks.map((product) => (
          <ProductCard key={product.asin} product={product} />
        ))}
      </ul>

      <div className="mt-6 flex justify-center">
        <Link
          to="/shop"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-border text-sm font-medium hover:bg-background-muted transition-colors"
        >
          View all supplies
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </section>
  );
}

interface RecommendedProductsHomeProps {
  seed: string;
  count?: number;
}

export function RecommendedProductsHome({
  seed,
  count = 3,
}: RecommendedProductsHomeProps) {
  const picks = pickProducts(seed, count);

  if (picks.length === 0) return null;

  return (
    <section>
      <div className="mb-8 flex items-end justify-between gap-4 flex-wrap">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold mb-2">
            Recommended Supplies
          </h2>
          <p className="text-muted-foreground">
            Tools and supplies commonly used by wildlife rehabbers.
          </p>
        </div>
        <Link
          to="/shop"
          className="group inline-flex items-center gap-2 text-sm font-medium hover:text-primary transition-colors"
        >
          View all supplies
          <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
        </Link>
      </div>

      <ul className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 list-none p-0 m-0">
        {picks.map((product) => (
          <ProductCard key={product.asin} product={product} variant="home" />
        ))}
      </ul>

      <p className="text-xs text-muted-foreground/80 italic mt-6">
        As an Amazon Associate, Juniper earns from qualifying purchases. Links
        above are affiliate links — your price is unchanged.
      </p>
    </section>
  );
}

function ProductCard({
  product,
  variant = "default",
}: {
  product: Product;
  variant?: "default" | "home";
}) {
  if (variant === "home") {
    return (
      <li className="flex flex-col rounded-lg border border-border bg-card overflow-hidden hover:border-primary/50 hover:shadow-sm transition-all min-h-[360px]">
        <a
          href={getAffiliateUrl(product.asin)}
          target="_blank"
          rel="nofollow sponsored noopener noreferrer"
          className="flex flex-col h-full group"
        >
          <div className="relative aspect-[16/10] bg-white border-b border-border overflow-hidden">
            <img
              src={getProductImageUrl(product.asin)}
              alt={product.name}
              loading="lazy"
              className="absolute inset-0 w-full h-full object-contain p-6 group-hover:scale-105 transition-transform duration-300"
            />
          </div>
          <div className="flex flex-col flex-1 p-6 gap-3">
            <h3 className="text-base font-semibold leading-snug line-clamp-2 group-hover:text-primary transition-colors">
              {product.name}
            </h3>
            <p className="text-sm text-muted-foreground leading-relaxed line-clamp-3">
              {product.description}
            </p>
            <span className="mt-auto pt-2 inline-flex items-center gap-1.5 text-sm font-medium text-foreground/90">
              View on Amazon
              <ExternalLink className="w-3.5 h-3.5" />
            </span>
          </div>
        </a>
      </li>
    );
  }

  return DefaultProductCard({ product });
}

function DefaultProductCard({ product }: { product: Product }) {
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
