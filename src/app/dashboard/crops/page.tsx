"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { DashboardNavigation } from "@/components/dashboard-navigation";
import { useLocale } from "@/components/locale-provider";
import { FarmImage } from "@/components/farm-image";
import { createClient } from "@/utils/supabase/client";

const popularCrops = [
  "Rice",
  "Maize",
  "Wheat",
  "Millet",
  "Barley",
  "Buckwheat",
  "Potato",
  "Tomato",
  "Onion",
  "Cauliflower",
  "Cabbage",
  "Mustard",
  "Lentil",
  "Chickpea",
  "Soybean",
  "Tea",
  "Coffee",
  "Ginger",
  "Garlic",
  "Chilli",
] as const;

type CropLocale = "en" | "ne";

const cropCopy = {
  en: {
    backToDashboard: "← Back to dashboard",
    farmManagement: "Farm management",
    pageTitle: "My Crops",
    addCrop: "+ Add Crop",
    editCrop: "Edit crop",
    addCropHeading: "Add a crop",
    crop: "Crop",
    chooseCrop: "Choose a crop",
    otherCrop: "Other crop",
    customCropName: "Custom crop name",
    enterCropName: "Enter crop name",
    variety: "Variety",
    status: "Status",
    planned: "Planned",
    growing: "Growing",
    ready: "Ready",
    harvested: "Harvested",
    completed: "Completed",
    plantingDate: "Planting date",
    expectedHarvest: "Expected harvest",
    notes: "Notes",
    savingCrop: "Saving crop...",
    addingCrop: "Adding crop...",
    saveChanges: "Save changes",
    cancel: "Cancel",
    cropList: "Crop list",
    loadingCrops: "Loading your crop records...",
    retryLoading: "Retry loading crops",
    emptyTitle: "No crops yet",
    emptyDescription: "Add your first crop to start tracking the season.",
    emptyImageAlt: "An open field ready for the next crop",
    cropImageAlt: (name: string) => `${name} growing in a field`,
    planted: "Planted",
    notesLabel: "Notes",
    edit: "Edit",
    delete: "Delete",
    loadError: "We couldn't load your crops. Please try again.",
    requiredName: "Crop name is required.",
    cropNameLength: "Crop name must be 100 characters or fewer.",
    varietyLength: "Variety must be 80 characters or fewer.",
    notesLength: "Notes must be 500 characters or fewer.",
    invalidDate: "Please use valid dates in YYYY-MM-DD format.",
    harvestBeforePlanting:
      "Expected harvest date cannot be before the planting date.",
    sessionExpired: "Your session has expired. Please sign in again.",
    saveError: "We couldn't save your crop. Please try again.",
    updateSuccess: "Crop updated successfully.",
    addSuccess: "Crop added successfully.",
    deleteConfirmation: (name: string) =>
      `Delete ${name} and its linked expenses, harvests, and sales? This cannot be undone.`,
    deleteSuccess: "Crop deleted.",
    deleteError: "We couldn't delete that crop.",
    categories: {
      Rice: "Rice",
      Maize: "Maize",
      Wheat: "Wheat",
      Millet: "Millet",
      Barley: "Barley",
      Buckwheat: "Buckwheat",
      Potato: "Potato",
      Tomato: "Tomato",
      Onion: "Onion",
      Cauliflower: "Cauliflower",
      Cabbage: "Cabbage",
      Mustard: "Mustard",
      Lentil: "Lentil",
      Chickpea: "Chickpea",
      Soybean: "Soybean",
      Tea: "Tea",
      Coffee: "Coffee",
      Ginger: "Ginger",
      Garlic: "Garlic",
      Chilli: "Chilli",
    },
  },
  ne: {
    backToDashboard: "← ड्यासबोर्डमा फर्कनुहोस्",
    farmManagement: "खेतबारी व्यवस्थापन",
    pageTitle: "मेरा बाली",
    addCrop: "+ बाली थप्नुहोस्",
    editCrop: "बाली सच्याउनुहोस्",
    addCropHeading: "बाली थप्नुहोस्",
    crop: "बाली",
    chooseCrop: "बाली छान्नुहोस्",
    otherCrop: "अन्य बाली",
    customCropName: "आफ्नो बालीको नाम",
    enterCropName: "बालीको नाम लेख्नुहोस्",
    variety: "जात",
    status: "अवस्था",
    planned: "योजना गरिएको",
    growing: "बढ्दै गरेको",
    ready: "तयार",
    harvested: "भित्र्याइएको",
    completed: "सम्पन्न",
    plantingDate: "रोप्ने मिति",
    expectedHarvest: "भित्र्याउने अनुमानित मिति",
    notes: "टिपोट",
    savingCrop: "बाली सुरक्षित हुँदैछ...",
    addingCrop: "बाली थपिँदैछ...",
    saveChanges: "परिवर्तन सुरक्षित गर्नुहोस्",
    cancel: "रद्द गर्नुहोस्",
    cropList: "बालीको सूची",
    loadingCrops: "बालीका अभिलेख लोड हुँदैछन्...",
    retryLoading: "बाली फेरि लोड गर्नुहोस्",
    emptyTitle: "अहिलेसम्म बाली थपिएको छैन",
    emptyDescription: "यो मौसमको योजना बनाउन पहिलो बाली थप्नुहोस्।",
    emptyImageAlt: "अर्को बाली लगाउन तयार खुला खेत",
    cropImageAlt: (name: string) => `खेतमा हुर्किरहेको ${name}`,
    planted: "रोपिएको",
    notesLabel: "टिपोट",
    edit: "सम्पादन",
    delete: "मेटाउनुहोस्",
    loadError: "बाली लोड गर्न सकिएन। कृपया फेरि प्रयास गर्नुहोस्।",
    requiredName: "बालीको नाम आवश्यक छ।",
    cropNameLength: "बालीको नाम १०० अक्षरभन्दा लामो हुनु हुँदैन।",
    varietyLength: "बालीको जात ८० अक्षरभन्दा लामो हुनु हुँदैन।",
    notesLength: "टिपोट ५०० अक्षरभन्दा लामो हुनु हुँदैन।",
    invalidDate: "मिति YYYY-MM-DD ढाँचामा लेख्नुहोस्।",
    harvestBeforePlanting: "भित्र्याउने मिति रोप्ने मितिभन्दा अघिको हुन मिल्दैन।",
    sessionExpired: "तपाईंको सत्र सकिएको छ। कृपया फेरि साइन इन गर्नुहोस्।",
    saveError: "बाली सुरक्षित गर्न सकिएन। कृपया फेरि प्रयास गर्नुहोस्।",
    updateSuccess: "बाली सफलतापूर्वक अद्यावधिक भयो।",
    addSuccess: "बाली सफलतापूर्वक थपियो।",
    deleteConfirmation: (name: string) =>
      `${name} र यससँग जोडिएका खर्च, भित्र्याइ तथा बिक्री मेटाउने हो? यो कार्य फिर्ता गर्न सकिँदैन।`,
    deleteSuccess: "बाली मेटाइयो।",
    deleteError: "बाली मेटाउन सकिएन।",
    categories: {
      Rice: "धान",
      Maize: "मकै",
      Wheat: "गहुँ",
      Millet: "कोदो",
      Barley: "जौ",
      Buckwheat: "फापर",
      Potato: "आलु",
      Tomato: "गोलभेँडा",
      Onion: "प्याज",
      Cauliflower: "काउली",
      Cabbage: "बन्दा",
      Mustard: "तोरी",
      Lentil: "मसुरो",
      Chickpea: "चना",
      Soybean: "भटमास",
      Tea: "चिया",
      Coffee: "कफी",
      Ginger: "अदुवा",
      Garlic: "लसुन",
      Chilli: "खुर्सानी",
    },
  },
} as const;

