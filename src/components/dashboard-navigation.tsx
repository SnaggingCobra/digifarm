"use client";

import Link from "next/link";
import { Brand } from "@/components/brand";
import { LogoutButton } from "@/components/auth/logout-button";
import { Icon } from "@/components/icon";
import { useLocale } from "@/components/locale-provider";

const allLinks = [
  { href: "/dashboard", label: "Dashboard", nepaliLabel: "खेतबारीको अवस्था" },
  { href: "/dashboard/crops", label: "Crops", nepaliLabel: "बालीको अभिलेख" },
  { href: "/dashboard/expenses", label: "Expenses", nepaliLabel: "खेतबारीको खर्च" },
  { href: "/dashboard/harvests", label: "Harvests & Sales", nepaliLabel: "उब्जनी र बिक्री" },
  { href: "/dashboard/inventory", label: "Inventory", nepaliLabel: "खेतबारीको भण्डार" },
  { href: "/dashboard/analytics", label: "Analytics", nepaliLabel: "खेतबारीको हिसाब" },
  { href: "/dashboard/notebook", label: "Notebook", nepaliLabel: "खेतबारीको टिपोट" },
  { href: "/dashboard/ai-assistant", label: "DigiAI", nepaliLabel: "कृषि सल्लाह" },
  { href: "/dashboard/settings", label: "Settings", nepaliLabel: "खेतबारीको सेटिङ" },
] as const;

type DashboardNavigationProps = {
  activePath: (typeof allLinks)[number]["href"];
};

function NavigationLinks({
  activePath,
  locale,
}: {
  activePath: string;
  locale: "en" | "ne";
}) {
  return (
    <>
      {allLinks.map((link) => {
        const isActive = link.href === activePath;

        return (
          <Link
            key={link.href}
            href={link.href}
            className={`dashboard-nav-link${isActive ? " is-active" : ""}`}
            aria-current={isActive ? "page" : undefined}
          >
            {locale === "ne" ? link.nepaliLabel : link.label}
          </Link>
        );
      })}
    </>
  );
}

export function DashboardNavigation({ activePath }: DashboardNavigationProps) {
  const { locale } = useLocale();
  const navigationLabel = locale === "ne" ? "खेत नेभिगेसन" : "Farm navigation";
  const menuLabel = locale === "ne" ? "मेनु" : "Menu";

  return (
    <>
      <aside className="dashboard-sidebar">
        <Brand
          compact
          light
          ariaLabel={locale === "ne" ? "डिजिफार्म गृहपृष्ठ" : "DigiFarm home"}
        />
        <p className="dashboard-sidebar-caption">
          {locale === "ne" ? "तपाईंको खेत · तपाईंको ऋतु" : "YOUR FARM / YOUR SEASON"}
        </p>
        <nav aria-label={navigationLabel} className="dashboard-nav-desktop">
          <NavigationLinks activePath={activePath} locale={locale} />
        </nav>
        <div className="dashboard-sidebar-footer">
          <p>{locale === "ne" ? "तपाईंको खेतबारी, व्यवस्थित।" : "Your farm, in good order."}</p>
          <LogoutButton locale={locale} />
        </div>
      </aside>

      <header className="dashboard-mobile-header">
        <Brand
          compact
          light
          ariaLabel={locale === "ne" ? "डिजिफार्म गृहपृष्ठ" : "DigiFarm home"}
        />
        <details className="dashboard-mobile-menu">
          <summary aria-label={menuLabel}>
            <Icon name="menu" />
            <span>{menuLabel}</span>
          </summary>
          <nav aria-label={navigationLabel} className="dashboard-mobile-menu-panel">
            <NavigationLinks activePath={activePath} locale={locale} />
            <LogoutButton locale={locale} />
          </nav>
        </details>
      </header>
    </>
  );
}
