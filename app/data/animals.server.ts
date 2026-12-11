import { loadQueryOptions } from "~/sanity/load-query-options.server";
import { loadQuery } from "~/sanity/loader.server";
import { WikiListItemSchema } from "~/types/wikis";
import { z } from "zod";
import { FamilySchema, GenusSchema } from "~/types";
import { LRUCache } from "lru-cache";

// Schema for animals grouped by category
const AnimalsByFamilyResponseSchema = z.object({
  families: z.array(
    z.object({
      _id: z.string(),
      name: z.string(),
      slug: z.object({
        current: z.string(),
      }),
      description: z.string().optional().nullable(),
      animals: z.array(
        z.object({
          _id: z.string(),
          commonName: z.string(),
          slug: z.object({
            current: z.string(),
          }),
          coverImage: z
            .object({
              asset: z
                .object({
                  _id: z.string(),
                  url: z.string(),
                })
                .optional()
                .nullable(),
              alt: z.string().optional().nullable(),
              hotspot: z.any().optional().nullable(),
            })
            .optional()
            .nullable(),
        })
      ),
      totalAnimals: z.number().int().min(0),
    })
  ),
});

export type AnimalsByFamilyResponse = z.infer<
  typeof AnimalsByFamilyResponseSchema
>;

// Cache for animals by family queries - expires after 24 hours
const animalsByFamilyCache = new LRUCache<string, any>({
  max: 500, // Store up to 500 different query combinations
  ttl: 1000 * 60 * 60 * 24, // 24 hours in milliseconds
});

// Helper to create cache key from params
function createCacheKey(params: {
  search: string | null;
  regions: string[] | null;
  classes: string[] | null;
}): string {
  const parts = [
    params.search || "",
    params.regions ? params.regions.sort().join(",") : "",
    params.classes ? params.classes.sort().join(",") : "",
  ];
  return parts.join("|");
}

// Get all animals grouped by family with class info
const animalsByFamilyQuery = `{
  "families": *[_type == "family"] | order(displayOrder asc, commonName asc) {
    _id,
    "name": commonName,
    slug,
    description,
    "animals": *[_type == "animal" && family._ref == ^._id
      && (!defined($search) || commonName match $search + "*" || scientificName match $search + "*")
      && (!defined($regions) || count((regions[]._ref)[@ in $regions]) > 0)
      && (!defined($classes) || ^.order->class->_id in $classes)
    ] | order(featured desc, commonName asc) [0...6] {
      _id,
      commonName,
      slug,
      scientificName,
      coverImage {
        asset-> {
          _id,
          url
        },
        alt,
        hotspot
      }
    },
    "totalAnimals": count(*[_type == "animal" && family._ref == ^._id
      && (!defined($search) || commonName match $search + "*" || scientificName match $search + "*")
      && (!defined($regions) || count((regions[]._ref)[@ in $regions]) > 0)
      && (!defined($classes) || ^.order->class->_id in $classes)
    ])
  }
}`;

export async function getAnimalsByFamily({ request }: { request: Request }) {
  const { options } = await loadQueryOptions(request.headers);
  const url = new URL(request.url);
  const search = url.searchParams.get("search") || null;
  const regions = url.searchParams.getAll("regions").filter(Boolean);
  const classes = url.searchParams.getAll("classes").filter(Boolean);

  const params = {
    search,
    regions: regions.length > 0 ? regions : null,
    classes: classes.length > 0 ? classes : null,
  };

  // Check cache first
  const cacheKey = createCacheKey(params);
  const cached = animalsByFamilyCache.get(cacheKey);

  if (cached) {
    return cached;
  }

  const initial = await loadQuery(animalsByFamilyQuery, params, options).then(
    (res) => ({
      ...res,
      data: res.data
        ? AnimalsByFamilyResponseSchema.parse(res.data)
        : { families: [] },
    })
  );

  const result = { initial, query: animalsByFamilyQuery, params };

  // Store in cache
  animalsByFamilyCache.set(cacheKey, result);

  return result;
}

// Schema for single animal with articles
const AnimalWithWikisSchema = z.object({
  _id: z.string(),
  commonName: z.string(),
  slug: z.object({
    current: z.string(),
  }),
  speciesEpithet: z.string().optional().nullable(),
  genus: z.object({
    scientificName: z.string(),
  }),
  family: z.object({
    scientificName: z.string(),
  }),
  coverImage: z
    .object({
      asset: z
        .object({
          _id: z.string(),
          url: z.string(),
        })
        .optional()
        .nullable(),
      alt: z.string().optional().nullable(),
      hotspot: z.any().optional().nullable(),
    })
    .optional()
    .nullable(),
  description: z.string().optional().nullable(),
  commonNames: z.array(z.string()).optional().nullable().default([]),
  ageGroups: z.array(z.string()).optional().nullable().default([]),
  seasonality: z
    .object({
      primary: z.string().optional().nullable(),
      secondary: z.string().optional().nullable(),
    })
    .optional()
    .nullable(),
  urgencyLevel: z.string().optional().nullable(),
  featured: z.boolean().optional().default(false),
  wikis: z.array(WikiListItemSchema),
});

