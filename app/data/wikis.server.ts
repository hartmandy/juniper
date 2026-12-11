import { z } from "zod";
import { loadQueryOptions } from "~/sanity/load-query-options.server";
import { loadQuery } from "~/sanity/loader.server";
import { WikiListItemSchema, WikiSchema } from "~/types/wikis";
import { getDisclaimer } from "~/data/disclaimer.server";

const AllWikisSchema = z.object({
  wikis: z.array(WikiListItemSchema).optional().default([]),
  classes: z
    .array(
      z.object({
        _id: z.string(),
        commonName: z.string(),
        scientificName: z.string(),
        slug: z.object({
          current: z.string(),
        }),
      })
    )
    .optional()
    .default([]),
  regions: z
    .array(
      z.object({
        _id: z.string(),
        name: z.string(),
        code: z.string(),
        slug: z.object({
          current: z.string(),
        }),
      })
    )
    .optional()
    .default([]),
});

const allWikisQuery = `{
  "wikis": *[_type == "wikiArticle"
    && (!defined($search) || title match $search || summary match $search || careLevel match $search || $search in tags[])
    && (!defined($classes) || count((families[]->order->class->_id)[@ in $classes]) > 0)
    && (!defined($regions) || count((families[]->*[_type == "animal" && family._ref == ^._id].regions[]._ref)[@ in $regions]) > 0)
  ] | order(featured desc, publishedAt desc) {
    _id,
    title,
    slug,
    ageGroup,
    summary,
    coverImage,
    careLevel,
    tags,
    featured,
    publishedAt,
    lastUpdated,
    authorName,
    "families": families[]->commonName
  },
  "classes": *[_type == "taxonomyClass"] | order(scientificName asc) {
    _id,
    commonName,
    scientificName,
    slug
  },
  "regions": *[_type == "region"] | order(displayOrder asc, name asc) {
    _id,
    name,
    code,
    slug
  }
}`;

export async function getWikis({ request }: { request: Request }) {
  const { options } = await loadQueryOptions(request.headers);

  // Get search query from URL
  const url = new URL(request.url);
  const searchParam = url.searchParams.get("q");

  // Get filter params
  const regionsParam = url.searchParams.get("regions");
  const classesParam = url.searchParams.get("classes");

  const regions = regionsParam ? regionsParam.split(",").filter(Boolean) : null;
  const classes = classesParam ? classesParam.split(",").filter(Boolean) : null;

  // Build GROQ search pattern - always include search param (null if empty)
  const params = {
    search: searchParam ? `*${searchParam}*` : null,
    regions,
    classes,
  };

  const initial = await loadQuery(allWikisQuery, params, options).then(
    (res) => ({
      ...res,
      data: res.data ? AllWikisSchema.parse(res.data) : null,
    })
  );

  if (!initial.data) {
    throw new Response("Not found", { status: 404 });
  }

  return { initial, query: allWikisQuery, params };
}

const wikiBySlugQuery = `*[_type == "wikiArticle" && slug.current == $slug][0] {
  _id,
  title,
  slug,
  ageGroup,
  summary,
  coverImage,
  families -> {
    _id,
    commonName,
    scientificName,
    slug,
  },
  content,
  careLevel,
  tags,
  featured,
  publishedAt,
  lastUpdated,
  authorName
}`;

export async function getWikiBySlug({
  request,
  slug,
}: {
  request: Request;
  slug: string;
}) {
  const { options } = await loadQueryOptions(request.headers);
  const params = { slug };
  const [initial, disclaimer] = await Promise.all([
    loadQuery(wikiBySlugQuery, params, options).then((res) => ({
      ...res,
      data: res.data ? WikiSchema.parse(res.data) : null,
    })),
    getDisclaimer({ request }).then((d) => d.initial.data),
  ]);

  if (!initial.data) {
    throw new Response("Not found", { status: 404 });
  }

  return { initial, query: wikiBySlugQuery, params, disclaimer };
}
