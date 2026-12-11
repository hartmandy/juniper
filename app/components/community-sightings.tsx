import type { INatObservation } from "~/types/inaturalist";
import { ExternalLink, Binoculars } from "lucide-react";
import { getPhotoUrl } from "~/lib/inaturalist";
import { Calendar, MapPin, User } from "lucide-react";

interface ObservationCardProps {
  observation: INatObservation;
}

interface CommunitySightingsProps {
  observations: INatObservation[];
  totalCount: number;
  iNatUrl: string | null;
}

export function CommunitySightings({
  observations,
  totalCount,
  iNatUrl,
}: CommunitySightingsProps) {
  if (observations.length === 0) {
    return (
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl md:text-3xl font-semibold flex items-center gap-3">
            <Binoculars className="w-7 h-7" />
            Community Sightings
          </h2>
        </div>

        <div className="flex flex-col items-center justify-center gap-4 py-12 text-center border border-border rounded-lg bg-background-muted/30">
          <div className="text-4xl opacity-50" aria-hidden="true">🔍</div>
          <div>
            <h3 className="text-xl font-semibold mb-2">No recent sightings</h3>
            <p className="text-text-muted mb-4">
              No research-grade observations found on iNaturalist yet
            </p>
            {iNatUrl && (
              <a
                href={iNatUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm px-4 py-2 rounded-lg border border-border hover:border-text-muted transition-colors bg-background"
              >
                <span>Search on iNaturalist</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            )}
          </div>
        </div>
      </div>
    );
  }

  const formattedCount = totalCount.toLocaleString("en-US");

  return (
    <div className="flex flex-col gap-6">
      {/* Header with title and stats */}
      <div className="flex flex-col gap-4">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="flex flex-col gap-2">
            <h2 className="text-2xl md:text-3xl font-semibold flex items-center gap-3">
              <Binoculars className="w-7 h-7" />
              Community Sightings
            </h2>
            <p className="text-text-muted">
              Recent observations from the iNaturalist community
            </p>
          </div>
        </div>
      </div>

      {/* Observations grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {observations.map((observation) => (
          <ObservationCard key={observation.id} observation={observation} />
        ))}
      </div>

      {/* View more link */}
      {iNatUrl && (
        <div className="flex justify-center pt-4">
          <a
            href={iNatUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-border hover:border-text-muted transition-all hover:shadow-lg bg-background font-medium"
          >
            <span>View all {formattedCount} observations on iNaturalist</span>
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      )}
    </div>
  );
}

export function ObservationCard({ observation }: ObservationCardProps) {
  const photo = observation.photos[0];
  const photoUrl = photo ? getPhotoUrl(photo, "medium") : null;

  const formattedDate = new Date(observation.observed_on).toLocaleDateString(
    "en-US",
    {
      year: "numeric",
      month: "short",
      day: "numeric",
    }
  );

  return (
    <a
      href={observation.uri}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex flex-col rounded-lg border border-border overflow-hidden hover:border-text-muted transition-all hover:shadow-lg bg-background"
    >
      {/* Photo */}
      {photoUrl && (
        <div className="aspect-square w-full overflow-hidden bg-background-muted">
          <img
            src={photoUrl}
            alt={`${
              observation.species_guess ||
              observation.taxon.preferred_common_name
            } observed by ${observation.user.login}`}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform"
            loading="lazy"
          />
        </div>
      )}

      {/* Info */}
      <div className="flex flex-col gap-3 p-4">
        {/* Date */}
        <div className="flex items-center gap-2 text-sm text-text-muted">
          <Calendar className="w-4 h-4 flex-shrink-0" />
          <span>{formattedDate}</span>
        </div>

        {/* Location */}
        {observation.place_guess && (
          <div className="flex items-start gap-2 text-sm text-text-muted">
            <MapPin className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <span className="line-clamp-2">{observation.place_guess}</span>
          </div>
        )}

        {/* Observer */}
        <div className="flex items-center gap-2 text-sm">
          <User className="w-4 h-4 flex-shrink-0 text-text-muted" />
          <span className="text-text-muted">by</span>
          <span className="font-medium truncate">
            {observation.user.name || observation.user.login}
          </span>
        </div>

        {/* Quality indicator */}
        {observation.quality_grade === "research" && (
          <div className="flex items-center gap-2 pt-2 border-t border-border">
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-green-500" />
              <span className="text-xs text-text-muted">Research Grade</span>
            </div>
            {observation.num_identification_agreements > 0 && (
              <span className="text-xs text-text-muted">
                · {observation.num_identification_agreements} ID
                {observation.num_identification_agreements !== 1 ? "s" : ""}
              </span>
            )}
          </div>
        )}
      </div>
    </a>
  );
}
