import type { Route } from "./+types/wildlife-directory.$family.wikis.route";
import { Link, useSearchParams } from "react-router";
import { useQuery } from "@sanity/react-loader";
import { Search, ArrowLeft } from "lucide-react";
import { useState, useEffect } from "react";
import { Input } from "~/components/ui/input";
import { useDebounce } from "~/hooks/use-debounce";
import { getFamilyWikis } from "~/data/animals.server";
import { SanityImage } from "~/components/sanity-image";

export function meta({ data }: Route.MetaArgs) {
  const family = data?.initial?.data?.family;
  return [
    {
      title: `${
        family?.commonName || "Family"
      } Care Guides - Juniper Wildlife Wiki`,
    },
    {
      name: "description",
      content: `Browse all care guides for the ${family?.commonName} family`,
    },
  ];
}

export async function loader({ request, params }: Route.LoaderArgs) {
  const { family: familySlug } = params;
  return getFamilyWikis({ request, familySlug });
}

export default function FamilyWikisPage({
  loaderData,
  params,
}: Route.ComponentProps) {
  const { initial, query, params: queryParams } = loaderData;
  const { data } = useQuery(query, queryParams, { initial });

  const [searchParams, setSearchParams] = useSearchParams();
  const [searchTerm, setSearchTerm] = useState(
    searchParams.get("search") || ""
  );
  const debouncedSearch = useDebounce(searchTerm, 500);

  useEffect(() => {
    if (debouncedSearch) {
      setSearchParams({ search: debouncedSearch });
    } else {
      setSearchParams({});
    }
  }, [debouncedSearch, setSearchParams]);

  if (!data || !data.family) {
    return <div>Family not found</div>;
  }

  const { family, wikis, totalWikis } = data;

  return (
    <div className="flex flex-col gap-12">
      {/* Header */}
      <div className="flex flex-col gap-6">
        <div className="flex items-center gap-3">
          {family.icon && <span className="text-4xl">{family.icon}</span>}
          <div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold">
              {family.commonName} Care Guides
            </h1>
            <p className="text-xl md:text-2xl italic text-text-muted mt-2">
              {family.scientificName}
            </p>
          </div>
        </div>

        {/* Search Bar */}
        <div className="max-w-2xl">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted" />
            <Input
              type="text"
              placeholder="Search care guides..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-4 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-text-muted"
            />
          </div>
        </div>

        {/* Results count */}
        <p className="text-text-muted">
          {totalWikis} {totalWikis === 1 ? "guide" : "guides"}
          {searchTerm && " found"}
        </p>
      </div>

      {/* Wikis Grid */}
      {wikis && wikis.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {wikis.map((wiki: any) => (
            <Link
              key={wiki._id}
              to={`/wikis/${wiki.slug.current}`}
              className="group flex flex-col rounded-lg border border-border overflow-hidden hover:border-text-muted transition-all hover:shadow-lg"
            >
              {wiki.coverImage && (
                <div className="aspect-video w-full overflow-hidden bg-background-muted">
                  <SanityImage
                    image={wiki.coverImage}
                    alt={wiki.coverImage.alt || wiki.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    widths={[400, 600, 800]}
                    quality={85}
                  />
                </div>
              )}
              <div className="flex flex-col gap-3 p-5">
                {wiki.featured && (
                  <span className="text-xs font-semibold text-text-muted uppercase tracking-wider">
                    Featured
                  </span>
                )}
                <h3 className="text-lg font-semibold group-hover:text-text-muted transition-colors">
                  {wiki.title}
                </h3>
                <p className="text-sm text-text-muted line-clamp-3">
                  {wiki.summary}
                </p>
                {wiki.careLevel && (
                  <span className="text-xs px-2.5 py-1 rounded-md bg-background-muted text-text-muted border border-border w-fit capitalize">
                    {wiki.careLevel}
                  </span>
                )}
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center gap-4 py-20 text-center">
          <div className="text-4xl opacity-50">{family.icon || "📚"}</div>
          <div>
            <h3 className="text-xl font-semibold mb-2">No care guides found</h3>
            <p className="text-text-muted">
              {searchTerm
                ? "Try a different search term"
                : `No care guides for the ${family.commonName} family yet`}
            </p>
          </div>
        </div>
      )}

      {/* Back Button */}
      <Link
        to={`/wildlife-directory/${params.family}`}
        className="flex items-center gap-2 text-text-muted hover:text-text transition-colors w-fit"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to {family.commonName}</span>
      </Link>
    </div>
  );
}
