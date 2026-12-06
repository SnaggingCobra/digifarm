"use client";

import { useState } from "react";

type MonthlyPerformance = {
  label: string;
  revenue: number;
  expenses: number;
  profit: number;
};

type DashboardLocale = "en" | "ne" | "bilingual";

const chartCopy = {
  en: {
    financialTrends: "Financial trends",
    monthlyPerformance: "Monthly Performance",
    timeframe: "Timeframe",
    lastSixMonths: "Last 6 months",
    lastTwelveMonths: "Last 12 months",
    revenue: "Revenue",
    expenses: "Expenses",
    netProfit: "Net ",
    netLoss: "Net loss ",
    chartLegend: "Chart legend",
    noFinancialRecords: "Record a sale or expense to see monthly trends here.",
    monthNames: {
      Jan: "Jan",
      Feb: "Feb",
      Mar: "Mar",
      Apr: "Apr",
      May: "May",
      Jun: "Jun",
      Jul: "Jul",
      Aug: "Aug",
      Sep: "Sep",
      Oct: "Oct",
      Nov: "Nov",
      Dec: "Dec",
    },
  },
  ne: {
    financialTrends: "वित्तीय अवस्था",
    monthlyPerformance: "मासिक विवरण",
    timeframe: "अवधि",
    lastSixMonths: "पछिल्ला ६ महिना",
    lastTwelveMonths: "पछिल्ला १२ महिना",
    revenue: "बिक्री आम्दानी",
    expenses: "खर्च",
    netProfit: "खुद नाफा ",
    netLoss: "खुद घाटा ",
    chartLegend: "चार्ट संकेत",
    noFinancialRecords: "मासिक अवस्था हेर्न बिक्री वा खर्च अभिलेख गर्नुहोस्।",
    monthNames: {
      Jan: "जनवरी",
      Feb: "फेब्रुअरी",
      Mar: "मार्च",
      Apr: "अप्रिल",
      May: "मे",
      Jun: "जुन",
      Jul: "जुलाई",
      Aug: "अगस्ट",
      Sep: "सेप्टेम्बर",
      Oct: "अक्टोबर",
      Nov: "नोभेम्बर",
      Dec: "डिसेम्बर",
    },
  },
  bilingual: {
    financialTrends: "Financial trends / वित्तीय अवस्था",
    monthlyPerformance: "Monthly Performance / मासिक विवरण",
    timeframe: "Timeframe / अवधि",
    lastSixMonths: "Last 6 months / पछिल्ला ६ महिना",
    lastTwelveMonths: "Last 12 months / पछिल्ला १२ महिना",
    revenue: "Revenue / बिक्री आम्दानी",
    expenses: "Expenses / खर्च",
    netProfit: "Net profit / खुद नाफा ",
    netLoss: "Net loss / खुद घाटा ",
    chartLegend: "Chart legend / चार्ट संकेत",
    noFinancialRecords: "Record a sale or expense to see monthly trends here. / मासिक अवस्था हेर्न बिक्री वा खर्च अभिलेख गर्नुहोस्।",
    monthNames: {
      Jan: "Jan / जनवरी",
      Feb: "Feb / फेब्रुअरी",
      Mar: "Mar / मार्च",
      Apr: "Apr / अप्रिल",
      May: "May / मे",
      Jun: "Jun / जुन",
      Jul: "Jul / जुलाई",
      Aug: "Aug / अगस्ट",
      Sep: "Sep / सेप्टेम्बर",
      Oct: "Oct / अक्टोबर",
      Nov: "Nov / नोभेम्बर",
      Dec: "Dec / डिसेम्बर",
    },
  },
} as const;

function formatMoney(amount: number, locale: DashboardLocale) {
  const isNepali = locale === "ne";
  if (locale === "bilingual") {
    const english = `Rs. ${new Intl.NumberFormat("en-NP", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount)}`;
    const nepali = `रु. ${new Intl.NumberFormat("ne-NP", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount)}`;
    return `${english} (${nepali})`;
  }
  return `${isNepali ? "रु." : "Rs."} ${new Intl.NumberFormat(
    isNepali ? "ne-NP" : "en-NP",
    { minimumFractionDigits: 2, maximumFractionDigits: 2 },
  ).format(amount)}`;
}

