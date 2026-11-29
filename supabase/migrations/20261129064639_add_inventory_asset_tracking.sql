ALTER TABLE public.inventory_items
    DROP CONSTRAINT IF EXISTS inventory_items_category_check;

ALTER TABLE public.inventory_items
    ADD CONSTRAINT inventory_items_category_check
    CHECK (
        category IN (
            'Seeds',
            'Fertilizers',
            'Pesticides',
            'Tools',
            'Equipment',
            'Others',
            'Assets'
        )
    );

ALTER TABLE public.inventory_items
    ADD COLUMN asset_purchase_date DATE,
    ADD COLUMN asset_purchase_cost NUMERIC(12, 2);

ALTER TABLE public.inventory_items
    ADD CONSTRAINT inventory_items_asset_purchase_details_check
    CHECK (
        (
            category = 'Assets'
            AND asset_purchase_date IS NOT NULL
            AND asset_purchase_cost IS NOT NULL
            AND asset_purchase_cost >= 0
        )
        OR (
            category <> 'Assets'
            AND asset_purchase_date IS NULL
            AND asset_purchase_cost IS NULL
        )
    );