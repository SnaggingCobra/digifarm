"use client";

import Link from "next/link";
import { useState } from "react";
import { Brand } from "@/components/brand";
import { FarmImage } from "@/components/farm-image";
import type { AppLocale } from "@/utils/locale";

const copy = {
  en: {
    brandTagline: "Grow with certainty",
    brandAria: "DigiFarm home",
    signIn: "Sign in",
    getStarted: "Create account",
    eyebrow: "DigiFarm Workspace",
    title: "Your farm records, ready when you are.",
    description:
      "Sign in to manage your crops, expenses, harvests, inventory, and weather, or create a new farm account.",
    primaryCta: "Sign in",
    secondaryCta: "Create account",
    photoAlt: "Cultivated green fields",
    footerCopy: "© 2026 DigiFarm",
  },
  ne: {
    brandTagline: "आत्मविश्वासका साथ बढाउनुहोस्",
    brandAria: "डिजिफार्म गृहपृष्ठ",
    signIn: "साइन इन",
    getStarted: "खाता खोल्नुहोस्",
    eyebrow: "डिजिफार्म कार्यस्थान",
    title: "तपाईंको खेतबारीको हिसाब, एकै ठाउँमा।",
    description:
      "बाली, खर्च, उब्जनी, भण्डार र मौसम हेर्न साइन इन गर्नुहोस्, वा नयाँ किसान खाता खोल्नुहोस्।",
    primaryCta: "साइन इन गर्नुहोस्",
    secondaryCta: "नयाँ खाता खोल्नुहोस्",
    photoAlt: "हरियो खेतबारीको दृश्य",
    footerCopy: "© २०२६ डिजिफार्म",
  },
} as const;

export function HomeLanding({ initialLocale }: { initialLocale: AppLocale }) {
  const [locale, setLocale] = useState<AppLocale>(initialLocale);
  const t = copy[locale];

  function switchLocale(next: AppLocale) {
    setLocale(next);
    document.cookie = `digifarm_locale=${next}; Path=/; Max-Age=31536000; SameSite=Lax`;
  }

  return (
    <main lang={locale} className="home-page flex min-h-screen flex-col">
      <header className="site-header">
        <div className="header-inner">
          <Brand tagline={t.brandTagline} ariaLabel={t.brandAria} />
          <nav aria-label="Main navigation" className="flex flex-wrap items-center gap-3">
            <div className="locale-toggle" role="group" aria-label="Language">
              <button
                type="button"
                aria-pressed={locale === "en"}
                onClick={() => switchLocale("en")}
                className={`locale-toggle-btn${locale === "en" ? " is-active" : ""}`}
              >
                EN
              </button>
              <button
                type="button"
                aria-pressed={locale === "ne"}
                onClick={() => switchLocale("ne")}
                className={`locale-toggle-btn${locale === "ne" ? " is-active" : ""}`}
              >
                नेपाली
              </button>
            </div>
            <Link href="/login" className="text-link text-sm px-2">
              {t.signIn}
            </Link>
            <Link href="/signup" className="button button-primary button-small">
              {t.getStarted}
            </Link>
          </nav>
        </div>
      </header>

      <section className="page-width flex flex-1 items-center py-12">
        <div className="grid w-full gap-10 lg:grid-cols-[1fr_0.95fr] lg:items-center">
          <div className="animate-rise">
            <p className="eyebrow" style={{ color: "var(--farm-leaf)" }}>{t.eyebrow}</p>
            <h1 className="hero-display-title">
              {t.title}
            </h1>
            <div
              className="mt-4 h-1 w-20 rounded-full"
              style={{ background: "linear-gradient(90deg, var(--farm-leaf), var(--farm-gold))" }}
              aria-hidden="true"
            />
            <p className="hero-subtitle">{t.description}</p>
            <div className="mt-8 flex flex-wrap gap-3.5">
              <Link href="/login" className="button button-primary">
                {t.primaryCta}
              </Link>
              <Link href="/signup" className="button button-secondary">
                {t.secondaryCta}
              </Link>
            </div>
          </div>

          <div className="hero-showcase animate-rise-delayed">
            <div className="hero-photo-frame">
              <FarmImage
                src="/farm-landscape.jpg"
                alt={t.photoAlt}
                sizes="(max-width: 767px) 100vw, 45vw"
                priority
                className="home-hero-photo"
              />
            </div>
          </div>
        </div>
      </section>

      <footer className="site-footer">
        <div className="page-width flex flex-wrap items-center justify-between gap-4 py-5">
          <Brand compact tagline={t.brandTagline} ariaLabel={t.brandAria} />
          <p className="text-sm text-muted-foreground">{t.footerCopy}</p>
        </div>
      </footer>
    </main>
  );
}
