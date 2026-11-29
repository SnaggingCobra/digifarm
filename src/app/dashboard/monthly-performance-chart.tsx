"use client";

import { useState } from "react";

type MonthlyPerformance = {
  label: string;
  revenue: number;
  expenses: number;
  profit: number;
};

function formatMoney(amount: number) {
  return `Rs. ${new Intl.NumberFormat("en-NP", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)}`;
}

export function MonthlyPerformanceChart({
  months,
}: {
  months: MonthlyPerformance[];
}) {
  const [timeframe, setTimeframe] = useState<6 | 12>(6);
  const visibleMonths = months.slice(-timeframe);
  const maximum = Math.max(
    1,
    ...visibleMonths.flatMap((month) => [month.revenue, month.expenses]),
  );

  return (
    <section className="dashboard-card monthly-performance">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Financial trends</p>
          <h2>Monthly Performance</h2>
        </div>
        <div className="field monthly-timeframe">
          <label htmlFor="monthly-timeframe">Timeframe</label>
          <select
            id="monthly-timeframe"
            value={timeframe}
            onChange={(event) =>
              setTimeframe(event.target.value === "12" ? 12 : 6)
            }
          >
            <option value={6}>Last 6 months</option>
            <option value={12}>Last 12 months</option>
          </select>
        </div>
      </div>

      <div className="monthly-chart-legend" aria-label="Chart legend">
        <span>
          <i className="monthly-legend-swatch revenue" aria-hidden="true" />
          Revenue
        </span>
        <span>
          <i className="monthly-legend-swatch expenses" aria-hidden="true" />
          Expenses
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
            <strong>{month.label}</strong>
            <p>
              Revenue: {formatMoney(month.revenue)}
              <br />
              Expenses: {formatMoney(month.expenses)}
            </p>
            <span
              className={`monthly-profit${month.profit < 0 ? " is-loss" : ""}`}
            >
              {month.profit >= 0 ? "Net " : "Net loss "}
              {formatMoney(Math.abs(month.profit))}
            </span>
          </article>
        ))}
      </div>
    </section>
  );
}
