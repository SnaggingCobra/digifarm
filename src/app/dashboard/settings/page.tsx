"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { DashboardNavigation } from "@/components/dashboard-navigation";
import { useLocale } from "@/components/locale-provider";
import { createClient } from "@/utils/supabase/client";
import { landUnits } from "@/utils/supabase/farm";
import { readUserLocale, type AppLocale } from "@/utils/locale";

type ProfileForm = {
  full_name: string;
  phone: string;
  farm_name: string;
  farm_location: string;
  farm_size: string;
  land_unit: string;
  locale: AppLocale;
};

const defaultForm: ProfileForm = {
  full_name: "",
  phone: "",
  farm_name: "",
  farm_location: "",
  farm_size: "",
  land_unit: "ropani",
  locale: "en",
};

const settingsCopy = {
  en: {
    backToDashboard: "← Back to dashboard",
    farmInformation: "Farm information",
    title: "Settings",
    fullName: "Full name",
    phone: "Phone",
    optional: "optional",
    farmName: "Farm name",
    farmLocation: "Farm location",
    farmSize: "Farm size",
    landUnit: "Land unit",
    language: "Language",
    languageDescription: "Choose the language used across your farm dashboard.",
    english: "English",
    nepali: "नेपाली",
    loadingFarmDetails: "Loading farm details...",
    savingChanges: "Saving changes...",
    saveChanges: "Save changes",
    exportTitle: "Export your farm data",
    exportDescription:
      "Download a JSON backup of your profile, notebook tasks, crops, expenses, harvests, sales, and inventory records.",
    preparingBackup: "Preparing backup...",
    downloadFarmData: "Download farm data",
    dangerZone: "Danger zone",
    resetTitle: "Reset farm records",
    resetDescription:
      "Permanently remove your crops, expenses, harvests, sales, inventory items and history, and notebook tasks. Your login and farm profile will remain. This cannot be undone.",
    deleteAllRecords: "Delete all farm records and notebook tasks",
    confirmReset:
      "To confirm, type DELETE. This includes inventory and notebook tasks; your login and farm profile are excluded.",
    confirmation: "Confirmation",
    deletingRecords: "Deleting records...",
    confirmPermanentDeletion: "Confirm permanent deletion",
    cancel: "Cancel",
    errors: {
      sessionInactive: "Your session is no longer active. Please sign in again.",
      profileLoad: "We couldn't load your farm details right now.",
      sessionExpired: "Your session has expired. Please sign in again.",
      fullNameRequired: "Full name is required.",
      fullNameTooLong: "Full name must be 100 characters or fewer.",
      phoneTooLong: "Phone must be 40 characters or fewer.",
      farmNameTooLong: "Farm name must be 100 characters or fewer.",
      farmLocationTooLong: "Farm location must be 160 characters or fewer.",
      invalidFarmSize: "Enter a farm size that is zero or greater.",
      invalidLandUnit: "Choose a valid land unit.",
      saveFailed: "We couldn't save your details. Please try again.",
      saveSuccess: "Your farm details saved successfully.",
      signInAgain: "Please sign in again.",
      exportSuccess: "Your farm data backup has been downloaded.",
      exportFailed: "We couldn't export your farm data.",
      resetSuccess:
        "Your crops, expenses, harvests, sales, inventory, and notebook tasks were deleted. Your login and farm profile are unchanged.",
      unknownResetError: "Unknown reset error.",
      resetFailedWhileDeleting:
        "We couldn't finish resetting your farm records while deleting",
      partialResetWarning:
        "Earlier record types may already have been deleted; refresh the page before retrying.",
      code: "Code",
      details: "Details",
      hint: "Hint",
    },
    resetPhases: {
      session: "your session",
      sales: "sales",
      inventoryUsage: "inventory usage transactions",
      negativeAdjustments: "negative inventory adjustments",
      inventoryPurchases: "inventory purchase transactions",
      positiveAdjustments: "positive inventory adjustments",
      inventoryItems: "inventory items",
      harvests: "harvests",
      expenses: "expenses",
      crops: "crops",
      notebook: "notebook tasks",
    },
    landUnits: {
      ropani: "Ropani",
      aana: "Aana",
      bigha: "Bigha",
      kattha: "Kattha",
      dhur: "Dhur",
      hectare: "Hectare",
      acre: "Acre",
    },
  },
  ne: {
    backToDashboard: "← ड्यासबोर्डमा फर्कनुहोस्",
    farmInformation: "खेतबारीको विवरण",
    title: "सेटिङहरू",
    fullName: "पूरा नाम",
    phone: "फोन नम्बर",
    optional: "ऐच्छिक",
    farmName: "खेतको नाम",
    farmLocation: "खेतको स्थान",
    farmSize: "खेतको क्षेत्रफल",
    landUnit: "क्षेत्रफलको एकाइ",
    language: "भाषा",
    languageDescription: "आफ्नो खेतबारी ड्यासबोर्डमा प्रयोग हुने भाषा छान्नुहोस्।",
    english: "English",
    nepali: "नेपाली",
    loadingFarmDetails: "खेतबारीको विवरण लोड हुँदैछ...",
    savingChanges: "परिवर्तनहरू सुरक्षित हुँदैछन्...",
    saveChanges: "परिवर्तनहरू सुरक्षित गर्नुहोस्",
    exportTitle: "खेतबारीको तथ्याङ्क निर्यात गर्नुहोस्",
    exportDescription:
      "आफ्नो प्रोफाइल, नोटबुकका काम, बाली, खर्च, भित्र्याइ, बिक्री र मौज्दातको JSON ब्याकअप डाउनलोड गर्नुहोस्।",
    preparingBackup: "ब्याकअप तयार हुँदैछ...",
    downloadFarmData: "खेतबारीको तथ्याङ्क डाउनलोड गर्नुहोस्",
    dangerZone: "सावधानी क्षेत्र",
    resetTitle: "खेतबारीका अभिलेख मेटाउनुहोस्",
    resetDescription:
      "तपाईंका बाली, खर्च, भित्र्याइ, बिक्री, मौज्दातका सामग्री र इतिहास, तथा नोटबुकका काम स्थायी रूपमा मेटिनेछन्। लगइन र खेतबारीको प्रोफाइल भने सुरक्षित रहनेछन्। यो कार्य फिर्ता गर्न सकिँदैन।",
    deleteAllRecords:
      "खेतबारीका सबै अभिलेख र नोटबुकका काम मेटाउनुहोस्",
    confirmReset:
      "पुष्टि गर्न DELETE टाइप गर्नुहोस्। यसमा मौज्दात र नोटबुकका काम पनि पर्छन्; लगइन र खेतबारीको प्रोफाइल मेटिँदैन।",
    confirmation: "पुष्टि",
    deletingRecords: "अभिलेखहरू मेटिँदैछन्...",
    confirmPermanentDeletion: "स्थायी रूपमा मेटाउन पुष्टि गर्नुहोस्",
    cancel: "रद्द गर्नुहोस्",
    errors: {
      sessionInactive: "तपाईंको सत्र सक्रिय छैन। कृपया फेरि साइन इन गर्नुहोस्।",
      profileLoad: "अहिले खेतबारीको विवरण लोड गर्न सकिएन।",
      sessionExpired: "तपाईंको सत्र समाप्त भयो। कृपया फेरि साइन इन गर्नुहोस्।",
      fullNameRequired: "पूरा नाम अनिवार्य छ।",
      fullNameTooLong: "पूरा नाम १०० अक्षर वा सोभन्दा कम हुनुपर्छ।",
      phoneTooLong: "फोन नम्बर ४० अक्षर वा सोभन्दा कम हुनुपर्छ।",
      farmNameTooLong: "खेतको नाम १०० अक्षर वा सोभन्दा कम हुनुपर्छ।",
      farmLocationTooLong: "खेतको स्थान १६० अक्षर वा सोभन्दा कम हुनुपर्छ।",
      invalidFarmSize: "खेतको क्षेत्रफल शून्य वा सोभन्दा बढी लेख्नुहोस्।",
      invalidLandUnit: "क्षेत्रफलको सही एकाइ छान्नुहोस्।",
      saveFailed: "विवरण सुरक्षित गर्न सकिएन। कृपया फेरि प्रयास गर्नुहोस्।",
      saveSuccess: "खेतबारीको विवरण सुरक्षित भयो।",
      signInAgain: "कृपया फेरि साइन इन गर्नुहोस्।",
      exportSuccess: "खेतबारीको ब्याकअप डाउनलोड भयो।",
      exportFailed: "खेतबारीको तथ्याङ्क निर्यात गर्न सकिएन।",
      resetSuccess:
        "तपाईंका बाली, खर्च, भित्र्याइ, बिक्री, मौज्दात र नोटबुकका काम मेटाइए। लगइन र खेतबारीको प्रोफाइल भने परिवर्तन भएन।",
      unknownResetError: "अज्ञात त्रुटि।",
      resetFailedWhileDeleting: "अभिलेख मेटाउँदा खेतबारीका अभिलेख रिसेट पूरा गर्न सकिएन:",
      partialResetWarning:
        "अघिल्ला प्रकारका अभिलेख मेटिइसकेका हुन सक्छन्; फेरि प्रयास गर्नुअघि पृष्ठ रिफ्रेस गर्नुहोस्।",
      code: "कोड",
      details: "विवरण",
      hint: "सुझाव",
    },
    resetPhases: {
      session: "तपाईंको सत्र",
      sales: "बिक्रीका अभिलेख",
      inventoryUsage: "मौज्दात प्रयोगका कारोबार",
      negativeAdjustments: "मौज्दातका घटाउने समायोजन",
      inventoryPurchases: "मौज्दात खरिदका कारोबार",
      positiveAdjustments: "मौज्दातका बढाउने समायोजन",
      inventoryItems: "मौज्दातका सामग्री",
      harvests: "भित्र्याइका अभिलेख",
      expenses: "खर्चका अभिलेख",
      crops: "बालीका अभिलेख",
      notebook: "नोटबुकका काम",
    },
    landUnits: {
      ropani: "रोपनी",
      aana: "आना",
      bigha: "बिघा",
      kattha: "कठ्ठा",
      dhur: "धुर",
      hectare: "हेक्टर",
      acre: "एकर",
    },
  },
} as const;

