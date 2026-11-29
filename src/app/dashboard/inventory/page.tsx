"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { DashboardNavigation } from "@/components/dashboard-navigation";
import { createClient } from "@/utils/supabase/client";
import { getSupabaseErrorMessage } from "@/utils/supabase/errors";

type InventoryCategory =
  | "Seeds"
  | "Fertilizers"
  | "Pesticides"
  | "Tools"
  | "Equipment"
  | "Others"
  | "Assets";

const supplyCategories: InventoryCategory[] = [
  "Seeds",
  "Fertilizers",
  "Pesticides",
  "Tools",
  "Equipment",
  "Others",
];
const ASSET_CATEGORY: InventoryCategory = "Assets";
const NEW_ITEM_ID = "__new_item__";

type InventoryItem = {
  id: string;
  user_id: string;
  name: string;
  category: InventoryCategory;
  unit: string;
  current_quantity: number | string;
  reorder_level: number | string;
  asset_purchase_date: string | null;
  asset_purchase_cost: number | string | null;
  is_active: boolean;
  created_at: string;
};

type CropOption = {
  id: string;
  name: string;
  variety: string | null;
};

type InventoryTransaction = {
  id: string;
  item_id: string;
  crop_id: string | null;
  transaction_type: "purchase" | "usage" | "adjustment";
  quantity: number | string;
  unit_cost: number | string | null;
  transaction_date: string;
  notes: string | null;
  created_at: string;
};

type HarvestRecord = {
  id: string;
  crop_id: string;
  quantity: number | string;
  unit: string;
};

type SaleRecord = {
  harvest_id: string;
  quantity: number | string;
};

type ProduceStock = {
  cropId: string;
  cropName: string;
  unit: string;
  quantity: number;
};

type InventoryFormMode = "purchase" | "usage";

const unitOptions = [
  "kg",
  "g",
  "quintal",
  "ton",
  "litre",
  "ml",
  "piece",
  "bag",
  "crate",
  "dozen",
  "bunch",
  "box",
] as const;