// Get single animal by slug with all articles
const animalBySlugQuery = `*[_type == "animal" && slug.current == $slug][0] {
  _id,
  commonName,
  slug,
  scientificName,
  speciesEpithet,
  genus-> {
    scientificName,
  },
  "family": family-> {
    "name": commonName,
    scientificName,
  },
  coverImage {
    asset-> {
      _id,
      url
    },
    alt,
    hotspot
  },
  description,
  commonNames,
  ageGroups,
  seasonality,
  urgencyLevel,
  featured,
  "wikis": *[_type == "wikiArticle" && (references(^._id) || references(^.family._ref))] | order(featured desc, publishedAt desc) {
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
    lastUpdated
  }
}`;

export async function getAnimalBySlug({
  request,
  slug,
}: {
  request: Request;
  slug: string;
}) {
  const { options } = await loadQueryOptions(request.headers);
  const params = { slug };
  const initial = await loadQuery(animalBySlugQuery, params, options).then(
    (res) => ({
      ...res,
      data: res.data ? AnimalWithWikisSchema.parse(res.data) : null,
    })
  );

  if (!initial.data) {
    throw new Response("Animal not found", { status: 404 });
  }

  return { initial, query: animalBySlugQuery, params };
}

// Get all animals (for directory/search)
const allAnimalsQuery = `*[_type == "animal"] | order(commonName asc) {
  _id,
  commonName,
  slug,
  scientificName,
  "families": family-> {
    _id,
    "name": commonName,
    slug,
    icon
  },
  coverImage {
    asset-> {
      _id,
      url
    },
    alt,
    hotspot
  },
  description,
  featured,
  "wikiCount": count(*[_type == "wikiArticle" && references(^._id)])
}`;

const AllAnimalsSchema = z.array(
  z.object({
    _id: z.string(),
    commonName: z.string(),
    slug: z.object({
      current: z.string(),
    }),
    scientificName: z.string().optional().nullable(),
    category: z.object({
      _id: z.string(),
      name: z.string(),
      slug: z.object({
        current: z.string(),
      }),
      icon: z.string().optional().nullable(),
    }),
    coverImage: z
      .object({
        asset: z
          .object({
            _id: z.string(),
            url: z.string(),
          })
          .optional()
          .nullable(),
        alt: z.string().optional().nullable(),
        hotspot: z.any().optional().nullable(),
      })
      .optional()
      .nullable(),
    description: z.string().optional().nullable(),
    featured: z.boolean().optional().default(false),
    articleCount: z.number().int().min(0).optional().default(0),
  })
);

export async function getAllAnimals({ request }: { request: Request }) {
  const { options } = await loadQueryOptions(request.headers);
  const params = {};
  const initial = await loadQuery(allAnimalsQuery, params, options).then(
    (res) => ({
      ...res,
      data: res.data ? AllAnimalsSchema.parse(res.data) : { animals: [] },
    })
  );

  return { initial, query: allAnimalsQuery, params };
}

// Schema for family with both animals and wikis
const FamilyWithAnimalsAndWikisSchema = z.object({
  _id: z.string(),
  commonName: z.string(),
  scientificName: z.string(),
  slug: z.object({
    current: z.string(),
  }),
  description: z.string().optional().nullable(),
  icon: z.string().optional().nullable(),
  coverImage: z.any().optional().nullable(),
  animals: z.array(
    z.object({
      _id: z.string(),
      commonName: z.string(),
      slug: z.object({
        current: z.string(),
      }),
      scientificName: z.string().optional().nullable(),
      coverImage: z
        .object({
          asset: z
            .object({
              _id: z.string(),
              url: z.string(),
            })
            .optional()
            .nullable(),
          alt: z.string().optional().nullable(),
          hotspot: z.any().optional().nullable(),
        })
        .optional()
        .nullable(),
      description: z.string().optional().nullable(),
      featured: z.boolean().optional().default(false),
      articleCount: z.number().int().min(0).optional().default(0),
    })
  ),
  totalAnimals: z.number().int().min(0),
  wikis: z.array(WikiListItemSchema),
  totalWikis: z.number().int().min(0),
});

const familyWithAnimalsAndWikisQuery = `*[_type == "family" && slug.current == $familySlug][0] {
  _id,
  commonName,
  scientificName,
  slug,
  description,
  icon,
  coverImage,
  "animals": *[_type == "animal" && family._ref == ^._id] | order(featured desc, commonName asc) [0...6] {
    _id,
    commonName,
    slug,
    scientificName,
    coverImage {
      asset-> {
        _id,
        url
      },
      alt,
      hotspot
    },
    description,
    featured,
    "articleCount": count(*[_type == "wikiArticle" && references(^._id)])
  },
  "totalAnimals": count(*[_type == "animal" && family._ref == ^._id]),
  "wikis": *[_type == "wikiArticle" && references(^._id) && featured == true] | order(publishedAt desc) [0...3] {
    _id,
    title,
    slug,
    families,
    ageGroup,
    summary,
    coverImage,
    careLevel,
    tags,
    featured,
    publishedAt,
    lastUpdated
  },
  "totalWikis": count(*[_type == "wikiArticle" && references(^._id)])
}`;

