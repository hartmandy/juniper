import { z } from "zod";
import { loadQueryOptions } from "~/sanity/load-query-options.server";
import { loadQuery } from "~/sanity/loader.server";
import { ClassSchema, FamilySchema } from "~/sanity/schema-types/taxonomy";
import { WikiListItemSchema } from "~/types/wikis";
import { getDisclaimer } from "~/data/disclaimer.server";

export const HomeSchema = z.object({
  headline: z.string().optional().nullable(),
  subheadline: z.string().optional().nullable(),
  featuredClasses: z.array(ClassSchema).optional().default([]).nullable(),
  featuredFamilies: z.array(FamilySchema).optional().default([]).nullable(),
  featuredArticles: z
    .array(WikiListItemSchema)
    .optional()
    .default([])
    .nullable(),
});

export const query = `*[_type == "home"][0]{
  headline,
  subheadline,
  "featuredClasses": featuredClasses[]-> {
    _id,
    scientificName,
    commonName,
    slug,
    description,
    icon
  },
  "featuredFamilies": featuredFamilies[]-> {
    _id,
    scientificName,
    commonName,
    slug,
    description,
    icon,
    order {
      _ref,
      _type
    },
    coverImage
  },
  "featuredArticles": featuredArticles[]-> {
    _id,
    title,
    slug,
    summary,
    publishedAt,
    coverImage
  }
}`;

export async function getHome({ request }: { request: Request }) {
  const { options } = await loadQueryOptions(request.headers);
  const params = {};
  const [initial, disclaimer] = await Promise.all([
    loadQuery(query, params, options).then((res) => ({
      ...res,
      data: res.data ? HomeSchema.parse(res.data) : null,
    })),
    getDisclaimer({ request }).then((d) => d.initial.data),
  ]);

  if (!initial.data) {
    throw new Response("Not found", { status: 404 });
  }

  return { initial, query, params, disclaimer };
}
