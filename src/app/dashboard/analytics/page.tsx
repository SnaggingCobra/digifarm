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
  return `Rs. ${new Intl.NumberFormat("en-NP", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)}`;
}

function formatQuantity(amount: number) {
  return new Intl.NumberFormat("en-NP", {
    maximumFractionDigits: 2,
  }).format(amount);
}

function formatExpenseCategory(category: string) {
  const simpleNames: Record<string, string> = {
    Irrigation: "Watering",
    "Land Preparation": "Land prep",
    "Animal Feed": "Animal food",
  };

  return simpleNames[category] ?? category;
}

export default async function AnalyticsPage() {
  const { user, error } = await getVerifiedUser();

  if (!user) {
    if (error) {
      return (
        <main className="page-width dashboard-main analytics-main">
          <Brand tagline="Grow with certainty" ariaLabel="DigiFarm home" />
          <h1>Reports are not available right now</h1>
          <p className="form-message error">{error}</p>
          <Link href="/login" className="button button-primary">
            Sign in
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
    <div className="page-shell">
      <DashboardNavigation activePath="/dashboard/analytics" />

      <main className="page-width dashboard-main">
        <div className="dashboard-welcome">
          <div>
            <p className="eyebrow">Farm reports</p>
            <h1 className="dashboard-header">Farm reports</h1>
            <p>See your sales, costs, and crop results.</p>
          </div>
        </div>

        {dataError && (
          <p className="form-message error" role="alert">
            Some information couldn&apos;t be loaded. Please try again.
          </p>
        )}

        <section className="dashboard-stats analytics-key-metrics" style={{ marginTop: 24 }}>
          <article className="stat-card">
            <span className="eyebrow">Money from sales</span>
            <strong>{formatMoney(totalRevenue)}</strong>
            <span>All sales</span>
          </article>

          <article className="stat-card">
            <span className="eyebrow">Money spent</span>
            <strong>{formatMoney(totalExpenses)}</strong>
            <span>All expenses</span>
          </article>

          <article className="stat-card">
            <span className="eyebrow">Money left after costs</span>
            <strong
              style={{
                color: netProfit >= 0 ? "#287A45" : "#B42318",
              }}
            >
              {formatMoney(netProfit)}
            </strong>
            <span>{netProfit >= 0 ? "Profit" : "Loss"}</span>
          </article>

          <article className="stat-card">
            <span className="eyebrow">Supply value</span>
            <strong>{formatMoney(inventoryValue)}</strong>
            <span>Estimated value of your supplies</span>
          </article>
        </section>

        <section className="dashboard-stats analytics-period-metrics" style={{ marginTop: 18 }}>
          <article className="stat-card">
            <span className="eyebrow">Sales this month</span>
            <strong>{formatMoney(monthlyRevenue)}</strong>
          </article>

          <article className="stat-card">
            <span className="eyebrow">Costs this month</span>
            <strong>{formatMoney(monthlyExpenses)}</strong>
          </article>

          <article className="stat-card">
            <span className="eyebrow">Money left this month</span>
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
          <p className="eyebrow">Your spending</p>
          <h2>Spending by type</h2>
          {expensesByCategory.length === 0 ? (
            <p className="muted" style={{ marginTop: 12 }}>
              Add expenses to see where your money goes.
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
                      <strong>{formatExpenseCategory(category)}</strong>
                      <strong>{formatMoney(amount)}</strong>
                    </div>
                    <progress
                      aria-label={`${formatExpenseCategory(category)}: ${share}% of all costs`}
                      max={totalExpenses || 1}
                      value={amount}
                    />
                    <span className="muted">{share}% of all costs</span>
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
              <p className="eyebrow">Crop totals</p>
              <h2
                style={{
                  fontSize: "1.7rem",
                  color: "var(--farm-green-deep)",
                }}
              >
                Money made or lost per crop
              </h2>
            </div>
            <Link href="/dashboard/crops" className="text-link text-sm">
              Manage crops →
            </Link>
          </div>

          {cropPerformance.length === 0 ? (
            <div className="empty-state" style={{ marginTop: 18 }}>
              <h3>No crop information yet</h3>
              <p>Add crops, expenses, and sales to see results here.</p>
            </div>
          ) : (
            <div style={{ marginTop: 18, display: "grid", gap: 14 }}>
              {cropPerformance.map((crop) => (
                <article className="task-item" key={crop.id}>
                  <div>
                    <strong>{crop.name}</strong>
                    {crop.variety && <p>{crop.variety}</p>}
                    <p style={{ color: "rgba(28, 42, 35, 0.7)" }}>
                      {crop.harvestCount}{" "}
                      {crop.harvestCount === 1 ? "harvest" : "harvests"}
                    </p>
                    <p style={{ color: "rgba(28, 42, 35, 0.7)" }}>
                      Sales: {formatMoney(crop.revenue)}
                    </p>
                    <p style={{ color: "rgba(28, 42, 35, 0.7)" }}>
                      Expenses: {formatMoney(crop.expenses)}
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
                      {crop.profit >= 0 ? "Profit" : "Loss"}
                    </p>
                  </div>
                </article>
              ))}
            </div>

          )}
        </section>

        <MonthlyPerformanceChart months={monthlyPerformance} />

        <section className="dashboard-card" style={{ marginTop: 24 }}>
          <p className="eyebrow">Harvest totals</p>
          <h2
            style={{
              fontSize: "1.7rem",
              color: "var(--farm-green-deep)",
            }}
          >
            Harvests and sales
          </h2>

          {harvestPerformance.length === 0 ? (
            <div className="empty-state" style={{ marginTop: 18 }}>
              <h3>No harvests yet</h3>
              <p>Add harvests and sales to see your totals here.</p>
              <Link
                href="/dashboard/harvests"
                className="button button-primary"
                style={{ marginTop: 8 }}
              >
                View harvests and sales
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
                      Unit: {item.unit}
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
                        <span className="eyebrow">Harvested</span>
                        <strong>{formatQuantity(item.harvested)}</strong>
                      </div>

                      <div>
                        <span className="eyebrow">Sold</span>
                        <strong>{formatQuantity(item.sold)}</strong>
                      </div>

                      <div>
                        <span className="eyebrow">Remaining</span>
                        <strong>{formatQuantity(item.remaining)}</strong>
                      </div>
                    </div>

                    <p style={{ marginTop: 12 }}>
                      Sales:{" "}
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
                        ? `${((item.sold / item.harvested) * 100).toFixed(1)}% sold`
                        : "No harvest quantity"}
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
