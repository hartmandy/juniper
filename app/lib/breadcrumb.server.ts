import { createCookie } from "react-router";
import { createTypedCookie } from "remix-utils/typed-cookie";
import { z } from "zod";

const MAX_BREADCRUMBS = 5; // Limit to prevent cookie size issues

// Root sections that reset the breadcrumb trail when navigated to
const ROOT_SECTIONS = ["/", "/wildlife-directory", "/wikis"];

// Breadcrumb shape
export const breadcrumbSchema = z.object({
  label: z.string(),
  to: z.string().optional(),
});

// Array of breadcrumbs with max limit
const breadcrumbsArraySchema = z
  .array(breadcrumbSchema)
  .max(MAX_BREADCRUMBS)
  .default([])
  .catch([]);

// Create cookie
const cookie = createCookie("breadcrumbs", {
  path: "/",
  sameSite: "lax",
  httpOnly: true,
  secrets: [process.env.COOKIE_SECRET ?? "secret"],
  maxAge: 60 * 60 * 24 * 7, // 1 week
});

const typedCookie = createTypedCookie({
  cookie,
  schema: breadcrumbsArraySchema,
});

export type Breadcrumb = z.infer<typeof breadcrumbSchema>;

// Get breadcrumbs from cookie
export async function getBreadcrumbs(request: Request): Promise<Breadcrumb[]> {
  const breadcrumbs = await typedCookie.parse(request.headers.get("Cookie"));
  return breadcrumbs ?? [];
}

// Add a breadcrumb to the trail
export async function pushBreadcrumb(
  request: Request,
  breadcrumb: Breadcrumb
): Promise<string> {
  const current = await getBreadcrumbs(request);

  // Check if this is a root section
  const isRootSection = breadcrumb.to && ROOT_SECTIONS.includes(breadcrumb.to);

  // Check if this breadcrumb already exists in the trail
  const existingIndex = current.findIndex((b) => b.to === breadcrumb.to);

  let updated: Breadcrumb[];
  if (isRootSection && existingIndex === -1) {
    // If navigating to a new root section, reset the trail
    updated = [breadcrumb];
  } else if (existingIndex !== -1) {
    // If breadcrumb exists, truncate trail to that point (going back)
    updated = current.slice(0, existingIndex + 1);
  } else {
    // Add new breadcrumb, respecting max length
    updated = [...current, breadcrumb];
    if (updated.length > MAX_BREADCRUMBS) {
      // Remove from the beginning (oldest)
      updated = updated.slice(updated.length - MAX_BREADCRUMBS);
    }
  }

  return await typedCookie.serialize(updated);
}

// Remove last breadcrumb (go back)
export async function popBreadcrumb(request: Request): Promise<string> {
  const current = await getBreadcrumbs(request);
  const updated = current.slice(0, -1);
  return await typedCookie.serialize(updated);
}

// Clear all breadcrumbs
export async function clearBreadcrumbs(): Promise<string> {
  return await typedCookie.serialize([]);
}

// Set breadcrumbs to a specific array
export async function setBreadcrumbs(
  breadcrumbs: Breadcrumb[]
): Promise<string> {
  const validated = breadcrumbsArraySchema.parse(breadcrumbs);
  return await typedCookie.serialize(validated);
}
