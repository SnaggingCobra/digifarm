import Link from "next/link";
import { Brand } from "@/components/brand";
import { LogoutButton } from "@/components/auth/logout-button";

const allLinks = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/dashboard/crops", label: "Crops" },
  { href: "/dashboard/expenses", label: "Expenses" },
  { href: "/dashboard/harvests", label: "Harvests" },
  { href: "/dashboard/inventory", label: "Inventory" },
  { href: "/dashboard/analytics", label: "Analytics" },
  { href: "/dashboard/notebook", label: "Notebook" },
  { href: "/dashboard/settings", label: "Settings" },
] as const;

type DashboardNavigationProps = {
  activePath: (typeof allLinks)[number]["href"];
};

function NavigationLink({
  href,
  label,
  activePath,
}: {
  href: string;
  label: string;
  activePath: string;
}) {
  const isActive = href === activePath;

  return (
    <Link
      href={href}
      className={`dashboard-nav-link${isActive ? " is-active" : ""}`}
      aria-current={isActive ? "page" : undefined}
    >
      {label}
    </Link>
  );
}

export function DashboardNavigation({
  activePath,
}: DashboardNavigationProps) {
  return (
    <header className="site-header">
      <div className="header-inner dashboard-header-inner">
        <Brand />
        <div className="dashboard-navigation">
          <nav aria-label="Farm navigation" className="dashboard-nav-desktop">
            {allLinks.map((link) => (
              <NavigationLink
                key={link.href}
                {...link}
                activePath={activePath}
              />
            ))}
          </nav>
          <details className="dashboard-nav-mobile">
            <summary>Menu</summary>
            <nav aria-label="Farm navigation" className="dashboard-nav-mobile-links">
              {allLinks.map((link) => (
                <NavigationLink
                  key={link.href}
                  {...link}
                  activePath={activePath}
                />
              ))}
              <LogoutButton />
            </nav>
          </details>
          <div className="dashboard-nav-signout">
            <LogoutButton />
          </div>
        </div>
      </div>
    </header>
  );
}
