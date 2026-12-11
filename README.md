# Juniper

A wildlife reference site for rehabbers and anyone who finds an animal in need: a searchable directory of species, care wikis written by wildlife professionals, and live sightings from the iNaturalist community.

Built by Mandy Hartman and Rob Martin.

## Stack

- **Remix / React Router v7** with server-side rendering, nested routes, and loaders
- **TypeScript** throughout, with Zod schemas validating CMS data
- **Tailwind CSS** and Radix UI primitives for an accessible component library, with light and dark themes
- **Sanity CMS** with an embedded Studio at `/studio`, live preview, and visual editing
- **iNaturalist API** for recent research-grade observations of each species

## How it works

### Content from Sanity

Animals, taxonomy (classes, families, genera), regions, and wiki articles are Sanity documents (`app/sanity/schema-types`). Editors work in the Studio, which is embedded in the app itself, and can open any page in preview mode to see draft changes on the real site before publishing (`app/sanity/preview.server.ts`).

Query results are parsed with Zod schemas before they reach components, so a content change that breaks the expected shape fails loudly on the server instead of rendering a broken page. The wildlife directory's filtered queries are cached in an LRU cache (`app/data/animals.server.ts`).

### Live sightings from iNaturalist

Each species page shows recent research-grade observations with photos from iNaturalist (`app/lib/inaturalist.server.ts`). The server first resolves the species' scientific name to an iNaturalist taxon ID, which gives more accurate results than a name search, then falls back to a name search if no taxon matches. If iNaturalist is down, the page still renders without the sightings.

### The wildlife directory

Browse by family, then filter by region and class, or search by name. Filters live in the URL, so every filtered view can be bookmarked and shared, and the server renders it directly.

### Wiki submissions

Wildlife professionals can submit a care article with their credentials, a document, and photos (`/wikis/submit`). Submissions are emailed to an editor for review rather than published directly.

## Running it locally

You need Node 20+ and a Sanity project.

```bash
cp example.env .env   # fill in your Sanity project ID, tokens, and secrets
npm install
npm run dev
```

The site runs at `http://localhost:5173`, and the Studio at `http://localhost:5173/studio`.

`npm run typecheck` generates route types and runs the TypeScript compiler. `npm run build` creates a production build; a `Dockerfile` is included for deployment.

## Project layout

```
app/
  routes/        pages, grouped by feature (wildlife-directory, wikis, studio, api)
  data/          server-side Sanity queries with Zod schemas
  sanity/        Studio config, schema types, preview mode
  lib/           iNaturalist client, email, cookies for theme and breadcrumbs
  components/    shared UI, including components/ui (Radix + Tailwind)
docs/            design notes
```
