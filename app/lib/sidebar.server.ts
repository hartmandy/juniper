import { SIDEBAR_COOKIE_NAME } from "~/components/ui/sidebar";

export function getSidebarOpen(request: Request) {
  const cookieHeader = request.headers.get("Cookie");
  if (!cookieHeader) {
    return true;
  }

  const cookies = Object.fromEntries(
    cookieHeader.split("; ").map((cookie) => {
      const [key, value] = cookie.split("=");
      return [key, value];
    })
  );

  const sidebarState = cookies[SIDEBAR_COOKIE_NAME];
  if (sidebarState === undefined) {
    return true;
  }

  return sidebarState === "true";
}
