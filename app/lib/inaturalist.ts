import type { INatPhoto } from "~/types/inaturalist";

/**
 * Get photo URL with specific size
 * iNaturalist photos come in different sizes: square, small, medium, large, original
 */
export function getPhotoUrl(
  photo: INatPhoto,
  size: "square" | "small" | "medium" | "large" | "original" = "medium"
): string {
  // iNaturalist photo URLs use a pattern like:
  // https://inaturalist-open-data.s3.amazonaws.com/photos/12345/square.jpg
  // We can replace the size in the URL
  return photo.url.replace(/\/(square|small|medium|large|original)\./, `/${size}.`);
}
