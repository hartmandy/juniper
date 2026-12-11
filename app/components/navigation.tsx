import { NavLink, useLocation } from "react-router";
import { useState } from "react";
import { Home, BookOpen, Squirrel, Menu, X, ShoppingBag } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarRail,
  SidebarHeader,
} from "~/components/ui/sidebar";
import Logo from "~/components/logo";
import { Button } from "~/components/ui/button";
import { ThemeToggle } from "~/components/theme-toggle";

const navItems = [
  { to: "/", label: "Home", icon: Home },
  { to: "/wildlife-directory", label: "Wildlife Directory", icon: Squirrel },
  { to: "/wikis", label: "Wikis", icon: BookOpen },
  { to: "/shop", label: "Rehab Supplies", icon: ShoppingBag },
];

export function Navigation() {
  const location = useLocation();

  return (
    <>
      {/* Mobile Navigation */}
      <MobileNavigation />

      {/* Desktop Navigation - Hidden on mobile */}
      <div className="hidden md:block">
        <Sidebar collapsible="icon" className="z-20">
          <SidebarHeader>
            <Logo />
          </SidebarHeader>

          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel>Navigation</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {navItems.map((item) => {
                    const isActive =
                      location.pathname === item.to ||
                      (item.to !== "/" &&
                        location.pathname.startsWith(item.to));
                    return (
                      <SidebarMenuItem key={item.to}>
                        <SidebarMenuButton
                          asChild
                          isActive={isActive}
                          tooltip={item.label}
                        >
                          <NavLink to={item.to} viewTransition>
                            <item.icon />
                            <span>{item.label}</span>
                          </NavLink>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    );
                  })}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>

          <SidebarRail />
        </Sidebar>
      </div>
    </>
  );
}

function MobileNavigation() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      {/* Mobile Header - Hamburger Icon */}
      <div className="fixed top-0 left-0 w-full md:hidden z-[100] bg-background/95 backdrop-blur border-b border-border">
        <div className="flex justify-end p-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsOpen(!isOpen)}
            aria-label="Toggle navigation"
          >
            {isOpen ? <X className="size-6" /> : <Menu className="size-6" />}
          </Button>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      <div
        className={`fixed inset-0 bg-background/95 backdrop-blur-md z-[90] transition-all duration-300 md:hidden ${
          isOpen
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        }`}
      >
        <nav className="flex flex-col items-center justify-center h-full px-8">
          <ul className="flex flex-col gap-8 text-center">
            {navItems.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  viewTransition
                  onClick={() => setIsOpen(false)}
                  className={({ isActive }) =>
                    `block transition-all duration-200 text-2xl ${
                      isActive
                        ? "text-text font-semibold scale-110"
                        : "text-text-muted hover:text-text hover:scale-105"
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
          <div className="mt-16">
            <ThemeToggle />
          </div>
        </nav>
      </div>
    </>
  );
}
