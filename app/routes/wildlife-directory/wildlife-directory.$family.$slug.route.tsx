import type { Route } from "./+types/wildlife-directory.$family.$slug.route";
import { Link } from "react-router";
import { useQuery } from "@sanity/react-loader";
import { getAnimalBySlug } from "~/data/animals.server";
import { ArrowLeft, Calendar, BookOpen } from "lucide-react";
import { SanityImage } from "~/components/sanity-image";
import { CommunitySightings } from "~/components/community-sightings";
import type { INatObservation } from "~/types/inaturalist";

export function meta({ data }: Route.MetaArgs) {
  const animal = data?.initial?.data;
  return [
    { title: `${animal?.commonName || "Animal"} - Juniper Wildlife Wiki` },
    {
      name: "description",
      content: animal?.description || `Care guides for ${animal?.commonName}`,
    },
  ];
}

export async function loader({ request, params }: Route.LoaderArgs) {
  const { slug } = params;
  const animalData = await getAnimalBySlug({ request, slug });

  // Fetch iNaturalist observations if we have animal data
  let iNatObservations: INatObservation[] = [];
  let iNatTotalCount = 0;
  let iNatUrl: string | null = null;

  if (animalData.initial?.data) {
    const animal = animalData.initial.data;
    const scientificName = `${animal.genus.scientificName} ${animal.speciesEpithet}`;

    // Import the iNaturalist functions dynamically
    const { getRecentObservations, getObservationCount, getTaxonPageUrl } =
      await import("~/lib/inaturalist.server");

    // Fetch observations and count in parallel
    const [observations, count, url] = await Promise.all([
      getRecentObservations(scientificName, 4),
      getObservationCount(scientificName),
      getTaxonPageUrl(scientificName),
    ]);

    iNatObservations = observations;
    iNatTotalCount = count;
    iNatUrl = url;
  }

  return {
    ...animalData,
    iNaturalist: {
      observations: iNatObservations,
      totalCount: iNatTotalCount,
      url: iNatUrl,
    },
  };
}

const urgencyLevelConfig = {
  critical: {
    label: "Critical",
    description: "Immediate care needed",
    color: "text-red-600 border-red-600 bg-red-50",
  },
  urgent: {
    label: "Urgent",
    description: "Care needed within hours",
    color: "text-orange-600 border-orange-600 bg-orange-50",
  },
  moderate: {
    label: "Moderate",
    description: "Care needed same day",
    color: "text-yellow-600 border-yellow-600 bg-yellow-50",
  },
  standard: {
    label: "Standard",
    description: "Can wait 24 hours",
    color: "text-blue-600 border-blue-600 bg-blue-50",
  },
};

