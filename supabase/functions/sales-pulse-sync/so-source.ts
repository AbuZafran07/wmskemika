// Load the canonical WMS record for a Sales Pulse sync from the database.
// Identifiers and content sent to Sales Pulse always come from these rows,
// never from the request body, so a caller cannot rewrite external records.

export function sanitizeSalesPulseReference(value: unknown): string | null {
  if (value === null || value === undefined) return null;
  const raw = String(value).trim().toUpperCase();
  if (!raw) return null;
  const cleaned = raw.replace(/[^A-Z0-9-]/g, "");
  if (!cleaned.startsWith("REF-") || cleaned.length <= 4) return null;
  return cleaned;
}

export function normalizeNaturalKey(value: unknown): string | null {
  if (value === null || value === undefined) return null;
  const cleaned = String(value).trim().replace(/\s+/g, " ").toUpperCase();
  return cleaned || null;
}

export interface SoSource {
  id: string;
  so_number: string;
  so_date: string | null;
  status: string;
  reference_number: string | null;
  customer_name: string | null;
  customer_po_raw: string | null;
  cancelled_at: string | null;
  cancel_reason: string | null;
  items: Array<{
    sku: string | null;
    product_name: string;
    category: string | null;
    unit: string;
    qty: number;
    price_per_unit: number;
    other_cost: number;
  }>;
}

// deno-lint-ignore no-explicit-any
export async function loadSoSource(adminClient: any, salesOrderId: string): Promise<SoSource | null> {
  const { data: header, error } = await adminClient
    .from("sales_order_headers")
    .select(
      "id, sales_order_number, order_date, status, is_deleted, customer_po_number, sales_pulse_reference_number, cancelled_at, cancel_reason, customer:customers(name)",
    )
    .eq("id", salesOrderId)
    .maybeSingle();
  if (error || !header) {
    if (error) console.error("[sales-pulse-sync] failed to load SO:", error.message);
    return null;
  }

  const { data: itemRows } = await adminClient
    .from("sales_order_items")
    .select("ordered_qty, unit_price, product:products(sku, name, category:categories(name), unit:units(name))")
    .eq("sales_order_id", salesOrderId);

  // deno-lint-ignore no-explicit-any
  const items = (itemRows || []).map((item: any) => ({
    sku: item.product?.sku || null,
    product_name: item.product?.name || "Produk",
    category: item.product?.category?.name || null,
    unit: item.product?.unit?.name || "pcs",
    qty: Number(item.ordered_qty ?? 0),
    price_per_unit: Number(item.unit_price ?? 0),
    other_cost: 0,
  })).filter((item: { qty: number; price_per_unit: number }) => item.qty > 0 && item.price_per_unit >= 0);

  return {
    id: header.id,
    so_number: header.sales_order_number,
    so_date: header.order_date ?? null,
    status: header.status,
    reference_number: sanitizeSalesPulseReference(
      header.sales_pulse_reference_number || header.customer_po_number,
    ),
    customer_name: header.customer?.name ?? null,
    customer_po_raw: header.customer_po_number ?? null,
    cancelled_at: header.cancelled_at ?? null,
    cancel_reason: header.cancel_reason ?? null,
    items,
  };
}

/** SO statuses that mean the order was approved at some point and is still live. */
export const SYNCABLE_SO_STATUSES = ["approved", "partially_delivered", "delivered", "completed"];

// deno-lint-ignore no-explicit-any
async function findByNaturalKey(adminClient: any, table: string, column: string, key: string, select: string) {
  const escaped = key.replace(/[\\%_]/g, (c) => `\\${c}`);
  const { data, error } = await adminClient.from(table).select(select).ilike(column, escaped).limit(20);
  if (error) {
    console.error(`[sales-pulse-sync] failed to load ${table}:`, error.message);
    return null;
  }
  // deno-lint-ignore no-explicit-any
  const matches = (data || []).filter((row: any) => normalizeNaturalKey(row[column]) === key);
  // Prefer the live (not soft-deleted) record when several share the key.
  // deno-lint-ignore no-explicit-any
  return matches.find((row: any) => !row.deleted_at) ?? matches[0] ?? null;
}

// deno-lint-ignore no-explicit-any
export async function loadProductSource(adminClient: any, sku: string) {
  // deno-lint-ignore no-explicit-any
  const row: any = await findByNaturalKey(
    adminClient, "products", "sku", sku,
    "sku, name, purchase_price, selling_price, is_active, deleted_at, category:categories(name), unit:units(name)",
  );
  if (!row) return null;
  return {
    sku,
    name: String(row.name ?? "").trim().slice(0, 255),
    is_active: row.is_active !== false && !row.deleted_at,
    selling_price: row.selling_price ?? null,
    purchase_price: row.purchase_price ?? null,
    unit: row.unit?.name ?? null,
    category: row.category?.name ?? null,
  };
}

// deno-lint-ignore no-explicit-any
export async function loadCustomerSource(adminClient: any, code: string) {
  // deno-lint-ignore no-explicit-any
  const row: any = await findByNaturalKey(
    adminClient, "customers", "code", code,
    "code, name, customer_type, pic, phone, email, city, is_active, deleted_at",
  );
  if (!row) return null;
  return {
    code,
    name: String(row.name ?? "").trim().slice(0, 255),
    is_active: row.is_active !== false && !row.deleted_at,
    customer_type: row.customer_type ?? null,
    pic: row.pic ?? null,
    phone: row.phone ?? null,
    email: row.email ?? null,
    city: row.city ?? null,
  };
}
