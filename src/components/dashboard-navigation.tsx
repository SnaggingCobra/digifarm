import Link from "next/link";
import { Brand } from "@/components/brand";
import { LogoutButton } from "@/components/auth/logout-button";

const allLinks = [
  { href: "/dashboard", label: "Dashboard", nepaliLabel: "ड्यासबोर्ड" },
  { href: "/dashboard/crops", label: "Crops", nepaliLabel: "बाली" },
  { href: "/dashboard/expenses", label: "Expenses", nepaliLabel: "खर्च" },
  { href: "/dashboard/harvests", label: "Harvests", nepaliLabel: "उब्जनी" },
  { href: "/dashboard/inventory", label: "Inventory", nepaliLabel: "भण्डार" },
  { href: "/dashboard/analytics", label: "Analytics", nepaliLabel: "विश्लेषण" },
  { href: "/dashboard/notebook", label: "Notebook", nepaliLabel: "नोटबुक" },
  { href: "/dashboard/settings", label: "Settings", nepaliLabel: "सेटिङ" },
] as const;

type DashboardNavigationProps = {
  activePath: (typeof allLinks)[number]["href"];
  locale?: "en" | "ne" | "bilingual";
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
  locale = "en",
}: DashboardNavigationProps) {
  return (
    <header className="site-header">
      <div className="header-inner dashboard-header-inner">
        <Brand
          tagline={
            locale === "ne"
              ? "आत्मविश्वासका साथ बढाउनुहोस्"
              : locale === "bilingual"
                ? "Grow with certainty / आत्मविश्वासका साथ बढाउनुहोस्"
                : "Grow with certainty"
          }
          ariaLabel={locale === "ne" ? "डिजिफार्म गृहपृष्ठ" : "DigiFarm home"}
        />
        <div className="dashboard-navigation">
          <nav aria-label={locale === "ne" ? "खेत नेभिगेसन" : "Farm navigation"} className="dashboard-nav-desktop">
            {allLinks.map((link) => (
              <NavigationLink
                key={link.href}
                href={link.href}
                label={
                  locale === "bilingual"
                    ? `${link.label} / ${link.nepaliLabel}`
                    : locale === "ne"
                      ? link.nepaliLabel
                      : link.label
                }
                activePath={activePath}
              />
            ))}
          </nav>
          <details className="dashboard-nav-mobile">
            <summary>{locale === "bilingual" ? "Menu / मेनु" : locale === "ne" ? "मेनु" : "Menu"}</summary>
            <nav aria-label={locale === "ne" || locale === "bilingual" ? "Farm navigation / खेत नेभिगेसन" : "Farm navigation"} className="dashboard-nav-mobile-links">
              {allLinks.map((link) => (
                <NavigationLink
                  key={link.href}
                  href={link.href}
                  label={
                    locale === "bilingual"
                      ? `${link.label} / ${link.nepaliLabel}`
                      : locale === "ne"
                        ? link.nepaliLabel
                        : link.label
                  }
                  activePath={activePath}
                />
              ))}
              <LogoutButton locale={locale} />
            </nav>
          </details>
          <div className="dashboard-nav-signout">
            <LogoutButton locale={locale} />
          </div>
        </div>
      </div>
    </header>
  );
}
