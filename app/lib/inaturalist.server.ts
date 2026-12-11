import type {
  INatObservationsResponse,
  INatTaxaResponse,
  INatObservation,
} from "~/types/inaturalist";

const INATURALIST_API_BASE = "https://api.inaturalist.org/v1";

/**
 * Fetch taxon information by scientific name
 * This helps us get the taxon_id for more accurate observation queries
 */
export async function searchTaxonByName(
  scientificName: string
): Promise<number | null> {
  try {
    const url = new URL(`${INATURALIST_API_BASE}/taxa`);
    url.searchParams.append("q", scientificName);
    url.searchParams.append("rank", "species");
    url.searchParams.append("per_page", "1");

    const response = await fetch(url.toString(), {
      headers: {
        "User-Agent": "JuniperWildlifeWiki/1.0",
      },
    });

    if (!response.ok) {
      console.error(
        `iNaturalist taxa search failed: ${response.status} ${response.statusText}`
      );
      return null;
    }

    const data: INatTaxaResponse = await response.json();

    if (data.results.length > 0) {
      return data.results[0].id;
    }

    return null;
  } catch (error) {
    console.error("Error searching iNaturalist taxon:", error);
    return null;
  }
}

/**
 * Fetch recent research-grade observations for a species
 * @param scientificName - The scientific name of the species (e.g., "Sciurus carolinensis")
 * @param limit - Number of observations to fetch (default: 5)
 * @returns Array of observations with photos
 */
export async function getRecentObservations(
  scientificName: string,
  limit: number = 5
): Promise<INatObservation[]> {
  try {
    // First, try to get the taxon ID for more accurate results
    const taxonId = await searchTaxonByName(scientificName);

    const url = new URL(`${INATURALIST_API_BASE}/observations`);

    // Use taxon_id if we found it, otherwise fall back to taxon_name
    if (taxonId) {
      url.searchParams.append("taxon_id", taxonId.toString());
    } else {
      url.searchParams.append("taxon_name", scientificName);
    }

    url.searchParams.append("quality_grade", "research");
    url.searchParams.append("has[]", "photos");
    url.searchParams.append("order", "desc");
    url.searchParams.append("order_by", "observed_on");
    url.searchParams.append("per_page", limit.toString());
    url.searchParams.append("locale", "en");

    const response = await fetch(url.toString(), {
      headers: {
        "User-Agent": "JuniperWildlifeWiki/1.0",
      },
    });

    if (!response.ok) {
      console.error(
        `iNaturalist observations fetch failed: ${response.status} ${response.statusText}`
      );
      return [];
    }

    const data: INatObservationsResponse = await response.json();
    return data.results || [];
  } catch (error) {
    console.error("Error fetching iNaturalist observations:", error);
    return [];
  }
}

/**
 * Get the total count of observations for a species
 * @param scientificName - The scientific name of the species
 * @returns Total number of research-grade observations
 */
export async function getObservationCount(
  scientificName: string
): Promise<number> {
  try {
    const taxonId = await searchTaxonByName(scientificName);

    const url = new URL(`${INATURALIST_API_BASE}/observations`);

    if (taxonId) {
      url.searchParams.append("taxon_id", taxonId.toString());
    } else {
      url.searchParams.append("taxon_name", scientificName);
    }

    url.searchParams.append("quality_grade", "research");
    url.searchParams.append("per_page", "0");
    url.searchParams.append("only_id", "true");

    const response = await fetch(url.toString(), {
      headers: {
        "User-Agent": "JuniperWildlifeWiki/1.0",
      },
    });

    if (!response.ok) {
      console.error(
        `iNaturalist count fetch failed: ${response.status} ${response.statusText}`
      );
      return 0;
    }

    const data: INatObservationsResponse = await response.json();
    return data.total_results || 0;
  } catch (error) {
    console.error("Error fetching iNaturalist observation count:", error);
    return 0;
  }
}

/**
 * Get the iNaturalist taxon page URL
 * @param scientificName - The scientific name of the species
 * @returns URL to the taxon page on iNaturalist
 */
export async function getTaxonPageUrl(
  scientificName: string
): Promise<string | null> {
  const taxonId = await searchTaxonByName(scientificName);

  if (taxonId) {
    return `https://www.inaturalist.org/taxa/${taxonId}`;
  }

  // Fallback to search URL
  return `https://www.inaturalist.org/taxa/search?q=${encodeURIComponent(
    scientificName
  )}`;
}

