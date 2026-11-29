"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { DashboardNavigation } from "@/components/dashboard-navigation";
import { createClient } from "@/utils/supabase/client";
import { landUnits } from "@/utils/supabase/farm";

type ProfileForm = {
  full_name: string;
  phone: string;
  farm_name: string;
  farm_location: string;
  farm_size: string;
  land_unit: string;
};

const defaultForm: ProfileForm = {
  full_name: "",
  phone: "",
  farm_name: "",
  farm_location: "",
  farm_size: "",
  land_unit: "ropani",
};

export default function SettingsPage() {
  const supabase = useMemo(() => createClient(), []);
  const [form, setForm] = useState<ProfileForm>(defaultForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [resettingRecords, setResettingRecords] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [showResetConfirmation, setShowResetConfirmation] = useState(false);
  const [resetConfirmationText, setResetConfirmationText] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadProfile = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const { data: authData, error: authError } = await supabase.auth.getUser();
      if (authError) throw authError;
      const userId = authData.user?.id;
      if (!userId) {
        setError("Your session is no longer active. Please sign in again.");
        return;
      }

      const { data, error: profileError } = await supabase
        .from("profiles")
        .select("full_name, phone, farm_name, farm_location, farm_size, land_unit")
        .eq("id", userId)
        .maybeSingle();

      if (profileError) throw profileError;

      setForm({
        full_name: data?.full_name ?? authData.user?.user_metadata?.full_name ?? "",
        phone: data?.phone ?? authData.user?.user_metadata?.phone ?? "",
        farm_name: data?.farm_name ?? "",
        farm_location: data?.farm_location ?? "",
        farm_size: data?.farm_size != null ? String(data.farm_size) : "",
        land_unit: landUnits.includes((data?.land_unit ?? "ropani") as typeof landUnits[number]) ? String(data?.land_unit ?? "ropani") : "ropani",
      });
    } catch (loadError) {
      console.error("Failed to load profile", loadError);
      setError("We couldn't load your farm details right now.");
    } finally {
      setLoading(false);
    }
  }, [supabase]);

  useEffect(() => {
    const handle = setTimeout(() => {
      void loadProfile();
    }, 0);

    return () => clearTimeout(handle);
  }, [loadProfile]);

  function updateField(field: keyof ProfileForm, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving || loading) return;
    setError("");
    setSuccess("");

    try {
      setSaving(true);
      const { data: authData, error: authError } = await supabase.auth.getUser();
      if (authError) throw authError;
      const userId = authData.user?.id;
      if (!userId) throw new Error("Your session has expired. Please sign in again.");

      const nextForm = { ...form, full_name: form.full_name.trim(), farm_name: form.farm_name.trim(), farm_location: form.farm_location.trim() };
      if (!nextForm.full_name) throw new Error("Full name is required.");
      if (nextForm.full_name.length > 100) throw new Error("Full name must be 100 characters or fewer.");
      if (nextForm.phone.trim().length > 40) throw new Error("Phone must be 40 characters or fewer.");
      if (nextForm.farm_name.length > 100) throw new Error("Farm name must be 100 characters or fewer.");
      if (nextForm.farm_location.length > 160) throw new Error("Farm location must be 160 characters or fewer.");

      const farmSize = nextForm.farm_size ? Number(nextForm.farm_size) : null;
      if (farmSize !== null && (!Number.isFinite(farmSize) || farmSize < 0)) {
        throw new Error("Enter a farm size that is zero or greater.");
      }
      if (!landUnits.some((unit) => unit === nextForm.land_unit)) {
        throw new Error("Choose a valid land unit.");
      }

      const payload = {
        id: userId,
        full_name: nextForm.full_name,
        phone: nextForm.phone.trim() || null,
        farm_name: nextForm.farm_name || null,
        farm_location: nextForm.farm_location || null,
        farm_size: farmSize,
        land_unit: nextForm.land_unit,
        updated_at: new Date().toISOString(),
      };

      const { error: profileError } = await supabase.from("profiles").upsert(payload, { onConflict: "id" });
      if (profileError) throw profileError;
      setSuccess("Your farm details saved successfully.");
    } catch (submitError) {
      console.error("Failed to save profile", submitError);
      setError(submitError instanceof Error ? submitError.message : "We couldn't save your details. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  async function handleExportFarmData() {
    if (exporting) return;

    setError("");
    setSuccess("");
    setExporting(true);

    try {
      const { data: authData, error: authError } = await supabase.auth.getUser();
      if (authError) throw authError;
      if (!authData.user) throw new Error("Please sign in again.");

      const userId = authData.user.id;
      const tables = [
        "crops",
        "expenses",
        "harvests",
        "sales",
        "inventory_items",
        "inventory_transactions",
      ] as const;

      const [profileResult, tableResults] = await Promise.all([
        supabase
          .from("profiles")
          .select("full_name, phone, farm_name, farm_location, farm_size, land_unit")
          .eq("id", userId)
          .maybeSingle(),
        Promise.all(
          tables.map(async (table) => {
            const records: unknown[] = [];
            let offset = 0;

            while (true) {
              const { data, error: tableError } = await supabase
                .from(table)
                .select("*")
                .eq("user_id", userId)
                .order("created_at", { ascending: true })
                .order("id", { ascending: true })
                .range(offset, offset + 999);

              if (tableError) throw tableError;

              const page = data ?? [];
              records.push(...page);
              if (page.length < 1000) break;
              offset += 1000;
            }

            return [table, records] as const;
          }),
        ),
      ]);

      if (profileResult.error) throw profileResult.error;

      const backup = {
        exportedAt: new Date().toISOString(),
        formatVersion: 1,
        profile: {
          ...profileResult.data,
          email: authData.user.email ?? null,
        },
        notebookTasks: authData.user.user_metadata?.notebook_tasks ?? [],
        records: Object.fromEntries(tableResults),
      };

      const file = new Blob([JSON.stringify(backup, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(file);
      const downloadLink = document.createElement("a");
      downloadLink.href = url;
      downloadLink.download = `digifarm-backup-${new Date().toISOString().slice(0, 10)}.json`;
      downloadLink.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setSuccess("Your farm data backup has been downloaded.");
    } catch (exportError) {
      console.error("Failed to export farm data", exportError);
      setError(
        exportError instanceof Error
          ? `We couldn't export your farm data. ${exportError.message}`
          : "We couldn't export your farm data. Please try again.",
      );
    } finally {
      setExporting(false);
    }
  }

  async function handleResetFarmRecords() {
    if (resettingRecords || resetConfirmationText !== "DELETE") return;

    setError("");
    setSuccess("");
    setResettingRecords(true);

    let deletingRecords = "your session";
    try {
      const { data: authData, error: authError } = await supabase.auth.getUser();
      if (authError) throw authError;
      const userId = authData.user?.id;
      if (!userId) throw new Error("Please sign in again.");

      deletingRecords = "sales";
      const { error: salesError } = await supabase
        .from("sales")
        .delete()
        .eq("user_id", userId);
      if (salesError) throw salesError;

      deletingRecords = "inventory usage transactions";
      const { error: inventoryUsageError } = await supabase
        .from("inventory_transactions")
        .delete()
        .eq("user_id", userId)
        .eq("transaction_type", "usage");
      if (inventoryUsageError) throw inventoryUsageError;

      deletingRecords = "negative inventory adjustments";
      const { error: negativeAdjustmentsError } = await supabase
        .from("inventory_transactions")
        .delete()
        .eq("user_id", userId)
        .eq("transaction_type", "adjustment")
        .lt("quantity", 0);
      if (negativeAdjustmentsError) throw negativeAdjustmentsError;

      deletingRecords = "inventory purchase transactions";
      const { error: inventoryPurchasesError } = await supabase
        .from("inventory_transactions")
        .delete()
        .eq("user_id", userId)
        .eq("transaction_type", "purchase");
      if (inventoryPurchasesError) throw inventoryPurchasesError;

      deletingRecords = "positive inventory adjustments";
      const { error: positiveAdjustmentsError } = await supabase
        .from("inventory_transactions")
        .delete()
        .eq("user_id", userId)
        .eq("transaction_type", "adjustment")
        .gt("quantity", 0);
      if (positiveAdjustmentsError) throw positiveAdjustmentsError;

      deletingRecords = "inventory items";
      const { error: inventoryItemsError } = await supabase
        .from("inventory_items")
        .delete()
        .eq("user_id", userId);
      if (inventoryItemsError) throw inventoryItemsError;

      deletingRecords = "harvests";
      const { error: harvestsError } = await supabase
        .from("harvests")
        .delete()
        .eq("user_id", userId);
      if (harvestsError) throw harvestsError;

      deletingRecords = "expenses";
      const { error: expensesError } = await supabase
        .from("expenses")
        .delete()
        .eq("user_id", userId);
      if (expensesError) throw expensesError;

      deletingRecords = "crops";
      const { error: cropsError } = await supabase
        .from("crops")
        .delete()
        .eq("user_id", userId);
      if (cropsError) throw cropsError;

      deletingRecords = "notebook tasks";
      const { error: notebookError } = await supabase.auth.updateUser({
        data: {
          ...(authData.user.user_metadata ?? {}),
          notebook_tasks: [],
        },
      });
      if (notebookError) throw notebookError;

      setSuccess(
        "Your crops, expenses, harvests, sales, inventory, and notebook tasks were deleted. Your login and farm profile are unchanged.",
      );
      setShowResetConfirmation(false);
      setResetConfirmationText("");
    } catch (resetError) {
      const databaseError =
        resetError !== null && typeof resetError === "object"
          ? (resetError as {
              message?: unknown;
              code?: unknown;
              details?: unknown;
              hint?: unknown;
            })
          : null;
      const errorMessage =
        typeof databaseError?.message === "string"
          ? databaseError.message
          : resetError instanceof Error
            ? resetError.message
            : typeof resetError === "string"
              ? resetError
              : "Unknown reset error.";
      const errorCode =
        typeof databaseError?.code === "string" ? databaseError.code : undefined;
      const errorDetails =
        typeof databaseError?.details === "string"
          ? databaseError.details
          : undefined;
      const errorHint =
        typeof databaseError?.hint === "string" ? databaseError.hint : undefined;
      console.error("Failed to reset farm records", {
        message: errorMessage,
        code: errorCode,
        details: errorDetails,
        hint: errorHint,
      });

      setError(
        [
          `We couldn't finish resetting your farm records while deleting ${deletingRecords}. ${errorMessage}`,
          "Earlier record types may already have been deleted; refresh the page before retrying.",
          errorCode ? `Code: ${errorCode}.` : "",
          errorDetails ? `Details: ${errorDetails}` : "",
          errorHint ? `Hint: ${errorHint}` : "",
        ]
          .filter(Boolean)
          .join(" "),
      );
    } finally {
      setResettingRecords(false);
    }
  }

  return (
    <div className="page-shell">
      <DashboardNavigation activePath="/dashboard/settings" />

      <main className="page-width dashboard-main">
        <Link href="/dashboard" className="text-link text-sm">← Back to dashboard</Link>
        <div className="dashboard-header" style={{ marginTop: 18 }}>
          <div>
            <p className="eyebrow" style={{ marginBottom: 8 }}>Farm information</p>
            <h1 style={{ fontSize: "clamp(2.2rem, 4vw, 3rem)", color: "var(--farm-green-deep)" }}>Settings</h1>
          </div>
        </div>

        {error && <p className="form-message error" role="alert" style={{ marginTop: 8 }}>{error}</p>}
        {success && <p className="form-message success" role="status" style={{ marginTop: 8 }}>{success}</p>}

        <section className="dashboard-card" style={{ marginTop: 20, maxWidth: 760 }}>
          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="field">
              <label htmlFor="full_name">Full name</label>
              <input id="full_name" value={form.full_name} onChange={(event) => updateField("full_name", event.target.value)} maxLength={100} required />
            </div>

            <div className="field">
              <label htmlFor="phone">Phone <span className="muted">(optional)</span></label>
              <input id="phone" type="tel" autoComplete="tel" value={form.phone} onChange={(event) => updateField("phone", event.target.value)} maxLength={40} />
            </div>

            <div className="field">
              <label htmlFor="farm_name">Farm name</label>
              <input id="farm_name" value={form.farm_name} onChange={(event) => updateField("farm_name", event.target.value)} maxLength={100} />
            </div>

            <div className="field">
              <label htmlFor="farm_location">Farm location</label>
              <input id="farm_location" value={form.farm_location} onChange={(event) => updateField("farm_location", event.target.value)} maxLength={160} />
            </div>

            <div className="form-grid">
              <div className="field">
                <label htmlFor="farm_size">Farm size</label>
                <input id="farm_size" type="number" min="0" step="any" value={form.farm_size} onChange={(event) => updateField("farm_size", event.target.value)} />
              </div>

              <div className="field">
                <label htmlFor="land_unit">Land unit</label>
                <select id="land_unit" value={form.land_unit} onChange={(event) => updateField("land_unit", event.target.value)}>
                  {landUnits.map((unit) => (
                    <option key={unit} value={unit}>{unit[0].toUpperCase() + unit.slice(1)}</option>
                  ))}
                </select>
              </div>
            </div>

            <button type="submit" className="button button-primary">
              {loading
                ? "Loading farm details..."
                : saving
                  ? "Saving changes..."
                  : "Save changes"}
            </button>
          </form>
        </section>

        <section
          className="dashboard-card"
          aria-labelledby="farm-data-export"
          style={{ marginTop: 20, maxWidth: 760 }}
        >
          <h2 id="farm-data-export" style={{ fontSize: "1.5rem" }}>
            Export your farm data
          </h2>
          <p style={{ marginTop: 8, color: "rgba(28, 42, 35, 0.72)" }}>
            Download a JSON backup of your profile, notebook tasks, crops,
            expenses, harvests, sales, and inventory records.
          </p>
          <button
            type="button"
            className="button button-secondary"
            style={{ marginTop: 16 }}
            onClick={() => void handleExportFarmData()}
            disabled={exporting || saving || resettingRecords}
          >
            {exporting ? "Preparing backup..." : "Download farm data"}
          </button>
        </section>

        <section
          className="dashboard-card"
          aria-labelledby="reset-farm-records"
          style={{ marginTop: 20, maxWidth: 760 }}
        >
          <p className="eyebrow">Danger zone</p>
          <h2
            id="reset-farm-records"
            style={{ color: "var(--farm-error)", fontSize: "1.5rem" }}
          >
            Reset farm records
          </h2>
          <p style={{ marginTop: 8, color: "rgba(28, 42, 35, 0.72)" }}>
            Permanently remove your crops, expenses, harvests, sales, inventory
            items and history, and notebook tasks. Your login and farm profile
            will remain. This cannot be undone.
          </p>
          {!showResetConfirmation ? (
            <button
              type="button"
              className="button"
              style={{ marginTop: 16, background: "rgba(182,70,46,0.08)", color: "var(--farm-error)" }}
              onClick={() => setShowResetConfirmation(true)}
              disabled={resettingRecords || saving || exporting}
            >
              Delete all farm records and notebook tasks
            </button>
          ) : (
            <div className="danger-confirmation" style={{ marginTop: 16 }}>
              <p id="reset-confirmation-description">
                To confirm, type <strong>DELETE</strong>. This includes
                inventory and notebook tasks; your login and farm profile are
                excluded.
              </p>
              <div className="field">
                <label htmlFor="reset-confirmation">Confirmation</label>
                <input
                  id="reset-confirmation"
                  value={resetConfirmationText}
                  onChange={(event) => setResetConfirmationText(event.target.value)}
                  autoComplete="off"
                  disabled={resettingRecords}
                />
              </div>
              <div className="form-actions">
              
                 <button
                  type="button"
                  className="button"
                  style={{ background: "rgba(182,70,46,0.08)", color: "var(--farm-error)" }}
                  onClick={() => void handleResetFarmRecords()}
                  disabled={resettingRecords || resetConfirmationText !== "DELETE"}
                  aria-describedby="reset-confirmation-description"
                >
                  {resettingRecords ? "Deleting records..." : "Confirm permanent deletion"}
                </button>
                <button
                  type="button"
                  className="button button-secondary"
                  onClick={() => {
                    setShowResetConfirmation(false);
                    setResetConfirmationText("");
                  }}
                  disabled={resettingRecords}
                >
                  Cancel
                </button>
                <button className="deletre this">
                  <main>
                    <h3> 
                      <Hel></Hel>
                      </h3>
                  </main>
                  </button>
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