const inventoryCopy = {
  en: {
    backToDashboard: "Back to Dashboard",
    farmResources: "Farm Resources",
    pageTitle: "Inventory Manager",
    pageDescription:
      "Keep track of your seeds, fertilizers, tools, pesticides, and other farm supplies.",
    tryAgain: "Please try again.",
    loadError: "We couldn't load your inventory.",
    futureTransactionWarning: (count: number) =>
      `${count} inventory transaction${count === 1 ? "" : "s"} have a future date.`,
    futureTransactionDetails:
      "Review those entries; they are still included in stock history.",
    inventorySummary: "Inventory summary",
    totalSupplies: "Total Supplies",
    consumableItems: "Consumable stock items",
    categories: "Categories",
    categoriesInUse: "Categories in use",
    lowStock: "Low Stock",
    lowStockDetails: "Items at or below reorder level",
    produceOnHand: "Produce on Hand",
    harvestedTypes: "Harvested crop types remaining",
    durableEquipment: "Durable equipment",
    farmAssets: "Farm Assets",
    assetsDescription: "Tractors, tools, and other long-term equipment.",
    assetCount: (count: number) => `${count} asset${count === 1 ? "" : "s"}`,
    loadingAssets: "Loading farm assets...",
    noAssets:
      "No assets recorded yet. Register one through Record a Purchase and choose Asset as its type.",
    purchased: "Purchased",
    dateUnavailable: "date unavailable",
    fromHarvests: "From your harvest records",
    produceHeading: "Produce on Hand",
    produceDescription:
      "Harvests add to available produce, and recorded sales reduce it automatically.",
    manageHarvests: "Manage harvests and sales",
    loadingProduce: "Loading harvested produce...",
    noProduce: "No harvested produce in stock",
    noProduceDescription: "Record a harvest to see unsold produce here.",
    recordHarvest: "Record a harvest",
    unsoldHarvest: "Unsold harvest",
    manageInventory: "Manage Inventory",
    manageInventoryDescription:
      "Record supply purchases and usage. Add a new supply as part of its first purchase.",
    inventoryAction: "Inventory action",
    chooseAction: "Choose an action",
    recordPurchase: "Record a purchase",
    recordUsageAction: "Record supply usage",
    supply: "Supply",
    selectSupply: "Select a supply",
    addNewItem: "+ Add a new item",
    itemName: "Item name",
    itemNamePlaceholder: "e.g. Urea fertilizer or tractor",
    itemType: "Item type",
    asset: "Asset",
    unit: "Unit",
    otherUnit: "Other unit",
    enterUnit: "Enter unit",
    customUnit: "Custom inventory unit",
    lowStockLevel: "Low-stock alert level",
    quantityPurchased: "Quantity Purchased",
    purchaseQuantityPlaceholder: "e.g. 50",
    totalPurchaseCost: "Total Purchase Cost (Rs.)",
    unitCost: "Unit Cost (Rs.)",
    required: "Required",
    optional: "Optional",
    purchaseDate: "Purchase Date",
    notes: "Notes",
    optionalNotes: "Optional notes",
    saving: "Saving...",
    registerAsset: "Register Asset",
    addSupplyAndPurchase: "Add Supply and Record Purchase",
    cancel: "Cancel",
    firstSupplyPrompt:
      "Choose “Add a new item” to add your first supply or register an asset.",
    inventoryItem: "Inventory Item",
    selectItem: "Select an item",
    quantityUsed: "Quantity Used",
    usageQuantityPlaceholder: "e.g. 5",
    cropOptional: "Crop (Optional)",
    noCropSelected: "No crop selected",
    usageDate: "Usage Date",
    recordUsage: "Record Usage",
    addSupplyBeforeUsage: "Add an inventory item before recording usage.",
    stockOverview: "Stock Overview",
    yourInventory: "Your Inventory",
    supplyCount: (count: number) =>
      `${count} ${count === 1 ? "supply" : "supplies"}`,
    loadingInventory: "Loading your inventory...",
    retry: "Retry",
    noInventoryItems: "No inventory items yet",
    inventoryEmptyDescription:
      "Your farm supplies will appear here once inventory is added.",
    lowStockBadge: "Low stock",
    reorderLevel: "Reorder level",
    availableStock: "Available stock",
    transactionHistory: "Transaction History",
    transactionHistoryDescription: "Recent purchases and usage records.",
    loadingTransactions: "Loading transaction history...",
    noTransactions: "No inventory transactions recorded yet.",
    unknownItem: "Unknown item",
    cropLabel: "Crop",
    purchaseTransaction: "Purchase",
    usageTransaction: "Usage",
    adjustmentTransaction: "Adjustment",
    dateLocale: "en-NP",
    purchaseUnitCost: "Unit cost: Rs.",
    categoryLabels: {
      Seeds: "Seeds",
      Fertilizers: "Fertilizers",
      Pesticides: "Pesticides",
      Tools: "Tools",
      Equipment: "Equipment",
      Others: "Others",
      Assets: "Assets",
    },
    unitLabels: {
      kg: "kg",
      g: "g",
      quintal: "quintal",
      ton: "ton",
      litre: "litre",
      ml: "ml",
      piece: "piece",
      bag: "bag",
      crate: "crate",
      dozen: "dozen",
      bunch: "bunch",
      box: "box",
    },
    invalidPurchaseDate:
      "Enter a valid purchase date that is not in the future.",
    selectSupplyOrNew:
      "Select an existing supply or choose to add a new item.",
    enterNewItemName: "Enter a name for the new item.",
    chooseNewSupplyUnit: "Choose or enter a unit for the new supply.",
    invalidReorderLevel: "Low-stock level must be zero or greater.",
    positivePurchaseQuantity: "Purchase quantity must be greater than 0.",
    invalidPurchaseCost:
      "Purchase cost must be a valid amount greater than or equal to 0.",
    assetCostRequired: "Enter the asset's purchase cost.",
    assetAdded: (name: string) => `${name} added to your farm assets.`,
    supplyAddedPurchaseRecorded: "Supply added and purchase recorded.",
    purchaseRecorded: "Purchase recorded.",
    supplyCreatedButPurchaseFailed:
      "The new supply was created, but its purchase could not be recorded.",
    retryPurchase: "Try recording the purchase again.",
    purchaseFailed: "Something went wrong while recording the purchase.",
    invalidUsageDate: "Enter a valid usage date that is not in the future.",
    selectInventoryItem: "Please select an inventory item.",
    positiveUsageQuantity: "Usage quantity must be greater than 0.",
    usageFailed: "Something went wrong while recording usage.",
    usageRecordedError: "Could not record inventory usage.",
  },
  ne: {
    backToDashboard: "ड्यासबोर्डमा फर्कनुहोस्",
    farmResources: "खेतबारीका सामग्री",
    pageTitle: "मौज्दात व्यवस्थापन",
    pageDescription:
      "बीउ, मल, औजार, विषादी र अन्य खेतबारीका सामग्रीको मौज्दात राख्नुहोस्।",
    tryAgain: "कृपया फेरि प्रयास गर्नुहोस्।",
    loadError: "मौज्दात लोड गर्न सकिएन।",
    futureTransactionWarning: (count: number) =>
      `${new Intl.NumberFormat("ne-NP").format(count)} वटा मौज्दात कारोबारको मिति भविष्यको छ।`,
    futureTransactionDetails:
      "यी अभिलेख जाँच्नुहोस्; मौज्दातको इतिहासमा भने समावेश छन्।",
    inventorySummary: "मौज्दातको सारांश",
    totalSupplies: "जम्मा सामग्री",
    consumableItems: "प्रयोग गर्न मिल्ने सामग्री",
    categories: "शीर्षक",
    categoriesInUse: "प्रयोगमा रहेका शीर्षक",
    lowStock: "कम मौज्दात",
    lowStockDetails: "पुनः किन्नुपर्ने तहमा वा त्यसभन्दा कम भएका सामग्री",
    produceOnHand: "बाँकी उत्पादन",
    harvestedTypes: "बाँकी रहेका भित्र्याइएका बाली",
    durableEquipment: "लामो समय चल्ने उपकरण",
    farmAssets: "खेतबारीका सम्पत्ति",
    assetsDescription: "ट्र्याक्टर, औजार र अन्य दीर्घकालीन उपकरण।",
    assetCount: (count: number) =>
      `${new Intl.NumberFormat("ne-NP").format(count)} वटा सम्पत्ति`,
    loadingAssets: "खेतबारीका सम्पत्ति लोड हुँदैछन्...",
    noAssets:
      "अहिलेसम्म सम्पत्ति अभिलेख गरिएको छैन। खरिद अभिलेखबाट सम्पत्ति प्रकार छानेर दर्ता गर्नुहोस्।",
    purchased: "खरिद मिति",
    dateUnavailable: "मिति उपलब्ध छैन",
    fromHarvests: "भित्र्याइका अभिलेखबाट",
    produceHeading: "बाँकी उत्पादन",
    produceDescription:
      "भित्र्याइले उत्पादन थप्छ र बिक्रीको अभिलेखले बाँकी परिमाण आफैँ घटाउँछ।",
    manageHarvests: "भित्र्याइ र बिक्री व्यवस्थापन",
    loadingProduce: "भित्र्याइएको उत्पादन लोड हुँदैछ...",
    noProduce: "मौज्दातमा भित्र्याइएको उत्पादन छैन",
    noProduceDescription: "बिक्री नभएको उत्पादन हेर्न भित्र्याइको अभिलेख गर्नुहोस्।",
    recordHarvest: "भित्र्याइ लेख्नुहोस्",
    unsoldHarvest: "बिक्री नभएको उत्पादन",
    manageInventory: "मौज्दात व्यवस्थापन",
    manageInventoryDescription:
      "सामग्री खरिद र प्रयोग अभिलेख गर्नुहोस्। नयाँ सामग्रीको पहिलो खरिद गर्दा नै त्यसलाई थप्नुहोस्।",
    inventoryAction: "मौज्दातको काम",
    chooseAction: "काम छान्नुहोस्",
    recordPurchase: "खरिद अभिलेख गर्नुहोस्",
    recordUsageAction: "सामग्री प्रयोग अभिलेख गर्नुहोस्",
    supply: "सामग्री",
    selectSupply: "सामग्री छान्नुहोस्",
    addNewItem: "+ नयाँ सामग्री थप्नुहोस्",
    itemName: "सामग्रीको नाम",
    itemNamePlaceholder: "जस्तै: युरिया मल वा ट्र्याक्टर",
    itemType: "सामग्रीको प्रकार",
    asset: "सम्पत्ति",
    unit: "एकाइ",
    otherUnit: "अन्य एकाइ",
    enterUnit: "एकाइ लेख्नुहोस्",
    customUnit: "आफूले लेखेको मौज्दात एकाइ",
    lowStockLevel: "कम मौज्दातको सूचना तह",
    quantityPurchased: "खरिद परिमाण",
    purchaseQuantityPlaceholder: "जस्तै: ५०",
    totalPurchaseCost: "जम्मा खरिद लागत (रु.)",
    unitCost: "प्रति एकाइ लागत (रु.)",
    required: "अनिवार्य",
    optional: "ऐच्छिक",
    purchaseDate: "खरिद मिति",
    notes: "टिपोट",
    optionalNotes: "ऐच्छिक टिपोट",
    saving: "सुरक्षित हुँदैछ...",
    registerAsset: "सम्पत्ति दर्ता गर्नुहोस्",
    addSupplyAndPurchase: "सामग्री थपेर खरिद अभिलेख गर्नुहोस्",
    cancel: "रद्द गर्नुहोस्",
    firstSupplyPrompt:
      "पहिलो सामग्री थप्न वा सम्पत्ति दर्ता गर्न “नयाँ सामग्री थप्नुहोस्” छान्नुहोस्।",
    inventoryItem: "मौज्दात सामग्री",
    selectItem: "सामग्री छान्नुहोस्",
    quantityUsed: "प्रयोग गरिएको परिमाण",
    usageQuantityPlaceholder: "जस्तै: ५",
    cropOptional: "बाली (ऐच्छिक)",
    noCropSelected: "बाली छानिएको छैन",
    usageDate: "प्रयोग मिति",
    recordUsage: "प्रयोग अभिलेख गर्नुहोस्",
    addSupplyBeforeUsage:
      "प्रयोग अभिलेख गर्नुअघि मौज्दात सामग्री थप्नुहोस्।",
    stockOverview: "मौज्दातको झलक",
    yourInventory: "तपाईंको मौज्दात",
    supplyCount: (count: number) =>
      `${new Intl.NumberFormat("ne-NP").format(count)} वटा सामग्री`,
    loadingInventory: "मौज्दात लोड हुँदैछ...",
    retry: "फेरि प्रयास गर्नुहोस्",
    noInventoryItems: "अहिलेसम्म मौज्दात सामग्री छैन",
    inventoryEmptyDescription:
      "सामग्री थपेपछि खेतबारीको मौज्दात यहाँ देखिनेछ।",
    lowStockBadge: "कम मौज्दात",
    reorderLevel: "पुनः किन्नुपर्ने तह",
    availableStock: "उपलब्ध मौज्दात",
    transactionHistory: "कारोबारको इतिहास",
    transactionHistoryDescription: "हालैका खरिद र प्रयोगका अभिलेख।",
    loadingTransactions: "कारोबारको इतिहास लोड हुँदैछ...",
    noTransactions: "मौज्दातको कारोबार अभिलेख गरिएको छैन।",
    unknownItem: "अज्ञात सामग्री",
    cropLabel: "बाली",
    purchaseTransaction: "खरिद",
    usageTransaction: "प्रयोग",
    adjustmentTransaction: "मिलान",
    dateLocale: "ne-NP",
    purchaseUnitCost: "प्रति एकाइ लागत: रु.",
    categoryLabels: {
      Seeds: "बीउ",
      Fertilizers: "मल",
      Pesticides: "विषादी",
      Tools: "औजार",
      Equipment: "उपकरण",
      Others: "अन्य",
      Assets: "सम्पत्ति",
    },
    unitLabels: {
      kg: "केजी",
      g: "ग्राम",
      quintal: "क्विन्टल",
      ton: "टन",
      litre: "लिटर",
      ml: "मिलिलिटर",
      piece: "वटा",
      bag: "बोरा",
      crate: "क्रेट",
      dozen: "दर्जन",
      bunch: "मुठा",
      box: "बाकस",
    },
    invalidPurchaseDate: "भविष्यको मिति नराखी सही खरिद मिति लेख्नुहोस्।",
    selectSupplyOrNew: "पुरानो सामग्री छान्नुहोस् वा नयाँ सामग्री थप्नुहोस्।",
    enterNewItemName: "नयाँ सामग्रीको नाम लेख्नुहोस्।",
    chooseNewSupplyUnit: "नयाँ सामग्रीको एकाइ छान्नुहोस् वा लेख्नुहोस्।",
    invalidReorderLevel: "कम मौज्दातको तह शून्य वा त्योभन्दा बढी हुनुपर्छ।",
    positivePurchaseQuantity: "शून्यभन्दा बढी खरिद परिमाण लेख्नुहोस्।",
    invalidPurchaseCost: "खरिद लागत शून्य वा त्योभन्दा बढी हुनुपर्छ।",
    assetCostRequired: "सम्पत्तिको खरिद लागत लेख्नुहोस्।",
    assetAdded: (name: string) => `${name} खेतबारीको सम्पत्तिमा थपियो।`,
    supplyAddedPurchaseRecorded: "सामग्री थपियो र खरिद अभिलेख भयो।",
    purchaseRecorded: "खरिद अभिलेख भयो।",
    supplyCreatedButPurchaseFailed:
      "नयाँ सामग्री थपियो, तर खरिद अभिलेख गर्न सकिएन।",
    retryPurchase: "खरिद फेरि अभिलेख गर्नुहोस्।",
    purchaseFailed: "खरिद अभिलेख गर्दा समस्या भयो।",
    invalidUsageDate: "भविष्यको मिति नराखी सही प्रयोग मिति लेख्नुहोस्।",
    selectInventoryItem: "कृपया मौज्दातको सामग्री छान्नुहोस्।",
    positiveUsageQuantity: "शून्यभन्दा बढी प्रयोग परिमाण लेख्नुहोस्।",
    usageFailed: "प्रयोग अभिलेख गर्दा समस्या भयो।",
    usageRecordedError: "मौज्दातको प्रयोग अभिलेख गर्न सकिएन।",
  },
} as const;

