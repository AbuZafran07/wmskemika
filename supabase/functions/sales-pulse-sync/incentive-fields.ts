// Field wajib untuk integrasi insentif Sales Pulse (event wms-so-approved & wms-so-updated).
// Murni tanpa I/O agar bisa diuji dari src/lib.

export interface SoIncentiveHeader {
  id: string;
  grand_total: number | string | null;
  total_amount: number | string | null;
  shipping_cost?: number | string | null;
  tax_rate?: number | string | null;
  approved_at: string | null;
}

export interface SoIncentiveFields {
  wms_so_id: string;
  total_value: number;
  subtotal_gross: number;
  approved_at: string | null;
  /** PPN aktual (rupiah bulat). Tidak ada bila kolom total null atau hasilnya negatif. */
  tax_amount?: number;
  shipping_cost: number;
  tax_rate: number | null;
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isUuid(value: unknown): value is string {
  return typeof value === "string" && UUID_RE.test(value);
}

function toIso(value: string | null | undefined): string | null {
  if (!value) return null;
  const time = new Date(value).getTime();
  return Number.isFinite(time) ? new Date(time).toISOString() : null;
}

function toNumberOrNull(value: number | string | null | undefined): number | null {
  if (value === null || value === undefined || value === "") return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

/**
 * PPN yang benar-benar tercatat di SO = grand_total − total_amount − shipping_cost.
 * Sengaja TIDAK memakai tax_rate: di data lama tax_rate tidak selalu cocok dengan PPN yang ditagih.
 * shipping_cost null dianggap 0; grand_total/total_amount null atau hasil negatif → undefined.
 */
export function computeActualTaxAmount(header: SoIncentiveHeader): number | undefined {
  const grandTotal = toNumberOrNull(header.grand_total);
  const totalAmount = toNumberOrNull(header.total_amount);
  if (grandTotal === null || totalAmount === null) return undefined;
  const shipping = toNumberOrNull(header.shipping_cost) ?? 0;
  const tax = Math.round(grandTotal - totalAmount - shipping);
  return tax < 0 ? undefined : tax;
}

/**
 * total_value = grand_total (termasuk PPN & ongkir), subtotal_gross = total_amount (DPP),
 * approved_at = waktu approval PERTAMA (audit log APPROVE paling awal; header.approved_at
 * ikut tertimpa saat SO direvisi lalu di-approve ulang), tax_amount = PPN aktual.
 */
export function buildSoIncentiveFields(
  header: SoIncentiveHeader,
  firstApprovalLoggedAt: string | null,
): SoIncentiveFields {
  const candidates = [toIso(firstApprovalLoggedAt), toIso(header.approved_at)].filter(
    (v): v is string => v !== null,
  );
  candidates.sort();
  const grandTotal = Number(header.grand_total ?? 0);
  const totalAmount = Number(header.total_amount ?? 0);
  const taxAmount = computeActualTaxAmount(header);
  return {
    wms_so_id: header.id,
    total_value: Math.round(Number.isFinite(grandTotal) ? grandTotal : 0),
    subtotal_gross: Number.isFinite(totalAmount) ? totalAmount : 0,
    approved_at: candidates[0] ?? null,
    ...(taxAmount !== undefined ? { tax_amount: taxAmount } : {}),
    shipping_cost: toNumberOrNull(header.shipping_cost) ?? 0,
    tax_rate: toNumberOrNull(header.tax_rate),
  };
}