export async function getFamilyWithAnimalsAndWikis({
  request,
  familySlug,
}: {
  request: Request;
  familySlug: string;
}) {
  const { options } = await loadQueryOptions(request.headers);
  const params = { familySlug };

  const initial = await loadQuery(
    familyWithAnimalsAndWikisQuery,
    params,
    options
  ).then((res) => ({
    ...res,
    data: res.data ? FamilyWithAnimalsAndWikisSchema.parse(res.data) : null,
  }));

  if (!initial.data) {
    throw new Response("Family not found", { status: 404 });
  }

  return { initial, query: familyWithAnimalsAndWikisQuery, params };
}

// Schema for family animals (searchable)
const FamilyAnimalsSchema = z.object({
  family: z.object({
    _id: z.string(),
    commonName: z.string(),
    scientificName: z.string(),
    slug: z.object({
      current: z.string(),
    }),
    icon: z.string().optional().nullable(),
  }),
  animals: z.array(
    z.object({
      _id: z.string(),
      commonName: z.string(),
      slug: z.object({
        current: z.string(),
      }),
      scientificName: z.string().optional().nullable(),
      coverImage: z
        .object({
          asset: z
            .object({
              _id: z.string(),
              url: z.string(),
            })
            .optional()
            .nullable(),
          alt: z.string().optional().nullable(),
          hotspot: z.any().optional().nullable(),
        })
        .optional()
        .nullable(),
      description: z.string().optional().nullable(),
      featured: z.boolean().optional().default(false),
      articleCount: z.number().int().min(0).optional().default(0),
    })
  ),
  totalAnimals: z.number().int().min(0),
});

const familyAnimalsQuery = `{
  "family": *[_type == "family" && slug.current == $familySlug][0] {
    _id,
    commonName,
    scientificName,
    slug,
    icon
  },
  "animals": *[_type == "animal" && family._ref == *[_type == "family" && slug.current == $familySlug][0]._id && (!defined($search) || commonName match $search + "*" || scientificName match $search + "*")] | order(featured desc, commonName asc) {
    _id,
    commonName,
    slug,
    scientificName,
    coverImage {
      asset-> {
        _id,
        url
      },
      alt,
      hotspot
    },
    description,
    featured,
    "articleCount": count(*[_type == "wikiArticle" && references(^._id)])
  },
  "totalAnimals": count(*[_type == "animal" && family._ref == *[_type == "family" && slug.current == $familySlug][0]._id && (!defined($search) || commonName match $search + "*" || scientificName match $search + "*")])
}`;

export async function getFamilyAnimals({
  request,
  familySlug,
}: {
  request: Request;
  familySlug: string;
}) {
  const { options } = await loadQueryOptions(request.headers);
  const url = new URL(request.url);
  const search = url.searchParams.get("search") || null;
  const params = { familySlug, search };

  const initial = await loadQuery(familyAnimalsQuery, params, options).then(
    (res) => ({
      ...res,
      data: res.data ? FamilyAnimalsSchema.parse(res.data) : null,
    })
  );

  if (!initial.data || !initial.data.family) {
    throw new Response("Family not found", { status: 404 });
  }

  return { initial, query: familyAnimalsQuery, params };
}

// Schema for family wikis (searchable)
const FamilyWikisSchema = z.object({
  family: z.object({
    _id: z.string(),
    commonName: z.string(),
    scientificName: z.string(),
    slug: z.object({
      current: z.string(),
    }),
    icon: z.string().optional().nullable(),
  }),
  wikis: z.array(WikiListItemSchema),
  totalWikis: z.number().int().min(0),
});

const familyWikisQuery = `{
  "family": *[_type == "family" && slug.current == $familySlug][0] {
    _id,
    commonName,
    scientificName,
    slug,
    icon
  },
  "wikis": *[_type == "wikiArticle" && references(*[_type == "family" && slug.current == $familySlug][0]._id) && (!defined($search) || title match $search + "*")] | order(featured desc, publishedAt desc) {
    _id,
    title,
    slug,
    families,
    ageGroup,
    summary,
    coverImage,
    careLevel,
    tags,
    featured,
    publishedAt,
    lastUpdated
  },
  "totalWikis": count(*[_type == "wikiArticle" && references(*[_type == "family" && slug.current == $familySlug][0]._id) && (!defined($search) || title match $search + "*")])
}`;

export async function getFamilyWikis({
  request,
  familySlug,
}: {
  request: Request;
  familySlug: string;
}) {
  const { options } = await loadQueryOptions(request.headers);
  const url = new URL(request.url);
  const search = url.searchParams.get("search") || null;
  const params = { familySlug, search };

  const initial = await loadQuery(familyWikisQuery, params, options).then(
    (res) => ({
      ...res,
      data: res.data ? FamilyWikisSchema.parse(res.data) : null,
    })
  );

  if (!initial.data || !initial.data.family) {
    throw new Response("Family not found", { status: 404 });
  }

  return { initial, query: familyWikisQuery, params };
}
