import { useFetcher, useRouteLoaderData } from "react-router";
import type { Breadcrumb } from "~/lib/breadcrumb.server";

export interface BreadcrumbItem {
  label: string;
  to?: string;
}

export function useBreadcrumbs() {
  const fetcher = useFetcher();

  // Get breadcrumbs from root loader data
  const rootData = useRouteLoaderData("root") as
    | { breadcrumbs?: Breadcrumb[] }
    | undefined;
  const breadcrumbs = rootData?.breadcrumbs ?? [];

  const clearBreadcrumbs = () => {
    fetcher.submit(
      { data: JSON.stringify({ action: "clear" }) },
      { method: "post", action: "/api/breadcrumbs" }
    );
  };

  const setBreadcrumbs = (breadcrumbs: BreadcrumbItem[]) => {
    fetcher.submit(
      { data: JSON.stringify({ action: "set", breadcrumbs }) },
      { method: "post", action: "/api/breadcrumbs" }
    );
  };

  return {
    breadcrumbs,
    clearBreadcrumbs,
    setBreadcrumbs,
  };
}
