import Link from "next/link";
import { redirect } from "next/navigation";
import { Brand } from "@/components/brand";
import { DashboardNavigation } from "@/components/dashboard-navigation";
import { CalendarWeather } from "@/app/dashboard/calendar-weather";
import { FarmImage } from "@/components/farm-image";
import { createClient, getVerifiedUser } from "@/utils/supabase/server";
import { getSupabaseErrorMessage } from "@/utils/supabase/errors";
import { readTasks, type NotebookTask } from "@/utils/supabase/farm";
import { readUserLocale } from "@/utils/locale";

const dashboardCopy = {
  en: {
    unavailable: "Your farm is temporarily unavailable.",
    returnToSignIn: "Return to sign in",
    morning: (name: string) => `Good Morning, ${name}`,
    afternoon: (name: string) => `Good Afternoon, ${name}`,
    evening: (name: string) => `Good Evening, ${name}`,
    todaySummary: "Here's what's happening on your farm today.",
    profileLoadError: "We couldn't load your farm information. Please try again.",
    activeCrops: "Active Crops",
    farmSize: "Farm Size",
    expenses: "Expenses",
    revenue: "Sales revenue",
    thisMonth: "This month",
    farmExpenses: "Farm expenses",
    unableLoadCropTotal: "Unable to load crop total",
    unableLoadExpenses: "Unable to load expenses",
    unableLoadSales: "Unable to load sales",
    recorded: (count: number) => `${count} recorded`,
    recordedSales: (count: number) => `${count} recorded sales`,
    viewAnalytics: "View analytics →",
    expenseOverview: "Expense overview",
    recentExpenses: "Recent expenses",
    viewAll: "View all",
    expensesLoadError: "We couldn't load your expenses.",
    harvestsLoadError: "We couldn't load your harvest records.",
    tryAgain: "Please try again.",
    noExpenses: "No expenses recorded yet",
    firstExpensePrompt: "Record your first farm expense to see it here.",
    addExpense: "Add an expense",
    cropOverview: "Crop overview",
    yourCrops: "Your crops",
    cropsLoadError: "We couldn't load your crops right now.",
    noCrops: "No crops added yet",
    firstCropPrompt: "Add your first crop to start managing your farm plan.",
    addFirstCrop: "Add your first crop",
    harvested: "harvested",
    planned: "planned",
    growing: "growing",
    ready: "ready",
    completed: "completed",
    relatedCrop: "Related crop",
    farmTask: "Farm task",
    cropCalendar: "Crop calendar",
    plantCrop: (name: string) => `Plant ${name}`,
    expectedHarvest: (name: string) => `Expected harvest: ${name}`,
    emptyFieldAlt: "An open field ready for the next crop",
    riceAlt: "Rice growing in a green field",
    expenseImageAlt: "Farm supplies and tools laid out for planning",
    manageCrops: "Manage Crops",
    manageCropsDescription: "Update crop status, planting dates, and harvest plans.",
    trackExpenses: "Track Expenses",
    trackExpensesDescription: "Record spending and connect costs to your crops.",
    manageHarvests: "Manage Harvests",
    manageHarvestsDescription: "Record harvests, track remaining stock, and manage sales.",
    farmSettings: "Farm Settings",
    farmSettingsDescription: "Update farmer and farm information with ease.",
    farmNotebook: "Farm Notebook",
    farmNotebookDescription: "Keep a short list of tasks for your farm.",
    recentFarmActivity: "Recent harvest & sales",
    recentProductionDescription: "A running record of what left the field.",
    noProductionRecords: "No harvests or sales recorded yet",
    firstProductionPrompt: "Record a harvest or sale to start this log.",
    harvestRecord: "Harvest",
    saleRecord: "Sale",
    quantityUnit: "Quantity",
    unknownCrop: "Unlinked crop",
  },
  ne: {
    unavailable: "तपाईंको खेतबारी अहिले उपलब्ध छैन।",
    returnToSignIn: "साइन इनमा फर्कनुहोस्",
    morning: (name: string) => `शुभ प्रभात, ${name}`,
    afternoon: (name: string) => `शुभ दिउँसो, ${name}`,
    evening: (name: string) => `शुभ साँझ, ${name}`,
    todaySummary: "आज तपाईंको खेतबारीमा के हुँदैछ, यहाँ हेर्नुहोस्।",
    profileLoadError: "खेतबारीको विवरण लोड भएन। कृपया फेरि प्रयास गर्नुहोस्।",
    activeCrops: "सक्रिय बाली",
    farmSize: "खेतको क्षेत्रफल",
    expenses: "खर्च",
    revenue: "बिक्री आम्दानी",
    thisMonth: "यो महिना",
    farmExpenses: "खेतबारीको खर्च",
    unableLoadCropTotal: "बालीको संख्या लोड गर्न सकिएन",
    unableLoadExpenses: "खर्च लोड गर्न सकिएन",
    unableLoadSales: "बिक्री विवरण लोड गर्न सकिएन",
    recorded: (count: number) => `${count} वटा अभिलेख`,
    recordedSales: (count: number) => `${count} वटा बिक्री अभिलेख`,
    viewAnalytics: "विश्लेषण हेर्नुहोस् →",
    expenseOverview: "खर्चको झलक",
    recentExpenses: "हालका खर्च",
    viewAll: "सबै हेर्नुहोस्",
    expensesLoadError: "खर्च लोड गर्न सकिएन।",
    harvestsLoadError: "उब्जनीको अभिलेख लोड गर्न सकिएन।",
    tryAgain: "कृपया फेरि प्रयास गर्नुहोस्।",
    noExpenses: "अहिलेसम्म खर्च अभिलेख गरिएको छैन",
    firstExpensePrompt: "खर्च यहाँ हेर्न आफ्नो पहिलो खेतबारी खर्च अभिलेख गर्नुहोस्।",
    addExpense: "खर्च थप्नुहोस्",
    cropOverview: "बालीको झलक",
    yourCrops: "तपाईंका बाली",
    cropsLoadError: "अहिले बालीहरू लोड गर्न सकिएन।",
    noCrops: "अहिलेसम्म बाली थपिएको छैन",
    firstCropPrompt: "खेतबारीको योजना बनाउन पहिलो बाली थप्नुहोस्।",
    addFirstCrop: "पहिलो बाली थप्नुहोस्",
    harvested: "भित्र्याइएको",
    planned: "योजना गरिएको",
    growing: "बढ्दै गरेको",
    ready: "तयार",
    completed: "सम्पन्न",
    relatedCrop: "सम्बन्धित बाली",
    farmTask: "खेतबारीको काम",
    cropCalendar: "बाली पात्रो",
    plantCrop: (name: string) => `${name} रोप्नुहोस्`,
    expectedHarvest: (name: string) => `${name} भित्र्याउने अनुमानित समय`,
    emptyFieldAlt: "अर्को बाली लगाउन तयार खुला खेत",
    riceAlt: "हरियो खेतमा हुर्किरहेको धान",
    expenseImageAlt: "खेतबारीका सामग्री र औजारहरू",
    manageCrops: "बाली व्यवस्थापन",
    manageCropsDescription: "बालीको अवस्था, रोप्ने मिति र भित्र्याउने योजनाहरू मिलाउनुहोस्।",
    trackExpenses: "खर्च अभिलेख",
    trackExpensesDescription: "खर्च लेख्नुहोस् र चाहनुहुन्छ भने बालीसँग जोड्नुहोस्।",
    manageHarvests: "बाली भित्र्याइ व्यवस्थापन",
    manageHarvestsDescription: "भित्र्याएको बाली लेख्नुहोस्, बाँकी मौज्दात हेर्नुहोस् र बिक्री मिलाउनुहोस्।",
    farmSettings: "खेतबारीको सेटिङ",
    farmSettingsDescription: "किसान र खेतबारीको विवरण अद्यावधिक गर्नुहोस्।",
    farmNotebook: "खेतबारीको टिपोट",
    farmNotebookDescription: "खेतबारीका कामहरूको छोटो सूची राख्नुहोस्।",
    recentFarmActivity: "हालैको उब्जनी र बिक्री",
    recentProductionDescription: "खेतबाट गएको उत्पादनको अभिलेख।",
    noProductionRecords: "अहिलेसम्म उब्जनी वा बिक्री अभिलेख छैन",
    firstProductionPrompt: "यो सूची सुरु गर्न उब्जनी वा बिक्री अभिलेख गर्नुहोस्।",
    harvestRecord: "उब्जनी",
    saleRecord: "बिक्री",
    quantityUnit: "परिमाण",
    unknownCrop: "बाली जोडिएको छैन",
  },
} as const;

