# Breadcrumbs

Notes on a cookie-based breadcrumb system for server-side rendering.

## Architecture

### Core Files

1. **[app/lib/breadcrumb.server.ts](app/lib/breadcrumb.server.ts)** - Cookie management
   - `getBreadcrumbs(request)` - Read breadcrumbs from cookie
   - `pushBreadcrumb(request, breadcrumb)` - Add breadcrumb (smart: truncates if navigating back)
   - `popBreadcrumb(request)` - Remove last breadcrumb
   - `clearBreadcrumbs()` - Clear all breadcrumbs
   - `setBreadcrumbs(breadcrumbs)` - Set entire breadcrumb array
   - Max 5 breadcrumbs to prevent cookie bloat

2. **[app/routes/api/breadcrumbs.api.ts](app/routes/api/breadcrumbs.api.ts)** - API endpoint
   - Handles push/pop/clear/set actions via POST

3. **[app/hooks/use-breadcrumbs.tsx](app/hooks/use-breadcrumbs.tsx)** - Client hook
   - Reads breadcrumbs from root loader
   - Provides methods to update breadcrumbs

4. **[app/root.tsx](app/root.tsx)** - Root loader integration
   - Loads breadcrumbs from cookie on every request

## How It Works

### Flow

1. **Page Load**:
   - Any loader can call `pushBreadcrumb()` to add current page
   - Root loader reads cookie and provides to all routes
   - Component renders breadcrumbs from loader data

2. **Navigation**:
   - If user navigates to existing breadcrumb → truncates trail (going back)
   - If user navigates to new page → appends to trail
   - If trail exceeds 5 items → removes oldest

3. **Client Updates**:
   - Use hook methods to modify breadcrumbs
   - Updates cookie via API route
   - Page revalidates automatically

## Example Usage

### In a Page Loader

```typescript
// app/routes/wiki/$slug.route.tsx
import { pushBreadcrumb } from "~/lib/breadcrumb.server";

export async function loader({ request, params }: Route.LoaderArgs) {
  const article = await getArticle(params.slug);

  // Push this page to breadcrumb trail
  const breadcrumbCookie = await pushBreadcrumb(request, {
    label: article.title,
    to: `/wiki/${params.slug}`,
  });

  return data(
    { article },
    {
      headers: {
        "Set-Cookie": breadcrumbCookie,
      },
    }
  );
}
```

### In a Component (Client-Side)

```typescript
import { useBreadcrumbs } from "~/hooks/use-breadcrumbs";

export function MyComponent() {
  const { breadcrumbs, pushBreadcrumb, clearBreadcrumbs } = useBreadcrumbs();

  const handleNavigate = () => {
    pushBreadcrumb({ label: "New Page", to: "/new-page" });
  };

  return (
    <div>
      <button onClick={handleNavigate}>Go to New Page</button>
      <button onClick={clearBreadcrumbs}>Clear Trail</button>
    </div>
  );
}
```

### Rendering (Already Working)

The [TopBar component](app/components/top-bar.tsx) already uses `useBreadcrumbs()` and will automatically render the cookie-based breadcrumbs.

## Smart Truncation Example

User navigation flow:
1. Home → `/`
2. Wiki → `/wiki` (trail: [Home, Wiki])
3. Article A → `/wiki/a` (trail: [Home, Wiki, Article A])
4. Article B → `/wiki/b` (trail: [Home, Wiki, Article A, Article B])
5. User clicks "Wiki" → `/wiki` (trail: [Home, Wiki]) ← truncated!

## Benefits

- Server-side rendering knows breadcrumbs
- Smart back-navigation (truncates instead of duplicating)
- Automatic cookie size management (max 5)
- Works across page reloads
- Follows same pattern as theme/sidebar
- Type-safe with Zod validation

## Migration Notes

- Removed `BreadcrumbsProvider` context (replaced with loader data)
- Hook now uses `useFetcher` for updates instead of local state
- Breadcrumbs persist across sessions (7 day cookie)

## Testing Checklist

- [ ] Navigate through multiple pages
- [ ] Click back through breadcrumbs (should truncate)
- [ ] Verify max 5 breadcrumbs enforced
- [ ] Test page reload (breadcrumbs persist)
- [ ] Test clear breadcrumbs
- [ ] Verify SSR shows correct breadcrumbs
