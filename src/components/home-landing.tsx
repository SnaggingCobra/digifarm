"use client";

import Link from "next/link";
import { useState } from "react";
import { Brand } from "@/components/brand";
import { FarmImage } from "@/components/farm-image";
import type { AppLocale } from "@/utils/locale";

const copy = {
  en: {
    brandTagline: "Your farm, season by season",
    brandAria: "DigiFarm home",
    signIn: "Sign in",
    getStarted: "Create account",
    eyebrow: "For the hands that grow our food",
    title: "From first planting to the final harvest.",
    description:
      "Bring crop plans, field notes, farm costs and harvest records together, and make each season easier to tend.",
    primaryCta: "Open your farm",
    secondaryCta: "Start a farm record",
    photoAlt: "A farmer holding a fresh rice harvest in their hands",
    fieldCaption: "The people behind every harvest",
    fieldTitle: "Every season begins with a farmer.",
    fieldNote: "Built around the seasons farmers live by.",
    workStages: ["Crops", "Field notes", "Farm costs", "Harvest"],
    fieldCoordinate: "GROWN BY HAND / FIELD NOTE 01",
    footerCopy: "© 2026 DigiFarm",
  },
  ne: {
    brandTagline: "ऋतु अनुसार तपाईंको खेतबारी",
    brandAria: "डिजिफार्म गृहपृष्ठ",
    signIn: "साइन इन",
    getStarted: "खाता खोल्नुहोस्",
    eyebrow: "अन्न उब्जाउने हातहरूका लागि",
    title: "रोपाइँदेखि बाली भित्र्याउँदासम्म।",
    description:
      "बालीको योजना, खेतको टिपोट, खर्च र उब्जनीको अभिलेख एकै ठाउँमा राख्नुहोस्, अनि हरेक ऋतुको काम सजिलै मिलाउनुहोस्।",
    primaryCta: "खेतबारी खोल्नुहोस्",
    secondaryCta: "खेतको अभिलेख सुरु गर्नुहोस्",
    photoAlt: "किसानका हातमा ताजा धानको बाला",
    fieldCaption: "हरेक उब्जनीका पछाडि किसान",
    fieldTitle: "हरेक ऋतु किसानबाट सुरु हुन्छ।",
    fieldNote: "किसानले भोग्ने ऋतु र कामका लागि।",
    workStages: ["बाली", "खेतको टिपोट", "खर्च", "उब्जनी"],
    fieldCoordinate: "किसानको मेहनत / खेत टिपोट ०१",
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
        <div className="home-hero-grid grid w-full gap-10 lg:grid-cols-[1fr_0.95fr] lg:items-center">
          <div className="animate-rise">
            <p className="eyebrow home-hero-eyebrow">{t.eyebrow}</p>
            <h1 className="hero-display-title">
              {t.title}
            </h1>
            <div className="home-hero-rule" aria-hidden="true" />
            <p className="hero-subtitle">{t.description}</p>
            <div className="mt-8 flex flex-wrap gap-3.5">
              <Link href="/login" className="button button-primary">
                {t.primaryCta}
              </Link>
              <Link href="/signup" className="button button-secondary">
                {t.secondaryCta}
              </Link>
            </div>
            <p className="home-work-note">{t.fieldNote}</p>
            <ul className="home-work-stages" aria-label={t.eyebrow}>
              {t.workStages.map((stage, index) => (
                <li key={stage}>
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  {stage}
                </li>
              ))}
            </ul>
          </div>

          <figure className="home-field-stage animate-rise-delayed">
            <FarmImage
              src="/farm-harvest.jpg"
              alt={t.photoAlt}
              sizes="(max-width: 767px) 100vw, 48vw"
              priority
              className="home-field-photo"
            />
            <figcaption className="home-field-caption">
              <span>{t.fieldCaption}</span>
              <strong>{t.fieldTitle}</strong>
            </figcaption>
            <div className="home-field-coordinate" aria-hidden="true">
              {t.fieldCoordinate}
            </div>
          </figure>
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
