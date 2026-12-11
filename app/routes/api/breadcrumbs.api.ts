import { data } from "react-router";
import {
  breadcrumbSchema,
  pushBreadcrumb,
  popBreadcrumb,
  clearBreadcrumbs,
  setBreadcrumbs,
} from "~/lib/breadcrumb.server";
import { z } from "zod";
import type { Route } from "./+types/breadcrumbs.api";

const actionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("push"),
    breadcrumb: breadcrumbSchema,
  }),
  z.object({
    action: z.literal("pop"),
  }),
  z.object({
    action: z.literal("clear"),
  }),
  z.object({
    action: z.literal("set"),
    breadcrumbs: z.array(breadcrumbSchema),
  }),
]);

export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData();
  const jsonString = formData.get("data");

  if (typeof jsonString !== "string") {
    return data({ error: "Invalid request" }, { status: 400 });
  }

  const parsed = actionSchema.safeParse(JSON.parse(jsonString));

  if (!parsed.success) {
    return data({ error: "Invalid action" }, { status: 400 });
  }

  const { action: actionType } = parsed.data;
  let cookie: string;

  switch (actionType) {
    case "push":
      cookie = await pushBreadcrumb(request, parsed.data.breadcrumb);
      break;
    case "pop":
      cookie = await popBreadcrumb(request);
      break;
    case "clear":
      cookie = await clearBreadcrumbs();
      break;
    case "set":
      cookie = await setBreadcrumbs(parsed.data.breadcrumbs);
      break;
  }

  return data(
    { success: true },
    {
      headers: { "Set-Cookie": cookie },
    }
  );
}
