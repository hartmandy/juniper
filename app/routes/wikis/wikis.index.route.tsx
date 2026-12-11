import type { Route } from "./+types/wikis.index.route";
import { data, Link, useSearchParams, useSubmit } from "react-router";
import { useQuery } from "@sanity/react-loader";
import { BookOpen, Search, CheckCircle, Filter } from "lucide-react";
import { SanityImage } from "~/components/sanity-image";
import { getWikis } from "~/data/wikis.server";
import { useState, useEffect, useMemo } from "react";
import { useDebounce } from "~/hooks/use-debounce";
import { trackWikiClick } from "~/lib/analytics";
import {
  FilterSidebar,
  MobileFilterSheet,
  type FilterGroup,
} from "~/components/ui/filter-sidebar";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Wiki - Juniper Wildlife Wiki" },
    {
      name: "description",
      content: "Browse wildlife care guides organized by taxonomy",
    },
  ];
}

export async function loader({ request }: Route.LoaderArgs) {
  const { initial, query, params } = await getWikis({ request });

  return data(
    { initial, query, params },
    {
      headers: {
        "Cache-Control":
          "public, max-age=60, s-maxage=300, stale-while-revalidate=86400",
      },
    }
  );
}

export const headers: Route.HeadersFunction = ({ loaderHeaders }) => ({
  "Cache-Control":
    loaderHeaders.get("Cache-Control") ??
    "public, max-age=60, s-maxage=300, stale-while-revalidate=86400",
});

const ITEMS_PER_PAGE = 12;