function formatMonthLabel(label: string, locale: DashboardLocale) {
  if (locale === "en") return label;

  const match = /^([A-Za-z]{3})(.*)$/.exec(label);
  if (!match) return label;

  const monthName =
    locale === "bilingual"
      ? chartCopy.bilingual.monthNames[match[1] as keyof typeof chartCopy.bilingual.monthNames]
      : chartCopy.ne.monthNames[match[1] as keyof typeof chartCopy.ne.monthNames];

  if (!monthName) return label;

  if (locale === "bilingual") {
    return `${monthName}${match[2]}`;
  }

  return `${monthName}${match[2].replace(/[0-9]/g, (digit) =>
    String.fromCharCode(digit.charCodeAt(0) + 0x0966 - 0x30),
  )}`;
}

export function MonthlyPerformanceChart({
  months,
  locale = "en",
}: {
  months: MonthlyPerformance[];
  locale?: DashboardLocale;
}) {
  const copy = chartCopy[locale];
  const [timeframe, setTimeframe] = useState<6 | 12>(6);
  const hasFinancialActivity = months.some(
    (month) => month.revenue > 0 || month.expenses > 0,
  );
  const visibleMonths = months.slice(-timeframe);
  const maximum = Math.max(
    1,
    ...visibleMonths.flatMap((month) => [month.revenue, month.expenses]),
  );

  return (
    <section className="dashboard-card monthly-performance" lang={locale}>
      <div className="section-heading">
        <div>
          <p className="eyebrow">{copy.financialTrends}</p>
          <h2>{copy.monthlyPerformance}</h2>
        </div>
        {hasFinancialActivity && (
          <div className="field monthly-timeframe">
            <label htmlFor="monthly-timeframe">{copy.timeframe}</label>
            <select
              id="monthly-timeframe"
              value={timeframe}
              onChange={(event) =>
                setTimeframe(event.target.value === "12" ? 12 : 6)
              }
            >
              <option value={6}>{copy.lastSixMonths}</option>
              <option value={12}>{copy.lastTwelveMonths}</option>
            </select>
          </div>
        )}
      </div>

      {hasFinancialActivity ? (
        <>
          <div className="monthly-chart-legend" aria-label={copy.chartLegend}>
            <span>
              <i className="monthly-legend-swatch revenue" aria-hidden="true" />
              {copy.revenue}
            </span>
            <span>
              <i className="monthly-legend-swatch expenses" aria-hidden="true" />
              {copy.expenses}
            </span>
          </div>

          <div className="monthly-performance-chart">
            {visibleMonths.map((month) => (
              <article className="monthly-performance-item" key={month.label}>
                <div className="monthly-performance-bars" aria-hidden="true">
                  <span
                    className="monthly-bar revenue"
                    style={{
                      height: `${(month.revenue / maximum) * 100}%`,
                      minHeight: month.revenue > 0 ? 4 : 0,
                    }}
                  />
                  <span
                    className="monthly-bar expenses"
                    style={{
                      height: `${(month.expenses / maximum) * 100}%`,
                      minHeight: month.expenses > 0 ? 4 : 0,
                    }}
                  />
                </div>
                <strong>{formatMonthLabel(month.label, locale)}</strong>
                <p>
                  {copy.revenue}: {formatMoney(month.revenue, locale)}
                  <br />
                  {copy.expenses}: {formatMoney(month.expenses, locale)}
                </p>
                <span
                  className={`monthly-profit${month.profit < 0 ? " is-loss" : ""}`}
                >
                  {month.profit >= 0 ? copy.netProfit : copy.netLoss}
                  {formatMoney(Math.abs(month.profit), locale)}
                </span>
              </article>
            ))}
          </div>
        </>
      ) : (
        <p className="monthly-chart-empty" role="status">
          {copy.noFinancialRecords}
        </p>
      )}
    </section>
  );
}
