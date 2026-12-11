/**
 * Umami Analytics Utility
 *
 * This utility provides functions to track custom events in Umami.
 * Events are only tracked in production and when the Umami script is loaded.
 */

declare global {
  interface Window {
    umami?: {
      track: (eventName: string, eventData?: Record<string, any>) => void;
    };
  }
}

/**
 * Track a custom event in Umami
 * @param eventName - The name of the event to track
 * @param eventData - Optional data to send with the event
 */
export function trackEvent(
  eventName: string,
  eventData?: Record<string, any>
) {
  // Only track in production
  if (
    typeof window !== "undefined" &&
    window.umami &&
    import.meta.env.PROD
  ) {
    window.umami.track(eventName, eventData);
  }
}

/**
 * Track an animal click
 * @param animalName - The common name of the animal
 * @param familyName - The family the animal belongs to
 * @param scientificName - Optional scientific name
 */
export function trackAnimalClick(
  animalName: string,
  familyName: string,
  scientificName?: string
) {
  trackEvent("animal-click", {
    animal: animalName,
    family: familyName,
    ...(scientificName && { scientific_name: scientificName }),
  });
}

/**
 * Track a wiki article click
 * @param articleTitle - The title of the wiki article
 * @param careLevel - The care level of the article (if available)
 * @param featured - Whether the article is featured
 */
export function trackWikiClick(
  articleTitle: string,
  careLevel?: string,
  featured?: boolean
) {
  trackEvent("wiki-click", {
    article: articleTitle,
    ...(careLevel && { care_level: careLevel }),
    ...(featured !== undefined && { featured }),
  });
}

/**
 * Track a search query
 * @param query - The search query
 * @param resultsCount - Number of results found
 * @param searchType - Type of search (animals or wikis)
 */
export function trackSearch(
  query: string,
  resultsCount: number,
  searchType: "animals" | "wikis"
) {
  trackEvent("search", {
    query,
    results: resultsCount,
    type: searchType,
  });
}
