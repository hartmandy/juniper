import { Navigation } from "~/components/navigation";
import { Outlet, useRouteLoaderData } from "react-router";
import { SidebarProvider, SidebarInset } from "~/components/ui/sidebar";
import { TopBar } from "~/components/top-bar";

export default function AppLayout() {
  const { sidebarOpen } = useRouteLoaderData("root");
  return (
    <SidebarProvider defaultOpen={sidebarOpen}>
      <Navigation />
      <SidebarInset>
        <TopBar />
        <div className="w-full container mx-auto px-4 md:px-10 pt-20 md:pt-6 pb-20">
          <Outlet />
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
