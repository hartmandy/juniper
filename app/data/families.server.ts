import z from "zod";
import { loadQueryOptions } from "~/sanity/load-query-options.server";
import { loadQuery } from "~/sanity/loader.server";
import { WikiListItemSchema } from "~/types/wikis";
import { FamilySchema } from "~/types";

export const AllFamiliesSchema = z.object({
  families: z.array(
    FamilySchema.extend({
      wikiCount: z.number().int().min(0).optional().default(0),
    })
  ),
});

export const allFamiliesQuery = `{
  "families": *[_type == "family"] | order(displayOrder asc, commonName asc) {
    _id,
    scientificName,
    commonName,
    slug,
    order,
    description,
    careNotes,
    displayOrder,
    coverImage,
    "wikiCount": count(*[_type == "wikiArticle" && references(^._id)])
  }
}`;

export async function getAllFamilies({ request }: { request: Request }) {
  const { options } = await loadQueryOptions(request.headers);
  const params = {};
  const initial = await loadQuery(allFamiliesQuery, params, options).then(
    (res) => ({
      ...res,
      data: res.data ? AllFamiliesSchema.parse(res.data) : { families: [] },
    })
  );
  return { initial, query: allFamiliesQuery, params };
}

const FamilyWithWikisSchema = z.object({
  family: z.object({
    _id: z.string(),
    scientificName: z.string(),
    commonName: z.string(),
    slug: z.object({
      current: z.string(),
    }),
    description: z.string().optional().nullable(),
  }),
  wikis: z.array(WikiListItemSchema),
});

// Get articles by family slug
const articlesByFamilySlugQuery = `{
  "family": *[_type == "family" && slug.current == $familySlug][0] {
    _id,
    scientificName,
    commonName,
    slug,
    description
  },
  "wikis": *[_type == "wikiArticle" && references(*[_type == "family" && slug.current == $familySlug][0]._id)] | order(featured desc, publishedAt desc) {
    _id,
    title,
    slug,
    families,
    ageGroup,
    summary,
    coverImage,
    content,
    careLevel,
    tags,
    featured,
    publishedAt,
    lastUpdated
  }
}`;

export async function getWikisByFamily({
  request,
  familySlug,
}: {
  request: Request;
  familySlug: string;
}) {
  const { options } = await loadQueryOptions(request.headers);
  const params = { familySlug };
  const initial = await loadQuery(
    articlesByFamilySlugQuery,
    params,
    options
  ).then((res) => ({
    ...res,
    data: res.data ? FamilyWithWikisSchema.parse(res.data) : null,
  }));

  if (!initial.data) {
    throw new Response("Family not found", { status: 404 });
  }

  return { initial, query: articlesByFamilySlugQuery, params };
}
