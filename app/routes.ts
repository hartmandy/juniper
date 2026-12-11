import {
  type RouteConfig,
  index,
  route,
  prefix,
  layout,
} from "@react-router/dev/routes";

export default [
  // Studio routes
  ...prefix("studio", [
    index("routes/studio/studio.route.tsx"),
    route("/*", "routes/studio/studio.*.route.tsx"),
  ]),

  // App routes
  layout("routes/app.layout.tsx", [
    index("routes/home.route.tsx"),
    route("/disclaimer", "routes/disclaimer.route.tsx"),
    route(
      "/wildlife-directory",
      "routes/wildlife-directory/wildlife-directory.index.route.tsx"
    ),
    route(
      "/wildlife-directory/:family",
      "routes/wildlife-directory/wildlife-directory.$family.index.route.tsx"
    ),
    route(
      "/wildlife-directory/:family/animals",
      "routes/wildlife-directory/wildlife-directory.$family.animals.route.tsx"
    ),
    route(
      "/wildlife-directory/:family/wikis",
      "routes/wildlife-directory/wildlife-directory.$family.wikis.route.tsx"
    ),
    route(
      "/wildlife-directory/:family/:slug",
      "routes/wildlife-directory/wildlife-directory.$family.$slug.route.tsx"
    ),
    route("/wikis", "routes/wikis/wikis.index.route.tsx"),
    route("/wikis/submit", "routes/wikis/wikis.submit.route.tsx"),
    route("/wikis/:slug", "routes/wikis/wikis.$slug.route.tsx"),
    route("/shop", "routes/shop.route.tsx"),
  ]),

  // API routes
  ...prefix("api", [
    route("theme", "routes/api/theme.api.ts"),
    route("preview-mode/enable", "routes/api/enable-preview-mode.api.ts"),
    route("preview-mode/disable", "routes/api/disable-preview-mode.api.ts"),
    route("breadcrumbs", "routes/api/breadcrumbs.api.ts"),
  ]),
] satisfies RouteConfig;
