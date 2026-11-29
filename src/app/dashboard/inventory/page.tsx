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

function formatQuantity(value: number | string) {
  const quantity = Number(value);
  if (!Number.isFinite(quantity)) return "0";

  return new Intl.NumberFormat("en-NP", {
    maximumFractionDigits: 2,
  }).format(quantity);
}

function getLocalDateInputValue(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export default function InventoryPage() {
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
        `We couldn't load your inventory. ${
          getSupabaseErrorMessage(loadError) ?? "Please try again."
        }`,
      );
    } finally {
      setLoading(false);
    }
  }, [supabase]);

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
      setError("Enter a valid purchase date that is not in the future.");
      return;
    }

    if (!selectedItemId) {
      setError("Select an existing supply or choose to add a new item.");
      return;
    }

    if (isNewItem && !name.trim()) {
      setError("Enter a name for the new item.");
      return;
    }

    if (isNewItem && category !== ASSET_CATEGORY && !unit.trim()) {
      setError("Choose or enter a unit for the new supply.");
      return;
    }

    if (
      isNewItem &&
      category !== ASSET_CATEGORY &&
      (!Number.isFinite(Number(reorderLevel)) || Number(reorderLevel) < 0)
    ) {
      setError("Low-stock level must be zero or greater.");
      return;
    }

    if (!isAsset && (!Number.isFinite(quantity) || quantity <= 0)) {
      setError("Purchase quantity must be greater than 0.");
      return;
    }

    if (cost !== null && (!Number.isFinite(cost) || cost < 0)) {
      setError("Purchase cost must be a valid amount greater than or equal to 0.");
      return;
    }

    if (isAsset && cost === null) {
      setError("Enter the asset's purchase cost.");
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
        setSuccess(`${name.trim()} added to your farm assets.`);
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
          isNewItem ? "Supply added and purchase recorded." : "Purchase recorded.",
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
          ? `The new supply was created, but its purchase could not be recorded. ${
              getSupabaseErrorMessage(purchaseError) ?? "Try recording the purchase again."
            }`
          : getSupabaseErrorMessage(purchaseError) ??
              "Something went wrong while recording the purchase.",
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
      setError("Enter a valid usage date that is not in the future.");
      return;
    }

    if (!usageItemId) {
      setError("Please select an inventory item.");
      return;
    }

    if (!Number.isFinite(quantity) || quantity <= 0) {
      setError("Usage quantity must be greater than 0.");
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
            "Could not record inventory usage.",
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
          "Something went wrong while recording usage.",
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
            Back to Dashboard
          </Link>
          <p className="eyebrow" style={{ marginTop: 18, marginBottom: 8 }}>
            Farm Resources
          </p>
          <h1 className="dashboard-header" style={{ margin: 0 }}>
            Inventory Manager
          </h1>
          <p style={{ marginTop: 10, color: "rgba(28, 42, 35, 0.72)" }}>
            Keep track of your seeds, fertilizers, tools, pesticides, and
            other farm supplies.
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
              {futureTransactionCount} inventory transaction{futureTransactionCount === 1 ? "" : "s"} have a future date.
            </strong>
            <span>Review those entries; they are still included in stock history.</span>
          </div>
        )}

        <section
          className="dashboard-stats"
          aria-label="Inventory summary"
          style={{
            gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
          }}
        >
          <article className="stat-card">
            <span className="eyebrow" style={{ marginBottom: 0 }}>
              Total Supplies
            </span>
            <strong>{activeSupplies.length}</strong>
            <span style={{ color: "rgba(28, 42, 35, 0.7)" }}>
              Consumable stock items
            </span>
          </article>
          <article className="stat-card">
            <span className="eyebrow" style={{ marginBottom: 0 }}>
              Categories
            </span>
            <strong>{categoryCount}</strong>
            <span style={{ color: "rgba(28, 42, 35, 0.7)" }}>
              Categories in use
            </span>
          </article>
          <article className="stat-card">
            <span className="eyebrow" style={{ marginBottom: 0 }}>
              Low Stock
            </span>
            <strong>{lowStockItems.length}</strong>
            <span style={{ color: "rgba(28, 42, 35, 0.7)" }}>
              Items at or below reorder level
            </span>
          </article>
          <article className="stat-card">
            <span className="eyebrow" style={{ marginBottom: 0 }}>
              Produce on Hand
            </span>
            <strong>{produceStock.length}</strong>
            <span style={{ color: "rgba(28, 42, 35, 0.7)" }}>
              Harvested crop types remaining
            </span>
          </article>
        </section>

        <section className="dashboard-card" style={{ marginTop: 24 }}>
        <div className="section-heading">
          <div>
            <p className="eyebrow" style={{ marginBottom: 6 }}>
              Durable equipment
            </p>
            <h2>Farm Assets</h2>
            <p>Tractors, tools, and other long-term equipment.</p>
          </div>
          <span className="tag">
            {farmAssets.length} asset{farmAssets.length === 1 ? "" : "s"}
          </span>
        </div>

        {loading ? (
          <p role="status">Loading farm assets...</p>
        ) : farmAssets.length === 0 ? (
          <div className="empty-state">
            <p>
              No assets recorded yet. Register one through Record a Purchase
              and choose Asset as its type.
            </p>
          </div>
        ) : (
          <div className="task-list">
            {farmAssets.map((asset) => (
              <article className="task-item" key={asset.id}>
                <div>
                  <strong>{asset.name}</strong>
                  <p className="muted">
                    Purchased{" "}
                    {asset.asset_purchase_date
                      ? new Date(
                          `${asset.asset_purchase_date}T00:00:00`,
                        ).toLocaleDateString("en-NP")
                      : "date unavailable"}
                  </p>
                </div>
                <strong>
                  Rs.{" "}
                  {new Intl.NumberFormat("en-NP", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  }).format(Number(asset.asset_purchase_cost ?? 0))}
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
                From your harvest records
              </p>
              <h2>Produce on Hand</h2>
              <p>
                Harvests add to available produce, and recorded sales reduce it
                automatically.
              </p>
            </div>
            <Link
              href="/dashboard/harvests"
              className="button button-secondary button-small"
            >
              Manage harvests and sales
            </Link>
          </div>

          {loading ? (
            <p role="status">Loading harvested produce...</p>
          ) : produceStock.length === 0 ? (
            <div className="empty-state">
              <h3>No harvested produce in stock</h3>
              <p>
                Record a harvest to see unsold produce here.
              </p>
              <Link href="/dashboard/harvests" className="text-link">
                Record a harvest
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
                    <p className="muted">Unsold harvest</p>
                  </div>
                  <strong className="inventory-transaction-quantity">
                    {formatQuantity(produce.quantity)} {produce.unit}
                  </strong>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="dashboard-card">
          <div className="section-heading">
            <div>
              <h2>Manage Inventory</h2>
              <p>
                Record supply purchases and usage. Add a new supply as part of
                its first purchase.
              </p>
            </div>
            <div className="field" style={{ minWidth: 220 }}>
              <label htmlFor="inventory-action">Inventory action</label>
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
                <option value="">Choose an action</option>
                <option value="purchase">Record a purchase</option>
                <option value="usage">Record supply usage</option>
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
                  <label htmlFor="purchase-item">Supply</label>
                  <select
                    id="purchase-item"
                    value={selectedItemId}
                    onChange={(event) => {
                      setSelectedItemId(event.target.value);
                      setError("");
                    }}
                    required
                  >
                    <option value="">Select a supply</option>
                    {activeSupplies.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name} ({formatQuantity(item.current_quantity)}{" "}
                        {item.unit})
                      </option>
                    ))}
                    <option value={NEW_ITEM_ID}>+ Add a new item</option>
                  </select>
                </div>

                {selectedItemId === NEW_ITEM_ID && (
                  <>
                    <div className="field">
                      <label htmlFor="new-inventory-name">Item name</label>
                      <input
                        id="new-inventory-name"
                        type="text"
                        value={name}
                        onChange={(event) => setName(event.target.value)}
                        placeholder="e.g. Urea fertilizer or tractor"
                        maxLength={100}
                        required
                      />
                    </div>
                    <div className="field">
                      <label htmlFor="new-inventory-category">Item type</label>
                      <select
                        id="new-inventory-category"
                        value={category}
                        onChange={(event) =>
                          setCategory(event.target.value as InventoryCategory)
                        }
                      >
                        {supplyCategories.map((itemCategory) => (
                          <option key={itemCategory} value={itemCategory}>
                            {itemCategory}
                          </option>
                        ))}
                        <option value={ASSET_CATEGORY}>Asset</option>
                      </select>
                    </div>
                    {category !== ASSET_CATEGORY && (
                      <>
                        <div className="field">
                          <label htmlFor="new-inventory-unit">Unit</label>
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
                                {option}
                              </option>
                            ))}
                            <option value="other">Other unit</option>
                          </select>
                          {isCustomUnit && (
                            <input
                              type="text"
                              value={unit}
                              onChange={(event) => setUnit(event.target.value)}
                              placeholder="Enter unit"
                              maxLength={24}
                              aria-label="Custom inventory unit"
                              required
                            />
                          )}
                        </div>
                        <div className="field">
                          <label htmlFor="new-inventory-reorder">
                            Low-stock alert level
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
                    Quantity Purchased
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
                    placeholder="e.g. 50"
                    required
                  />
                </div>
                )}

                <div className="field">
                  <label htmlFor="purchase-cost">
                    {selectedItemId === NEW_ITEM_ID &&
                    category === ASSET_CATEGORY
                      ? "Total Purchase Cost (Rs.)"
                      : "Unit Cost (Rs.)"}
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
                        ? "Required"
                        : "Optional"
                    }
                    required={
                      selectedItemId === NEW_ITEM_ID &&
                      category === ASSET_CATEGORY
                    }
                  />
                </div>

                <div className="field">
                  <label htmlFor="purchase-date">Purchase Date</label>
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
                  <label htmlFor="purchase-notes">Notes</label>
                  <input
                    id="purchase-notes"
                    type="text"
                    value={purchaseNotes}
                    onChange={(event) => setPurchaseNotes(event.target.value)}
                    placeholder="Optional notes"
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
                    ? "Saving..."
                    : selectedItemId === NEW_ITEM_ID &&
                        category === ASSET_CATEGORY
                      ? "Register Asset"
                      : selectedItemId === NEW_ITEM_ID
                        ? "Add Supply and Record Purchase"
                        : "Record Purchase"}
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
                  Cancel
                </button>
              </div>

              {activeSupplies.length === 0 &&
                selectedItemId !== NEW_ITEM_ID && (
                <p className="empty-state">
                  Choose “Add a new item” to add your first supply or register
                  an asset.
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
                  <label htmlFor="usage-item">Inventory Item</label>
                  <select
                    id="usage-item"
                    value={usageItemId}
                    onChange={(event) => setUsageItemId(event.target.value)}
                    required
                  >
                    <option value="">Select an item</option>
                    {activeSupplies.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name} ({formatQuantity(item.current_quantity)}{" "}
                        {item.unit})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="field">
                  <label htmlFor="usage-quantity">Quantity Used</label>
                  <input
                    id="usage-quantity"
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={usageQuantity}
                    onChange={(event) => setUsageQuantity(event.target.value)}
                    placeholder="e.g. 5"
                    required
                  />
                </div>

                <div className="field">
                  <label htmlFor="usage-crop">Crop (Optional)</label>
                  <select
                    id="usage-crop"
                    value={usageCropId}
                    onChange={(event) => setUsageCropId(event.target.value)}
                  >
                    <option value="">No crop selected</option>
                    {crops.map((crop) => (
                      <option key={crop.id} value={crop.id}>
                        {crop.name}
                        {crop.variety ? ` (${crop.variety})` : ""}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="field">
                  <label htmlFor="usage-date">Usage Date</label>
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
                  <label htmlFor="usage-notes">Notes</label>
                  <input
                    id="usage-notes"
                    type="text"
                    value={usageNotes}
                    onChange={(event) => setUsageNotes(event.target.value)}
                    placeholder="Optional notes"
                  />
                </div>
              </div>

              <div className="form-actions">
                <button
                  type="submit"
                  className="button button-primary"
                  disabled={saving || activeSupplies.length === 0}
                >
                  {saving ? "Saving..." : "Record Usage"}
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
                  Cancel
                </button>
              </div>

              {activeSupplies.length === 0 && (
                <p className="empty-state">
                  Add an inventory item before recording usage.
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
                Stock Overview
              </p>
              <h2
                style={{
                  fontSize: "1.7rem",
                  color: "var(--farm-green-deep)",
                }}
              >
                Your Inventory
              </h2>
            </div>
            <span className="tag">
              {activeSupplies.length} supply{activeSupplies.length === 1 ? "" : "ies"}
            </span>
          </div>

          {loading ? (
            <p role="status">Loading your inventory...</p>
          ) : loadFailed ? (
            <button
              type="button"
              className="button button-secondary"
              onClick={() => void loadData()}
            >
              Retry
            </button>
          ) : activeSupplies.length === 0 ? (
            <div className="empty-state">
              <h3>No inventory items yet</h3>
              <p style={{ color: "rgba(28, 42, 35, 0.7)" }}>
                Your farm supplies will appear here once inventory is added.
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
                        <span className="tag">{item.category}</span>
                        {isLowStock && (
                          <span
                            className="tag"
                            style={{
                              background: "rgba(190, 90, 45, 0.12)",
                              color: "#9a4528",
                            }}
                          >

                            Low stock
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
                        Reorder level: {formatQuantity(item.reorder_level)} ·
                        Unit: {item.unit}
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
                        {formatQuantity(item.current_quantity)}
                      </strong>
                      <span className="tag">Unit: {item.unit}</span>
                      <span
                        style={{
                          color: "rgba(28, 42, 35, 0.65)",
                          fontSize: "0.85rem",
                        }}
                      >
                      
                        Available stock
                      </span>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

          <section className="dashboard-card" style={{ marginTop: 24 }}>
          <h2>Transaction History</h2>
          <p className="muted">Recent purchases and usage records.</p>

          {loading ? (
            <p role="status">Loading transaction history...</p>
          ) : transactions.length === 0 ? (
            <div className="empty-state">
              <p>No inventory transactions recorded yet.</p>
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
                  ? `+${formatQuantity(quantity)}`
                  : isUsage
                    ? `-${formatQuantity(quantity)}`
                    : `${quantity > 0 ? "+" : ""}${formatQuantity(quantity)}`;

                return (
                  <div className="task-item" key={transaction.id}>
                    <div>
                      <strong>{item?.name ?? "Unknown item"}</strong>
                      <p>
                        {transaction.transaction_type.charAt(0).toUpperCase() +
                          transaction.transaction_type.slice(1)}
                        {" · "}
                        {new Date(
                          `${transaction.transaction_date}T00:00:00`,
                        ).toLocaleDateString("en-NP")}
                      </p>
                      {crop && <p>Crop: {crop.name}</p>}
                      {transaction.notes && <p>{transaction.notes}</p>}
                      {isPurchase && transaction.unit_cost !== null && (
                        <p>
                          Unit cost: Rs.{" "}
                          {Number(transaction.unit_cost).toFixed(2)}
                        </p>
                      )}
                    </div>
                    <div className="inventory-transaction-quantity">
                      <strong>{quantityLabel}</strong>
                      {item?.unit && (
                        <span className="tag">Unit: {item.unit}</span>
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
