import { z } from "zod";
import { loadQueryOptions } from "~/sanity/load-query-options.server";
import { loadQuery } from "~/sanity/loader.server";

const getRegionQuery = `*[_type == "region"] | order(displayOrder asc, name asc) {
    _id,
    name,
    code,
    slug
  }`;

export async function getRegions({ request }: { request: Request }) {
  const { options } = await loadQueryOptions(request.headers);
  const params = {};
  const response = await loadQuery(getRegionQuery, params, options).then(
    (res) => ({
      ...res,
      data: res.data ? RegionsSchema.parse(res.data) : { regions: [] },
    })
  );

  return response.data || [];
}

const RegionSchema = z.object({
  _id: z.string(),
  name: z.string(),
  code: z.string(),
  slug: z.object({
    current: z.string(),
  }),
});

const RegionsSchema = z.array(RegionSchema);

export type Regions = z.infer<typeof RegionsSchema>;
