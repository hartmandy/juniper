import type { Route } from "./+types/disclaimer.route";
import { Link } from "react-router";
import { useQuery } from "@sanity/react-loader";
import { getDisclaimer } from "~/data/disclaimer.server";
import { PortableText } from "@portabletext/react";
import { ArrowLeft, Calendar } from "lucide-react";
import { data } from "react-router";

export function meta({ data }: Route.MetaArgs) {
  const disclaimer = data?.initial?.data;
  return [
    { title: disclaimer?.title || "Disclaimer" },
    {
      name: "description",
      content: disclaimer?.summary || "Important legal and educational notice",
    },
  ];
}

export async function loader({ request, params }: Route.LoaderArgs) {
  const {
    initial,
    query,
    params: disclaimerParams,
  } = await getDisclaimer({ request });

  return data(
    { initial, query, params: disclaimerParams },
    {
      headers: {
        "Cache-Control":
          "public, max-age=300, s-maxage=3600, stale-while-revalidate=86400",
      },
    }
  );
}

export const headers: Route.HeadersFunction = ({ loaderHeaders }) => ({
  "Cache-Control":
    loaderHeaders.get("Cache-Control") ??
    "public, max-age=300, s-maxage=3600, stale-while-revalidate=86400",
});

const portableTextComponents = {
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

export default function DisclaimerPage({ loaderData }: Route.ComponentProps) {
  const { initial, query, params } = loaderData;
  const { data: disclaimer } = useQuery(query, params, { initial });

  if (!disclaimer) {
    return <div>Disclaimer not found</div>;
  }

  return (
    <article className="flex flex-col">
      {/* Header */}
      <header className="flex flex-col gap-6 mb-12 max-w-3xl mx-auto w-full">
        <div className="flex flex-col gap-4">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight leading-tight">
            {disclaimer.title}
          </h1>

          <p className="text-xl text-text-muted leading-relaxed">
            {disclaimer.summary}
          </p>

          {/* Byline */}
          <div className="flex flex-wrap items-center gap-3 text-sm text-text-muted pt-4 border-t border-border">
            <Calendar className="w-4 h-4" />
            <time dateTime={disclaimer.publishedAt}>
              {new Date(disclaimer.publishedAt).toLocaleDateString("en-US", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </time>
            {disclaimer.lastUpdated && (
              <>
                <span className="text-text-muted/50">·</span>
                <span>
                  Updated{" "}
                  {new Date(disclaimer.lastUpdated).toLocaleDateString(
                    "en-US",
                    {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    }
                  )}
                </span>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Content */}
      <div className="prose prose-lg max-w-3xl mx-auto w-full">
        {disclaimer.content && (
          <PortableText
            value={disclaimer.content}
            components={portableTextComponents}
          />
        )}
      </div>

      {/* Back Link */}
      <div className="mt-12 max-w-3xl mx-auto w-full">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-text-muted hover:text-text transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to home</span>
        </Link>
      </div>
    </article>
  );
}
