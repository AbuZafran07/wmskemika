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
    shipping_cost: 0,
    tax_rate: null,
    tax_amount: 5_789_465,
  });
});

// Nilai dari data asli sales_order_headers (grand_total, total_amount, shipping_cost, tax_rate).
const realSo = (grand_total: number, total_amount: number, shipping_cost: number, tax_rate: number) =>
  buildSoIncentiveFields(
    { id: '11111111-2222-3333-4444-555555555555', grand_total, total_amount, shipping_cost, tax_rate, approved_at: null },
    null,
  );

test('tax_amount SO/20261127.03 (tanpa PPN) = 0', () => {
  const f = realSo(850_000, 850_000, 0, 0);
  assert.equal(f.tax_amount, 0);
  assert.equal(f.shipping_cost, 0);
  assert.equal(f.tax_rate, 0);
});

test('tax_amount SO/20261201.02 = 3.771.482 (ongkir tidak ikut)', () => {
  const f = realSo(44_118_282, 34_286_200, 6_060_600, 11);
  assert.equal(f.tax_amount, 3_771_482);
  assert.equal(f.shipping_cost, 6_060_600);
  assert.equal(f.tax_rate, 11);
});

test('tax_amount SO/20261201.03 = 5.205.365', () => {
  assert.equal(realSo(53_832_225, 47_321_500, 1_305_360, 11).tax_amount, 5_205_365);
});

test('tax_amount memakai PPN tercatat, bukan tax_rate (SO lama tax_rate 0 tapi PPN ditagih)', () => {
  assert.equal(realSo(943_500, 850_000, 0, 0).tax_amount, 93_500);
});

test('tax_amount tidak dikirim bila negatif atau total null; ongkir null = 0', () => {
  assert.equal('tax_amount' in realSo(100, 200, 0, 0), false);
  const nullTotal = buildSoIncentiveFields(
    { id: 'x', grand_total: null, total_amount: 100, shipping_cost: null, approved_at: null },
    null,
  );
  assert.equal('tax_amount' in nullTotal, false);
  assert.equal(nullTotal.shipping_cost, 0);
  const nullShipping = buildSoIncentiveFields(
    { id: 'x', grand_total: '111', total_amount: '100', shipping_cost: null, approved_at: null },
    null,
  );
  assert.equal(nullShipping.tax_amount, 11);
});