type InventoryLocale = keyof typeof inventoryCopy;

function getInventoryLocale(): InventoryLocale {
  return "en";
}

function formatQuantity(value: number | string, locale: InventoryLocale) {
  const quantity = Number(value);
  if (!Number.isFinite(quantity)) return "0";

  return new Intl.NumberFormat(locale === "ne" ? "ne-NP" : "en-NP", {
    maximumFractionDigits: 2,
  }).format(quantity);
}

function formatCurrency(value: number | string, locale: InventoryLocale) {
  return new Intl.NumberFormat(locale === "ne" ? "ne-NP" : "en-NP", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(value));
}

function getCategoryLabel(
  category: InventoryCategory,
  locale: InventoryLocale,
) {
  return inventoryCopy[locale].categoryLabels[category];
}

function getUnitLabel(unit: string, locale: InventoryLocale) {
  return (
    inventoryCopy[locale].unitLabels[
      unit as keyof typeof inventoryCopy.en.unitLabels
    ] ?? unit
  );
}

function getLocalDateInputValue(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export default function InventoryPage() {
  const locale = getInventoryLocale();
  const text = inventoryCopy[locale];
  const supabase = useMemo(() => createClient(), []);
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [crops, setCrops] = useState<CropOption[]>([]);
  const [transactions, setTransactions] = useState<InventoryTransaction[]>([]);
  const [harvests, setHarvests] = useState<HarvestRecord[]>([]);
  const [sales, setSales] = useState<SaleRecord[]>([]);
  const [loadFailed, setLoadFailed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [saving, setSaving] = useState(false);

  const [activeForm, setActiveForm] = useState<InventoryFormMode | null>(null);
  const [name, setName] = useState("");
  const [category, setCategory] = useState<InventoryCategory>("Seeds");
  const [unit, setUnit] = useState("kg");
  const [reorderLevel, setReorderLevel] = useState("0");

  const [selectedItemId, setSelectedItemId] = useState("");
  const [purchaseQuantity, setPurchaseQuantity] = useState("");
  const [purchaseCost, setPurchaseCost] = useState("");
  const [purchaseDate, setPurchaseDate] = useState(getLocalDateInputValue);
  const [purchaseNotes, setPurchaseNotes] = useState("");

  const [usageItemId, setUsageItemId] = useState("");
  const [usageQuantity, setUsageQuantity] = useState("");
  const [usageCropId, setUsageCropId] = useState("");
  const [usageDate, setUsageDate] = useState(getLocalDateInputValue);
  const [usageNotes, setUsageNotes] = useState("");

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

      const [
        inventoryResult,
        cropResult,
        transactionResult,
        harvestResult,
        saleResult,
      ] =
        await Promise.all([
          supabase
            .from("inventory_items")
            .select(
              "id, user_id, name, category, unit, current_quantity, reorder_level, asset_purchase_date, asset_purchase_cost, is_active, created_at",
            )
            .eq("user_id", authData.user.id)
            .order("name", { ascending: true }),

          supabase
            .from("crops")
            .select("id, name, variety")
            .eq("user_id", authData.user.id)
            .order("name", { ascending: true }),

          supabase
            .from("inventory_transactions")
            .select(
              "id, item_id, crop_id, transaction_type, quantity, unit_cost, transaction_date, notes, created_at",
            )
            .eq("user_id", authData.user.id)
            .order("transaction_date", { ascending: false })
            .order("created_at", { ascending: false }),

          supabase
            .from("harvests")
            .select("id, crop_id, quantity, unit")
            .eq("user_id", authData.user.id),

          supabase
            .from("sales")
            .select("harvest_id, quantity")
            .eq("user_id", authData.user.id),
        ]);

      if (inventoryResult.error) throw inventoryResult.error;
      if (cropResult.error) throw cropResult.error;
      if (transactionResult.error) throw transactionResult.error;
      if (harvestResult.error) throw harvestResult.error;
      if (saleResult.error) throw saleResult.error;

      setItems((inventoryResult.data ?? []) as InventoryItem[]);
      setCrops((cropResult.data ?? []) as CropOption[]);
      setTransactions(
        (transactionResult.data ?? []) as InventoryTransaction[],
      );
      setHarvests((harvestResult.data ?? []) as HarvestRecord[]);
      setSales((saleResult.data ?? []) as SaleRecord[]);
    } catch (loadError) {
      setLoadFailed(true);
      setError(
        `${text.loadError} ${
          getSupabaseErrorMessage(loadError) ?? text.tryAgain
        }`,
      );
    } finally {
      setLoading(false);
    }
  }, [supabase, text]);

  const handlePurchaseStock = async () => {
    const quantity = Number(purchaseQuantity);
    const cost =
      purchaseCost.trim() === "" ? null : Number(purchaseCost);
    const isNewItem = selectedItemId === NEW_ITEM_ID;
    const isAsset = isNewItem && category === ASSET_CATEGORY;

    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(purchaseDate) ||
      Number.isNaN(Date.parse(purchaseDate)) ||
      purchaseDate > getLocalDateInputValue()
    ) {
      setError(text.invalidPurchaseDate);
      return;
    }

    if (!selectedItemId) {
      setError(text.selectSupplyOrNew);
      return;
    }

    if (isNewItem && !name.trim()) {
      setError(text.enterNewItemName);
      return;
    }

    if (isNewItem && category !== ASSET_CATEGORY && !unit.trim()) {
      setError(text.chooseNewSupplyUnit);
      return;
    }

    if (
      isNewItem &&
      category !== ASSET_CATEGORY &&
      (!Number.isFinite(Number(reorderLevel)) || Number(reorderLevel) < 0)
    ) {
      setError(text.invalidReorderLevel);
      return;
    }

    if (!isAsset && (!Number.isFinite(quantity) || quantity <= 0)) {
      setError(text.positivePurchaseQuantity);
      return;
    }

    if (cost !== null && (!Number.isFinite(cost) || cost < 0)) {
      setError(text.invalidPurchaseCost);
      return;
    }

    if (isAsset && cost === null) {
      setError(text.assetCostRequired);
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");

    let createdSupply = false;
    try {
      const { data: authData, error: authError } =
        await supabase.auth.getUser();

      if (authError) throw authError;

      if (!authData.user) {
        window.location.replace("/login?notice=session");
        return;
      }

      let itemId = selectedItemId;
      if (isNewItem) {
        const { data: newItem, error: itemError } = await supabase
          .from("inventory_items")
          .insert({
            user_id: authData.user.id,
            name: name.trim(),
            category,
            unit: isAsset ? "asset" : unit.trim(),
            reorder_level: isAsset ? 0 : Number(reorderLevel),
            asset_purchase_date: isAsset ? purchaseDate : null,
            asset_purchase_cost: isAsset ? cost : null,
          })
          .select("id")
          .single();

        if (itemError) throw itemError;
        itemId = newItem.id;
        createdSupply = !isAsset;
      }

      if (isAsset) {
        setSuccess(text.assetAdded(name.trim()));
      } else {
        const { error: purchaseError } = await supabase
          .from("inventory_transactions")
          .insert({
            user_id: authData.user.id,
            item_id: itemId,
            transaction_type: "purchase",
            quantity,
            unit_cost: cost,
            transaction_date: purchaseDate,
            notes: purchaseNotes.trim() || null,
          });

        if (purchaseError) throw purchaseError;
        setSuccess(
          isNewItem ? text.supplyAddedPurchaseRecorded : text.purchaseRecorded,
        );
      }

      setSelectedItemId("");
      setName("");
      setCategory("Seeds");
      setUnit("kg");
      setReorderLevel("0");
      setPurchaseQuantity("");
      setPurchaseCost("");
      setPurchaseDate(getLocalDateInputValue());
      setPurchaseNotes("");
      setActiveForm(null);

      await loadData();
    } catch (purchaseError) {
      if (createdSupply) await loadData();
      setError(
        createdSupply
          ? `${text.supplyCreatedButPurchaseFailed} ${
              getSupabaseErrorMessage(purchaseError) ?? text.retryPurchase
            }`
          : getSupabaseErrorMessage(purchaseError) ??
              text.purchaseFailed,
      );
    } finally {
      setSaving(false);
    }
  };

  const handleRecordUsage = async () => {
    const quantity = Number(usageQuantity);

    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(usageDate) ||
      Number.isNaN(Date.parse(usageDate)) ||
      usageDate > getLocalDateInputValue()
    ) {
      setError(text.invalidUsageDate);
      return;
    }

    if (!usageItemId) {
      setError(text.selectInventoryItem);
      return;
    }

    if (!Number.isFinite(quantity) || quantity <= 0) {
      setError(text.positiveUsageQuantity);
      return;
    }

    setSaving(true);
    setError("");

    try {
      const { data: authData, error: authError } =
        await supabase.auth.getUser();

      if (authError) throw authError;

      if (!authData.user) {
        window.location.replace("/login?notice=session");
        return;
      }

      const { error: usageError } = await supabase
        .from("inventory_transactions")
        .insert({
          user_id: authData.user.id,
          item_id: usageItemId,
          crop_id: usageCropId || null,
          transaction_type: "usage",
          quantity,
          transaction_date: usageDate,
          notes: usageNotes.trim() || null,
        });

      if (usageError) {
        setError(
          getSupabaseErrorMessage(usageError) ??
            text.usageRecordedError,
        );
        return;
      }

      setUsageItemId("");
      setUsageQuantity("");
      setUsageCropId("");
      setUsageDate(getLocalDateInputValue());
      setUsageNotes("");
      setActiveForm(null);

      await loadData();
    } catch (usageError) {
      setError(
        getSupabaseErrorMessage(usageError) ??
          text.usageFailed,
      );
    } finally {
      setSaving(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadData();
    }, 0);

    return () => clearTimeout(timer);
  }, [loadData]);

  const activeItems = items.filter((item) => item.is_active);
  const activeSupplies = activeItems.filter(
    (item) => item.category !== ASSET_CATEGORY,
  );
  const farmAssets = activeItems.filter(
    (item) => item.category === ASSET_CATEGORY,
  );
  const lowStockItems = activeSupplies.filter(
    (item) =>
      Number(item.current_quantity) <= Number(item.reorder_level),
  );
  const futureTransactionCount = transactions.filter(
    (transaction) => transaction.transaction_date > getLocalDateInputValue(),
  ).length;
  const categoryCount = new Set(
    activeSupplies.map((item) => item.category),
  ).size;
  const isCustomUnit = !unitOptions.some((option) => option === unit);
  const produceStock = useMemo(() => {
    const cropNames = new Map(crops.map((crop) => [crop.id, crop.name]));
    const soldByHarvest = new Map<string, number>();

    for (const sale of sales) {
      soldByHarvest.set(
        sale.harvest_id,
        (soldByHarvest.get(sale.harvest_id) ?? 0) + Number(sale.quantity),
      );
    }

    const stockByCropAndUnit = new Map<string, ProduceStock>();
    for (const harvest of harvests) {
      const quantity =
        Number(harvest.quantity) - (soldByHarvest.get(harvest.id) ?? 0);
      if (!Number.isFinite(quantity) || quantity <= 0) continue;

      const cropName = cropNames.get(harvest.crop_id);
      if (!cropName) continue;

      const key = `${harvest.crop_id}:${harvest.unit}`;
      const existing = stockByCropAndUnit.get(key);
      if (existing) {
        existing.quantity += quantity;
      } else {
        stockByCropAndUnit.set(key, {
          cropId: harvest.crop_id,
          cropName,
          unit: harvest.unit,
          quantity,
        });
      }
    }

    return Array.from(stockByCropAndUnit.values()).sort((left, right) =>
      left.cropName.localeCompare(right.cropName),
    );
  }, [crops, harvests, sales]);

  return (
    <div className="page-shell">
      <DashboardNavigation activePath="/dashboard/inventory" />

      <main className="page-width dashboard-main">
        <div style={{ marginBottom: 24 }}>
          <Link href="/dashboard" className="text-link text-sm">
            {text.backToDashboard}
          </Link>
          <p className="eyebrow" style={{ marginTop: 18, marginBottom: 8 }}>
            {text.farmResources}
          </p>
          <h1 className="dashboard-header" style={{ margin: 0 }}>
            {text.pageTitle}
          </h1>
          <p style={{ marginTop: 10, color: "rgba(28, 42, 35, 0.72)" }}>
            {text.pageDescription}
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
            className="form-message success"
            role="status"
            style={{ marginBottom: 16 }}
          >
            {success}
          </p>
        )}

        {futureTransactionCount > 0 && (
          <div className="farm-data-warning" role="status">
            <strong>
              {text.futureTransactionWarning(futureTransactionCount)}
            </strong>
            <span>{text.futureTransactionDetails}</span>
          </div>
        )}

        <section
          className="dashboard-stats"
          aria-label={text.inventorySummary}
          style={{
            gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
          }}
        >
          <article className="stat-card">
            <span className="eyebrow" style={{ marginBottom: 0 }}>
              {text.totalSupplies}
            </span>
            <strong>{formatQuantity(activeSupplies.length, locale)}</strong>
            <span style={{ color: "rgba(28, 42, 35, 0.7)" }}>
              {text.consumableItems}
            </span>
          </article>
          <article className="stat-card">
            <span className="eyebrow" style={{ marginBottom: 0 }}>
              {text.categories}
            </span>
            <strong>{formatQuantity(categoryCount, locale)}</strong>
            <span style={{ color: "rgba(28, 42, 35, 0.7)" }}>
              {text.categoriesInUse}
            </span>
          </article>
          <article className="stat-card">
            <span className="eyebrow" style={{ marginBottom: 0 }}>
              {text.lowStock}
            </span>
            <strong>{formatQuantity(lowStockItems.length, locale)}</strong>
            <span style={{ color: "rgba(28, 42, 35, 0.7)" }}>
              {text.lowStockDetails}
            </span>
          </article>
          <article className="stat-card">
            <span className="eyebrow" style={{ marginBottom: 0 }}>
              {text.produceOnHand}
            </span>
            <strong>{formatQuantity(produceStock.length, locale)}</strong>
            <span style={{ color: "rgba(28, 42, 35, 0.7)" }}>
              {text.harvestedTypes}
            </span>
          </article>
        </section>

        <section className="dashboard-card" style={{ marginTop: 24 }}>
        <div className="section-heading">
          <div>
            <p className="eyebrow" style={{ marginBottom: 6 }}>
              {text.durableEquipment}
            </p>
            <h2>{text.farmAssets}</h2>
            <p>{text.assetsDescription}</p>
          </div>
          <span className="tag">
            {text.assetCount(farmAssets.length)}
          </span>
        </div>

        {loading ? (
          <p role="status">{text.loadingAssets}</p>
        ) : farmAssets.length === 0 ? (
          <div className="empty-state">
            <p>
              {text.noAssets}
            </p>
          </div>
        ) : (
          <div className="task-list">
            {farmAssets.map((asset) => (
              <article className="task-item" key={asset.id}>
                <div>
                  <strong>{asset.name}</strong>
                  <p className="muted">
                    {text.purchased}{" "}
                    {asset.asset_purchase_date
                      ? new Date(
                          `${asset.asset_purchase_date}T00:00:00`,
                        ).toLocaleDateString(text.dateLocale)
                      : text.dateUnavailable}
                  </p>
                </div>
                <strong>
                  Rs. {formatCurrency(asset.asset_purchase_cost ?? 0, locale)}
                </strong>
              </article>
            ))}
          </div>
        )}
        </section>

        <section className="dashboard-card" style={{ marginTop: 24 }}>
          <div className="section-heading">
            <div>
              <p className="eyebrow" style={{ marginBottom: 6 }}>
                {text.fromHarvests}
              </p>
              <h2>{text.produceHeading}</h2>
              <p>{text.produceDescription}</p>
            </div>
            <Link
              href="/dashboard/harvests"
              className="button button-secondary button-small"
            >
              {text.manageHarvests}
            </Link>
          </div>

          {loading ? (
            <p role="status">{text.loadingProduce}</p>
          ) : produceStock.length === 0 ? (
            <div className="empty-state">
              <h3>{text.noProduce}</h3>
              <p>
                {text.noProduceDescription}
              </p>
              <Link href="/dashboard/harvests" className="text-link">
                {text.recordHarvest}
              </Link>
            </div>
          ) : (
            <div className="task-list">
              {produceStock.map((produce) => (
                <article
                  className="task-item"
                  key={`${produce.cropId}:${produce.unit}`}
                >
                  <div>
                    <strong>{produce.cropName}</strong>
                    <p className="muted">{text.unsoldHarvest}</p>
                  </div>
                  <strong className="inventory-transaction-quantity">
                    {formatQuantity(produce.quantity, locale)}{" "}
                    {getUnitLabel(produce.unit, locale)}
                  </strong>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="dashboard-card">
          <div className="section-heading">
            <div>
              <h2>{text.manageInventory}</h2>
              <p>{text.manageInventoryDescription}</p>
            </div>
            <div className="field" style={{ minWidth: 220 }}>
              <label htmlFor="inventory-action">{text.inventoryAction}</label>
              <select
                id="inventory-action"
                value={activeForm ?? ""}
                onChange={(event) => {
                  setActiveForm(
                    (event.target.value as InventoryFormMode) || null,
                  );
                  setError("");
                  setSuccess("");
                }}
                disabled={saving}
              >
                <option value="">{text.chooseAction}</option>
                <option value="purchase">{text.recordPurchase}</option>
                <option value="usage">{text.recordUsageAction}</option>
              </select>
            </div>
          </div>

          {activeForm === "purchase" && (
            <form
              className="auth-form"
              onSubmit={(event) => {
                event.preventDefault();
                void handlePurchaseStock();
              }}
            >
              <div className="form-grid">
                <div className="field">
                  <label htmlFor="purchase-item">{text.supply}</label>
                  <select
                    id="purchase-item"
                    value={selectedItemId}
                    onChange={(event) => {
                      setSelectedItemId(event.target.value);
                      setError("");
                    }}
                    required
                  >
                    <option value="">{text.selectSupply}</option>
                    {activeSupplies.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name} ({formatQuantity(item.current_quantity, locale)}{" "}
                        {getUnitLabel(item.unit, locale)})
                      </option>
                    ))}
                    <option value={NEW_ITEM_ID}>{text.addNewItem}</option>
                  </select>
                </div>

                {selectedItemId === NEW_ITEM_ID && (
                  <>
                    <div className="field">
                      <label htmlFor="new-inventory-name">{text.itemName}</label>
                      <input
                        id="new-inventory-name"
                        type="text"
                        value={name}
                        onChange={(event) => setName(event.target.value)}
                        placeholder={text.itemNamePlaceholder}
                        maxLength={100}
                        required
                      />
                    </div>
                    <div className="field">
                      <label htmlFor="new-inventory-category">{text.itemType}</label>
                      <select
                        id="new-inventory-category"
                        value={category}
                        onChange={(event) =>
                          setCategory(event.target.value as InventoryCategory)
                        }
                      >
                        {supplyCategories.map((itemCategory) => (
                          <option key={itemCategory} value={itemCategory}>
                            {getCategoryLabel(itemCategory, locale)}
                          </option>
                        ))}
                        <option value={ASSET_CATEGORY}>{text.asset}</option>
                      </select>
                    </div>
                    {category !== ASSET_CATEGORY && (
                      <>
                        <div className="field">
                          <label htmlFor="new-inventory-unit">{text.unit}</label>
                          <select
                            id="new-inventory-unit"
                            value={isCustomUnit ? "other" : unit}
                            onChange={(event) =>
                              setUnit(
                                event.target.value === "other"
                                  ? ""
                                  : event.target.value,
                              )
                            }
                          >
                            {unitOptions.map((option) => (
                              <option key={option} value={option}>
                                {getUnitLabel(option, locale)}
                              </option>
                            ))}
                            <option value="other">{text.otherUnit}</option>
                          </select>
                          {isCustomUnit && (
                            <input
                              type="text"
                              value={unit}
                              onChange={(event) => setUnit(event.target.value)}
                              placeholder={text.enterUnit}
                              maxLength={24}
                              aria-label={text.customUnit}
                              required
                            />
                          )}
                        </div>
                        <div className="field">
                          <label htmlFor="new-inventory-reorder">
                            {text.lowStockLevel}
                          </label>
                          <input
                            id="new-inventory-reorder"
                            type="number"
                            min="0"
                            step="0.01"
                            value={reorderLevel}
                            onChange={(event) =>
                              setReorderLevel(event.target.value)
                            }
                          />
                        </div>
                      </>
                    )}
                  </>
                )}

                {selectedItemId !== "" &&
                  !(selectedItemId === NEW_ITEM_ID &&
                    category === ASSET_CATEGORY) && (
                <div className="field">
                  <label htmlFor="purchase-quantity">
                    {text.quantityPurchased}
                  </label>
                  <input
                    id="purchase-quantity"
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={purchaseQuantity}
                    onChange={(event) =>
                      setPurchaseQuantity(event.target.value)
                    }
                    placeholder={text.purchaseQuantityPlaceholder}
                    required
                  />
                </div>
                )}

                <div className="field">
                  <label htmlFor="purchase-cost">
                    {selectedItemId === NEW_ITEM_ID &&
                    category === ASSET_CATEGORY
                      ? text.totalPurchaseCost
                      : text.unitCost}
                  </label>
                  <input
                    id="purchase-cost"
                    type="number"
                    min="0"
                    step="0.01"
                    value={purchaseCost}
                    onChange={(event) => setPurchaseCost(event.target.value)}
                    placeholder={
                      selectedItemId === NEW_ITEM_ID &&
                      category === ASSET_CATEGORY
                        ? text.required
                        : text.optional
                    }
                    required={
                      selectedItemId === NEW_ITEM_ID &&
                      category === ASSET_CATEGORY
                    }
                  />
                </div>

                <div className="field">
                  <label htmlFor="purchase-date">{text.purchaseDate}</label>
                  <input
                    id="purchase-date"
                    type="date"
                    max={getLocalDateInputValue()}
                    value={purchaseDate}
                    onChange={(event) => setPurchaseDate(event.target.value)}
                    required
                  />
                </div>

                {!(selectedItemId === NEW_ITEM_ID &&
                  category === ASSET_CATEGORY) && <div className="field">
                  <label htmlFor="purchase-notes">{text.notes}</label>
                  <input
                    id="purchase-notes"
                    type="text"
                    value={purchaseNotes}
                    onChange={(event) => setPurchaseNotes(event.target.value)}
                    placeholder={text.optionalNotes}
                  />
                </div>}
              </div>

              <div className="form-actions">
                <button
                  type="submit"
                  className="button button-primary"
                  disabled={saving}
                >
                  {saving
                    ? text.saving
                    : selectedItemId === NEW_ITEM_ID &&
                        category === ASSET_CATEGORY
                      ? text.registerAsset
                      : selectedItemId === NEW_ITEM_ID
                        ? text.addSupplyAndPurchase
                        : text.recordPurchase}
                </button>

                <button
                  type="button"
                  className="button"
                  onClick={() => {
                    setActiveForm(null);
                    setError("");
                  }}
                  disabled={saving}
                >
                  {text.cancel}
                </button>
              </div>

              {activeSupplies.length === 0 &&
                selectedItemId !== NEW_ITEM_ID && (
                <p className="empty-state">
                  {text.firstSupplyPrompt}
                </p>
              )}
            </form>
          )}

          {activeForm === "usage" && (
            <form
              className="auth-form"
              onSubmit={(event) => {
                event.preventDefault();
                void handleRecordUsage();
              }}
            >
              <div className="form-grid">
                <div className="field">
                  <label htmlFor="usage-item">{text.inventoryItem}</label>
                  <select
                    id="usage-item"
                    value={usageItemId}
                    onChange={(event) => setUsageItemId(event.target.value)}
                    required
                  >
                    <option value="">{text.selectItem}</option>
                    {activeSupplies.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name} ({formatQuantity(item.current_quantity, locale)}{" "}
                        {getUnitLabel(item.unit, locale)})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="field">
                  <label htmlFor="usage-quantity">{text.quantityUsed}</label>
                  <input
                    id="usage-quantity"
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={usageQuantity}
                    onChange={(event) => setUsageQuantity(event.target.value)}
                    placeholder={text.usageQuantityPlaceholder}
                    required
                  />
                </div>

                <div className="field">
                  <label htmlFor="usage-crop">{text.cropOptional}</label>
                  <select
                    id="usage-crop"
                    value={usageCropId}
                    onChange={(event) => setUsageCropId(event.target.value)}
                  >
                    <option value="">{text.noCropSelected}</option>
                    {crops.map((crop) => (
                      <option key={crop.id} value={crop.id}>
                        {crop.name}
                        {crop.variety ? ` (${crop.variety})` : ""}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="field">
                  <label htmlFor="usage-date">{text.usageDate}</label>
                  <input
                    id="usage-date"
                    type="date"
                    max={getLocalDateInputValue()}
                    value={usageDate}
                    onChange={(event) => setUsageDate(event.target.value)}
                    required
                  />
                </div>

                <div className="field">
                  <label htmlFor="usage-notes">{text.notes}</label>
                  <input
                    id="usage-notes"
                    type="text"
                    value={usageNotes}
                    onChange={(event) => setUsageNotes(event.target.value)}
                    placeholder={text.optionalNotes}
                  />
                </div>
              </div>

              <div className="form-actions">
                <button
                  type="submit"
                  className="button button-primary"
                  disabled={saving || activeSupplies.length === 0}
                >
                  {saving ? text.saving : text.recordUsage}
                </button>

                <button
                  type="button"
                  className="button"
                  onClick={() => {
                    setActiveForm(null);
                    setError("");
                  }}
                  disabled={saving}
                >
                  {text.cancel}
                </button>
              </div>

              {activeSupplies.length === 0 && (
                <p className="empty-state">
                  {text.addSupplyBeforeUsage}
                </p>
              )}
            </form>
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
              marginBottom: 20,
            }}
          >
            <div>
              <p className="eyebrow" style={{ marginBottom: 6 }}>
                {text.stockOverview}
              </p>
              <h2
                style={{
                  fontSize: "1.7rem",
                  color: "var(--farm-green-deep)",
                }}
              >
                {text.yourInventory}
              </h2>
            </div>
            <span className="tag">
              {text.supplyCount(activeSupplies.length)}
            </span>
          </div>

          {loading ? (
            <p role="status">{text.loadingInventory}</p>
          ) : loadFailed ? (
            <button
              type="button"
              className="button button-secondary"
              onClick={() => void loadData()}
            >
              {text.retry}
            </button>
          ) : activeSupplies.length === 0 ? (
            <div className="empty-state">
              <h3>{text.noInventoryItems}</h3>
              <p style={{ color: "rgba(28, 42, 35, 0.7)" }}>
                {text.inventoryEmptyDescription}
              </p>
            </div>
          ) : (
            <div style={{ display: "grid", gap: 14 }}>
              {activeSupplies.map((item) => {
                const isLowStock =
                  Number(item.current_quantity) <=
                  Number(item.reorder_level);

                return (
                  <article
                    key={item.id}
                    className="task-item"
                    style={{
                      alignItems: "center",
                      flexWrap: "wrap",
                      padding: 16,
                    }}
                  >
                    <div>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          flexWrap: "wrap",
                          gap: 8,
                          marginBottom: 6,
                        }}
                      >
                        <strong>{item.name}</strong>
                        <span className="tag">
                          {getCategoryLabel(item.category, locale)}
                        </span>
                        {isLowStock && (
                          <span
                            className="tag"
                            style={{
                              background: "rgba(190, 90, 45, 0.12)",
                              color: "#9a4528",
                            }}
                          >

                            {text.lowStockBadge}
                          </span>
                        )}
                      </div>
                      <p
                        style={{
                          margin: 0,
                          color: "rgba(28, 42, 35, 0.7)",
                          fontSize: "0.9rem",
                        }}
                      >
                        {text.reorderLevel}:{" "}
                        {formatQuantity(item.reorder_level, locale)} ·
                        {" "}{text.unit}: {getUnitLabel(item.unit, locale)}
                      </p>
                    </div>

                    <div
                      style={{
                        display: "grid",
                        justifyItems: "end",
                        gap: 4,
                      }}
                    >
                      <strong
                        style={{
                          color: "var(--farm-green-deep)",
                          fontSize: "1.2rem",
                        }}
                      >
                        {formatQuantity(item.current_quantity, locale)}
                      </strong>
                      <span className="tag">
                        {text.unit}: {getUnitLabel(item.unit, locale)}
                      </span>
                      <span
                        style={{
                          color: "rgba(28, 42, 35, 0.65)",
                          fontSize: "0.85rem",
                        }}
                      >
                      
                        {text.availableStock}
                      </span>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

          <section className="dashboard-card" style={{ marginTop: 24 }}>
          <h2>{text.transactionHistory}</h2>
          <p className="muted">{text.transactionHistoryDescription}</p>

          {loading ? (
            <p role="status">{text.loadingTransactions}</p>
          ) : transactions.length === 0 ? (
            <div className="empty-state">
              <p>{text.noTransactions}</p>
            </div>
          ) : (
            <div className="task-list">
              {transactions.map((transaction) => {
                const item = items.find(
                  (entry) => entry.id === transaction.item_id,
                );
                const crop = crops.find(
                  (entry) => entry.id === transaction.crop_id,
                );
                const isPurchase =
                  transaction.transaction_type === "purchase";
                const isUsage = transaction.transaction_type === "usage";
                const quantity = Number(transaction.quantity);
                const quantityLabel = isPurchase
                  ? `+${formatQuantity(quantity, locale)}`
                  : isUsage
                    ? `-${formatQuantity(quantity, locale)}`
                    : `${quantity > 0 ? "+" : ""}${formatQuantity(quantity, locale)}`;

                return (
                  <div className="task-item" key={transaction.id}>
                    <div>
                      <strong>{item?.name ?? text.unknownItem}</strong>
                      <p>
                        {isPurchase
                          ? text.purchaseTransaction
                          : isUsage
                            ? text.usageTransaction
                            : text.adjustmentTransaction}
                        {" · "}
                        {new Date(
                          `${transaction.transaction_date}T00:00:00`,
                        ).toLocaleDateString(text.dateLocale)}
                      </p>
                      {crop && <p>{text.cropLabel}: {crop.name}</p>}
                      {transaction.notes && <p>{transaction.notes}</p>}
                      {isPurchase && transaction.unit_cost !== null && (
                        <p>
                          {text.purchaseUnitCost}{" "}
                          {formatCurrency(transaction.unit_cost, locale)}
                        </p>
                      )}
                    </div>
                    <div className="inventory-transaction-quantity">
                      <strong>{quantityLabel}</strong>
                      {item?.unit && (
                        <span className="tag">
                          {text.unit}: {getUnitLabel(item.unit, locale)}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
        

      </main>
    </div>
  );
}
