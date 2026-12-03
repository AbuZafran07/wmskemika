import { test } from 'node:test';
import { strictEqual, ok } from 'node:assert';
import { randomUUID } from 'node:crypto';
import postgres from 'postgres';

// All fixtures and RPC writes are rolled back, including when an assertion fails.
for (const withBooking of [false, true]) {
  test(`SO cancellation archives delivery and releases ${withBooking ? 'a booking' : 'no bookings'}`, {
    skip: process.env.SO_CANCEL_TEST !== '1',
  }, async () => {
    const connection = process.env.SUPABASE_DB_URL;
    ok(connection, 'A database test connection is required');
    const sql = postgres(connection, { max: 1 });
    const rollback = new Error('Rollback successful cancellation test');
    const orderId = randomUUID();
    const stockOutId = randomUUID();
    const number = `QA-CANCEL-${orderId}`;
    try {
      await sql.begin(async (tx) => {
        const [actor] = await tx`
          SELECT r.user_id FROM public.user_roles r
          JOIN public.profiles p ON p.id = r.user_id
          WHERE r.role IN ('super_admin', 'admin') AND p.is_active = true LIMIT 1`;
        ok(actor, 'An active approver is required');
        await tx`SELECT set_config('request.jwt.claims', ${JSON.stringify({ sub: actor.user_id, role: 'authenticated' })}, true)`;
        await tx`
          INSERT INTO public.sales_order_headers
            (id, sales_order_number, order_date, sales_name, customer_id,
             allocation_type, project_instansi, delivery_deadline, status, created_by)
          SELECT ${orderId}, ${number}, CURRENT_DATE, 'QA rollback', id,
            'sample', 'QA rollback', CURRENT_DATE, 'approved', ${actor.user_id}
          FROM public.customers LIMIT 1`;
        await tx`
          INSERT INTO public.delivery_requests (sales_order_id, board_status)
          VALUES (${orderId}, 'new_order')`;
        if (withBooking) {
          await tx`
            INSERT INTO public.sales_order_items
              (sales_order_id, product_id, unit_price, ordered_qty, item_type)
            SELECT ${orderId}, id, 100, 1, 'product' FROM public.products LIMIT 1`;
          await tx`
            INSERT INTO public.stock_out_headers
              (id, stock_out_number, sales_order_id, delivery_date, booking_status)
            VALUES (${stockOutId}, ${number}, ${orderId}, CURRENT_DATE, 'booked')`;
        }
        const [response] = await tx`
          SELECT public.sales_order_cancel(${orderId}::uuid, 'Pengujian pembatalan tanpa menyimpan data') AS result`;
        strictEqual(response.result.success, true, JSON.stringify(response.result));
        const [order] = await tx`SELECT status FROM public.sales_order_headers WHERE id = ${orderId}`;
        strictEqual(order.status, 'cancelled');
        const [card] = await tx`SELECT board_status FROM public.delivery_requests WHERE sales_order_id = ${orderId}`;
        strictEqual(card.board_status, 'archived');
        if (withBooking) {
          const [booking] = await tx`SELECT booking_status FROM public.stock_out_headers WHERE id = ${stockOutId}`;
          strictEqual(booking.booking_status, 'released');
          const [audit] = await tx`
            SELECT ref_no FROM public.audit_logs
            WHERE ref_id = ${stockOutId} AND action = 'release_booking'`;
          strictEqual(audit.ref_no, number);
        }
        const [audit] = await tx`
          SELECT ref_no FROM public.audit_logs WHERE ref_id = ${orderId} AND action = 'CANCEL'`;
        strictEqual(audit.ref_no, number);
        throw rollback;
      }).catch((error: unknown) => {
        if (error !== rollback) throw error;
      });
      const [remaining] = await sql`SELECT count(*)::int AS count FROM public.sales_order_headers WHERE id = ${orderId}`;
      strictEqual(remaining.count, 0, 'The test must not persist an SO');
    } finally {
      await sql.end();
    }
  });
}