import {
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  useRouteLoaderData,
} from "react-router";
import { cn } from "./lib/utils";
import type { Route } from "./+types/root";
import "./app.css";
import { getColorScheme } from "./lib/theme.server";
import { SanityVisualEditing } from "~/components/sanity-studio";
import { previewContext } from "~/sanity/preview.server";
import { getSidebarOpen } from "./lib/sidebar.server";
import { getBreadcrumbs } from "./lib/breadcrumb.server";

export const links: Route.LinksFunction = () => [
  { rel: "preconnect", href: "https://fonts.googleapis.com" },
  {
    rel: "preconnect",
    href: "https://fonts.gstatic.com",
    crossOrigin: "anonymous",
  },
  {
    rel: "stylesheet",
    href: "https://fonts.googleapis.com/css2?family=Laviossa&display=swap",
  },
];

export async function loader({ request }: Route.LoaderArgs) {
  const colorScheme = (await getColorScheme(request)) || "system";
  const sidebarOpen = await getSidebarOpen(request);
  const breadcrumbs = await getBreadcrumbs(request);
  const { preview } = await previewContext(request.headers);
  const ENV = {
    PUBLIC_SANITY_PROJECT_ID: process.env.VITE_SANITY_PROJECT_ID,
    PUBLIC_SANITY_DATASET: process.env.VITE_SANITY_DATASET,
    PUBLIC_SANITY_STUDIO_URL: process.env.VITE_SANITY_STUDIO_URL,
    PUBLIC_UMAMI_WEBSITE_ID: process.env.VITE_UMAMI_WEBSITE_ID,
    PUBLIC_UMAMI_SRC: process.env.VITE_UMAMI_SRC,
  };
  return { preview, ENV, colorScheme, sidebarOpen, breadcrumbs };
}

export function Layout({ children }: { children: React.ReactNode }) {
  const loaderData = useRouteLoaderData<typeof loader>("root");

  return (
    <html
      className={cn(
        loaderData?.colorScheme ?? "system",
        " bg-background text-foreground"
      )}
      lang="en"
    >
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta />
        <Links />
        {loaderData?.ENV?.PUBLIC_UMAMI_WEBSITE_ID &&
          loaderData?.ENV?.PUBLIC_UMAMI_SRC && (
            <script
              defer
              src={loaderData.ENV.PUBLIC_UMAMI_SRC}
              data-website-id={loaderData.ENV.PUBLIC_UMAMI_WEBSITE_ID}
            />
          )}
      </head>
      <body>
        {children}
        <ScrollRestoration />
        <Scripts />
        {loaderData?.preview && <SanityVisualEditing />}
        <script
          dangerouslySetInnerHTML={{
            __html: `window.ENV = ${JSON.stringify(loaderData?.ENV)}`,
          }}
        />
      </body>
    </html>
  );
}

export default function App() {
  return <Outlet />;
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  let message = "Oops!";
  let details = "An unexpected error occurred.";
  let stack: string | undefined;

  if (isRouteErrorResponse(error)) {
    message = error.status === 404 ? "404" : "Error";
    details =
      error.status === 404
        ? "The requested page could not be found."
        : error.statusText || details;
  } else if (import.meta.env.DEV && error && error instanceof Error) {
    details = error.message;
    stack = error.stack;
  }

  return (
    <main className="pt-16 p-4 container mx-auto">
      <h1>{message}</h1>
      <p>{details}</p>
      {stack && (
        <pre className="w-full p-4 overflow-x-auto">
          <code>{stack}</code>
        </pre>
      )}
    </main>
  );
}
