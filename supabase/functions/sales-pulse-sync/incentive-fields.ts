// Field wajib untuk integrasi insentif Sales Pulse (event wms-so-approved & wms-so-updated).
// Murni tanpa I/O agar bisa diuji dari src/lib.

export interface SoIncentiveHeader {
  id: string;
  grand_total: number | string | null;
  total_amount: number | string | null;
  approved_at: string | null;
}

export interface SoIncentiveFields {
  wms_so_id: string;
  total_value: number;
  subtotal_gross: number;
  approved_at: string | null;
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

/**
 * total_value = grand_total (termasuk PPN & ongkir), subtotal_gross = total_amount (DPP),
 * approved_at = waktu approval PERTAMA (audit log APPROVE paling awal; header.approved_at
 * ikut tertimpa saat SO direvisi lalu di-approve ulang).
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
  return {
    wms_so_id: header.id,
    total_value: Math.round(Number.isFinite(grandTotal) ? grandTotal : 0),
    subtotal_gross: Number.isFinite(totalAmount) ? totalAmount : 0,
    approved_at: candidates[0] ?? null,
  };
}