const cropImages: Record<string, string> = {
  rice: "/rice.jpg",
  maize: "/maize.jpg",
  corn: "/maize.jpg",
  wheat: "/wheat.jpg",
  mustard: "/mustard.jpg",
  potato: "/potato.jpg",
  cauliflower: "/cauliflower.jpg",
  millet: "/millet.jpg",
  barley: "/barley.jpg",
  buckwheat: "/buckwheat.jpg",
  tomato: "/tomato.jpg",
  onion: "/onion.jpg",
  cabbage: "/cabbage.jpg",
  lentil: "/lentil.jpg",
  chickpea: "/chickpea.jpg",
  soybean: "/soybean.jpg",
  tea: "/tea.jpg",
  coffee: "/coffee.jpg",
  ginger: "/ginger.jpg",
  garlic: "/garlic.jpg",
  chilli: "/chilli.jpg",
};

function getCropImage(name: string) {
  return cropImages[name.trim().toLowerCase()] ?? "/farm-empty.jpg";
}

function getCropNameLabel(name: string, locale: CropLocale) {
  const knownCrop = popularCrops.find(
    (crop) => crop.toLowerCase() === name.trim().toLowerCase(),
  );

  return knownCrop ? cropCopy[locale].categories[knownCrop] : name;
}

function getCropStatusLabel(status: string, locale: CropLocale) {
  const copy = cropCopy[locale];
  const statusLabels: Record<string, string> = {
    planned: copy.planned,
    growing: copy.growing,
    ready: copy.ready,
    harvested: copy.harvested,
    completed: copy.completed,
  };

  return statusLabels[status] ?? status;
}

