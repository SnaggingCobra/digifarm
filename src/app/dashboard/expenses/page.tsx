"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { DashboardNavigation } from "@/components/dashboard-navigation";
import { createClient } from "@/utils/supabase/client";
import { getSupabaseErrorMessage } from "@/utils/supabase/errors";

const categories = [
    "Seeds",
    "Fertilizer",
    "Pesticides",
    "Labor",
    "Irrigation",
    "Equipment",
    "Transport",
    "Land Preparation",
    "Animal Feed",
    "Electricity",
    "Fuel",
    "Other",
] as const;

type ExpenseCategory = (typeof categories)[number];
type ExpenseLocale = "en" | "ne";

const expenseCopy = {
  en: {
    backToDashboard: "← Back to dashboard",
    eyebrow: "FARM FINANCES",
    pageTitle: "Expenses Manager",
    pageDescription:
      "Record farm spending, connect costs to crops, and keep track of where your money goes.",
    expenseSummary: "Expense summary",
    totalRecorded: "Total recorded",
    expenseCount: (count: number) => `${count} expense${count === 1 ? "" : "s"}`,
    thisMonth: "This month",
    categoriesUsed: "Categories used",
    differentCategories: "Different expense categories",
    updateRecord: "UPDATE RECORD",
    newRecord: "NEW RECORD",
    editExpense: "Edit expense",
    addExpense: "Add an expense",
    category: "Category",
    amount: "Amount (NPR)",
    amountPlaceholder: "e.g. 2500",
    expenseDate: "Expense date",
    relatedCrop: "Related crop (optional)",
    generalFarmExpense: "General farm expense",
    description: "Description",
    descriptionPlaceholder: "e.g. Urea fertilizer for rice field",
    additionalNotes: "Additional notes",
    notesPlaceholder: "Supplier, receipt details, or other notes...",
    saving: "Saving...",
    saveChanges: "Save changes",
    cancelEditing: "Cancel editing",
    expenseHistory: "EXPENSE HISTORY",
    yourExpenses: "Your expenses",
    recordCount: (count: number) => `${count} record${count === 1 ? "" : "s"}`,
    searchExpenses: "Search expenses",
    searchPlaceholder: "Search description, crop, notes...",
    filterByCategory: "Filter by category",
    allCategories: "All categories",
    loadingExpenses: "Loading your expenses...",
    retryLoading: "Retry loading expenses",
    noExpenses: "No expenses recorded yet",
    noMatchingExpenses: "No matching expenses",
    firstExpensePrompt: "Add your first farm expense using the form above.",
    adjustSearchPrompt: "Try another search term or category filter.",
    cropLabel: (name: string) => `Crop: ${name}`,
    edit: "Edit",
    delete: "Delete",
    deleteConfirmation: (category: string, amount: string) =>
      `Delete this ${category.toLowerCase()} expense of ${amount}? This cannot be undone.`,
    loadError: "We couldn't load your expenses.",
    saveError: "We couldn't save the expense.",
    deleteError: "We couldn't delete the expense.",
    tryAgain: "Please try again.",
    sessionExpired: "Please sign in again.",
    amountError: "Enter an amount of at least Rs. 0.01.",
    dateInvalidError: "Please select a valid expense date.",
    dateFutureError: "Expense date cannot be in the future.",
    updated: "Expense updated successfully.",
    added: "Expense added successfully.",
    deleted: "Expense deleted successfully.",
    categories: {
      Seeds: "Seeds",
      Fertilizer: "Fertilizer",
      Pesticides: "Pesticides",
      Labor: "Labor",
      Irrigation: "Irrigation",
      Equipment: "Equipment",
      Transport: "Transport",
      "Land Preparation": "Land Preparation",
      "Animal Feed": "Animal Feed",
      Electricity: "Electricity",
      Fuel: "Fuel",
      Other: "Other",
    },
  },
  ne: {
    backToDashboard: "← ड्यासबोर्डमा फर्कनुहोस्",
    eyebrow: "खेतबारीको हिसाबकिताब",
    pageTitle: "खर्च व्यवस्थापन",
    pageDescription:
      "खेतबारीको खर्च लेख्नुहोस्, बालीसँग जोड्नुहोस् र पैसा कहाँ खर्च भयो भनेर हेर्नुहोस्।",
    expenseSummary: "खर्चको सारांश",
    totalRecorded: "जम्मा खर्च",
    expenseCount: (count: number) =>
      `${new Intl.NumberFormat("ne-NP").format(count)} वटा खर्च`,
    thisMonth: "यो महिना",
    categoriesUsed: "प्रयोग भएका शीर्षक",
    differentCategories: "फरक खर्चका शीर्षक",
    updateRecord: "अभिलेख सच्याउनुहोस्",
    newRecord: "नयाँ अभिलेख",
    editExpense: "खर्च सच्याउनुहोस्",
    addExpense: "खर्च थप्नुहोस्",
    category: "खर्चको शीर्षक",
    amount: "रकम (रु.)",
    amountPlaceholder: "जस्तै: 2500",
    expenseDate: "खर्च भएको मिति",
    relatedCrop: "सम्बन्धित बाली (ऐच्छिक)",
    generalFarmExpense: "सामान्य खेतबारी खर्च",
    description: "विवरण",
    descriptionPlaceholder: "जस्तै: धान खेतका लागि युरिया मल",
    additionalNotes: "थप टिप्पणी",
    notesPlaceholder: "विक्रेता, बिलको विवरण वा अन्य टिप्पणी...",
    saving: "सुरक्षित हुँदैछ...",
    saveChanges: "परिवर्तन सुरक्षित गर्नुहोस्",
    cancelEditing: "सम्पादन रद्द गर्नुहोस्",
    expenseHistory: "खर्चको इतिहास",
    yourExpenses: "तपाईंका खर्च",
    recordCount: (count: number) =>
      `${new Intl.NumberFormat("ne-NP").format(count)} वटा अभिलेख`,
    searchExpenses: "खर्च खोज्नुहोस्",
    searchPlaceholder: "विवरण, बाली वा टिप्पणी खोज्नुहोस्...",
    filterByCategory: "शीर्षकअनुसार छान्नुहोस्",
    allCategories: "सबै शीर्षक",
    loadingExpenses: "खर्च लोड हुँदैछ...",
    retryLoading: "खर्च फेरि लोड गर्नुहोस्",
    noExpenses: "अहिलेसम्म खर्च अभिलेख गरिएको छैन",
    noMatchingExpenses: "मिल्दो खर्च भेटिएन",
    firstExpensePrompt: "माथिको फारामबाट आफ्नो पहिलो खेतबारी खर्च थप्नुहोस्।",
    adjustSearchPrompt: "अर्को शब्द खोज्नुहोस् वा खर्चको शीर्षक बदल्नुहोस्।",
    cropLabel: (name: string) => `बाली: ${name}`,
    edit: "सम्पादन",
    delete: "मेटाउनुहोस्",
    deleteConfirmation: (category: string, amount: string) =>
      `${category} शीर्षकको ${amount} खर्च मेटाउने हो? यो कार्य फिर्ता गर्न सकिँदैन।`,
    loadError: "खर्च लोड गर्न सकिएन।",
    saveError: "खर्च सुरक्षित गर्न सकिएन।",
    deleteError: "खर्च मेटाउन सकिएन।",
    tryAgain: "कृपया फेरि प्रयास गर्नुहोस्।",
    sessionExpired: "कृपया फेरि साइन इन गर्नुहोस्।",
    amountError: "कम्तीमा रु. ०.०१ रकम प्रविष्ट गर्नुहोस्।",
    dateInvalidError: "खर्च भएको सही मिति छान्नुहोस्।",
    dateFutureError: "खर्चको मिति भविष्यको हुन मिल्दैन।",
    updated: "खर्च सफलतापूर्वक अद्यावधिक भयो।",
    added: "खर्च सफलतापूर्वक थपियो।",
    deleted: "खर्च सफलतापूर्वक मेटियो।",
    categories: {
      Seeds: "बीउ",
      Fertilizer: "मल",
      Pesticides: "विषादी",
      Labor: "ज्याला",
      Irrigation: "सिँचाइ",
      Equipment: "उपकरण",
      Transport: "ढुवानी",
      "Land Preparation": "जग्गा तयारी",
      "Animal Feed": "पशु आहारा",
      Electricity: "बिजुली",
      Fuel: "इन्धन",
      Other: "अन्य",
    },
  },
} as const;