type DashboardLocale = keyof typeof dashboardCopy;

function getCropStatusLabel(status: string, locale: DashboardLocale) {
  const copy = dashboardCopy[locale];
  const statusLabels: Record<string, string> = {
    planned: copy.planned,
    growing: copy.growing,
    ready: copy.ready,
    completed: copy.completed,
    harvested: copy.harvested,
  };

  return statusLabels[status] ?? status;
}

function getGreeting(fullName: string, locale: DashboardLocale) {
  const hour = new Date().getHours();
  const copy = dashboardCopy[locale];

  if (hour < 12) return copy.morning(fullName);
  if (hour < 18) return copy.afternoon(fullName);
  return copy.evening(fullName);
}

function formatMoney(amount: number, locale: DashboardLocale) {
  const numberLocale = locale === "ne" ? "ne-NP" : "en-NP";
  const currencyPrefix = locale === "ne" ? "रु." : "Rs.";

  return `${currencyPrefix} ${new Intl.NumberFormat(numberLocale, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)}`;
}

export default async function DashboardPage() {
  const { user, error } = await getVerifiedUser();
  const locale: DashboardLocale = readUserLocale(user?.user_metadata);
  const copy = dashboardCopy[locale];

  if (!user) {
    if (error) {
      return (
        <main className="page-width dashboard-main">
          <Brand />
          <h1 className="mt-10 font-serif text-3xl">{copy.unavailable}</h1>
          <p className="form-message error" role="alert">
            {error}
          </p>
          <Link className="button button-primary" href="/login">
            {copy.returnToSignIn}
          </Link>
        </main>
      );
    }

    redirect("/login?notice=session");
  }

  const supabase = await createClient();

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("full_name, farm_name, farm_location, farm_size, land_unit")
    .eq("id", user.id)
    .maybeSingle();

  const [
    { data: crops, error: cropsError },
    { data: expenses, error: expensesError },
    { data: harvests, error: harvestsError },
    { data: sales, error: salesError },
  ] = await Promise.all([
    supabase
      .from("crops")
      .select("id, name, variety, status, planting_date, expected_harvest_date")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("expenses")
      .select(
        "id, user_id, crop_id, category, description, amount, expense_date, notes, created_at",
      )
      .eq("user_id", user.id)
      .order("expense_date", { ascending: false })
      .order("created_at", { ascending: false }),
    supabase
      .from("harvests")
      .select("id, crop_id, harvest_date, quantity, unit")
      .eq("user_id", user.id),
    supabase
      .from("sales")
      .select("id, harvest_id, quantity, unit_price, sale_date")
      .eq("user_id", user.id),
  ]);

  if (harvestsError) {
    console.warn("Could not load harvests for dashboard crop status:", {
      code: harvestsError.code,
      message: harvestsError.message,
    });
  }
  if (salesError) {
    console.warn("Could not load sales for dashboard revenue:", {
      code: salesError.code,
      message: salesError.message,
    });
  }

  const harvestedCropIds = new Set(
    (harvests ?? []).map((harvest) => harvest.crop_id),
  );

  const activeCrops = cropsError
    ? null
    : crops?.filter((crop) => ["planned", "growing", "ready"].includes(crop.status)).length ?? 0;
  const totalExpenses = expensesError
    ? null
    : expenses?.reduce((total, expense) => total + Number(expense.amount), 0) ?? 0;
  const totalRevenue = salesError
    ? null
    : sales?.reduce(
        (total, sale) =>
          total + Number(sale.quantity) * Number(sale.unit_price),
        0,
      ) ?? 0;
  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kathmandu",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
  const notebookTasks = readTasks(user.user_metadata?.notebook_tasks);
  const calendarEvents = [
    ...notebookTasks
      .filter(
        (task): task is NotebookTask & { dueDate: string } =>
          !task.done && task.dueDate !== null,
      )
      .map((task) => ({
        id: `task-${task.id}`,
        date: task.dueDate,
        label: task.title,
        detail: task.cropId
          ? crops?.find((crop) => crop.id === task.cropId)?.name ?? copy.relatedCrop
          : copy.farmTask,
        priority: task.priority,
        href: "/dashboard/notebook",
        kind: "task" as const,
      })),
    ...(crops ?? []).flatMap((crop) => [
      ...(crop.planting_date && crop.planting_date >= today
        ? [{
            id: `plant-${crop.id}`,
            date: crop.planting_date,
            label: copy.plantCrop(crop.name),
            detail: copy.cropCalendar,
            priority: "normal" as const,
            href: "/dashboard/crops",
            kind: "crop" as const,
          }]
        : []),
      ...(crop.expected_harvest_date && crop.expected_harvest_date >= today
        ? [{
            id: `harvest-${crop.id}`,
            date: crop.expected_harvest_date,
            label: copy.expectedHarvest(crop.name),
            detail: copy.cropCalendar,
            priority: "normal" as const,
            href: "/dashboard/crops",
            kind: "crop" as const,
          }]
        : []),
    ]),
  ]
    .sort((left, right) => left.date.localeCompare(right.date));

  const fullName =
    profile?.full_name?.trim() ||
    user.user_metadata?.full_name ||
    (locale === "ne" ? "किसान" : "Farmer");
  const farmName =
    profile?.farm_name?.trim() ||
    (locale === "ne" ? "मेरो खेतबारी" : "My Farm");
  const farmSize = profile?.farm_size ?? null;
  const recentProduction = [
    ...(harvests ?? []).map((harvest) => ({
      id: `harvest-${harvest.id}`,
      kind: "harvest" as const,
      cropName: crops?.find((crop) => crop.id === harvest.crop_id)?.name ?? copy.unknownCrop,
      date: harvest.harvest_date,
      quantity: `${new Intl.NumberFormat(locale === "ne" ? "ne-NP" : "en-NP").format(Number(harvest.quantity))} ${harvest.unit}`,
      amount: null,
    })),
    ...(sales ?? []).map((sale) => {
      const harvest = harvests?.find((item) => item.id === sale.harvest_id);

      return {
        id: `sale-${sale.id}`,
        kind: "sale" as const,
        cropName: crops?.find((crop) => crop.id === harvest?.crop_id)?.name ?? copy.unknownCrop,
        date: sale.sale_date,
        quantity: `${new Intl.NumberFormat(locale === "ne" ? "ne-NP" : "en-NP").format(Number(sale.quantity))} ${harvest?.unit ?? ""}`.trim(),
        amount: Number(sale.quantity) * Number(sale.unit_price),
      };
    }),
  ].sort((left, right) => right.date.localeCompare(left.date)).slice(0, 6);

  return (
    <div className="page-shell" lang={locale}>
      <DashboardNavigation activePath="/dashboard" />

      <main className="page-width dashboard-main">
        <section className="dashboard-welcome animate-rise">
          <div className="dashboard-welcome-intro">
            <p className="eyebrow" style={{ marginBottom: 8 }}>{farmName}</p>
            <h1 className="dashboard-header" style={{ margin: 0 }}>
              {getGreeting(fullName, locale)}
            </h1>
            <p style={{ marginTop: 10, color: "rgba(28, 42, 35, 0.72)" }}>
              {copy.todaySummary}
            </p>
            {(profile?.farm_location || farmSize !== null) && (
              <p className="dashboard-farm-meta">
                {[profile?.farm_location, farmSize !== null
                  ? `${farmSize}${profile?.land_unit ? ` ${profile.land_unit}` : ""}`
                  : null]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            )}
            <div className="mt-5 flex flex-wrap gap-2.5">
              <Link href="/dashboard/crops" className="button button-primary button-small">
                {copy.manageCrops}
              </Link>
              <Link href="/dashboard/expenses" className="button button-secondary button-small">
                {copy.addExpense}
              </Link>
              <Link href="/dashboard/ai-assistant" className="button button-light button-small">
                {locale === "ne" ? "एआई सहायक" : "Ask DigiFarm AI"}
              </Link>
            </div>
          </div>
          <CalendarWeather
            initialToday={today}
            events={calendarEvents}
          />
        </section>

        {profileError && (
          <p className="form-message error" role="alert" style={{ marginTop: 18 }}>
            {copy.profileLoadError}
          </p>
        )}

        <section className="dashboard-stats" style={{ marginTop: 24 }}>
          <article className="stat-card">
            <span className="eyebrow" style={{ marginBottom: 0, fontSize: "0.7rem" }}>{copy.activeCrops}</span>
            <strong>{activeCrops ?? "—"}</strong>
            {cropsError && <span style={{ color: "rgba(28, 42, 35, 0.7)" }}>{copy.unableLoadCropTotal}</span>}
          </article>

          <article className="stat-card">
            <span className="eyebrow" style={{ marginBottom: 0, fontSize: "0.7rem" }}>{copy.expenses}</span>
            <strong>{totalExpenses === null ? "—" : formatMoney(totalExpenses, locale)}</strong>
            <span style={{ color: "rgba(28, 42, 35, 0.7)" }}>
              {expensesError ? copy.unableLoadExpenses : copy.recorded(expenses?.length ?? 0)}
            </span>
          </article>

          <article className="stat-card">
            <span className="eyebrow" style={{ marginBottom: 0, fontSize: "0.7rem" }}>{copy.revenue}</span>
            <strong>{totalRevenue === null ? "—" : formatMoney(totalRevenue, locale)}</strong>
            <span style={{ color: "rgba(28, 42, 35, 0.7)" }}>
              {salesError ? copy.unableLoadSales : copy.recordedSales(sales?.length ?? 0)}
            </span>
            <Link href="/dashboard/analytics" className="text-link text-sm">{copy.viewAnalytics}</Link>
          </article>
        </section>

        <div className="dashboard-grid" style={{ marginTop: 24, gridTemplateColumns: "1fr 1fr", alignItems: "start" }}>
        <section className="dashboard-card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
            <div>
              <p className="eyebrow" style={{ marginBottom: 0 }}>{copy.expenseOverview}</p>
              <h2 style={{ fontSize: "1.7rem", color: "var(--farm-green-deep)" }}>{copy.recentExpenses}</h2>
            </div>
            <Link href="/dashboard/expenses" className="text-link text-sm">{copy.viewAll}</Link>
          </div>
          {expensesError ? (
            <p className="form-message error" role="alert" style={{ marginTop: 18 }}>
              {copy.expensesLoadError}{" "}
              {getSupabaseErrorMessage(expensesError) ?? copy.tryAgain}
            </p>
          ) : expenses?.length ? (
            <div style={{ marginTop: 18, display: "grid", gap: 12 }}>
              {expenses.slice(0, 5).map((expense) => (
                <div key={expense.id} className="task-item">
                  <div>
                    <strong>{expense.category}</strong>
                    {expense.description && <p style={{ color: "rgba(28, 42, 35, 0.7)" }}>{expense.description}</p>}
                    <span style={{ color: "rgba(28, 42, 35, 0.7)", fontSize: "0.9rem" }}>{expense.expense_date}</span>
                  </div>
                  <strong>{formatMoney(Number(expense.amount), locale)}</strong>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state" style={{ marginTop: 18 }}>
              <h3>{copy.noExpenses}</h3>
              <p style={{ color: "rgba(28, 42, 35, 0.7)" }}>{copy.firstExpensePrompt}</p>
              <Link href="/dashboard/expenses" className="button button-primary" style={{ marginTop: 8 }}>{copy.addExpense}</Link>
            </div>
          )}
        </section>

        <section className="dashboard-card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
            <div>
              <p className="eyebrow" style={{ marginBottom: 0 }}>{copy.cropOverview}</p>
              <h2 style={{ fontSize: "1.7rem", color: "var(--farm-green-deep)" }}>{copy.yourCrops}</h2>
            </div>
            <Link href="/dashboard/crops" className="text-link text-sm">{copy.viewAll} →</Link>
          </div>

          {cropsError ? (
            <p className="form-message error" role="alert" style={{ marginTop: 18 }}>
              {copy.cropsLoadError}
            </p>
          ) : crops && crops.length > 0 ? (
            <div style={{ marginTop: 20, display: "grid", gap: 14 }}>
              {crops.slice(0, 5).map((crop) => (
                <div key={crop.id} className="task-item">
                  <div>
                    <div style={{ fontWeight: 700 }}>{crop.name}</div>
                    {crop.variety ? <div style={{ color: "rgba(28, 42, 35, 0.7)" }}>{crop.variety}</div> : null}
                  </div>
                  <span className="tag" style={{ textTransform: "capitalize" }}>
                    {harvestedCropIds.has(crop.id) && crop.status !== "completed"
                      ? copy.harvested
                      : getCropStatusLabel(crop.status, locale)}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state" style={{ marginTop: 18 }}>
              <FarmImage
                src="/farm-empty.jpg"
                alt={copy.emptyFieldAlt}
                sizes="(max-width: 640px) 90vw, 340px"
                className="empty-state-photo"
              />
              <h3>{copy.noCrops}</h3>
              <p style={{ color: "rgba(28, 42, 35, 0.7)" }}>{copy.firstCropPrompt}</p>
              <Link href="/dashboard/crops" className="button button-primary" style={{ marginTop: 8 }}>
                {copy.addFirstCrop}
              </Link>
            </div>
          )}
        </section>
        </div>

        <section className="dashboard-card activity-panel" aria-labelledby="farm-activity-heading">
          <div className="section-heading">
            <div>
            <p className="eyebrow">{copy.recentProductionDescription}</p>
            <h2 id="farm-activity-heading">{copy.recentFarmActivity}</h2>
            </div>
            <Link href="/dashboard/harvests" className="text-link">{copy.viewAll}</Link>
          </div>
          {harvestsError || salesError ? (
            <p className="form-message error" role="alert">
            {harvestsError ? copy.harvestsLoadError : copy.unableLoadSales}
            </p>
          ) : recentProduction.length === 0 ? (
            <div className="empty-state">
            <h3>{copy.noProductionRecords}</h3>
            <p>{copy.firstProductionPrompt}</p>
            <Link href="/dashboard/harvests" className="button button-primary">
              {copy.manageHarvests}
            </Link>
            </div>
          ) : (
            <div className="activity-list">
            {recentProduction.map((record) => (
              <article className="activity-row" key={record.id}>
                <span className={`activity-kind ${record.kind}`}>
                  {record.kind === "harvest" ? copy.harvestRecord : copy.saleRecord}
                </span>
                <div className="activity-detail">
                  <strong>{record.cropName}</strong>
                  <span>{record.quantity}</span>
                </div>
                <time dateTime={record.date}>
                  {new Date(`${record.date}T12:00:00`).toLocaleDateString(
                    locale === "ne" ? "ne-NP" : "en-NP",
                    { day: "numeric", month: "short", year: "numeric" },
                  )}
                </time>
                {record.amount !== null && (
                  <strong className="activity-amount">
                    {formatMoney(record.amount, locale)}
                  </strong>
                )}
              </article>
            ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
