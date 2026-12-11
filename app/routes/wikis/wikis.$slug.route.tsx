import type { Route } from "./+types/wikis.$slug.route";
import { Link } from "react-router";
import { useQuery } from "@sanity/react-loader";
import { getWikiBySlug } from "~/data/wikis.server";
import { PortableText } from "@portabletext/react";
import { ArrowLeft, Calendar, Tag } from "lucide-react";
import { SanityImage } from "~/components/sanity-image";
import { DisclaimerNotice } from "~/components/disclaimer-notice";
import { RecommendedProducts } from "~/components/recommended-products";
import { BrambleAd } from "~/components/bramble-ad";
import { data } from "react-router";

export function meta({ data }: Route.MetaArgs) {
  const wiki = data?.initial?.data;
  return [
    { title: wiki?.title || "Wiki" },
    {
      name: "description",
      content: wiki?.summary || "Wildlife rehabilitation care guide",
    },
  ];
}

export async function loader({ request, params }: Route.LoaderArgs) {
  const { slug } = params;

  const {
    initial,
    query,
    params: wikiParams,
    disclaimer,
  } = await getWikiBySlug({ request, slug });

  return data(
    { initial, query, params: wikiParams, disclaimer },
    {
      headers: {
        "Cache-Control":
          "public, max-age=60, s-maxage=300, stale-while-revalidate=86400",
      },
    }
  );
}

export const headers: Route.HeadersFunction = ({ loaderHeaders }) => ({
  "Cache-Control":
    loaderHeaders.get("Cache-Control") ??
    "public, max-age=60, s-maxage=300, stale-while-revalidate=86400",
});

const portableTextComponents = {
  types: {
    image: ({ value }: any) => {
      return (
        <figure className="my-8">
          <SanityImage
            image={value}
            alt={value.alt || "Article image"}
            className="rounded-lg"
          />
          {value.caption && (
            <figcaption className="text-sm text-text-muted mt-2 text-center">
              {value.caption}
            </figcaption>
          )}
        </figure>
      );
    },
  },
  block: {
    h2: ({ children }: any) => (
      <h2 className="text-3xl font-bold mt-12 mb-4">{children}</h2>
    ),
    h3: ({ children }: any) => (
      <h3 className="text-2xl font-semibold mt-8 mb-3">{children}</h3>
    ),
    h4: ({ children }: any) => (
      <h4 className="text-xl font-semibold mt-6 mb-2">{children}</h4>
    ),
    blockquote: ({ children }: any) => (
      <blockquote className="border-l-4 border-border pl-6 py-2 my-6 italic text-text-muted">
        {children}
      </blockquote>
    ),
    normal: ({ children }: any) => (
      <p className="text-lg leading-relaxed mb-4">{children}</p>
    ),
  },
  list: {
    bullet: ({ children }: any) => (
      <ul className="list-disc list-inside space-y-2 mb-4 ml-4">{children}</ul>
    ),
    number: ({ children }: any) => (
      <ol className="list-decimal list-inside space-y-2 mb-4 ml-4">
        {children}
      </ol>
    ),
  },
  marks: {
    strong: ({ children }: any) => (
      <strong className="font-semibold">{children}</strong>
    ),
    em: ({ children }: any) => <em className="italic">{children}</em>,
    code: ({ children }: any) => (
      <code className="bg-background-muted px-1.5 py-0.5 rounded text-sm font-mono">
        {children}
      </code>
    ),
  },
};

export default function WikiPage({ loaderData }: Route.ComponentProps) {
  const { initial, query, params, disclaimer } = loaderData;
  const { data: wiki } = useQuery(query, params, { initial });

  if (!wiki) {
    return <div>Wiki not found</div>;
  }

  return (
    <article className="flex flex-col">
      {/* Magazine-style Header */}

      <header className="flex flex-col gap-8 mb-12 max-w-4xl mx-auto w-full">
        {/* Meta Info */}
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-3 text-sm">
            {wiki.featured && (
              <span className="font-semibold uppercase tracking-wider text-text-muted">
                Featured
              </span>
            )}
            {wiki.careLevel && (
              <>
                {wiki.featured && <span className="text-text-muted/50">·</span>}
                <span className="font-semibold uppercase tracking-wider text-text-muted">
                  {wiki.careLevel} Level
                </span>
              </>
            )}
          </div>

          {/* Title */}
          <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight leading-tight">
            {wiki.title}
          </h1>

          {/* Families */}
          {wiki.families && wiki.families.length > 0 && (
            <p className="text-xl md:text-2xl italic text-text-muted">
              {wiki.families.map((family) => family.commonName).join(", ")}
            </p>
          )}

          {/* Summary */}
          <p className="text-xl md:text-2xl text-text-muted leading-relaxed">
            {wiki.summary}
          </p>

          {/* Disclaimer Notice */}
          <DisclaimerNotice summary={disclaimer?.summary} />

          {/* Byline */}
          <div className="flex flex-wrap items-center gap-3 text-sm text-text-muted pt-4 border-t border-border">
            {wiki.authorName && (
              <>
                <span className="font-medium">By {wiki.authorName}</span>
                <span className="text-text-muted/50">·</span>
              </>
            )}
            <Calendar className="w-4 h-4" />
            <time dateTime={wiki.publishedAt}>
              {new Date(wiki.publishedAt).toLocaleDateString("en-US", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </time>
            {wiki.lastUpdated && (
              <>
                <span className="text-text-muted/50">·</span>
                <span>
                  Updated{" "}
                  {new Date(wiki.lastUpdated).toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </span>
              </>
            )}
          </div>
        </div>

        {/* Hero Image */}
        {wiki.coverImage && (
          <figure className="w-full">
            <div className="relative w-full aspect-[16/9] overflow-hidden rounded-lg bg-background-muted">
              <SanityImage
                image={wiki.coverImage}
                alt={wiki.coverImage.alt || wiki.title}
                className="w-full h-full object-cover"
              />
            </div>
            {wiki.coverImage.alt && (
              <figcaption className="text-sm text-text-muted italic mt-3">
                {wiki.coverImage.alt}
              </figcaption>
            )}
          </figure>
        )}
      </header>

      {/* Article Body */}
      <div className="prose prose-lg max-w-3xl mx-auto w-full">
        {wiki.content && (
          <PortableText
            value={wiki.content}
            components={portableTextComponents}
          />
        )}
      </div>

      {/* Recommended Products */}
      <RecommendedProducts seed={wiki.slug.current} />

      {/* Bramble Sister Product */}
      <BrambleAd />

      {/* Tags Footer */}
      {wiki.tags && wiki.tags.length > 0 && (
        <footer className="flex flex-wrap items-center gap-3 pt-12 mt-12 border-t border-border max-w-3xl mx-auto w-full">
          <Tag className="w-4 h-4 text-text-muted" />
          <div className="flex flex-wrap gap-2">
            {wiki.tags.map((tag) => (
              <span
                key={tag}
                className="text-sm px-3 py-1.5 rounded-md bg-background-muted text-text-muted hover:bg-background-muted/80 transition-colors"
              >
                {tag}
              </span>
            ))}
          </div>
        </footer>
      )}

      {/* Back Link */}
      <div className="mt-8 max-w-3xl mx-auto w-full">
        <Link
          to="/wikis"
          className="inline-flex items-center gap-2 text-text-muted hover:text-text transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to all guides</span>
        </Link>
      </div>
    </article>
  );
}