type CropOption = {
    id: string;
  name: string;
    variety: string | null;
    
};

type ExpenseRecord = {
    id: string;
    user_id: string;
    crop_id: string | null;
    category: ExpenseCategory;
    description: string | null;
    amount: number | string;
    expense_date: string;
    notes: string | null;
    created_at: string;
};

type ExpenseForm = {
    category: ExpenseCategory;
    description: string;
    amount: string;
    expense_date: string;
    crop_id: string;
    notes: string;
};

function getToday() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function emptyForm(): ExpenseForm {
  return {
    category: "Other",
    description: "",
    amount: "",
    expense_date: getToday(),
    crop_id: "",
    notes: "",
  };
}

function getExpenseLocale(): ExpenseLocale {
  return "en";
}

function formatMoney(amount: number, locale: ExpenseLocale) {
  const isNepali = locale === "ne";
  return `${isNepali ? "रु." : "Rs."} ${new Intl.NumberFormat(
    isNepali ? "ne-NP" : "en-NP",
    {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    },
  ).format(amount)}`;
}

export default function ExpensesPage() {
    const locale = getExpenseLocale();
    const copy = expenseCopy[locale];
    const supabase = useMemo(() => createClient(), []);
    const [expenses, setExpenses] = useState<ExpenseRecord[]>([]);
  const [crops, setCrops] = useState<CropOption[]>([]);
    const [form, setForm] = useState<ExpenseForm>(emptyForm);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [search, setSearch] = useState("");
    const [categoryFilter, setCategoryFilter] = useState("All");
    const [loading, setLoading] = useState(true);
    const [loadFailed, setLoadFailed] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const loadData = useCallback(async () => {
        setLoading(true);
        setLoadFailed(false);
        setError("");

        try {
            const { data: authData, error: authError } =
              await supabase.auth.getUser();

            if (authError) throw authError;

            if (!authData.user) {
                window.location.replace("/login?notice=session");
                return;

            }

            const [expenseResult, cropResult] = await Promise.all([
                supabase
                .from("expenses")
                .select(
                    "id, user_id, crop_id, category, description, amount, expense_date, notes, created_at",
                )
                .eq("user_id", authData.user.id)
                .order("expense_date", { ascending: false })
                .order("created_at", { ascending: false }),

                supabase
                .from("crops")
                .select("id, name, variety")
                .eq("user_id", authData.user.id)
                .order("name", { ascending: true }),
                
            ]);

          if (expenseResult.error) throw expenseResult.error;
          if (cropResult.error) throw cropResult.error;
          
          setExpenses((expenseResult.data ?? []) as ExpenseRecord[]);
          setCrops((cropResult.data ?? []) as CropOption[]);

        } 
        catch (loadError) {
            setLoadFailed(true);
            setError(`${copy.loadError} ${getSupabaseErrorMessage(loadError) ?? copy.tryAgain}`);
        } finally {
            setLoading(false);

        }
    }, [copy.loadError, copy.tryAgain, supabase]);

useEffect(() => {
    const timer = setTimeout(() => {
        void loadData();
    }, 0);

    return () => clearTimeout(timer);

}, [loadData]);

 const currentMonth = getToday().slice(0, 7);

  const totalExpenses = expenses.reduce(
    (total, expense) => total + Number(expense.amount),
    0,
  );

  const monthlyExpenses = expenses.reduce(
    (total, expense) =>
      expense.expense_date.slice(0, 7) === currentMonth
        ? total + Number(expense.amount)
        : total,
    0,
  );

  const filteredExpenses = expenses.filter((expense) => {
    const matchesCategory =
      categoryFilter === "All" || expense.category === categoryFilter;

    const cropName =
      crops.find((crop) => crop.id === expense.crop_id)?.name ?? "";

    const searchableText = [
      expense.category,
      copy.categories[expense.category],
      expense.description ?? "",
      expense.notes ?? "",
      cropName,
    ]
      .join(" ")
      .toLowerCase();

    return (
      matchesCategory &&
      searchableText.includes(search.trim().toLowerCase())
    );
  });

  function updateField<Field extends keyof ExpenseForm>(
    field: Field,
    value: ExpenseForm[Field],
  ) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function cancelEditing() {
    setEditingId(null);
    setForm(emptyForm());
    setError("");
    setSuccess("");
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    setError("");
    setSuccess("");

    const amount = Number(form.amount);

    if (!Number.isFinite(amount) || amount < 0.01) {
      setError(copy.amountError);
      return;
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(form.expense_date) || Number.isNaN(Date.parse(form.expense_date))) {
      setError(copy.dateInvalidError);
      return;
    }
    if (form.expense_date > getToday()) {
      setError(copy.dateFutureError);
      return;
    }

    setSaving(true);

    try {
      const { data: authData, error: authError } =
        await supabase.auth.getUser();

      if (authError) throw authError;
      if (!authData.user) throw new Error(copy.sessionExpired);

      const payload = {
        user_id: authData.user.id,
        category: form.category,
        description: form.description.trim() || null,
        amount,
        expense_date: form.expense_date,
        crop_id: form.crop_id || null,
        notes: form.notes.trim() || null,
      };

      if (editingId) {
        const { error: updateError } = await supabase
          .from("expenses")
          .update(payload)
          .eq("id", editingId)
          .eq("user_id", authData.user.id);

        if (updateError) throw updateError;

        setSuccess(copy.updated);
      } else {
        const { error: insertError } = await supabase
          .from("expenses")
          .insert(payload);

        if (insertError) throw insertError;

        setSuccess(copy.added);
      }

      setEditingId(null);
      setForm(emptyForm());
      await loadData();
    } catch (saveError) {
      setError(`${copy.saveError} ${getSupabaseErrorMessage(saveError) ?? copy.tryAgain}`);
    } finally {
      setSaving(false);
    }
  }

  function startEditing(expense: ExpenseRecord) {
    setEditingId(expense.id);
    setForm({
      category: expense.category,
      description: expense.description ?? "",
      amount: String(expense.amount),
      expense_date: expense.expense_date,
      crop_id: expense.crop_id ?? "",
      notes: expense.notes ?? "",
    });
    setError("");
    setSuccess("");

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function deleteExpense(expense: ExpenseRecord) {
    const confirmed = window.confirm(
      copy.deleteConfirmation(
        copy.categories[expense.category],
        formatMoney(Number(expense.amount), locale),
      ),
    );

    if (!confirmed) return;




    setError("");
    setSuccess("");

    try {
      const { data: authData, error: authError } =
        await supabase.auth.getUser();

      if (authError) throw authError;
      if (!authData.user) throw new Error(copy.sessionExpired);

      const { error: deleteError } = await supabase
        .from("expenses")
        .delete()
        .eq("id", expense.id)
        .eq("user_id", authData.user.id);

      if (deleteError) throw deleteError;

      if (editingId === expense.id) {
        setEditingId(null);
        setForm(emptyForm());
      }


      setSuccess(copy.deleted);
      await loadData();
    } catch (deleteError) {
      setError(`${copy.deleteError} ${getSupabaseErrorMessage(deleteError) ?? copy.tryAgain}`);
    }
  }

  return (
    <div className="page-shell" lang={locale}>
      <DashboardNavigation activePath="/dashboard/expenses" />

      <main className="page-width dashboard-main">
        <div style={{ marginBottom: 24 }}>
          <Link href="/dashboard" className="text-link text-sm">
            {copy.backToDashboard}
          </Link>
          <p className="eyebrow" style={{ marginTop: 18, marginBottom: 8 }}>
            {copy.eyebrow}
          </p>
          <h1 className="dashboard-header" style={{ margin: 0 }}>
            {copy.pageTitle}
          </h1>
          <p style={{ marginTop: 10, color: "rgba(28, 42, 35, 0.72)" }}>
            {copy.pageDescription}
          </p>
        </div>

        {error && (
          <p
            className="form-message error"
            role="alert"
            style={{ marginBottom: 16 }}
          >
            {error}
          </p>
        )}

        {success && (
          <p
            className="form-message"
            role="status"
            style={{ marginBottom: 16 }}
          >
            {success}
          </p>
        )}
         <section
          className="dashboard-stats"
          aria-label={copy.expenseSummary}
          style={{ gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))" }}
        >
        <article className="stat-card">
            <span className="eyebrow" style={{ marginBottom: 0 }}>
              {copy.totalRecorded}
            </span>
            <strong>{formatMoney(totalExpenses, locale)}</strong>
            <span style={{ color: "rgba(28, 42, 35, 0.7)" }}>
              {copy.expenseCount(expenses.length)}
            </span>
          </article>

          <article className="stat-card">
            <span className="eyebrow" style={{ marginBottom: 0 }}>
              {copy.thisMonth}
            </span>
            <strong>{formatMoney(monthlyExpenses, locale)}</strong>
            <span style={{ color: "rgba(28, 42, 35, 0.7)" }}>
              {new Date().toLocaleDateString(locale === "ne" ? "ne-NP" : "en-NP", {
                month: "long",
                year: "numeric",
              })}
            </span>
          </article>

          <article className="stat-card">
            <span className="eyebrow" style={{ marginBottom: 0 }}>
              {copy.categoriesUsed}
            </span>
            <strong>
              {new Set(expenses.map((expense) => expense.category)).size}
            </strong>
            <span style={{ color: "rgba(28, 42, 35, 0.7)" }}>
              {copy.differentCategories}
            </span>
          </article>
        </section>

        <section className="dashboard-card" style={{ marginTop: 24 }}>
          <div style={{ marginBottom: 20 }}>
            <p className="eyebrow" style={{ marginBottom: 6 }}>
              {editingId ? copy.updateRecord : copy.newRecord}
            </p>
            <h2 style={{ fontSize: "1.7rem", color: "var(--farm-green-deep)" }}>
              {editingId ? copy.editExpense : copy.addExpense}
            </h2>
          </div>

          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="field">
                <label htmlFor="expense-category">{copy.category} *</label>
                <select
                  id="expense-category"
                  value={form.category}
                  onChange={(event) =>
                    updateField(
                      "category",
                      event.target.value as ExpenseCategory,
                    )
                  }
                  required
                >
                  {categories.map((category) => (
                    <option key={category} value={category}>
                      {copy.categories[category]}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label htmlFor="expense-amount">{copy.amount} *</label>
                <input
                  id="expense-amount"
                  type="number"
                  min="0.01"
                  step="0.01"
                  placeholder={copy.amountPlaceholder}
                  value={form.amount}
                  onChange={(event) =>
                    updateField("amount", event.target.value)
                  }
                  required
                />
              </div>

              <div className="field">
                <label htmlFor="expense-date">{copy.expenseDate} *</label>
                <input
                  id="expense-date"
                  type="date"
                  max={getToday()}
                  value={form.expense_date}
                  onChange={(event) =>
                    updateField("expense_date", event.target.value)
                  }
                  required
                />
              </div>

              <div className="field">
                <label htmlFor="expense-crop">{copy.relatedCrop}</label>
                <select
                  id="expense-crop"
                  value={form.crop_id}
                  onChange={(event) =>
                    updateField("crop_id", event.target.value)
                  }
                >
                  <option value="">{copy.generalFarmExpense}</option>
                  {crops.map((crop) => (
                    <option key={crop.id} value={crop.id}>
                      {crop.name}
                      {crop.variety ? ` — ${crop.variety}` : ""}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="field">
              <label htmlFor="expense-description">{copy.description}</label>
              <input
                id="expense-description"
                type="text"
                maxLength={200}
                placeholder={copy.descriptionPlaceholder}
                value={form.description}
                onChange={(event) =>
                  updateField("description", event.target.value)
                }
              />
            </div>

            <div className="field">
              <label htmlFor="expense-notes">{copy.additionalNotes}</label>
              <textarea
                id="expense-notes"
                rows={3}
                maxLength={2000}
                placeholder={copy.notesPlaceholder}
                value={form.notes}
                onChange={(event) => updateField("notes", event.target.value)}
                style={{
                  width: "100%",
                  border: "1px solid rgba(31, 56, 43, 0.18)",
                  borderRadius: 14,
                  background: "rgba(255,255,255,0.7)",
                  padding: 14,
                  color: "var(--farm-ink)",
                  resize: "vertical",
                }}
              />
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                className="button button-primary"
                type="submit"
                disabled={saving}
              >
                {saving
                  ? copy.saving
                  : editingId
                    ? copy.saveChanges
                    : copy.addExpense}
              </button>

              {editingId && (
                <button
                  className="button"
                  type="button"
                  onClick={cancelEditing}
                  disabled={saving}
                >
                  {copy.cancelEditing}
                </button>
              )}
            </div>
          </form>
        </section>

        <section className="dashboard-card" style={{ marginTop: 24 }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 16,
              flexWrap: "wrap",
              marginBottom: 20,
            }}
          >
            <div>
              <p className="eyebrow" style={{ marginBottom: 6 }}>
                {copy.expenseHistory}
              </p>
              <h2 style={{ fontSize: "1.7rem", color: "var(--farm-green-deep)" }}>
                {copy.yourExpenses}
              </h2>
            </div>
            <span className="tag">{copy.recordCount(filteredExpenses.length)}</span>
          </div>

          <div
            className="form-grid"
            style={{ marginBottom: 20, alignItems: "end" }}
          >
            <div className="field">
              <label htmlFor="expense-search">{copy.searchExpenses}</label>
              <input
                id="expense-search"
                type="search"
                placeholder={copy.searchPlaceholder}
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="expense-filter">{copy.filterByCategory}</label>
              <select
                id="expense-filter"
                value={categoryFilter}
                onChange={(event) => setCategoryFilter(event.target.value)}
              >
                <option value="All">{copy.allCategories}</option>
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {copy.categories[category]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {loading ? (
            <p role="status">{copy.loadingExpenses}</p>
          ) : loadFailed ? (
            <button type="button" className="button button-secondary" onClick={() => void loadData()}>
              {copy.retryLoading}
            </button>
          ) : filteredExpenses.length === 0 ? (
            <div className="empty-state">
              <h3>
                {expenses.length === 0
                  ? copy.noExpenses
                  : copy.noMatchingExpenses}
              </h3>
              <p style={{ color: "rgba(28, 42, 35, 0.7)" }}>
                {expenses.length === 0
                  ? copy.firstExpensePrompt
                  : copy.adjustSearchPrompt}
              </p>
            </div>
          ) : (
            <div style={{ display: "grid", gap: 14 }}>
              {filteredExpenses.map((expense) => {
                const crop = crops.find(
                  (item) => item.id === expense.crop_id,
                );

                return (
                  <article
                    key={expense.id}
                    className="task-item"
                    style={{
                      alignItems: "flex-start",
                      flexWrap: "wrap",
                      padding: 16,
                    }}
                  >
                    <div style={{ flex: "1 1 220px", minWidth: 0 }}>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          flexWrap: "wrap",
                          gap: 8,
                        }}
                      >
                        <strong>{copy.categories[expense.category]}</strong>
                        <span className="tag">
                          {new Date(
                            `${expense.expense_date}T12:00:00`,
                          ).toLocaleDateString(
                            locale === "ne" ? "ne-NP" : "en-NP",
                          )}
                        </span>
                      </div>

                      {expense.description && (
                        <p style={{ marginTop: 6, overflowWrap: "anywhere" }}>
                          {expense.description}
                        </p>
                      )}

                      <p
                        style={{
                          marginTop: 5,
                          color: "rgba(28, 42, 35, 0.7)",
                          fontSize: "0.9rem",
                        }}
                      >
                        {crop
                          ? copy.cropLabel(crop.name)
                          : copy.generalFarmExpense}
                      </p>

                      {expense.notes && (
                        <p
                          style={{
                            marginTop: 5,
                            color: "rgba(28, 42, 35, 0.7)",
                            fontSize: "0.9rem",
                            overflowWrap: "anywhere",
                          }}
                        >
                          {expense.notes}
                        </p>
                      )}
                    </div>

                    <div
                      style={{
                        display: "grid",
                        justifyItems: "end",
                        gap: 10,
                      }}
                    >
                      <strong
                        style={{
                          color: "var(--farm-green-deep)",
                          fontSize: "1.15rem",
                        }}
                      >
                        {formatMoney(Number(expense.amount), locale)}
                      </strong>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          className="button"
                          onClick={() => startEditing(expense)}
                        >
                          {copy.edit}
                        </button>
                        <button
                          type="button"
                          className="button"
                          onClick={() => void deleteExpense(expense)}
                        >
                          {copy.delete}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}