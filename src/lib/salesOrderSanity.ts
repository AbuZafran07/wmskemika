// Pencegah salah ketik saat simpan/approve Sales Order.
// Hanya menghasilkan peringatan; keputusan lanjut tetap di tangan user (konfirmasi).

export const SO_TOTAL_WARNING_THRESHOLD = 5_000_000_000;
export const SO_PRICE_MULTIPLIER_THRESHOLD = 10;

export interface SanityItem {
  product_name: string;
  unit_price: number;
  selling_price?: number | null;
}

export type SanityWarning =
  | { kind: "total"; grandTotal: number; threshold: number }
  | { kind: "price"; productName: string; unitPrice: number; sellingPrice: number; ratio: number };

export function getSalesOrderSanityWarnings(grandTotal: number, items: SanityItem[]): SanityWarning[] {
  const warnings: SanityWarning[] = [];
  const total = Number(grandTotal);
  if (Number.isFinite(total) && total > SO_TOTAL_WARNING_THRESHOLD) {
    warnings.push({ kind: "total", grandTotal: total, threshold: SO_TOTAL_WARNING_THRESHOLD });
  }
  for (const item of items) {
    const unitPrice = Number(item.unit_price);
    const sellingPrice = Number(item.selling_price ?? 0);
    // Produk tanpa harga jual master tidak bisa dibandingkan.
    if (!Number.isFinite(unitPrice) || !Number.isFinite(sellingPrice) || sellingPrice <= 0) continue;
    if (unitPrice > sellingPrice * SO_PRICE_MULTIPLIER_THRESHOLD) {
      warnings.push({
        kind: "price",
        productName: item.product_name,
        unitPrice,
        sellingPrice,
        ratio: unitPrice / sellingPrice,
      });
    }
  }
  return warnings;
}
