import type { Route } from "./+types/home.route";
import { Link, data } from "react-router";
import { useQuery } from "@sanity/react-loader";
import { getHome } from "~/data/home.server";
import { BookOpen, ChevronRight, Sparkles } from "lucide-react";
import { SanityImage } from "~/components/sanity-image";
import { DisclaimerNotice } from "~/components/disclaimer-notice";
import { RecommendedProductsHome } from "~/components/recommended-products";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Juniper - Wildlife Rehabilitation Wiki" },
    {
      name: "description",
      content:
        "A comprehensive wiki for wildlife rehabilitation with care guides organized by animal type",
    },
  ];
}

export async function loader({ request }: Route.LoaderArgs) {
  const result = await getHome({ request });
  return data(result, {
    headers: {
      "Cache-Control":
        "public, max-age=60, s-maxage=300, stale-while-revalidate=86400",
    },
  });
}

export const headers: Route.HeadersFunction = ({ loaderHeaders }) => ({
  "Cache-Control":
    loaderHeaders.get("Cache-Control") ??
    "public, max-age=60, s-maxage=300, stale-while-revalidate=86400",
});

export default function Home({ loaderData }: Route.ComponentProps) {
  const { initial, query, params, disclaimer } = loaderData;
  const { data: home } = useQuery(query, params, { initial });

  if (!home) {
    return <div>Not found</div>;
  }

  const { headline, subheadline, featuredFamilies, featuredArticles } = home;

  return (
    <div className="flex flex-col gap-10">
      {/* Hero Section - Centered */}
      <section className="py-16 md:py-20 text-center max-w-4xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-accent text-sm font-medium mb-6">
          <Sparkles className="w-4 h-4" />
          <span>Wildlife Rehabilitation Resource</span>
        </div>
        <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight mb-6">
          {headline || "Wildlife Rehabilitation Resource Center"}
        </h1>
        <p className="text-lg md:text-xl text-muted-foreground leading-relaxed max-w-2xl mx-auto pb-4">
          {subheadline ||
            "Evidence-based care protocols and resources for wildlife rehabilitators"}
        </p>
        {/* Disclaimer Notice */}
        <DisclaimerNotice summary={disclaimer?.summary} />

        {/* Featured Families */}
        {featuredFamilies && featuredFamilies.length > 0 && (
          <section className="mt-12">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {featuredFamilies.map((family) => (
                <Link
                  key={family._id}
                  to={`wildlife-directory/${family.slug.current}`}
                  className="group flex items-center gap-4 p-4 rounded-lg border border-border bg-card hover:border-primary/50 transition-all hover:shadow-sm"
                >
                  {family.coverImage ? (
                    <div className="relative w-20 h-20 flex-shrink-0 bg-muted overflow-hidden rounded-md">
                      <SanityImage
                        image={family.coverImage}
                        alt={family.coverImage.alt || family.commonName}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ) : (
                    <div className="relative w-20 h-20 flex-shrink-0 bg-muted/30 flex items-center justify-center rounded-md">
                      <div className="text-2xl font-bold text-muted-foreground/50">
                        {family.commonName.charAt(0)}
                      </div>
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold group-hover:text-primary transition-colors">
                      {family.commonName}
                    </h3>
                    <p className="text-xs text-muted-foreground italic mt-0.5">
                      {family.scientificName}
                    </p>
                  </div>
                  <ChevronRight className="w-5 h-5 text-muted-foreground flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" />
                </Link>
              ))}

              {/* View All Families Card */}
              <Link
                to="/wildlife-directory"
                className="group flex items-center gap-4 p-4 rounded-lg border border-border bg-card hover:border-primary/50 transition-all hover:shadow-sm"
              >
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold group-hover:text-primary transition-colors">
                    View all families
                  </h3>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Browse complete list
                  </p>
                </div>
                <ChevronRight className="w-5 h-5 text-muted-foreground flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" />
              </Link>
            </div>
          </section>
        )}
      </section>

      {/* Featured Care Guides */}
      {featuredArticles && featuredArticles.length > 0 && (
        <section>
          <div className="mb-8">
            <h2 className="text-2xl md:text-3xl font-bold mb-2">
              Featured Care Guides
            </h2>
            <p className="text-muted-foreground">
              Essential protocols for wildlife rehabilitation
            </p>
          </div>

          <div className="space-y-4 grid grid-cols-1 md:grid-cols-2 gap-4">
            {featuredArticles.map((article) => (
              <Link
                key={article._id}
                to={`/wikis/${article.slug.current}`}
                className="group block h-full"
              >
                <article className="flex flex-col h-full rounded-lg border border-border hover:border-primary/50 transition-all hover:shadow-sm bg-card overflow-hidden min-h-[320px]">
                  {article.coverImage && (
                    <div className="relative aspect-[16/9] bg-muted overflow-hidden">
                      <SanityImage
                        image={article.coverImage}
                        alt={article.coverImage.alt || article.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                  )}
                  <div className="flex flex-col gap-3 p-6 flex-1">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold group-hover:text-primary transition-colors mb-2 leading-tight">
                        {article.title}
                      </h3>
                      {article.summary && (
                        <p className="text-sm text-muted-foreground leading-relaxed line-clamp-3">
                          {article.summary}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-sm font-medium mt-auto text-foreground/90">
                      <BookOpen className="w-4 h-4" />
                      <span>Read full guide</span>
                      <ChevronRight className="w-4 h-4" />
                    </div>
                  </div>
                </article>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Recommended Supplies preview */}
      <RecommendedProductsHome seed="home" />
    </div>
  );
}