export default function Wiki({ loaderData }: Route.ComponentProps) {
  const { initial, query, params } = loaderData;
  const { data } = useQuery(query, params, { initial });
  const wikis = data?.wikis;

  const [searchParams, setSearchParams] = useSearchParams();
  const submit = useSubmit();
  const [searchQuery, setSearchQuery] = useState(searchParams.get("q") || "");
  const debouncedSearch = useDebounce(searchQuery, 300);
  const [showAll, setShowAll] = useState(false);
  const showSubmitted = searchParams.get("submitted") === "true";
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [filterSidebarOpen, setFilterSidebarOpen] = useState(false);

  // Get current filters from URL
  const currentFilters = useMemo(() => {
    return {
      regions: searchParams.get("regions")?.split(",").filter(Boolean) || [],
      classes: searchParams.get("classes")?.split(",").filter(Boolean) || [],
    };
  }, [searchParams]);

  // Build filter groups
  const filterGroups: FilterGroup[] = useMemo(() => {
    const groups: FilterGroup[] = [];

    // Animal Type filter only
    if ((data as any)?.classes && (data as any).classes.length > 0) {
      groups.push({
        title: "Animal Type",
        key: "classes",
        type: "checkbox",
        options: (data as any).classes.map((c: any) => ({
          label: c.commonName,
          value: c._id,
        })),
      });
    }

    return groups;
  }, [data]);

  // Clear the submitted parameter after showing the message
  useEffect(() => {
    if (showSubmitted) {
      const timer = setTimeout(() => {
        setSearchParams((prev) => {
          prev.delete("submitted");
          return prev;
        });
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [showSubmitted, setSearchParams]);

  // Update URL when search or filters change
  useEffect(() => {
    const newParams = new URLSearchParams();

    if (debouncedSearch) {
      newParams.set("q", debouncedSearch);
    }

    if (currentFilters.regions.length > 0) {
      newParams.set("regions", currentFilters.regions.join(","));
    }

    if (currentFilters.classes.length > 0) {
      newParams.set("classes", currentFilters.classes.join(","));
    }

    // Preserve submitted param
    if (showSubmitted) {
      newParams.set("submitted", "true");
    }

    setSearchParams(newParams, { replace: true });
  }, [debouncedSearch, currentFilters.regions, currentFilters.classes, showSubmitted, setSearchParams]);

  const handleFilterChange = (key: string, values: string[]) => {
    const newParams = new URLSearchParams(searchParams);

    if (values.length > 0) {
      newParams.set(key, values.join(","));
    } else {
      newParams.delete(key);
    }

    setSearchParams(newParams, { replace: true });
  };

  const handleClearAllFilters = () => {
    const newParams = new URLSearchParams();
    if (searchQuery) {
      newParams.set("q", searchQuery);
    }
    if (showSubmitted) {
      newParams.set("submitted", "true");
    }
    setSearchParams(newParams, { replace: true });
  };

  const activeFilterCount = currentFilters.regions.length + currentFilters.classes.length;

  // Separate featured and regular articles
  const allFeaturedArticles = wikis?.filter((wiki: any) => wiki.featured) || [];
  const allRegularArticles = wikis?.filter((wiki: any) => !wiki.featured) || [];

  // Apply pagination to regular articles only (featured always show all)
  const featuredArticles = allFeaturedArticles;
  const regularArticles =
    showAll || searchQuery
      ? allRegularArticles
      : allRegularArticles.slice(0, ITEMS_PER_PAGE);

  const hasMore = !searchQuery && allRegularArticles.length > ITEMS_PER_PAGE;

  return (
    <div className="flex flex-col gap-16">
      {/* Success Message */}
      {showSubmitted && (
        <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4 flex items-start gap-3">
          <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400 flex-shrink-0 mt-0.5" />
          <div>
            <h3 className="font-semibold text-green-900 dark:text-green-100">
              Submission Received!
            </h3>
            <p className="text-green-800 dark:text-green-200 text-sm mt-1">
              Thank you for submitting your wiki. We'll review it and get back to you
              within 5-7 business days.
            </p>
          </div>
        </div>
      )}

      {/* Magazine Header */}
      <header className="flex flex-col gap-6 border-b border-border pb-8">
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
          <div className="flex flex-col gap-4">
            <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight">
              Care Guides
            </h1>
            <p className="text-xl text-text-muted max-w-2xl">
              Evidence-based protocols for wildlife rehabilitation
            </p>
          </div>
          <Link
            to="/wikis/submit"
            className="inline-flex items-center gap-2 px-6 py-3 border-2 border-foreground text-foreground font-semibold rounded-lg hover:bg-foreground hover:text-background transition-colors whitespace-nowrap self-start"
          >
            Submit a Wiki
          </Link>
        </div>

        {/* Search Bar and Filter Button */}
        <div className="flex gap-4 items-center">
          <div className="relative flex-1 max-w-2xl">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted" />
            <input
              type="text"
              placeholder="Search guides by title, animal, topic, or care level..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-text/20 focus:border-text transition-all text-base"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-text-muted hover:text-text text-sm font-medium"
              >
                Clear
              </button>
            )}
          </div>

          {/* Filter Toggle Button */}
          {filterGroups.length > 0 && (
            <button
              onClick={() => {
                // On mobile, open the mobile sheet
                if (window.innerWidth < 1024) {
                  setMobileFiltersOpen(true);
                } else {
                  // On desktop, toggle the sidebar
                  setFilterSidebarOpen(!filterSidebarOpen);
                }
              }}
              className="relative p-3 hover:bg-background-muted rounded-lg transition-colors"
              aria-label={filterSidebarOpen ? "Close filters" : "Open filters"}
            >
              <Filter className="w-6 h-6" />
              {activeFilterCount > 0 && (
                <span className="absolute -top-1 -right-1 px-1.5 py-0.5 text-xs bg-foreground text-background rounded-full min-w-[20px] text-center">
                  {activeFilterCount}
                </span>
              )}
            </button>
          )}
        </div>

        {/* Search Results Count */}
        {searchQuery && (
          <p className="text-sm text-text-muted">
            Found {wikis?.length} {wikis?.length === 1 ? "guide" : "guides"}
          </p>
        )}
      </header>

      {/* Main Content with Sidebar */}
      <div className="flex gap-8">
        {/* Desktop Filter Sidebar */}
        {filterGroups.length > 0 && filterSidebarOpen && (
          <aside className="hidden lg:block w-64 flex-shrink-0 transition-all duration-300">
            <div className="sticky top-24">
              <FilterSidebar
                groups={filterGroups}
                selectedFilters={currentFilters}
                onFilterChange={handleFilterChange}
                onClearAll={handleClearAllFilters}
              />
            </div>
          </aside>
        )}

        {/* Articles Content */}
        <div className="flex-1 flex flex-col gap-16">
          {/* Featured Articles - Magazine Grid */}
          {featuredArticles.length > 0 && (
            <section className="flex flex-col gap-8">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-text-muted">
                Featured
              </h2>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {featuredArticles.map((wiki: any) => (
                  <Link
                    key={wiki._id}
                    to={`${wiki.slug.current}`}
                    onClick={() =>
                      trackWikiClick(wiki.title, wiki.careLevel, true)
                    }
                    className="group flex flex-col gap-4 hover:opacity-90 transition-opacity"
                  >
                    {wiki.coverImage && (
                      <div className="aspect-[16/10] w-full overflow-hidden rounded-lg bg-background-muted">
                        <SanityImage
                          image={wiki.coverImage}
                          alt={wiki.coverImage.alt || wiki.title}
                          className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-500"
                        />
                      </div>
                    )}
                    <div className="flex flex-col gap-3">
                      {wiki.careLevel && (
                        <span className="text-xs font-semibold uppercase tracking-wider text-text-muted">
                          {wiki.careLevel} Level
                        </span>
                      )}
                      <h3 className="text-2xl md:text-3xl font-bold leading-tight group-hover:text-text-muted transition-colors">
                        {wiki.title}
                      </h3>
                      {wiki.summary && (
                        <p className="text-base text-text-muted leading-relaxed line-clamp-3">
                          {wiki.summary}
                        </p>
                      )}
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* All Articles - Magazine Layout */}
          {regularArticles.length > 0 && (
            <section className="flex flex-col gap-8">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-text-muted">
                All Guides
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {regularArticles.map((wiki: any) => (
                  <Link
                    key={wiki._id}
                    to={`${wiki.slug.current}`}
                    onClick={() =>
                      trackWikiClick(wiki.title, wiki.careLevel, false)
                    }
                    className="group flex flex-col gap-4"
                  >
                    {wiki.coverImage ? (
                      <div className="aspect-[4/3] w-full overflow-hidden rounded-lg bg-background-muted">
                        <SanityImage
                          image={wiki.coverImage}
                          alt={wiki.coverImage.alt || wiki.title}
                          className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-500"
                        />
                      </div>
                    ) : (
                      <div className="aspect-[4/3] w-full overflow-hidden rounded-lg bg-background-muted border border-border flex items-center justify-center">
                        <BookOpen className="w-12 h-12 text-text-muted/30" />
                      </div>
                    )}
                    <div className="flex flex-col gap-2">
                      {wiki.careLevel && (
                        <span className="text-xs font-semibold uppercase tracking-wider text-text-muted">
                          {wiki.careLevel} Level
                        </span>
                      )}
                      <h3 className="text-xl font-bold leading-tight group-hover:text-text-muted transition-colors">
                        {wiki.title}
                      </h3>
                      {wiki.summary && (
                        <p className="text-sm text-text-muted leading-relaxed line-clamp-2">
                          {wiki.summary}
                        </p>
                      )}
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* Load More / Show Less Button */}
          {hasMore && !showAll && (
            <div className="flex justify-center">
              <button
                onClick={() => setShowAll(true)}
                className="px-6 py-3 rounded-lg border border-border bg-background hover:bg-background-muted transition-colors font-medium"
              >
                Load More Guides ({allRegularArticles.length - ITEMS_PER_PAGE} more)
              </button>
            </div>
          )}

          {showAll && hasMore && (
            <div className="flex justify-center">
              <button
                onClick={() => {
                  setShowAll(false);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className="px-6 py-3 rounded-lg border border-border bg-background hover:bg-background-muted transition-colors font-medium"
              >
                Show Less
              </button>
            </div>
          )}

          {/* Empty States */}
          {!wikis || wikis.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-4 py-20 text-center">
              <BookOpen className="w-16 h-16 text-text-muted/30" />
              <div>
                <h3 className="text-xl font-semibold mb-2">No guides found</h3>
                <p className="text-text-muted">
                  Check back soon for wildlife care guides
                </p>
              </div>
            </div>
          ) : searchQuery && wikis.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-4 py-20 text-center">
              <Search className="w-16 h-16 text-text-muted/30" />
              <div>
                <h3 className="text-xl font-semibold mb-2">
                  No guides match your search
                </h3>
                <p className="text-text-muted mb-4">
                  Try searching for different keywords or browse all guides
                </p>
                <button
                  onClick={() => setSearchQuery("")}
                  className="px-4 py-2 rounded-lg border border-border bg-background-muted hover:bg-background-muted/80 transition-colors"
                >
                  Clear search
                </button>
              </div>
            </div>
          ) : null}
        </div>
      </div>

      {/* Mobile Filter Sheet */}
      <MobileFilterSheet
        groups={filterGroups}
        selectedFilters={currentFilters}
        onFilterChange={handleFilterChange}
        onClearAll={handleClearAllFilters}
        open={mobileFiltersOpen}
        onOpenChange={setMobileFiltersOpen}
      />
    </div>
  );
}
