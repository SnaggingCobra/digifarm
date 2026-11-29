"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { DashboardNavigation } from "@/components/dashboard-navigation";
import { createClient } from "@/utils/supabase/client";
const units = [ 
    "kg",
    "quintal",
    "ton",
    "gram",
    "crate",
    "piece",
    "bag",

] as const;

type HarvestUnit = (typeof units)[number];
type HarvestLocale = "en" | "ne";

const harvestCopy = {
  en: {
    pageEyebrow: "FARM MANAGEMENT",
    pageTitle: "Harvest & Revenue Manager",
    pageDescription:
      "Track your harvests, record sales, and keep an eye on your farm's earnings.",
    loading: "Loading your harvest records...",
    loadError: "We couldn't load your harvest records. Please refresh the page.",
    totalHarvest: "Total Harvest",
    harvestEvents: "Recorded Harvest Events",
    salesTransactions: "Sales Transactions",
    salesRecorded: "Individual Sales Recorded",
    totalRevenue: "Total Revenue",
    allSalesRevenue: "Revenue from all recorded sales",
    thisMonth: "This Month",
    monthlyRevenue: "Revenue earned this month",
    harvestRecord: "Harvest Record",
    editHarvest: "Edit Harvest",
    recordHarvest: "Record a Harvest",
    harvestDescription: "Add details about the crops you have harvested.",
    crop: "Crop",
    selectCrop: "Select a crop",
    harvestDate: "Harvest Date",
    quantity: "Quantity",
    unit: "Unit",
    notesOptional: "Notes (Optional)",
    harvestNotesPlaceholder: "Harvest quality, field details, etc.",
    saving: "Saving...",
    updateHarvest: "Update Harvest",
    saveHarvest: "Save Harvest",
    cancel: "Cancel",
    cropRequiredPrompt: "Add a crop before recording a harvest.",
    addCrop: "Add a crop",
    salesRecord: "SALES RECORD",
    recordSale: "Record a Sale",
    saleDescription: "Record how much you sold, the price, and who bought it.",
    harvest: "Harvest",
    selectHarvest: "Select a harvest",
    unknownCrop: "Unknown crop",
    remaining: "remaining",
    saleDate: "Sale Date",
    quantitySold: "Quantity Sold",
    pricePerUnit: "Price per Unit (Rs.)",
    buyerOptional: "Buyer (Optional)",
    buyerPlaceholder: "e.g. Local market",
    saleNotesPlaceholder: "Payment details, quality, etc.",
    saveSale: "Save Sale",
    harvestRequiredForSale: "Record a harvest before adding a sale.",
    farmRecords: "Your Farm Records",
    harvestHistory: "Harvest History",
    harvestHistoryDescription: "View and manage all your recorded harvests.",
    records: (count: number) => `${count} record${count === 1 ? "" : "s"}`,
    searchHarvest: "Search harvests",
    searchPlaceholder: "Search by crop, variety, or notes",
    noHarvests: "No harvests recorded yet. Add your first harvest above.",
    noMatchingHarvests: "No harvests match your search.",
    variety: "Variety",
    harvested: "Harvested",
    sold: "Sold",
    remainingQuantity: "Remaining",
    revenue: "Revenue",
    saleTransactionCount: (count: number) =>
      `${count} sale transaction${count === 1 ? "" : "s"}`,
    recordSaleAction: "Record Sale",
    edit: "Edit",
    delete: "Delete",
    revenueRecords: "Revenue Records",
    salesHistory: "Sales History",
    salesHistoryDescription: "Review each sale and the money earned.",
    transactions: (count: number) =>
      `${count} transaction${count === 1 ? "" : "s"}`,
    noSales: "No sales recorded yet. Record your first sale above.",
    harvestDateLabel: "Harvest date",
    unknown: "Unknown",
    deleteSale: "Delete Sale",
    buyer: "Buyer",
    notSpecified: "Not specified",
    cropRequired: "Please select a crop.",
    validCropRequired: "Please select a valid crop.",
    positiveHarvestQuantity: "Enter a harvest quantity greater than zero.",
    harvestBelowSold: (quantity: string, unit: string) =>
      `Harvest quantity cannot be less than the ${quantity} ${unit} already sold.`,
    validHarvestDate: "Please select a valid harvest date.",
    futureHarvestDate: "Harvest date cannot be in the future.",
    signInAgain: "Please sign in again.",
    harvestUpdated: "Harvest updated successfully.",
    harvestSaved: "Harvest recorded successfully.",
    harvestSaveError: "We couldn't save the harvest.",
    validHarvestRequired: "Please select a valid harvest.",
    positiveSaleQuantity: "Enter a sale quantity greater than zero.",
    positiveSalePrice: "Enter a selling price greater than zero.",
    validSaleDate: "Please select a valid sale date.",
    futureSaleDate: "Sale date cannot be in the future.",
    insufficientHarvest: (quantity: string, unit: string) =>
      `Only ${quantity} ${unit} remaining for this harvest.`,
    availableHarvestConflict:
      "The selected harvest quantity is no longer available. Reload the records and try again.",
    saleSaved: "Sale recorded successfully.",
    saleSaveError: "We couldn't save the sale. Please try again.",
    deleteHarvestConfirmation: (quantity: string, unit: string) =>
      `Delete this harvest of ${quantity} ${unit}? This cannot be undone.`,
    harvestDeleted: "Harvest deleted successfully.",
    harvestDeleteError:
      "We couldn't delete this harvest. It may have sales linked to it.",
    deleteSaleConfirmation:
      "Delete this sale? Its quantity will be added back to the remaining harvest.",
    saleDeleted: "Sale transaction deleted successfully.",
    saleDeleteError: "We couldn't delete this sale transaction.",
    tryAgain: "Please try again.",
    unitNames: {
      kg: "Kg",
      quintal: "Quintal",
      ton: "Ton",
      gram: "Gram",
      crate: "Crate",
      piece: "Piece",
      bag: "Bag",
    },
    cropNames: {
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
    pageEyebrow: "खेतबारी व्यवस्थापन",
    pageTitle: "बाली भित्र्याइ र आम्दानी",
    pageDescription:
      "भित्र्याएको बाली र बिक्री लेख्नुहोस्, अनि खेतबारीको आम्दानी हेर्नुहोस्।",
    loading: "भित्र्याइका अभिलेख लोड हुँदैछन्...",
    loadError: "भित्र्याइका अभिलेख लोड भएनन्। कृपया पृष्ठ फेरि खोल्नुहोस्।",
    totalHarvest: "जम्मा भित्र्याइ",
    harvestEvents: "भित्र्याइका अभिलेख",
    salesTransactions: "बिक्री कारोबार",
    salesRecorded: "अभिलेख गरिएका बिक्री",
    totalRevenue: "जम्मा आम्दानी",
    allSalesRevenue: "अभिलेख गरिएका सबै बिक्रीको आम्दानी",
    thisMonth: "यो महिना",
    monthlyRevenue: "यो महिनाको आम्दानी",
    harvestRecord: "भित्र्याइको अभिलेख",
    editHarvest: "भित्र्याइ सच्याउनुहोस्",
    recordHarvest: "बाली भित्र्याइ लेख्नुहोस्",
    harvestDescription: "भित्र्याउनुभएको बालीको विवरण थप्नुहोस्।",
    crop: "बाली",
    selectCrop: "बाली छान्नुहोस्",
    harvestDate: "भित्र्याएको मिति",
    quantity: "परिमाण",
    unit: "एकाइ",
    notesOptional: "टिपोट (ऐच्छिक)",
    harvestNotesPlaceholder: "बालीको गुणस्तर, खेतको विवरण आदि।",
    saving: "सुरक्षित हुँदैछ...",
    updateHarvest: "भित्र्याइ अद्यावधिक गर्नुहोस्",
    saveHarvest: "भित्र्याइ सुरक्षित गर्नुहोस्",
    cancel: "रद्द गर्नुहोस्",
    cropRequiredPrompt: "भित्र्याइ लेख्नुअघि बाली थप्नुहोस्।",
    addCrop: "बाली थप्नुहोस्",
    salesRecord: "बिक्री अभिलेख",
    recordSale: "बिक्री लेख्नुहोस्",
    saleDescription: "बेचेको परिमाण, मूल्य र खरिदकर्ताको विवरण लेख्नुहोस्।",
    harvest: "भित्र्याइ",
    selectHarvest: "भित्र्याइ छान्नुहोस्",
    unknownCrop: "अज्ञात बाली",
    remaining: "बाँकी",
    saleDate: "बिक्री मिति",
    quantitySold: "बेचेको परिमाण",
    pricePerUnit: "प्रति एकाइ मूल्य (रु.)",
    buyerOptional: "खरिदकर्ता (ऐच्छिक)",
    buyerPlaceholder: "जस्तै: स्थानीय बजार",
    saleNotesPlaceholder: "भुक्तानी, गुणस्तर आदि।",
    saveSale: "बिक्री सुरक्षित गर्नुहोस्",
    harvestRequiredForSale: "बिक्री थप्नुअघि भित्र्याइको अभिलेख गर्नुहोस्।",
    farmRecords: "तपाईंका खेतबारीका अभिलेख",
    harvestHistory: "भित्र्याइको इतिहास",
    harvestHistoryDescription: "अभिलेख गरिएका सबै भित्र्याइ हेर्नुहोस् र व्यवस्थापन गर्नुहोस्।",
    records: (count: number) =>
      `${new Intl.NumberFormat("ne-NP").format(count)} वटा अभिलेख`,
    searchHarvest: "भित्र्याइ खोज्नुहोस्",
    searchPlaceholder: "बाली, जात वा टिपोटबाट खोज्नुहोस्",
    noHarvests: "अहिलेसम्म भित्र्याइको अभिलेख छैन। माथिबाट पहिलो अभिलेख थप्नुहोस्।",
    noMatchingHarvests: "खोजीसँग मिल्ने भित्र्याइ भेटिएन।",
    variety: "जात",
    harvested: "भित्र्याइएको",
    sold: "बिक्री भएको",
    remainingQuantity: "बाँकी",
    revenue: "आम्दानी",
    saleTransactionCount: (count: number) =>
      `${new Intl.NumberFormat("ne-NP").format(count)} वटा बिक्री कारोबार`,
    recordSaleAction: "बिक्री लेख्नुहोस्",
    edit: "सम्पादन",
    delete: "मेटाउनुहोस्",
    revenueRecords: "आम्दानीका अभिलेख",
    salesHistory: "बिक्रीको इतिहास",
    salesHistoryDescription: "हरेक बिक्री र त्यसबाट भएको आम्दानी हेर्नुहोस्।",
    transactions: (count: number) =>
      `${new Intl.NumberFormat("ne-NP").format(count)} वटा कारोबार`,
    noSales: "अहिलेसम्म बिक्रीको अभिलेख छैन। माथिबाट पहिलो बिक्री लेख्नुहोस्।",
    harvestDateLabel: "भित्र्याएको मिति",
    unknown: "अज्ञात",
    deleteSale: "बिक्री मेटाउनुहोस्",
    buyer: "खरिदकर्ता",
    notSpecified: "खुलाइएको छैन",
    cropRequired: "कृपया बाली छान्नुहोस्।",
    validCropRequired: "कृपया सही बाली छान्नुहोस्।",
    positiveHarvestQuantity: "शून्यभन्दा बढी भित्र्याएको परिमाण लेख्नुहोस्।",
    harvestBelowSold: (quantity: string, unit: string) =>
      `पहिले नै बिक्री भएको ${quantity} ${unit} भन्दा कम परिमाण राख्न मिल्दैन।`,
    validHarvestDate: "कृपया भित्र्याएको सही मिति छान्नुहोस्।",
    futureHarvestDate: "भित्र्याएको मिति भविष्यको हुन मिल्दैन।",
    signInAgain: "कृपया फेरि साइन इन गर्नुहोस्।",
    harvestUpdated: "भित्र्याइको विवरण अद्यावधिक भयो।",
    harvestSaved: "भित्र्याइको विवरण सुरक्षित भयो।",
    harvestSaveError: "भित्र्याइको विवरण सुरक्षित गर्न सकिएन।",
    validHarvestRequired: "कृपया सही भित्र्याइ छान्नुहोस्।",
    positiveSaleQuantity: "शून्यभन्दा बढी बिक्री परिमाण लेख्नुहोस्।",
    positiveSalePrice: "शून्यभन्दा बढी बिक्री मूल्य लेख्नुहोस्।",
    validSaleDate: "कृपया बिक्रीको सही मिति छान्नुहोस्।",
    futureSaleDate: "बिक्री मिति भविष्यको हुन मिल्दैन।",
    insufficientHarvest: (quantity: string, unit: string) =>
      `यो भित्र्याइमा ${quantity} ${unit} मात्र बाँकी छ।`,
    availableHarvestConflict:
      "यो भित्र्याइमा मागिएको परिमाण उपलब्ध छैन। अभिलेख फेरि लोड गरेर प्रयास गर्नुहोस्।",
    saleSaved: "बिक्रीको विवरण सुरक्षित भयो।",
    saleSaveError: "बिक्रीको विवरण सुरक्षित गर्न सकिएन। कृपया फेरि प्रयास गर्नुहोस्।",
    deleteHarvestConfirmation: (quantity: string, unit: string) =>
      `${quantity} ${unit} को यो भित्र्याइ मेटाउने हो? यो कार्य फिर्ता गर्न सकिँदैन।`,
    harvestDeleted: "भित्र्याइको अभिलेख मेटाइयो।",
    harvestDeleteError:
      "भित्र्याइ मेटाउन सकिएन। यससँग बिक्रीका अभिलेख जोडिएका हुन सक्छन्।",
    deleteSaleConfirmation:
      "यो बिक्री मेटाउने हो? यसको परिमाण बाँकी भित्र्याइमा फेरि जोडिनेछ।",
    saleDeleted: "बिक्री कारोबार मेटाइयो।",
    saleDeleteError: "बिक्री कारोबार मेटाउन सकिएन।",
    tryAgain: "कृपया फेरि प्रयास गर्नुहोस्।",
    unitNames: {
      kg: "किलोग्राम",
      quintal: "क्विन्टल",
      ton: "टन",
      gram: "ग्राम",
      crate: "क्रेट",
      piece: "वटा",
      bag: "बोरा",
    },
    cropNames: {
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

type CropOption = {
    id: string;
    name: string;
    variety: string | null;

};

type HarvestRecord = {
  id: string;
  user_id: string;
  crop_id: string;
  harvest_date: string;
  quantity: number | string;
  unit: HarvestUnit;
  notes: string | null;
  created_at: string;
};

type HarvestForm = {
    crop_id: string;
    harvest_date: string;
    quantity: string;
    unit: HarvestUnit;
    notes: string;

};

type SaleRecord = {
  id: string;
  user_id: string;
  harvest_id: string;
  sale_date: string;
  quantity: number | string;
  unit_price: number | string;
  buyer: string | null;
  notes: string | null;
  created_at: string;
};

type SaleForm = {
  harvest_id: string;
  sale_date: string;
  quantity: string;
  unit_price: string;
  buyer: string;
  notes: string;
};



function getToday() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;

}
function emptyHarvestForm(): HarvestForm {
    return {
        crop_id: "",
        harvest_date: getToday(),
        quantity: "",
        unit: "kg",
        notes: "",
    };
}

function emptySaleForm(): SaleForm {
    return {
        harvest_id: "",
        sale_date: getToday(),
        quantity: "",
        unit_price: "",
        buyer: "",
        notes: "",
    };

}

function getHarvestLocale(): HarvestLocale {
  return "en";
}

function formatMoney(amount: number, locale: HarvestLocale) {
  const isNepali = locale === "ne";
  return `${isNepali ? "रु." : "Rs."} ${new Intl.NumberFormat(
    isNepali ? "ne-NP" : "en-NP",
    {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    },
  ).format(amount)}`;
}

function formatNumber(amount: number, locale: HarvestLocale) {
  return amount.toLocaleString(locale === "ne" ? "ne-NP" : "en-NP");
}

function formatDate(date: string, locale: HarvestLocale) {
  return new Date(`${date}T12:00:00`).toLocaleDateString(
    locale === "ne" ? "ne-NP" : "en-NP",
    {
      year: "numeric",
      month: "short",
      day: "numeric",
    },
  );
}

function translateCropName(name: string, locale: HarvestLocale) {
  const translatedEntry = Object.entries(harvestCopy.ne.cropNames).find(
    ([cropName]) => cropName.toLowerCase() === name.trim().toLowerCase(),
  );
  const translated = translatedEntry?.[1];
  return locale === "ne" ? translated ?? name : name;
}

export default function HarvestsPage() {
  const locale = getHarvestLocale();
  const copy = harvestCopy[locale];
  const supabase = useMemo(() => createClient(), []);

  // Database record
  const [harvests, setHarvests] = useState<HarvestRecord[]>([]);
  const [sales, setSales] = useState<SaleRecord[]>([]);
  const [crops, setCrops] = useState<CropOption[]>([]);

  // Form state
  const [harvestForm, setHarvestForm] =
    useState<HarvestForm>(emptyHarvestForm);

  const [saleForm, setSaleForm] =
    useState<SaleForm>(emptySaleForm);

  // Editing state
  const [editingHarvestId, setEditingHarvestId] =
    useState<string | null>(null);

  // UI states
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);

  // Message
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Search
  const [search, setSearch] = useState("");

    // Load harvests, sales, and crops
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

      // Fetch all three user-scoped lists together.
      const [harvestResult, salesResult, cropResult] =
        await Promise.all([
          supabase
            .from("harvests")
            .select(
              "id, user_id, crop_id, harvest_date, quantity, unit, notes, created_at",
            )
            .eq("user_id", authData.user.id)
            .order("harvest_date", { ascending: false }),

          supabase
            .from("sales")
            .select(
              "id, user_id, harvest_id, sale_date, quantity, unit_price, buyer, notes, created_at",
            )
            .eq("user_id", authData.user.id)
            .order("sale_date", { ascending: false }),

          supabase
            .from("crops")
            .select("id, name, variety")
            .eq("user_id", authData.user.id)
            .order("name", { ascending: true }),
        ]);

      if (harvestResult.error) throw harvestResult.error;
      if (salesResult.error) throw salesResult.error;
      if (cropResult.error) throw cropResult.error;

      setHarvests((harvestResult.data ?? []) as HarvestRecord[]);
      setSales((salesResult.data ?? []) as SaleRecord[]);
      setCrops((cropResult.data ?? []) as CropOption[]);
    } catch (loadError) {
      console.error("Failed to load harvest data:", loadError);
      setLoadFailed(true);
      setError(copy.loadError);
    } finally {
      setLoading(false);
    }
  }, [copy.loadError, supabase]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadData();
    }, 0);

    return () => clearTimeout(timer);
  }, [loadData]);

    // Calculate total revenue from all sales
  const totalRevenue = sales.reduce(
    (total, sale) =>
      total + Number(sale.quantity) * Number(sale.unit_price),
    0,
  );

  // Calculate revenue for the current month
  const currentMonth = getToday().slice(0, 7);

  const monthlyRevenue = sales.reduce(
    (total, sale) =>
      sale.sale_date.slice(0, 7) === currentMonth
        ? total + Number(sale.quantity) * Number(sale.unit_price)
        : total,
    0,
  );

  // Calculate sold and remaining quantities for one harvest
  function getHarvestTotals(harvest: HarvestRecord) {
    const harvestSales = sales.filter(
      (sale) => sale.harvest_id === harvest.id,
    );

    const soldQuantity = harvestSales.reduce(
      (total, sale) => total + Number(sale.quantity),
      0,
    );

    // Never show negative stock if recorded sales exceed the harvest.
    const remainingQuantity = Math.max(
      0,
      Number(harvest.quantity) - soldQuantity,
    );

    const revenue = harvestSales.reduce(
      (total, sale) =>
        total + Number(sale.quantity) * Number(sale.unit_price),
      0,
    );

    return {
      soldQuantity,
      remainingQuantity,
      revenue,
      salesCount: harvestSales.length,
    };
  }

  const filteredHarvests = harvests.filter((harvest) => {
    const crop = crops.find((item) => item.id === harvest.crop_id);

    const searchableText = [
      crop?.name ?? "",
      crop?.variety ?? "",
      harvest.notes ?? "",
      harvest.unit,
    ]
      .join(" ")
      .toLowerCase();

    return searchableText.includes(search.trim().toLowerCase());
  });

  // Update harvest form fields
  function updateHarvestField<Field extends keyof HarvestForm>(
    field: Field,
    value: HarvestForm[Field],
  ) {
    setHarvestForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  // Reset harvest form
  function cancelHarvestEditing() {
    setEditingHarvestId(null);
    setHarvestForm(emptyHarvestForm());
    setError("");
    setSuccess("");
  }

  // Save a harvest record
  async function handleHarvestSubmit(
    event: React.FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (saving) return;

    setError("");
    setSuccess("");

    const quantity = Number(harvestForm.quantity);

    if (!harvestForm.crop_id) {
      setError(copy.cropRequired);
      return;
    }

    if (!crops.some((crop) => crop.id === harvestForm.crop_id)) {
      setError(copy.validCropRequired);
      return;
    }

    if (!Number.isFinite(quantity) || quantity <= 0) {
      setError(copy.positiveHarvestQuantity);
      return;
    }

    if (editingHarvestId) {
      const currentHarvest = harvests.find(
        (harvest) => harvest.id === editingHarvestId,
      );
      if (currentHarvest) {
        const { soldQuantity } = getHarvestTotals(currentHarvest);
        if (quantity < soldQuantity) {
          setError(
            copy.harvestBelowSold(
              formatNumber(soldQuantity, locale),
              copy.unitNames[currentHarvest.unit],
            ),
          );
          return;
        }
      }
    }

    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(harvestForm.harvest_date) ||
      Number.isNaN(Date.parse(harvestForm.harvest_date))
    ) {
      setError(copy.validHarvestDate);
      return;
    }

    if (harvestForm.harvest_date > getToday()) {
      setError(copy.futureHarvestDate);
      return;
    }

    setSaving(true);

    try {
      const { data: authData, error: authError } =
        await supabase.auth.getUser();

      if (authError) throw authError;
      if (!authData.user) throw new Error(copy.signInAgain);

      const payload = {
        user_id: authData.user.id,
        crop_id: harvestForm.crop_id,
        harvest_date: harvestForm.harvest_date,
        quantity,
        unit: harvestForm.unit,
        notes: harvestForm.notes.trim() || null,
      };

      if (editingHarvestId) {
        const { error: updateError } = await supabase
          .from("harvests")
          .update(payload)
          .eq("id", editingHarvestId)
          .eq("user_id", authData.user.id);

        if (updateError) throw updateError;

        setSuccess(copy.harvestUpdated);
      } else {
        const { error: insertError } = await supabase
          .from("harvests")
          .insert(payload);

        if (insertError) throw insertError;

        setSuccess(copy.harvestSaved);
      }

      setEditingHarvestId(null);
      setHarvestForm(emptyHarvestForm());

      await loadData();
    } catch (saveError) {
      console.error("Failed to save harvest:", saveError);
      setError(
        saveError instanceof Error && saveError.message === copy.signInAgain
          ? copy.signInAgain
          : `${copy.harvestSaveError} ${
              saveError instanceof Error
                ? saveError.message
                : copy.tryAgain
            }`,
      );
    } finally {
      setSaving(false);
    }
  }

  // Update sales form fields
  function updateSaleField<Field extends keyof SaleForm>(
    field: Field,
    value: SaleForm[Field],
  ) {
    setSaleForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  // Save an individual sale
  async function handleSaleSubmit(
    event: React.FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (saving) return;

    setError("");
    setSuccess("");

    const quantity = Number(saleForm.quantity);
    const unitPrice = Number(saleForm.unit_price);

    const selectedHarvest = harvests.find(
      (harvest) => harvest.id === saleForm.harvest_id,
    );

    if (!selectedHarvest) {
      setError(copy.validHarvestRequired);
      return;
    }

    if (!Number.isFinite(quantity) || quantity <= 0) {
      setError(copy.positiveSaleQuantity);
      return;
    }

    if (!Number.isFinite(unitPrice) || unitPrice <= 0) {
      setError(copy.positiveSalePrice);
      return;
    }

    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(saleForm.sale_date) ||
      Number.isNaN(Date.parse(saleForm.sale_date))
    ) {
      setError(copy.validSaleDate);
      return;
    }

    if (saleForm.sale_date > getToday()) {
      setError(copy.futureSaleDate);
      return;
    }

    const { remainingQuantity } = getHarvestTotals(selectedHarvest);

    if (quantity > remainingQuantity) {
      setError(
        copy.insufficientHarvest(
          formatNumber(remainingQuantity, locale),
          copy.unitNames[selectedHarvest.unit],
        ),
      );
      return;
    }

    setSaving(true);

    try {
      const { data: authData, error: authError } =
        await supabase.auth.getUser();

      if (authError) throw authError;
      if (!authData.user) throw new Error(copy.signInAgain);

      const payload = {
        user_id: authData.user.id,
        harvest_id: selectedHarvest.id,
        sale_date: saleForm.sale_date,
        quantity,
        unit_price: unitPrice,
        buyer: saleForm.buyer.trim() || null,
        notes: saleForm.notes.trim() || null,
      };

      const { error: insertError } = await supabase
        .from("sales")
        .insert(payload);

      if (insertError) throw insertError;

      setSuccess(copy.saleSaved);
      setSaleForm(emptySaleForm());

      await loadData();
    } catch (saveError) {
      console.error("Failed to save sale:", saveError);
      setError(
        saveError instanceof Error &&
          saveError.message.includes("available harvest")
          ? copy.availableHarvestConflict
          : copy.saleSaveError,
      );
    } finally {
      setSaving(false);
    }
  }

  function startEditingHarvest(harvest: HarvestRecord) {
    setEditingHarvestId(harvest.id);

    setHarvestForm({
      crop_id: harvest.crop_id,
      harvest_date: harvest.harvest_date,
      quantity: String(harvest.quantity),
      unit: harvest.unit,
      notes: harvest.notes ?? "",
    
    });

    setError("");
    setSuccess("");

    window.scrollTo({ top: 0, behavior: "smooth"});
  }

  async function deleteHarvest(harvest: HarvestRecord) {
    const confirmed = window.confirm(
      copy.deleteHarvestConfirmation(
        formatNumber(Number(harvest.quantity), locale),
        copy.unitNames[harvest.unit],
      ),
    );

    if(!confirmed) return;

    setError("");
    setSuccess("");

    try {
      const { data: authData, error: authError} =
      await supabase.auth.getUser();

      if (authError) throw authError;
      if (!authData.user) throw new Error(copy.signInAgain);

      const { error: deleteError } = await supabase
      .from("harvests")
      .delete()
      .eq("id", harvest.id)
      .eq("user_id", authData.user.id);


      if (deleteError) throw deleteError;

      if (editingHarvestId === harvest.id) {
        cancelHarvestEditing();

      }

      setSuccess(copy.harvestDeleted);
      await loadData();

    } catch (deleteError) {
      console.error("failed to delete harvest: ", deleteError );

      setError(
        copy.harvestDeleteError,
      );
    }
  }
  
  async function deleteSale(sale:SaleRecord) {
    const confirmed = window.confirm(
      copy.deleteSaleConfirmation,

    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try{
      const { data: authData, error: authError} =
      await supabase.auth.getUser();

      if (authError) throw authError;
      if (!authData.user) throw new Error(copy.signInAgain);

      const { error: deleteError } =await supabase
      .from("sales")
      .delete()
      .eq("id", sale.id)
      .eq("user_id", authData.user.id);

      if (deleteError) throw deleteError;

      setSuccess(copy.saleDeleted);
      await loadData();

    } catch (deleteError) {
      console.error("failed to delete sale", deleteError);
      setError(copy.saleDeleteError);
      
    }
    
  }

  return (
    <div className="page-shell" lang={locale}>
      <DashboardNavigation activePath="/dashboard/harvests" />

      <main className="dashboard-main page-width">
        <div className="page-heading">
          <div>
            <p className="eyebrow">{copy.pageEyebrow}</p>
            <h1>{copy.pageTitle}</h1>
            <p className="page-description">
              {copy.pageDescription}
            </p>
          </div>
        </div>

        {error && <div className="message message-error">{error}</div>}
        {success && <div className="message message-success">{success}</div>}

        {loading ? (
          <div className="empty-state">{copy.loading}</div>
        ) : loadFailed ? (
          <div className="empty-state">
            {copy.loadError}
          </div>
        ) : (
          <div>
            <section className="dashboard-stats">
              <article className="stat-card">
                <span className="stat-label">{copy.totalHarvest}</span>
                <strong className="stat-value">
                  {formatNumber(harvests.length, locale)}
                </strong>
                <span className="stat-discription">
                  {copy.harvestEvents}
                </span>
              </article>

              <article className="stat-card">
                <span className="stat-label">{copy.salesTransactions}</span>
                <strong className="stat-value">
                  {formatNumber(sales.length, locale)}
                </strong>
                <span className="stat-description">
                  {copy.salesRecorded}
                </span>
              </article>

              <article className="stat-card">
                <span className="stat-label">{copy.totalRevenue}</span>
                <strong className="stat-value">
                  {formatMoney(totalRevenue, locale)}
                </strong>
                <span className="stat-description">
                  {copy.allSalesRevenue}
                </span>
              </article>

              <article className="stat-card">
                <span className="stat-label">{copy.thisMonth}</span>
                <strong className="stat-value">
                  {formatMoney(monthlyRevenue, locale)}
                </strong>
                <span className="stat-description">
                  {copy.monthlyRevenue}
                </span>
              </article>
            </section>

            <section className="dashboard-card">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">{copy.harvestRecord}</p>
                  <h2>
                    {editingHarvestId ? copy.editHarvest : copy.recordHarvest}

                  </h2>
                  <p className="page-description">
                    {copy.harvestDescription}
                  </p>
                </div>
              </div>

              <form className="auth-form" onSubmit={handleHarvestSubmit}>
                <div className="form-grid">
                  <label className="field">
                    <span>{copy.crop}</span>
                    <select 
                    value={harvestForm.crop_id}
                    onChange={(event) => 
                      updateHarvestField("crop_id", event.target.value)
                    }
                    required
                    >
                      <option value="">{copy.selectCrop}</option>
                      {crops.map((crop) => (
                        <option key={crop.id} value={crop.id} >
                          {translateCropName(crop.name, locale)}
                          {crop.variety ? ` - ${crop.variety}` : ""}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="field">
                    <span>{copy.harvestDate}</span>
                    <input type="date" value={harvestForm.harvest_date}
                    max={getToday()}
                    onChange={(event) => updateHarvestField("harvest_date", event.target.value)
                      
                    }
                    required
                    />
                  </label>

                    <label className="field">
                      <span>{copy.quantity}</span>
                      <input type="number"
                      min="0.01"
                      step="0.01"
                      placeholder={locale === "ne" ? "जस्तै: 100" : "eg. 100"}
                      value={harvestForm.quantity}
                      onChange={(event) =>
                        updateHarvestField("quantity", event.target.value)
                      }
                      required
                      />
                    </label>

                    <label className="field">
                    <span>{copy.unit}</span>
                    <select
                      value={harvestForm.unit}
                      onChange={(event) =>
                        updateHarvestField(
                          "unit",
                          event.target.value as HarvestUnit,
                        )
                      }
                    >
                      {units.map((unit) => (
                        <option key={unit} value={unit}>
                          {copy.unitNames[unit]}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="field">
                    <span>{copy.notesOptional}</span>
                    <textarea
                      rows={3}
                      placeholder={copy.harvestNotesPlaceholder}
                      value={harvestForm.notes}
                      onChange={(event) =>
                        updateHarvestField("notes", event.target.value)
                      }
                    />
                  </label>
                </div>

                <div className="form-actions">
                  <button
                    type="submit"
                    className="button button-primary"
                    disabled={saving || crops.length === 0}
                  >
                    {saving
                      ? copy.saving
                      : editingHarvestId
                        ? copy.updateHarvest
                        : copy.saveHarvest}
                  </button>

                  {editingHarvestId && (
                    <button
                      type="button"
                      className="button"
                      onClick={cancelHarvestEditing}
                      disabled={saving}
                    >
                      {copy.cancel}
                    </button>
                  )}
                </div>

                {crops.length === 0 && (
                  <p className="empty-state">
                    {copy.cropRequiredPrompt}{" "}
                    <Link href="/dashboard/crops">{copy.addCrop}</Link>
                  </p>
                )}
                  
              </form>
            </section>

                            <section className="dashboard-card">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">{copy.salesRecord}</p>
                  <h2>{copy.recordSale}</h2>
                  <p className="page-description">
                    {copy.saleDescription}
                  </p>
                </div>
              </div>

              <form className="auth-form" onSubmit={handleSaleSubmit}>
                <div className="form-grid">
                  <label className="field">
                    <span>{copy.harvest}</span>
                    <select
                      value={saleForm.harvest_id}
                      onChange={(event) =>
                        updateSaleField("harvest_id", event.target.value)
                      }
                      required
                    >
                      <option value="">{copy.selectHarvest}</option>
                      {harvests
                        .filter(
                          (harvest) =>
                            getHarvestTotals(harvest).remainingQuantity > 0,
                        )
                        .map((harvest) => {
                          const crop = crops.find(
                            (item) => item.id === harvest.crop_id,
                          );
                          const remaining =
                            getHarvestTotals(harvest).remainingQuantity;

                          return (
                            <option key={harvest.id} value={harvest.id}>
                              {translateCropName(crop?.name ?? copy.unknownCrop, locale)} — {formatNumber(remaining, locale)}{" "}
                              {copy.unitNames[harvest.unit]} {copy.remaining} (
                              {formatDate(harvest.harvest_date, locale)})
                            </option>
                          );
                        })}
                    </select>
                  </label>

                  <label className="field">
                    <span>{copy.saleDate}</span>
                    <input
                      type="date"
                      max={getToday()}
                      value={saleForm.sale_date}
                      onChange={(event) =>
                        updateSaleField("sale_date", event.target.value)
                      }
                      required
                    />
                  </label>

                  <label className="field">
                    <span>{copy.quantitySold}</span>
                    <input
                      type="number"
                      min="0.01"
                      step="0.01"
                      placeholder={locale === "ne" ? "जस्तै: ३०" : "e.g. 30"}
                      value={saleForm.quantity}
                      onChange={(event) =>
                        updateSaleField("quantity", event.target.value)
                      }
                      required
                    />
                  </label>

                  <label className="field">
                    <span>{copy.pricePerUnit}</span>
                    <input
                      type="number"
                      min="0.01"
                      step="0.01"
                      placeholder={locale === "ne" ? "जस्तै: ८०" : "e.g. 80"}
                      value={saleForm.unit_price}
                      onChange={(event) =>
                        updateSaleField("unit_price", event.target.value)
                      }
                      required
                    />
                  </label>

                  <label className="field">
                    <span>{copy.buyerOptional}</span>
                    <input
                      type="text"
                      placeholder={copy.buyerPlaceholder}
                      value={saleForm.buyer}
                      onChange={(event) =>
                        updateSaleField("buyer", event.target.value)
                      }
                    />
                  </label>

                  <label className="field">
                    <span>{copy.notesOptional}</span>
                    <textarea
                      rows={3}
                      placeholder={copy.saleNotesPlaceholder}
                      value={saleForm.notes}
                      onChange={(event) =>
                        updateSaleField("notes", event.target.value)
                      }
                    />
                  </label>
                </div>

                <div className="form-actions">
                  <button
                    type="submit"
                    className="button button-primary"
                    disabled={saving || harvests.length === 0}
                  >
                    {saving ? copy.saving : copy.saveSale}
                  </button>
                </div>

                {harvests.length === 0 && (
                  <p className="empty-state">
                    {copy.harvestRequiredForSale}
                  </p>
                )}
              </form>
            </section>

            <section className="dashboard-card">
              <div className="sectio-heading">
                <div>
                  <p className="eyebrow">{copy.farmRecords}</p>
                  <h2>{copy.harvestHistory}</h2>
                  <p className="page-description">
                    {copy.harvestHistoryDescription}
                  </p>
                </div>

                <span className="tag">
                  {copy.records(harvests.length)}
                </span>

              </div>

              <div className="field">
                <label htmlFor="harvest-search">{copy.searchHarvest}</label>
                <input id="harvest-search" type="search" placeholder={copy.searchPlaceholder}
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                />
                {filteredHarvests.length === 0 ? (
                <div className="empty-state">
                  {harvests.length === 0
                    ? copy.noHarvests
                    : copy.noMatchingHarvests}
                </div>
              ) : (
                <div className="task-list">
                  {filteredHarvests.map((harvest) => {
                    const crop = crops.find(
                      (item) => item.id === harvest.crop_id,
                    );
                    const totals = getHarvestTotals(harvest);

                    return (
                      <article className="task-item" key={harvest.id}>
                        <div className="task-content">
                          <div className="task-heading">
                            <h3>{translateCropName(crop?.name ?? copy.unknownCrop, locale)}</h3>
                            <span className="tag">
                              {formatDate(harvest.harvest_date, locale)}
                            </span>
                          </div>

                          {crop?.variety && (
                            <p className="stat-description">
                              {copy.variety}: {crop.variety}
                            </p>
                          )}

                          <div className="dashboard-stats">
                            <div className="stat-card">
                              <span className="stat-label">{copy.harvested}</span>
                              <strong className="stat-value">
                                {formatNumber(Number(harvest.quantity), locale)}{" "}
                                {copy.unitNames[harvest.unit]}
                              </strong>
                            </div>

                            <div className="stat-card">
                              <span className="stat-label">{copy.sold}</span>
                              <strong className="stat-value">
                                {formatNumber(totals.soldQuantity, locale)}{" "}
                                {copy.unitNames[harvest.unit]}
                              </strong>
                            </div>

                            <div className="stat-card">
                              <span className="stat-label">{copy.remainingQuantity}</span>
                              <strong className="stat-value">
                                {formatNumber(totals.remainingQuantity, locale)}{" "}
                                {copy.unitNames[harvest.unit]}
                              </strong>
                            </div>

                            <div className="stat-card">
                              <span className="stat-label">{copy.revenue}</span>
                              <strong className="stat-value">
                                {formatMoney(totals.revenue, locale)}
                              </strong>
                            </div>
                          </div>

                          <p className="stat-description">
                            {copy.saleTransactionCount(totals.salesCount)}
                          </p>

                          {harvest.notes && (
                            <p className="page-description">
                              {harvest.notes}
                            </p>
                          )}

                          <div className="form-actions">
                            <button
                              type="button"
                              className="button button-primary"
                              onClick={() => {
                                setSaleForm((current) => ({
                                  ...current,
                                  harvest_id: harvest.id,
                                }));
                                window.scrollTo({
                                  top: 0,
                                  behavior: "smooth",
                                });
                              }}
                              disabled={totals.remainingQuantity <= 0}
                            >
                              {copy.recordSaleAction}
                            </button>

                            <button
                              type="button"
                              className="button"
                              onClick={() => startEditingHarvest(harvest)}
                            >
                              {copy.edit}
                            </button>

                            <button
                              type="button"
                              className="button"
                              onClick={() => deleteHarvest(harvest)}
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
              </div>
            </section>

            <section className="dashboard-card">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">{copy.revenueRecords}</p>
                  <h2>{copy.salesHistory}</h2>
                  <p className="page-description">
                    {copy.salesHistoryDescription}
                  </p>
                </div>
                <span className="tag">
                  {copy.transactions(sales.length)}
                </span>
              </div>

              {sales.length === 0 ? (
                <div className="empty-state">
                  {copy.noSales}
                </div>
              ) : (
                <div  className="task-list">
                  {sales.map((sale) => {
                    const harvest = harvests.find(
                      (item) => item.id === sale.harvest_id,
                    );
                  const crop = crops.find(
                      (item) => item.id === harvest?.crop_id,
                    );

                    const saleRevenue =
                      Number(sale.quantity) * Number(sale.unit_price);

                    return (
                      <article className="task-item" key={sale.id}>
                        <div className="task-content">
                          <div className="task-heading">
                            <h3>{translateCropName(crop?.name ?? copy.unknownCrop, locale)}</h3>
                            <span className="tag">
                              {formatDate(sale.sale_date, locale)}
                            </span>
                          </div>

                          <p className="stat-description">
                            {copy.harvestDateLabel}:{" "}
                            {harvest
                              ? formatDate(harvest.harvest_date, locale)
                              : copy.unknown}
                          </p>

                          <div className="dashboard-stats">
                            <div className="stat-card">
                              <span className="stat-label">{copy.quantitySold}</span>
                              <strong className="stat-value">
                                {formatNumber(Number(sale.quantity), locale)}{" "}
                                {harvest ? copy.unitNames[harvest.unit] : ""}
                              </strong>
                            </div>

                            <div className="stat-card">
                              <span className="stat-label">{copy.pricePerUnit}</span>
                              <strong className="stat-value">
                                {formatMoney(Number(sale.unit_price), locale)}
                              </strong>
                            </div>

                            <div className="stat-card">
                              <span className="stat-label">{copy.totalRevenue}</span>
                              <strong className="stat-value">
                                {formatMoney(saleRevenue, locale)}
                              </strong>
                            </div>
                          </div>

                          <p className="stat-description">
                            {copy.buyer}: {sale.buyer?.trim() || copy.notSpecified}
                          </p>

                          {sale.notes && (
                            <p className="page-description">{sale.notes}</p>
                          )}

                          <div className="form-actions">
                            <button
                              type="button"
                              className="button"
                              onClick={() => deleteSale(sale)}
                            >
                              {copy.deleteSale}
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>

          </div>
        )}
      </main>
    </div>
  );
}