function formatCropDate(value: string, locale: CropLocale) {
  if (locale === "en") return value;

  return new Date(`${value}T12:00:00`).toLocaleDateString("ne-NP", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

type CropRecord = {
  id: string;
  user_id: string;
  name: string;
  variety: string | null;
  status: string;
  planting_date: string | null;
  expected_harvest_date: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

const baseForm = {
  name: "",
  variety: "",
  status: "planned",
  planting_date: "",
  expected_harvest_date: "",
  notes: "",
};

export default function CropsPage() {
  const { locale } = useLocale();
  const copy = cropCopy[locale];
  const supabase = useMemo(() => createClient(), []);
  const [crops, setCrops] = useState<CropRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(baseForm);
  const [customCropSelected, setCustomCropSelected] = useState(false);
  const selectedCrop = popularCrops.find(
    (crop) => crop.toLowerCase() === form.name.trim().toLowerCase(),
  );
  const isCustomCrop =
    customCropSelected || (Boolean(form.name) && !selectedCrop);

  const loadCrops = useCallback(async () => {
    try {
      setLoading(true);
      setLoadFailed(false);
      setError("");
      const [
        { data, error: cropsError },
        { data: harvests, error: harvestsError },
      ] = await Promise.all([
        supabase
          .from("crops")
          .select("id, user_id, name, variety, status, planting_date, expected_harvest_date, notes, created_at, updated_at")
          .order("created_at", { ascending: false }),
        supabase.from("harvests").select("crop_id"),
      ]);

      if (cropsError) throw cropsError;
      if (harvestsError) throw harvestsError;

      const harvestedCropIds = new Set(
        (harvests ?? []).map((harvest) => harvest.crop_id),
      );
      setCrops(
        (data ?? []).map((crop) => ({
          ...crop,
          status:
            harvestedCropIds.has(crop.id) && crop.status !== "completed"
              ? "harvested"
              : crop.status,
        })),
      );
    } catch (loadError) {
      console.error("Failed to load crops", loadError);
      setLoadFailed(true);
      setError(copy.loadError);
    } finally {
      setLoading(false);
    }
  }, [copy.loadError, supabase]);

  useEffect(() => {
    const handle = setTimeout(() => {
      void loadCrops();
    }, 0);

    return () => clearTimeout(handle);
  }, [loadCrops]);

  function resetForm() {
    setForm(baseForm);
    setCustomCropSelected(false);
    setEditingId(null);
  }

  function updateField(field: keyof typeof baseForm, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function validateForm() {
    if (!form.name.trim()) {
      throw new Error(copy.requiredName);
    }
    if (form.name.trim().length > 100) {
      throw new Error(copy.cropNameLength);
    }
    if (form.variety.trim().length > 80) {
      throw new Error(copy.varietyLength);
    }
    if (form.notes.trim().length > 500) {
      throw new Error(copy.notesLength);
    }

    const dateFields = [form.planting_date, form.expected_harvest_date].filter(Boolean);
    for (const value of dateFields) {
      if (value && Number.isNaN(Date.parse(value))) {
        throw new Error(copy.invalidDate);
      }
    }

    if (form.planting_date && form.expected_harvest_date) {
      const plantingDate = new Date(form.planting_date);
      const harvestDate = new Date(form.expected_harvest_date);
      if (harvestDate < plantingDate) {
        throw new Error(copy.harvestBeforePlanting);
      }
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");

    try {
      validateForm();
    } catch (validationError) {
      setError(
        validationError instanceof Error
          ? validationError.message
          : copy.saveError,
      );
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        variety: form.variety.trim() || null,
        status: form.status,
        planting_date: form.planting_date || null,
        expected_harvest_date: form.expected_harvest_date || null,
        notes: form.notes.trim() || null,
      };

      if (editingId) {
        const { error: updateError } = await supabase.from("crops").update(payload).eq("id", editingId);
        if (updateError) throw updateError;
        setSuccess(copy.updateSuccess);
      } else {
        const { data: authData, error: authError } = await supabase.auth.getUser();
        if (authError) throw authError;
        if (!authData.user) throw new Error(copy.sessionExpired);

        const { error: insertError } = await supabase.from("crops").insert({
          ...payload,
          user_id: authData.user.id,
        });
        if (insertError) throw insertError;
        setSuccess(copy.addSuccess);
      }

      resetForm();
      await loadCrops();
    } catch (submitError) {
      console.error("Failed to save crop", submitError);
      setError(
        submitError instanceof Error && submitError.message === copy.sessionExpired
          ? copy.sessionExpired
          : `${copy.saveError} ${
              submitError instanceof Error ? submitError.message : ""
            }`,
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(crop: CropRecord) {
    const confirmed = window.confirm(
      copy.deleteConfirmation(getCropNameLabel(crop.name, locale)),
    );
    if (!confirmed) return;

    setError("");
    setSuccess("");
    try {
      const { error: deleteError } = await supabase.from("crops").delete().eq("id", crop.id);
      if (deleteError) throw deleteError;
      setSuccess(copy.deleteSuccess);
      if (editingId === crop.id) resetForm();
      await loadCrops();
    } catch (deleteError) {
      console.error("Failed to delete crop", deleteError);
      setError(
        deleteError instanceof Error
          ? `${copy.deleteError} ${deleteError.message}`
          : copy.deleteError,
      );
    }
  }

  function startEdit(crop: CropRecord) {
    setEditingId(crop.id);
    setCustomCropSelected(
      !popularCrops.some(
        (popularCrop) =>
          popularCrop.toLowerCase() === crop.name.trim().toLowerCase(),
      ),
    );
    setForm({
      name: crop.name,
      variety: crop.variety ?? "",
      status: crop.status,
      planting_date: crop.planting_date ?? "",
      expected_harvest_date: crop.expected_harvest_date ?? "",
      notes: crop.notes ?? "",
    });
    setError("");
    setSuccess("");
  }

  return (
    <div className="page-shell" lang={locale}>
      <DashboardNavigation activePath="/dashboard/crops" />

      <main className="page-width dashboard-main">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
          <div>
            <Link href="/dashboard" className="text-link text-sm">{copy.backToDashboard}</Link>
            <p className="eyebrow" style={{ marginTop: 10 }}>{copy.farmManagement}</p>
            <h1 style={{ fontSize: "clamp(2.2rem, 4vw, 3rem)", color: "var(--farm-green-deep)" }}>{copy.pageTitle}</h1>
          </div>
          <button type="button" className="button button-primary" onClick={() => { resetForm(); document.getElementById("crop-form")?.scrollIntoView({ behavior: "smooth", block: "start" }); }}>
            {copy.addCrop}
          </button>
        </div>

        {error && <p className="form-message error" role="alert" style={{ marginTop: 16 }}>{error}</p>}
        {success && <p className="form-message success" role="status" style={{ marginTop: 16 }}>{success}</p>}

        <div className="dashboard-grid" style={{ marginTop: 22, gridTemplateColumns: "minmax(0, 1.1fr) minmax(0, 0.9fr)" }}>
          <section className="dashboard-card" id="crop-form">
            <h2 style={{ fontSize: "1.6rem", color: "var(--farm-green-deep)" }}>{editingId ? copy.editCrop : copy.addCropHeading}</h2>

            <form className="auth-form" onSubmit={handleSubmit} style={{ marginTop: 20 }}>
              <div className="field">
                <label htmlFor="crop-name">{copy.crop}</label>
                <select
                  id="crop-name"
                  value={isCustomCrop ? "other" : selectedCrop ?? ""}
                  onChange={(event) => {
                    setCustomCropSelected(event.target.value === "other");
                    updateField(
                      "name",
                      event.target.value === "other" ? "" : event.target.value,
                    );
                  }}
                  required
                >
                  <option value="" disabled>
                    {copy.chooseCrop}
                  </option>
                  {popularCrops.map((crop) => (
                    <option key={crop} value={crop}>
                      {copy.categories[crop]}
                    </option>
                  ))}
                  <option value="other">{copy.otherCrop}</option>
                </select>
                {isCustomCrop && (
                  <input
                    aria-label={copy.customCropName}
                    placeholder={copy.enterCropName}
                    value={form.name}
                    onChange={(event) => updateField("name", event.target.value)}
                    required
                    maxLength={100}
                  />
                )}
              </div>

              <div className="field">
                <label htmlFor="crop-variety">{copy.variety}</label>
                <input id="crop-variety" value={form.variety} onChange={(event) => updateField("variety", event.target.value)} maxLength={80} />
              </div>

              <div className="field">
                <label htmlFor="crop-status">{copy.status}</label>
                <select id="crop-status" value={form.status} onChange={(event) => updateField("status", event.target.value)}>
                  <option value="planned">{copy.planned}</option>
                  <option value="growing">{copy.growing}</option>
                  <option value="ready">{copy.ready}</option>
                  <option value="harvested">{copy.harvested}</option>
                  <option value="completed">{copy.completed}</option>
                </select>
              
              </div>

              <div className="form-grid">
                <div className="field">
                  <label htmlFor="planting-date">{copy.plantingDate}</label>
                  <input id="planting-date" type="date" value={form.planting_date} onChange={(event) => updateField("planting_date", event.target.value)} />

                </div>

                <div className="field">
                
                  <label htmlFor="harvest-date">{copy.expectedHarvest}</label>
                
                  <input id="harvest-date" type="date" value={form.expected_harvest_date} onChange={(event) => updateField("expected_harvest_date", event.target.value)} />
                </div>

              </div>

              <div className="field">
                <label htmlFor="crop-notes">{copy.notes}</label>
                <textarea id="crop-notes" value={form.notes} onChange={(event) => updateField("notes", event.target.value)} rows={4} maxLength={500} style={{ width: "100%", borderRadius: 14, border: "1px solid rgba(31,56,43,0.18)", padding: "12px 14px", resize: "vertical" }} />
              </div>

              <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                <button type="submit" className="button button-primary" disabled={saving}>
                  {saving
                    ? editingId
                      ? copy.savingCrop
                      : copy.addingCrop
                    : editingId
                      ? copy.saveChanges
                      : copy.addCropHeading}
                </button>
                {(editingId || form.name || form.variety || form.notes || form.planting_date || form.expected_harvest_date) && (
                  <button type="button" className="button button-secondary" onClick={resetForm} disabled={saving}>
                    {copy.cancel}
                  </button>
                )}
             
              </div>
            
            </form>
          
          </section>

          <section className="dashboard-card">
            <h2 style={{ fontSize: "1.6rem", color: "var(--farm-green-deep)" }}>{copy.cropList}</h2>

            {loading ? (
              <p className="form-message success" style={{ marginTop: 18 }}>{copy.loadingCrops}</p>
            ) : loadFailed ? (
              <button type="button" className="button button-secondary" style={{ marginTop: 18 }} onClick={() => void loadCrops()}>
                {copy.retryLoading}
              </button>
            ) : crops.length === 0 ? (
              <div className="empty-state" style={{ marginTop: 18 }}>
                <FarmImage
                  src="/farm-empty.jpg"
                  alt={copy.emptyImageAlt}
                  sizes="(max-width: 640px) 90vw, 340px"
                  className="empty-state-photo"
                />
                <h3>{copy.emptyTitle}</h3>
                <p style={{ color: "rgba(28, 42, 35, 0.7)" }}>{copy.emptyDescription}</p>
              </div>
            ) : (
              <div style={{ display: "grid", gap: 14, marginTop: 18 }}>
                {crops.map((crop) => (
                  <article key={crop.id} className="task-item" style={{ alignItems: "flex-start", padding: 12 }}>
                    <FarmImage
                      src={getCropImage(crop.name)}
                      alt={copy.cropImageAlt(getCropNameLabel(crop.name, locale))}
                      sizes="88px"
                      className="crop-record-photo"
                    />


                    <div style={{ flex: 1 }}>
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
                        <strong>{getCropNameLabel(crop.name, locale)}</strong>
                        <span className="tag" style={{ textTransform: "capitalize" }}>{getCropStatusLabel(crop.status, locale)}</span>
                      </div>

                      {crop.variety ? <p style={{ color: "rgba(28, 42, 35, 0.72)", marginTop: 4 }}>{crop.variety}</p> : null}

                      <div style={{ display: "grid", gap: 4, marginTop: 8, color: "rgba(28, 42, 35, 0.7)", fontSize: "0.92rem" }}>
                        {crop.planting_date ? <span>{copy.planted}: {formatCropDate(crop.planting_date, locale)}</span> : null}
                        {crop.expected_harvest_date ? <span>{copy.expectedHarvest}: {formatCropDate(crop.expected_harvest_date, locale)}</span> : null}
                        {crop.notes ? <span>{copy.notesLabel}: {crop.notes}</span> : null}
                      </div>
                    </div>

                    <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginLeft: 12 }}>
                      <button type="button" className="button button-secondary button-small" onClick={() => startEdit(crop)}>
                        {copy.edit}
                      </button>
                      <button type="button" className="button button-small" style={{ background: "rgba(182,70,46,0.08)", color: "var(--farm-error)" }} onClick={() => void handleDelete(crop)}>
                        {copy.delete}
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
