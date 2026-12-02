import Link from "next/link";
import { redirect } from "next/navigation";
import { Brand } from "@/components/brand";
import { DashboardNavigation } from "@/components/dashboard-navigation";
import { MonthlyPerformanceChart } from "@/app/dashboard/monthly-performance-chart";
import {
  createClient,
  getVerifiedUser,
} from "@/utils/supabase/server";

function formatMoney(amount: number) {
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

function formatQuantity(amount: number) {
  const english = new Intl.NumberFormat("en-NP", {
    maximumFractionDigits: 2,
  }).format(amount);
  const nepali = new Intl.NumberFormat("ne-NP", {
    maximumFractionDigits: 2,
  }).format(amount);
  return `${english} (${nepali})`;
}

export default async function AnalyticsPage() {
  const { user, error } = await getVerifiedUser();

  if (!user) {
    if (error) {
      return (
        <main className="page-width dashboard-main">
          <Brand tagline="Grow with certainty / आत्मविश्वासका साथ बढाउनुहोस्" ariaLabel="DigiFarm home" />
          <h1>Analytics temporarily unavailable / विश्लेषण अस्थायी रूपमा उपलब्ध छैन</h1>
          <p className="form-message error">{error}</p>
          <Link href="/login" className="button button-primary">
            Return to sign in / साइन इनमा फर्कनुहोस्
          </Link>
        </main>
      );
    }

    redirect("/login?notice=session");
  }

  const supabase = await createClient();

  const [
    { data: expenses, error: expensesError },
    { data: sales, error: salesError },
    { data: harvests, error: harvestsError },
    { data: crops, error: cropsError },
    { data: inventory, error: inventoryError },
    { data: transactions, error: transactionsError },
  ] = await Promise.all([
    supabase
      .from("expenses")
      .select("id, crop_id, category, amount, expense_date")
      .eq("user_id", user.id),

    supabase
      .from("sales")
      .select("id, harvest_id, quantity, unit_price, sale_date")
      .eq("user_id", user.id),

    supabase
      .from("harvests")
      .select("id, crop_id, quantity, unit")
      .eq("user_id", user.id),

    supabase
      .from("crops")
      .select("id, name, variety")
      .eq("user_id", user.id)
      .order("name", { ascending: true }),

    supabase
      .from("inventory_items")
      .select("id, name, current_quantity")
      .eq("user_id", user.id)
      .eq("is_active", true),

    supabase
      .from("inventory_transactions")
      .select("item_id, transaction_type, quantity, unit_cost, transaction_date")
      .eq("user_id", user.id)
      .eq("transaction_type", "purchase")
      .not("unit_cost", "is", null)
      .order("transaction_date", { ascending: false })
      .order("created_at", { ascending: false }),
  ]);

  const errors = [
    expensesError,
    salesError,
    harvestsError,
    cropsError,
    inventoryError,
    transactionsError,
  ];

  const dataError = errors.some((item) => item !== null);

  const expenseRecords = expenses ?? [];
  const salesRecords = sales ?? [];
  const harvestRecords = harvests ?? [];
  const cropRecords = crops ?? [];
  const inventoryRecords = inventory ?? [];
  const purchaseRecords = transactions ?? [];

  const totalExpenses = expenseRecords.reduce(
    (total, expense) => total + Number(expense.amount),
    0,
  );
  const expensesByCategory = Array.from(
    expenseRecords.reduce((totals, expense) => {
      totals.set(
        expense.category,
        (totals.get(expense.category) ?? 0) + Number(expense.amount),
      );
      return totals;
    }, new Map<string, number>()),
    ([category, amount]) => ({ category, amount }),
  ).sort((left, right) => right.amount - left.amount);

  const totalRevenue = salesRecords.reduce(
    (total, sale) =>
      total + Number(sale.quantity) * Number(sale.unit_price),
    0,
  );

  const currentDate = new Date();
  const currentMonth = `${currentDate.getFullYear()}-${String(
    currentDate.getMonth() + 1,
  ).padStart(2, "0")}`;

  const monthlyExpenses = expenseRecords.reduce(
    (total, expense) =>
      expense.expense_date.slice(0, 7) === currentMonth
        ? total + Number(expense.amount)
        : total,
    0,
  );

  const monthlyRevenue = salesRecords.reduce(
    (total, sale) =>
      sale.sale_date.slice(0, 7) === currentMonth
        ? total + Number(sale.quantity) * Number(sale.unit_price)
        : total,
    0,
  );

  const latestPurchaseCosts = new Map<string, number>();

  for (const transaction of purchaseRecords) {
    if (!latestPurchaseCosts.has(transaction.item_id)) {
      latestPurchaseCosts.set(
        transaction.item_id,
        Number(transaction.unit_cost),
      );
    }
  }

  const inventoryValue = inventoryRecords.reduce((total, item) => {
    const unitCost = latestPurchaseCosts.get(item.id);
    if (unitCost === undefined) return total;

    return total + Number(item.current_quantity) * unitCost;
  }, 0);

  const cropPerformance = cropRecords.map((crop) => {
    const cropHarvests = harvestRecords.filter(
      (harvest) => harvest.crop_id === crop.id,
    );
    const harvestIds = new Set(cropHarvests.map((harvest) => harvest.id));
    const cropExpenses = expenseRecords
      .filter((expense) => expense.crop_id === crop.id)
      .reduce((total, expense) => total + Number(expense.amount), 0);
    const cropRevenue = salesRecords
      .filter((sale) => harvestIds.has(sale.harvest_id))
      .reduce(
        (total, sale) =>
          total + Number(sale.quantity) * Number(sale.unit_price),
        0,
      );

    return {
      ...crop,
      harvestCount: cropHarvests.length,
      expenses: cropExpenses,
      revenue: cropRevenue,
      profit: cropRevenue - cropExpenses,
    };
  });

  const harvestPerformance = cropRecords.flatMap((crop) => {
    const cropHarvests = harvestRecords.filter(
      (harvest) => harvest.crop_id === crop.id,
    );

    const units = [...new Set(cropHarvests.map((harvest) => harvest.unit))];

    return units.map((unit) => {
      const unitHarvests = cropHarvests.filter(
        (harvest) => harvest.unit === unit,
      );

      const harvestIds = new Set(
        unitHarvests.map((harvest) => harvest.id),
      );

      const harvested = unitHarvests.reduce(
        (total, harvest) => total + Number(harvest.quantity),
        0,
      );

      const relatedSales = salesRecords.filter((sale) =>
        harvestIds.has(sale.harvest_id),
      );

      const sold = relatedSales.reduce(
        (total, sale) => total + Number(sale.quantity),
        0,
      );

      const revenue = relatedSales.reduce(
        (total, sale) =>
          total + Number(sale.quantity) * Number(sale.unit_price),
        0,
      );

      return {
        cropId: crop.id,
        cropName: crop.name,
        unit,
        harvested,
        sold,
        remaining: harvested - sold,
        revenue,
      };
    });
  });

  const monthlyPerformance = Array.from({ length: 12 }, (_, index) => {
    const date = new Date();
    date.setDate(1);
    date.setMonth(date.getMonth() - (11 - index));

    const monthKey = `${date.getFullYear()}-${String(
      date.getMonth() + 1,
    ).padStart(2, "0")}`;

    const revenue = salesRecords
      .filter((sale) => sale.sale_date.startsWith(monthKey))
      .reduce(
        (total, sale) =>
          total + Number(sale.quantity) * Number(sale.unit_price),
        0,
      );

    const expenses = expenseRecords
      .filter((expense) => expense.expense_date.startsWith(monthKey))
      .reduce((total, expense) => total + Number(expense.amount), 0);

    return {
      label: date.toLocaleDateString("en-NP", {
        month: "short",
        year: "2-digit",
      }),
      revenue,
      expenses,
      profit: revenue - expenses,
    };
  });

  const netProfit = totalRevenue - totalExpenses;

  return (
    <div className="page-shell" lang="en">
      <DashboardNavigation activePath="/dashboard/analytics" locale="bilingual" />

      <main className="page-width dashboard-main">
        <div className="dashboard-welcome">
          <div>
            <p className="eyebrow">Farm performance / खेतको प्रदर्शन</p>
            <h1 className="dashboard-header">Farm Analytics / खेत विश्लेषण</h1>
            <p>Understand your farm&apos;s financial performance. / आफ्नो खेतको वित्तीय प्रदर्शन बुझ्नुहोस्।</p>
          </div>
        </div>

        {dataError && (
          <p className="form-message error" role="alert">
            Some analytics data could not be loaded. Please check your database permissions and try again. / केही विश्लेषण डेटा लोड हुन सकेन। कृपया डेटाबेस अनुमति जाँच गरी फेरि प्रयास गर्नुहोस्।
          </p>
        )}

        <section className="dashboard-stats" style={{ marginTop: 24 }}>
          <article className="stat-card">
            <span className="eyebrow">Total Revenue / कुल आम्दानी</span>
            <strong>{formatMoney(totalRevenue)}</strong>
            <span>All recorded sales / सबै अभिलेखित बिक्री</span>
          </article>

          <article className="stat-card">
            <span className="eyebrow">Total Expenses / कुल खर्च</span>
            <strong>{formatMoney(totalExpenses)}</strong>
            <span>All recorded expenses / सबै अभिलेखित खर्च</span>
          </article>

          <article className="stat-card">
            <span className="eyebrow">Net Profit / Loss / खुद नाफा / घाटा</span>
            <strong
              style={{
                color: netProfit >= 0 ? "#287A45" : "#B42318",
              }}
            >
              {formatMoney(netProfit)}
            </strong>
            <span>{netProfit >= 0 ? "Net profit / खुद नाफा" : "Net loss / खुद घाटा"}</span>
          </article>

          <article className="stat-card">
            <span className="eyebrow">Inventory Value / भण्डार मूल्य</span>
            <strong>{formatMoney(inventoryValue)}</strong>
            <span>Estimated current stock value / हालको अनुमानित भण्डार मूल्य</span>
          </article>
        </section>

        <section className="dashboard-stats" style={{ marginTop: 18 }}>
          <article className="stat-card">
            <span className="eyebrow">This Month&apos;s Revenue / यस महिनाको आम्दानी</span>
            <strong>{formatMoney(monthlyRevenue)}</strong>
          </article>

          <article className="stat-card">
            <span className="eyebrow">This Month&apos;s Expenses / यस महिनाको खर्च</span>
            <strong>{formatMoney(monthlyExpenses)}</strong>
          </article>

          <article className="stat-card">
            <span className="eyebrow">This Month&apos;s Net / यस महिनाको खुद</span>
            <strong
              style={{
                color:
                  monthlyRevenue - monthlyExpenses >= 0
                    ? "#287A45"
                    : "#B42318",
              }}
            >
              {formatMoney(monthlyRevenue - monthlyExpenses)}
            </strong>
          </article>
        </section>

        <section className="dashboard-card" style={{ marginTop: 24 }}>
          <p className="eyebrow">Spending overview / खर्चको विवरण</p>
          <h2>Expenses by Category / श्रेणीअनुसार खर्च</h2>
          {expensesByCategory.length === 0 ? (
            <p className="muted" style={{ marginTop: 12 }}>
              Record expenses to see where farm spending goes. / खेतको खर्च कहाँ गएको बुझ्न खर्च अभिलेख गर्नुहोस्।
            </p>
          ) : (
            <div className="expense-category-breakdown">
              {expensesByCategory.map(({ category, amount }) => {
                const share =
                  totalExpenses > 0
                    ? Math.round((amount / totalExpenses) * 100)
                    : 0;

                return (
                  <div key={category}>
                    <div className="expense-category-heading">
                      <strong>{category}</strong>
                      <strong>{formatMoney(amount)}</strong>
                    </div>
                    <progress
                      aria-label={`${category}: ${share}% of total expenses / कुल खर्चको ${share}%`}
                      max={totalExpenses || 1}
                      value={amount}
                    />
                    <span className="muted">{share}% of total expenses / कुल खर्चको {new Intl.NumberFormat("ne-NP").format(share)}%</span>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="dashboard-card" style={{ marginTop: 24 }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 16,
              flexWrap: "wrap",
            }}
          >
            <div>
              <p className="eyebrow">Crop performance / बालीको प्रदर्शन</p>
              <h2
                style={{
                  fontSize: "1.7rem",
                  color: "var(--farm-green-deep)",
                }}
              >
                Profitability by Crop / बालीअनुसार लाभप्रदता
              </h2>
            </div>
            <Link href="/dashboard/crops" className="text-link text-sm">
              Manage crops / बाली व्यवस्थापन →
            </Link>
          </div>

          {cropPerformance.length === 0 ? (
            <div className="empty-state" style={{ marginTop: 18 }}>
              <h3>No crop data available / बालीको डेटा उपलब्ध छैन</h3>
              <p>Add crops, expenses and harvest sales to see performance. / प्रदर्शन हेर्न बाली, खर्च र उब्जनी बिक्री थप्नुहोस्।</p>
            </div>
          ) : (
            <div style={{ marginTop: 18, display: "grid", gap: 14 }}>
              {cropPerformance.map((crop) => (
                <article className="task-item" key={crop.id}>
                  <div>
                    <strong>{crop.name}</strong>
                    {crop.variety && <p>{crop.variety}</p>}
                    <p style={{ color: "rgba(28, 42, 35, 0.7)" }}>
                      {crop.harvestCount} harvest record(s) / {new Intl.NumberFormat("ne-NP").format(crop.harvestCount)} वटा उब्जनी अभिलेख
                    </p>
                    <p style={{ color: "rgba(28, 42, 35, 0.7)" }}>
                      Revenue / आम्दानी: {formatMoney(crop.revenue)}
                    </p>
                    <p style={{ color: "rgba(28, 42, 35, 0.7)" }}>
                      Expenses / खर्च: {formatMoney(crop.expenses)}
                    </p>
                  </div>

                  <div style={{ textAlign: "right" }}>
                    <strong
                      style={{
                        color: crop.profit >= 0 ? "#287A45" : "#B42318",
                      }}
                    >
                      {formatMoney(crop.profit)}
                    </strong>
                    <p style={{ fontSize: "0.85rem" }}>
                      {crop.profit >= 0 ? "Profit / नाफा" : "Loss / घाटा"}
                    </p>
                  </div>
                </article>
              ))}
            </div>

          )}
        </section>

        <MonthlyPerformanceChart months={monthlyPerformance} locale="bilingual" />

        <section className="dashboard-card" style={{ marginTop: 24 }}>
          <p className="eyebrow">Production overview / उत्पादन विवरण</p>
          <h2
            style={{
              fontSize: "1.7rem",
              color: "var(--farm-green-deep)",
            }}
          >
            Harvest &amp; Sales Performance / उब्जनी तथा बिक्रीको प्रदर्शन
          </h2>

          {harvestPerformance.length === 0 ? (
            <div className="empty-state" style={{ marginTop: 18 }}>
              <h3>No harvest records yet / अहिलेसम्म उब्जनी अभिलेख छैन</h3>
              <p>
                Record your harvests and sales to see production performance. / उत्पादनको प्रदर्शन हेर्न उब्जनी तथा बिक्री अभिलेख गर्नुहोस्।
              </p>
              <Link
                href="/dashboard/harvests"
                className="button button-primary"
                style={{ marginTop: 8 }}
              >
                Manage Harvests / उब्जनी व्यवस्थापन
              </Link>
            </div>
          ) : (
            <div style={{ display: "grid", gap: 16, marginTop: 20 }}>
              {harvestPerformance.map((item) => (
                <article
                  className="task-item"
                  key={`${item.cropId}-${item.unit}`}
                >
                  <div style={{ width: "100%" }}>
                    <strong>{item.cropName}</strong>
                    <p style={{ color: "rgba(28, 42, 35, 0.7)" }}>
                      Unit / इकाई: {item.unit}
                    </p>

                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns:
                          "repeat(auto-fit, minmax(110px, 1fr))",
                        gap: 12,
                        marginTop: 12,
                      }}
                    >
                      <div>
                        <span className="eyebrow">Harvested / उब्जनी</span>
                        <strong>{formatQuantity(item.harvested)}</strong>
                      </div>

                      <div>
                        <span className="eyebrow">Sold / बिक्री</span>
                        <strong>{formatQuantity(item.sold)}</strong>
                      </div>

                      <div>
                        <span className="eyebrow">Remaining / बाँकी</span>
                        <strong>{formatQuantity(item.remaining)}</strong>
                      </div>
                    </div>

                    <p style={{ marginTop: 12 }}>
                      Sales revenue / बिक्री आम्दानी:{" "}
                      <strong>{formatMoney(item.revenue)}</strong>
                    </p>

                    <div
                      style={{
                        height: 9,
                        background: "rgba(28, 42, 35, 0.10)",
                        borderRadius: 20,
                        overflow: "hidden",
                        marginTop: 12,
                      }}
                    >
                      <div
                        style={{
                          height: "100%",
                          width: `${
                            item.harvested > 0
                              ? Math.min(
                                  100,
                                  (item.sold / item.harvested) * 100,
                                )
                              : 0
                          }%`,
                          background: "#39865A",
                          borderRadius: 20,
                        }}
                      />
                    </div>

                    <span
                      style={{
                        fontSize: "0.8rem",
                        color: "rgba(28, 42, 35, 0.7)",
                      }}
                    >
                      {item.harvested > 0
                        ? `${((item.sold / item.harvested) * 100).toFixed(1)}% sold / ${new Intl.NumberFormat("ne-NP", { maximumFractionDigits: 1 }).format((item.sold / item.harvested) * 100)}% बिक्री`
                        : "No harvest quantity / उब्जनी मात्रा उपलब्ध छैन"}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}