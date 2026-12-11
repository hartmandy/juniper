import type { Route } from "./+types/wildlife-directory.index.route";
import { Link } from "react-router";
import { useQuery } from "@sanity/react-loader";
import {
  getAnimalsByFamily,
  type AnimalsByFamilyResponse,
} from "~/data/animals.server";

import { trackAnimalClick } from "~/lib/analytics";
import { SearchInput } from "~/routes/wildlife-directory/components/search-input";
import { ClearFilters } from "~/routes/wildlife-directory/components/clear-filters";
import { SanityImage } from "~/components/sanity-image";
import { WildlifeFilters } from "./components/wildlife-filters";
import { getRegions } from "~/data/regions.server";
import { getClasses } from "~/data/classes.server";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "All Animals - Juniper Wildlife Wiki" },
    {
      name: "description",
      content: "Browse all wildlife species with care guides and resources",
    },
  ];
}

export async function loader({ request }: Route.LoaderArgs) {
  const classes = await getClasses({ request });
  const regions = await getRegions({ request });
  const families = await getAnimalsByFamily({ request });

  return { classes, regions, families };
}

export default function WildlifeDirectory({
  loaderData,
}: Route.ComponentProps) {
  const { families } = loaderData;
  const { initial, query, params } = families;
  const { data } = useQuery(query, params, { initial }) as {
    data: AnimalsByFamilyResponse;
  };

  return (
    <div className="flex flex-col gap-12">
      {/* Header */}
      <div className="flex flex-col gap-6">
        <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold">
          Wildlife Directory
        </h1>
        <p className="text-lg md:text-xl text-text-muted max-w-3xl">
          Find care guides for specific animals. Select an animal to see all
          available resources, organized by care topic.
        </p>

        {/* Search Bar and Filter Button */}
        <div className="flex gap-4 items-center">
          <SearchInput />
          <WildlifeFilters />
          <ClearFilters />
        </div>
      </div>

      {/* Animals by family list */}
      <div className="flex-1">
        {data?.families ? (
          <div className="space-y-16">
            {data.families.map((family: any) => {
              if (!family.animals || family.animals.length === 0) return null;

              return (
                <div key={family._id} className="flex flex-col gap-6">
                  <Link
                    to={`/wildlife-directory/${family.slug.current}`}
                    className="flex items-center gap-3 group w-fit"
                  >
                    {family.icon && (
                      <span className="text-3xl">{family.icon}</span>
                    )}
                    <div>
                      <h2 className="text-2xl md:text-3xl font-semibold group-hover:text-text-muted transition-colors">
                        {family.name}
                      </h2>
                      {family.description && (
                        <p className="text-text-muted max-w-[800px]">
                          {family.description}
                        </p>
                      )}
                    </div>
                  </Link>

                  <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                      {family.animals.map((animal: any) => (
                        <Link
                          key={animal._id}
                          to={`/wildlife-directory/${family.slug.current}/${animal.slug.current}`}
                          onClick={() =>
                            trackAnimalClick(
                              animal.commonName,
                              family.name,
                              animal.scientificName
                            )
                          }
                          className="group flex flex-col rounded-lg border border-border overflow-hidden hover:border-text-muted transition-all hover:shadow-lg"
                        >
                          {animal.coverImage && (
                            <div className="aspect-square w-full overflow-hidden bg-background-muted">
                              <SanityImage
                                image={animal.coverImage}
                                alt={animal.coverImage.alt || animal.commonName}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                                sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, (max-width: 1024px) 33vw, 16vw"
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

                    <div className="flex items-center justify-center gap-4">
                      <Link
                        to={`/wildlife-directory/${family.slug.current}`}
                        className="text-sm text-text-muted hover:text-text transition-colors"
                      >
                        View all {family.totalAnimals} animals →
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center gap-4 py-20 text-center">
            <div className="text-4xl opacity-50" aria-hidden="true">🦊</div>
            <div>
              <h3 className="text-xl font-semibold mb-2">No animals found</h3>
              <p className="text-text-muted">
                Check back soon for wildlife care guides
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
