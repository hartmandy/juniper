import { z } from "zod";
import { loadQueryOptions } from "~/sanity/load-query-options.server";
import { loadQuery } from "~/sanity/loader.server";

const DisclaimerSchema = z.object({
  _id: z.string(),
  title: z.string(),
  summary: z.string(),
  content: z.any(),
  publishedAt: z.string(),
  lastUpdated: z.string().optional(),
});

// Get the active disclaimer (first one published)
const disclaimerQuery = `*[_type == "disclaimer"] | order(publishedAt desc)[0] {
  _id,
  title,
  slug,
  summary,
  content,
  showOnHome,
  showOnWikiPages,
  publishedAt,
  lastUpdated
}`;

export async function getDisclaimer({ request }: { request: Request }) {
  const { options } = await loadQueryOptions(request.headers);
  const params = {};
  const initial = await loadQuery(disclaimerQuery, params, options).then(
    (res) => ({
      ...res,
      data: res.data ? DisclaimerSchema.parse(res.data) : null,
    })
  );

  return { initial, query: disclaimerQuery, params };
}
