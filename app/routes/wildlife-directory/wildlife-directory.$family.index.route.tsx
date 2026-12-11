import type { Route } from "./+types/wildlife-directory.$family.index.route";
import { Link } from "react-router";
import { useQuery } from "@sanity/react-loader";
import { ArrowLeft, ChevronRight } from "lucide-react";
import { getFamilyWithAnimalsAndWikis } from "~/data/animals.server";
import { SanityImage } from "~/components/sanity-image";

export function meta({ data }: Route.MetaArgs) {
  const family = data?.initial?.data;
  return [
    { title: `${family?.commonName || "Family"} - Juniper Wildlife Wiki` },
    {
      name: "description",
      content:
        family?.description ||
        `Browse all ${family?.commonName} animals and care guides`,
    },
  ];
}

export async function loader({ request, params }: Route.LoaderArgs) {
  const { family: familySlug } = params;
  return getFamilyWithAnimalsAndWikis({ request, familySlug });
}

export default function FamilyPage({
  loaderData,
  params,
}: Route.ComponentProps) {
  const { initial, query, params: queryParams } = loaderData;
  const { data: family } = useQuery(query, queryParams, { initial });

  if (!family) {
    return <div>Family not found</div>;
  }

  return (
    <div className="flex flex-col gap-12">
      {/* Header */}
      <div className="flex flex-col gap-6">
        <div className="flex items-center gap-3">
          {family.icon && <span className="text-4xl">{family.icon}</span>}
          <div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold">
              {family.commonName}
            </h1>
            <p className="text-xl md:text-2xl italic text-text-muted mt-2">
              {family.scientificName}
            </p>
            {family.description && (
              <p className="text-lg text-text-muted max-w-3xl mt-4">
                {family.description}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Featured Care Guides Section */}
      {family.wikis && family.wikis.length > 0 && (
        <div className="flex flex-col gap-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl md:text-3xl font-semibold">
              Featured Care Guides
            </h2>
            {family.totalWikis > family.wikis.length && (
              <Link
                to={`/wildlife-directory/${params.family}/wikis`}
                className="flex items-center gap-1 text-text-muted hover:text-text transition-colors"
              >
                <span>View all {family.totalWikis}</span>
                <ChevronRight className="w-4 h-4" />
              </Link>
            )}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {family.wikis.map((wiki: any) => (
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
        </div>
      )}

      {/* Animals Section */}
      {family.animals && family.animals.length > 0 && (
        <div className="flex flex-col gap-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl md:text-3xl font-semibold">Animals</h2>
            {family.totalAnimals > family.animals.length && (
              <Link
                to={`/wildlife-directory/${params.family}/animals`}
                className="flex items-center gap-1 text-text-muted hover:text-text transition-colors"
              >
                <span>View all {family.totalAnimals}</span>
                <ChevronRight className="w-4 h-4" />
              </Link>
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {family.animals.map((animal: any) => (
              <Link
                key={animal._id}
                to={`/wildlife-directory/${params.family}/${animal.slug.current}`}
                className="group flex flex-col rounded-lg border border-border overflow-hidden hover:border-text-muted transition-all hover:shadow-lg"
              >
                {animal.coverImage && (
                  <div className="aspect-square w-full overflow-hidden bg-background-muted">
                    <SanityImage
                      image={animal.coverImage}
                      alt={animal.coverImage.alt || animal.commonName}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, (max-width: 1024px) 33vw, 20vw"
                      widths={[200, 400, 600]}
                      quality={85}
                    />
                  </div>
                )}
                <div className="flex flex-col gap-2 p-4">
                  <h3 className="font-semibold group-hover:text-text-muted transition-colors">
                    {animal.commonName}
                  </h3>
                  {animal.scientificName && (
                    <p className="text-sm italic text-text-muted">
                      {animal.scientificName}
                    </p>
                  )}
                  {animal.articleCount > 0 && (
                    <p className="text-xs text-text-muted">
                      {animal.articleCount}{" "}
                      {animal.articleCount === 1 ? "guide" : "guides"}
                    </p>
                  )}
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {(!family.animals || family.animals.length === 0) &&
        (!family.wikis || family.wikis.length === 0) && (
          <div className="flex flex-col items-center justify-center gap-4 py-20 text-center">
            <div className="text-4xl opacity-50">{family.icon || "🦊"}</div>
            <div>
              <h3 className="text-xl font-semibold mb-2">No content yet</h3>
              <p className="text-text-muted">
                Animals and care guides for {family.commonName} will appear here
              </p>
            </div>
          </div>
        )}

      {/* Back to Animals */}
      <Link
        to="/wildlife-directory"
        className="flex items-center gap-2 text-text-muted hover:text-text transition-colors w-fit"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to all Wildlife Directory</span>
      </Link>
    </div>
  );
}
