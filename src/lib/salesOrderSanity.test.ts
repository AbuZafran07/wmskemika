import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getSalesOrderSanityWarnings } from './salesOrderSanity';
import { buildSoIncentiveFields } from '../../supabase/functions/sales-pulse-sync/incentive-fields';

test('warns only when SO total is above Rp5.000.000.000', () => {
  assert.deepEqual(getSalesOrderSanityWarnings(5_000_000_000, []), []);
  const warnings = getSalesOrderSanityWarnings(5_000_000_001, []);
  assert.equal(warnings.length, 1);
  assert.equal(warnings[0].kind, 'total');
});

test('warns only when unit price is above 10x the master selling price', () => {
  assert.deepEqual(
    getSalesOrderSanityWarnings(1_000, [{ product_name: 'A', unit_price: 1_000_000, selling_price: 100_000 }]),
    [],
  );
  const warnings = getSalesOrderSanityWarnings(1_000, [
    { product_name: 'A', unit_price: 1_000_001, selling_price: 100_000 },
    { product_name: 'Tanpa harga jual', unit_price: 9_999_999, selling_price: 0 },
  ]);
  assert.equal(warnings.length, 1);
  assert.equal(warnings[0].kind === 'price' && warnings[0].productName, 'A');
});

test('Sales Pulse incentive fields use SO id, grand total, DPP and first approval time', () => {
  const fields = buildSoIncentiveFields(
    {
      id: '11111111-2222-3333-4444-555555555555',
      grand_total: 58_420_967,
      total_amount: 52_631_502,
      approved_at: '2026-04-02T08:00:00+00:00',
    },
    '2026-03-26T03:15:00.123+00:00',
  );
  assert.deepEqual(fields, {
    wms_so_id: '11111111-2222-3333-4444-555555555555',
    total_value: 58_420_967,
    subtotal_gross: 52_631_502,
    approved_at: '2026-03-26T03:15:00.123Z',
  });
});
