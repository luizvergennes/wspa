/**
 * Navigation Component
 *
 * Main navigation menu with:
 * - Active link highlighting
 * - Badge for active tests count
 * - Responsive hamburger menu on mobile
 * - Keyboard accessible navigation
 */

import { Link, useRouterState } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "@/components/ui/button";

/**
 * Navigation menu items
 */
const navItems = [
  { path: "/", label: "Dashboard", icon: "🏠" },
  { path: "/benchmarks", label: "Benchmarks", icon: "📊" },
  { path: "/servers", label: "Servers", icon: "🖥️" },
  { path: "/test-runs", label: "Active Tests", icon: "▶️" },
  { path: "/history", label: "History", icon: "🕒" },
] as const;

/**
 * Navigation Props
 */
interface NavigationProps {
  activeTestsCount?: number;
}

/**
 * Navigation Component
 */
export function Navigation({ activeTestsCount = 0 }: NavigationProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const router = useRouterState();
  const currentPath = router.location.pathname;

  const isActive = (path: string) => {
    if (path === "/") {
      return currentPath === "/";
    }
    return currentPath.startsWith(path);
  };

  return (
    <nav className="bg-background">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-2">
            <span className="font-bold text-2xl">WSPA</span>
            <span className="text-muted-foreground text-sm">
              Web Server Performance Analysis
            </span>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex md:items-center md:gap-1">
            {navItems.map((item) => {
              const active = isActive(item.path);

              return (
                <Link
                  aria-current={active ? "page" : undefined}
                  className={`relative flex items-center gap-2 rounded-md px-4 py-2 font-medium text-sm transition-colors hover:bg-accent hover:text-accent-foreground ${active ? "bg-accent text-accent-foreground" : "text-muted-foreground"}
                  `}
                  key={item.path}
                  to={item.path}
                >
                  <span>{item.icon}</span>
                  <span>{item.label}</span>

                  {/* Badge for active tests count */}
                  {item.path === "/test-runs" && activeTestsCount > 0 && (
                    <span
                      aria-label={`${activeTestsCount} active tests`}
                      className="ml-1 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs"
                    >
                      {activeTestsCount}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>

          {/* Mobile Menu Button */}
          <Button
            aria-expanded={isMobileMenuOpen}
            aria-label="Toggle menu"
            className="md:hidden"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            size="icon"
            variant="ghost"
          >
            {isMobileMenuOpen ? (
              <span className="text-xl">✕</span>
            ) : (
              <span className="text-xl">☰</span>
            )}
          </Button>
        </div>

        {/* Mobile Navigation */}
        {isMobileMenuOpen && (
          <div className="border-t py-4 md:hidden">
            {navItems.map((item) => {
              const active = isActive(item.path);

              return (
                <Link
                  aria-current={active ? "page" : undefined}
                  className={`flex items-center gap-3 rounded-md px-4 py-3 font-medium text-base transition-colors hover:bg-accent hover:text-accent-foreground ${active ? "bg-accent text-accent-foreground" : "text-muted-foreground"}
                  `}
                  key={item.path}
                  onClick={() => setIsMobileMenuOpen(false)}
                  to={item.path}
                >
                  <span className="text-xl">{item.icon}</span>
                  <span>{item.label}</span>

                  {item.path === "/test-runs" && activeTestsCount > 0 && (
                    <span
                      aria-label={`${activeTestsCount} active tests`}
                      className="ml-auto flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground text-sm"
                    >
                      {activeTestsCount}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </nav>
  );
}