export default function SettingsPage() {
  const { locale, setLocale } = useLocale();
  const text = settingsCopy[locale];
  const supabase = useMemo(() => createClient(), []);
  const [form, setForm] = useState<ProfileForm>(defaultForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savingLocale, setSavingLocale] = useState(false);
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
        setError(text.errors.sessionInactive);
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
        locale: readUserLocale(authData.user?.user_metadata),
      });
    } catch (loadError) {
      console.error("Failed to load profile", loadError);
      setError(text.errors.profileLoad);
    } finally {
      setLoading(false);
    }
  }, [supabase, text]);

  useEffect(() => {
    const handle = setTimeout(() => {
      void loadProfile();
    }, 0);

    return () => clearTimeout(handle);
  }, [loadProfile]);

  function updateField(field: keyof ProfileForm, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function handleLocaleToggle(nextLocale: AppLocale) {
    if (nextLocale === locale || savingLocale) return;
    setError("");
    setSuccess("");
    setLocale(nextLocale);
    setForm((current) => ({ ...current, locale: nextLocale }));

    try {
      setSavingLocale(true);
      const { data: authData, error: authError } = await supabase.auth.getUser();
      if (authError || !authData.user) return;
      const { error: preferenceError } = await supabase.auth.updateUser({
        data: {
          ...(authData.user.user_metadata ?? {}),
          locale: nextLocale,
        },
      });
      if (preferenceError) throw preferenceError;
      setSuccess(
        nextLocale === "ne"
          ? "भाषा नेपालीमा परिवर्तन गरियो।"
          : "Display language switched to English.",
      );
    } catch (localeError) {
      console.error("Failed to save language preference", localeError);
      setError(settingsCopy[nextLocale].errors.saveFailed);
    } finally {
      setSavingLocale(false);
    }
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
      if (!userId) throw new Error(text.errors.sessionExpired);

      const nextForm = { ...form, full_name: form.full_name.trim(), farm_name: form.farm_name.trim(), farm_location: form.farm_location.trim() };
      if (!nextForm.full_name) throw new Error(text.errors.fullNameRequired);
      if (nextForm.full_name.length > 100) throw new Error(text.errors.fullNameTooLong);
      if (nextForm.phone.trim().length > 40) throw new Error(text.errors.phoneTooLong);
      if (nextForm.farm_name.length > 100) throw new Error(text.errors.farmNameTooLong);
      if (nextForm.farm_location.length > 160) throw new Error(text.errors.farmLocationTooLong);

      const farmSize = nextForm.farm_size ? Number(nextForm.farm_size) : null;
      if (farmSize !== null && (!Number.isFinite(farmSize) || farmSize < 0)) {
        throw new Error(text.errors.invalidFarmSize);
      }
      if (!landUnits.some((unit) => unit === nextForm.land_unit)) {
        throw new Error(text.errors.invalidLandUnit);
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
      const { error: preferenceError } = await supabase.auth.updateUser({
        data: {
          ...(authData.user.user_metadata ?? {}),
          locale: nextForm.locale,
        },
      });
      if (preferenceError) throw preferenceError;
      setLocale(nextForm.locale);
      setSuccess(text.errors.saveSuccess);
    } catch (submitError) {
      console.error("Failed to save profile", submitError);
      setError(submitError instanceof Error ? submitError.message : text.errors.saveFailed);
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
      if (!authData.user) throw new Error(text.errors.signInAgain);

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
      setSuccess(text.errors.exportSuccess);
    } catch (exportError) {
      console.error("Failed to export farm data", exportError);
      setError(
        exportError instanceof Error
          ? `${text.errors.exportFailed} ${exportError.message}`
          : `${text.errors.exportFailed} ${text.errors.signInAgain}`,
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

    let deletingRecords: string = text.resetPhases.session;
    try {
      const { data: authData, error: authError } = await supabase.auth.getUser();
      if (authError) throw authError;
      const userId = authData.user?.id;
      if (!userId) throw new Error(text.errors.signInAgain);

      deletingRecords = text.resetPhases.sales;
      const { error: salesError } = await supabase
        .from("sales")
        .delete()
        .eq("user_id", userId);
      if (salesError) throw salesError;

      deletingRecords = text.resetPhases.inventoryUsage;
      const { error: inventoryUsageError } = await supabase
        .from("inventory_transactions")
        .delete()
        .eq("user_id", userId)
        .eq("transaction_type", "usage");
      if (inventoryUsageError) throw inventoryUsageError;

      deletingRecords = text.resetPhases.negativeAdjustments;
      const { error: negativeAdjustmentsError } = await supabase
        .from("inventory_transactions")
        .delete()
        .eq("user_id", userId)
        .eq("transaction_type", "adjustment")
        .lt("quantity", 0);
      if (negativeAdjustmentsError) throw negativeAdjustmentsError;

      deletingRecords = text.resetPhases.inventoryPurchases;
      const { error: inventoryPurchasesError } = await supabase
        .from("inventory_transactions")
        .delete()
        .eq("user_id", userId)
        .eq("transaction_type", "purchase");
      if (inventoryPurchasesError) throw inventoryPurchasesError;

      deletingRecords = text.resetPhases.positiveAdjustments;
      const { error: positiveAdjustmentsError } = await supabase
        .from("inventory_transactions")
        .delete()
        .eq("user_id", userId)
        .eq("transaction_type", "adjustment")
        .gt("quantity", 0);
      if (positiveAdjustmentsError) throw positiveAdjustmentsError;

      deletingRecords = text.resetPhases.inventoryItems;
      const { error: inventoryItemsError } = await supabase
        .from("inventory_items")
        .delete()
        .eq("user_id", userId);
      if (inventoryItemsError) throw inventoryItemsError;

      deletingRecords = text.resetPhases.harvests;
      const { error: harvestsError } = await supabase
        .from("harvests")
        .delete()
        .eq("user_id", userId);
      if (harvestsError) throw harvestsError;

      deletingRecords = text.resetPhases.expenses;
      const { error: expensesError } = await supabase
        .from("expenses")
        .delete()
        .eq("user_id", userId);
      if (expensesError) throw expensesError;

      deletingRecords = text.resetPhases.crops;
      const { error: cropsError } = await supabase
        .from("crops")
        .delete()
        .eq("user_id", userId);
      if (cropsError) throw cropsError;

      deletingRecords = text.resetPhases.notebook;
      const { error: notebookError } = await supabase.auth.updateUser({
        data: {
          ...(authData.user.user_metadata ?? {}),
          notebook_tasks: [],
        },
      });
      if (notebookError) throw notebookError;

      setSuccess(
        text.errors.resetSuccess,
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
              : text.errors.unknownResetError;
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
          `${text.errors.resetFailedWhileDeleting} ${deletingRecords}. ${errorMessage}`,
          text.errors.partialResetWarning,
          errorCode ? `${text.errors.code}: ${errorCode}.` : "",
          errorDetails ? `${text.errors.details}: ${errorDetails}` : "",
          errorHint ? `${text.errors.hint}: ${errorHint}` : "",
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
        <Link href="/dashboard" className="text-link text-sm">{text.backToDashboard}</Link>
        <div className="dashboard-header" style={{ marginTop: 18 }}>
          <div>
            <p className="eyebrow" style={{ marginBottom: 8 }}>{text.farmInformation}</p>
            <h1 style={{ fontSize: "clamp(2.2rem, 4vw, 3rem)", color: "var(--farm-green-deep)" }}>{text.title}</h1>
          </div>
        </div>

        {error && <p className="form-message error" role="alert" style={{ marginTop: 8 }}>{error}</p>}
        {success && <p className="form-message success" role="status" style={{ marginTop: 8 }}>{success}</p>}

        <section
          className="dashboard-card"
          aria-labelledby="language-preference-heading"
          style={{ marginTop: 20, maxWidth: 760 }}
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 id="language-preference-heading" style={{ fontSize: "1.25rem", color: "var(--farm-green-deep)" }}>
                {text.language}
              </h2>
              <p className="muted text-sm" style={{ marginTop: 4 }}>{text.languageDescription}</p>
            </div>
            <div className="locale-toggle" role="group" aria-label={text.language}>
              <button
                type="button"
                aria-pressed={locale === "en"}
                disabled={savingLocale}
                onClick={() => void handleLocaleToggle("en")}
                className={`locale-toggle-btn${locale === "en" ? " is-active" : ""}`}
              >
                {text.english}
              </button>
              <button
                type="button"
                aria-pressed={locale === "ne"}
                disabled={savingLocale}
                onClick={() => void handleLocaleToggle("ne")}
                className={`locale-toggle-btn${locale === "ne" ? " is-active" : ""}`}
              >
                {text.nepali}
              </button>
            </div>
          </div>
        </section>

        <section className="dashboard-card" style={{ marginTop: 20, maxWidth: 760 }}>
          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="field">
              <label htmlFor="full_name">{text.fullName}</label>
              <input id="full_name" value={form.full_name} onChange={(event) => updateField("full_name", event.target.value)} maxLength={100} required />
            </div>

            <div className="field">
              <label htmlFor="phone">{text.phone} <span className="muted">({text.optional})</span></label>
              <input id="phone" type="tel" autoComplete="tel" value={form.phone} onChange={(event) => updateField("phone", event.target.value)} maxLength={40} />
            </div>

            <div className="field">
              <label htmlFor="farm_name">{text.farmName}</label>
              <input id="farm_name" value={form.farm_name} onChange={(event) => updateField("farm_name", event.target.value)} maxLength={100} />
            </div>

            <div className="field">
              <label htmlFor="farm_location">{text.farmLocation}</label>
              <input id="farm_location" value={form.farm_location} onChange={(event) => updateField("farm_location", event.target.value)} maxLength={160} />
            </div>

            <div className="form-grid">
              <div className="field">
                <label htmlFor="farm_size">{text.farmSize}</label>
                <input id="farm_size" type="number" min="0" step="any" value={form.farm_size} onChange={(event) => updateField("farm_size", event.target.value)} />
              </div>

              <div className="field">
                <label htmlFor="land_unit">{text.landUnit}</label>
                <select id="land_unit" value={form.land_unit} onChange={(event) => updateField("land_unit", event.target.value)}>
                  {landUnits.map((unit) => (
                    <option key={unit} value={unit}>{text.landUnits[unit]}</option>
                  ))}
                </select>
              </div>
            </div>

            <button type="submit" className="button button-primary">
              {loading
                ? text.loadingFarmDetails
                : saving
                  ? text.savingChanges
                  : text.saveChanges}
            </button>
          </form>
        </section>

        <section
          className="dashboard-card"
          aria-labelledby="farm-data-export"
          style={{ marginTop: 20, maxWidth: 760 }}
        >
          <h2 id="farm-data-export" style={{ fontSize: "1.5rem" }}>
            {text.exportTitle}
          </h2>
          <p style={{ marginTop: 8, color: "rgba(28, 42, 35, 0.72)" }}>
            {text.exportDescription}
          </p>
          <button
            type="button"
            className="button button-secondary"
            style={{ marginTop: 16 }}
            onClick={() => void handleExportFarmData()}
            disabled={exporting || saving || resettingRecords}
          >
            {exporting ? text.preparingBackup : text.downloadFarmData}
          </button>
        </section>

        <section
          className="dashboard-card"
          aria-labelledby="reset-farm-records"
          style={{ marginTop: 20, maxWidth: 760 }}
        >
          <p className="eyebrow">{text.dangerZone}</p>
          <h2
            id="reset-farm-records"
            style={{ color: "var(--farm-error)", fontSize: "1.5rem" }}
          >
            {text.resetTitle}
          </h2>
          <p style={{ marginTop: 8, color: "rgba(28, 42, 35, 0.72)" }}>
            {text.resetDescription}
          </p>
          {!showResetConfirmation ? (
            <button
              type="button"
              className="button"
              style={{ marginTop: 16, background: "rgba(182,70,46,0.08)", color: "var(--farm-error)" }}
              onClick={() => setShowResetConfirmation(true)}
              disabled={resettingRecords || saving || exporting}
            >
              {text.deleteAllRecords}
            </button>
          ) : (
            <div className="danger-confirmation" style={{ marginTop: 16 }}>
              <p id="reset-confirmation-description">
                {text.confirmReset}
              </p>
              <div className="field">
                <label htmlFor="reset-confirmation">{text.confirmation}</label>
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
                  {resettingRecords ? text.deletingRecords : text.confirmPermanentDeletion}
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
                  {text.cancel}
    </button>
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
