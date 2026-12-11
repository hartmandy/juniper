import { z } from "zod";
import { loadQueryOptions } from "~/sanity/load-query-options.server";
import { loadQuery } from "~/sanity/loader.server";

const getClassesQuery = `
    *[_type == "taxonomyClass"] | order(scientificName asc) {
    _id,
    commonName,
    scientificName,
    slug
  }
`;

export async function getClasses({ request }: { request: Request }) {
  const { options } = await loadQueryOptions(request.headers);
  const params = {};
  const response = await loadQuery(getClassesQuery, params, options).then(
    (res) => ({
      ...res,
      data: res.data ? ClassesSchema.parse(res.data) : { classes: [] },
    })
  );
  return response.data || [];
}

const ClassSchema = z.object({
  _id: z.string(),
  commonName: z.string(),
  scientificName: z.string(),
  slug: z.object({
    current: z.string(),
  }),
});

const ClassesSchema = z.array(ClassSchema);

export type Classes = z.infer<typeof ClassesSchema>;