export default function AnimalPage({ loaderData }: Route.ComponentProps) {
  const { initial, query, params, iNaturalist } = loaderData;
  const { data: animal } = useQuery(query, params, { initial });

  if (!animal) {
    return <div>Animal not found</div>;
  }

  // Group articles by age group
  const articlesByAgeGroup: Record<string, any[]> = {};
  const generalArticles: any[] = [];

  animal.wikis.forEach((wiki: any) => {
    if (wiki.ageGroup && wiki.ageGroup !== "all") {
      if (!articlesByAgeGroup[wiki.ageGroup]) {
        articlesByAgeGroup[wiki.ageGroup] = [];
      }
      articlesByAgeGroup[wiki.ageGroup].push(wiki);
    } else {
      generalArticles.push(wiki);
    }
  });

  const ageGroupLabels: Record<string, string> = {
    newborn: "Newborn (Pinkie)",
    "eyes-closed": "Eyes Closed",
    "eyes-open": "Eyes Open",
    furred: "Furred",
    weaning: "Weaning",
    juvenile: "Juvenile",
    subadult: "Sub-adult",
    adult: "Adult",
  };

  const scientificName = `${animal.genus.scientificName} ${animal.speciesEpithet}`;

  return (
    <div className="flex flex-col gap-12">
      {/* Scientific Header */}
      <div className="flex flex-col gap-6">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_400px] gap-8">
          {/* Taxonomy & Description */}
          <div className="flex flex-col gap-6">
            {/* Title & Scientific Name */}
            <div className="flex flex-col gap-2">
              <h1 className="text-4xl md:text-5xl font-bold">
                {animal.commonName}
              </h1>
              {scientificName && (
                <p className="text-2xl italic text-text-muted">
                  {scientificName}
                </p>
              )}
            </div>

            {/* Description */}
            {animal.description && (
              <div className="flex flex-col gap-2">
                <p className="text-base leading-relaxed">
                  {animal.description}
                </p>
              </div>
            )}

            {/* Common Names */}
            {animal.commonNames && animal.commonNames.length > 0 && (
              <div className="flex flex-col gap-2">
                <div className="flex flex-wrap gap-2">
                  {animal.commonNames.map((name: string, idx: number) => (
                    <span
                      key={idx}
                      className="text-sm px-3 py-1 rounded bg-background-muted border border-border"
                    >
                      {name}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Seasonality */}
            {animal.seasonality?.primary && (
              <div className="flex flex-col gap-2">
                <span className="text-sm font-semibold uppercase tracking-wide text-text-muted">
                  Baby Season
                </span>
                <div className="flex items-center gap-2 text-sm">
                  <Calendar className="w-4 h-4 text-text-muted" />
                  <span>{animal.seasonality.primary}</span>
                  {animal.seasonality.secondary && (
                    <span className="text-text-muted">
                      · {animal.seasonality.secondary}
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Reference Image */}
          {animal.coverImage && (
            <figure className="flex flex-col gap-2">
              <SanityImage
                image={animal.coverImage}
                alt={animal.coverImage.alt || animal.commonName}
                className="rounded-lg w-full border border-border"
              />
              {animal.coverImage.alt && (
                <figcaption className="text-xs text-text-muted italic">
                  {animal.coverImage.alt}
                </figcaption>
              )}
            </figure>
          )}
        </div>
      </div>

      {/* Care Guides */}
      {animal.wikis && animal.wikis.length > 0 ? (
        <div className="flex flex-col gap-12">
          <h2 className="text-2xl md:text-3xl font-semibold flex items-center gap-3">
            <BookOpen className="w-7 h-7" />
            Care Guides
          </h2>

          {/* General Articles */}
          {generalArticles.length > 0 && (
            <div className="flex flex-col gap-4">
              <h3 className="text-xl font-semibold">General Care</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {generalArticles.map((article: any) => (
                  <Link
                    key={article._id}
                    to={`/wikis/${article.slug.current}`}
                    className="group flex flex-col rounded-lg border border-border overflow-hidden hover:border-text-muted transition-all hover:shadow-lg"
                  >
                    {article.coverImage && (
                      <div className="aspect-video w-full overflow-hidden bg-background-muted">
                        <SanityImage
                          image={article.coverImage}
                          alt={article.coverImage.alt || article.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                          widths={[400, 600, 800]}
                          quality={85}
                        />
                      </div>
                    )}
                    <div className="flex flex-col gap-2 p-4">
                      <h4 className="font-semibold group-hover:text-text-muted transition-colors">
                        {article.title}
                      </h4>
                      <p className="text-sm text-text-muted line-clamp-2">
                        {article.summary}
                      </p>
                      {article.careLevel && (
                        <span className="text-xs px-2 py-1 rounded bg-background-muted text-text-muted border border-border w-fit capitalize">
                          {article.careLevel}
                        </span>
                      )}
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Articles by Age Group */}
          {Object.entries(articlesByAgeGroup).map(([ageGroup, articles]) => (
            <div key={ageGroup} className="flex flex-col gap-4">
              <h3 className="text-xl font-semibold">
                {ageGroupLabels[ageGroup] || ageGroup}
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {articles.map((article: any) => (
                  <Link
                    key={article._id}
                    to={`/wikis/${article.slug.current}`}
                    className="group flex flex-col rounded-lg border border-border overflow-hidden hover:border-text-muted transition-all hover:shadow-lg"
                  >
                    {article.coverImage && (
                      <div className="aspect-video w-full overflow-hidden bg-background-muted">
                        <SanityImage
                          image={article.coverImage}
                          alt={article.coverImage.alt || article.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                          widths={[400, 600, 800]}
                          quality={85}
                        />
                      </div>
                    )}
                    <div className="flex flex-col gap-2 p-4">
                      <h4 className="font-semibold group-hover:text-text-muted transition-colors">
                        {article.title}
                      </h4>
                      <p className="text-sm text-text-muted line-clamp-2">
                        {article.summary}
                      </p>
                      {article.careLevel && (
                        <span className="text-xs px-2 py-1 rounded bg-background-muted text-text-muted border border-border w-fit capitalize">
                          {article.careLevel}
                        </span>
                      )}
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center gap-4 py-12 text-center border border-border rounded-lg">
          <div className="text-4xl opacity-50" aria-hidden="true">📚</div>
          <div>
            <h3 className="text-xl font-semibold mb-2">No guides yet</h3>
            <p className="text-text-muted">
              Care guides for {animal.commonName} will appear here once they're
              added
            </p>
          </div>
        </div>
      )}

      {/* Community Sightings */}
      {iNaturalist.observations.length > 0 && (
        <CommunitySightings
          observations={iNaturalist.observations}
          totalCount={iNaturalist.totalCount}
          iNatUrl={iNaturalist.url}
        />
      )}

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
