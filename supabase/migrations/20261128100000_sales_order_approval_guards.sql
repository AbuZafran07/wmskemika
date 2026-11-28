-- Integrasi insentif penjualan Sales Pulse — guard rail di Sales Order.
-- Aditif: tidak mengubah sales_order_create/update/approve/cancel RPC,
-- kecuali satu perbaikan kecil di sales_order_cancel_delivered (lihat Bagian 3)
-- yang menambahkan kolom audit yang sudah ada tapi belum pernah diisi di RPC itu.

-- ============================================================
-- 1) Backfill approved_at untuk SO lama dari audit_logs (jika kosong)
-- ============================================================
UPDATE public.sales_order_headers soh
SET approved_at = al.first_approved_at
FROM (
  SELECT ref_id, MIN(created_at) AS first_approved_at
  FROM public.audit_logs
  WHERE module = 'Sales Order'
    AND action = 'APPROVE'
    AND ref_table = 'sales_order_headers'
    AND ref_id IS NOT NULL
  GROUP BY ref_id
) al
WHERE soh.id = al.ref_id
  AND soh.approved_at IS NULL
  AND soh.status IN ('approved', 'partially_delivered', 'completed', 'delivered');

-- ============================================================
-- 2) Trigger guard di sales_order_headers:
--    - so_date tidak boleh backdate (dibanding hari ini WIB) saat INSERT
--    - approved_at diisi otomatis sekali saat status pertama kali 'approved',
--      lalu immutable (UPDATE ke kolom ini ditolak)
--    - so_date terkunci begitu SO pernah approved
--    - approve ditolak jika customer_po_number kosong DAN po_document_url kosong
-- ============================================================
CREATE OR REPLACE FUNCTION public.sales_order_header_guard()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
DECLARE
  v_today_wib date;
BEGIN
  v_today_wib := (now() AT TIME ZONE 'Asia/Jakarta')::date;

  IF TG_OP = 'INSERT' THEN
    -- Kalibrasi dikecualikan: order_date di alur itu = tanggal alat DITERIMA,
    -- yang sah berupa hari sebelumnya (barang masuk, baru diinput belakangan).
    -- Aturan no-backdate ini soal insentif penjualan SO reguler, bukan intake kalibrasi.
    IF (NEW.order_type IS DISTINCT FROM 'calibration')
       AND NEW.order_date IS NOT NULL AND NEW.order_date < v_today_wib THEN
      RAISE EXCEPTION 'Tanggal SO tidak boleh backdate (sebelum hari ini, WIB)';
    END IF;
    RETURN NEW;
  END IF;

  -- TG_OP = 'UPDATE' dari sini

  -- approved_at: auto-isi sekali saat transisi pertama ke 'approved'
  IF NEW.status = 'approved' AND OLD.status IS DISTINCT FROM 'approved' AND OLD.approved_at IS NULL THEN
    NEW.approved_at := now();
  END IF;

  -- approved_at immutable setelah terisi
  IF OLD.approved_at IS NOT NULL AND NEW.approved_at IS DISTINCT FROM OLD.approved_at THEN
    RAISE EXCEPTION 'approved_at tidak dapat diubah setelah Sales Order di-approve';
  END IF;

  -- Blokir approve jika No. PO/SP/kontrak customer kosong & dokumen belum diunggah
  IF NEW.status = 'approved' AND OLD.status IS DISTINCT FROM 'approved' THEN
    IF (NEW.customer_po_number IS NULL OR btrim(NEW.customer_po_number) = '')
       AND (NEW.po_document_url IS NULL OR btrim(NEW.po_document_url) = '') THEN
      RAISE EXCEPTION 'SO tidak dapat di-approve: No. PO/SP/kontrak customer kosong dan lampiran dokumen belum diunggah';
    END IF;
  END IF;

  -- so_date terkunci setelah SO pernah approved
  IF OLD.approved_at IS NOT NULL AND NEW.order_date IS DISTINCT FROM OLD.order_date THEN
    RAISE EXCEPTION 'Tanggal SO tidak dapat diubah setelah Sales Order di-approve';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_sales_order_header_guard_insert ON public.sales_order_headers;
CREATE TRIGGER trg_sales_order_header_guard_insert
  BEFORE INSERT ON public.sales_order_headers
  FOR EACH ROW
  EXECUTE FUNCTION public.sales_order_header_guard();

DROP TRIGGER IF EXISTS trg_sales_order_header_guard_update ON public.sales_order_headers;
CREATE TRIGGER trg_sales_order_header_guard_update
  BEFORE UPDATE ON public.sales_order_headers
  FOR EACH ROW
  EXECUTE FUNCTION public.sales_order_header_guard();

-- ============================================================
-- 3) Fix: sales_order_cancel_delivered belum pernah mengisi
--    cancel_reason/cancelled_by/cancelled_at (kolom sudah ada, dipakai
--    oleh sales_order_cancel biasa, tapi terlewat di RPC khusus ini).
--    Perlu diisi supaya payload wms-so-cancelled punya cancelled_at yang benar.
--    Tidak ada perubahan validasi/otorisasi/alur — hanya field yang diisi.
-- ============================================================
CREATE OR REPLACE FUNCTION public.sales_order_cancel_delivered(order_id uuid, reason text)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_user_id uuid;
  v_status text;
  v_so_number text;
  v_items json;
BEGIN
  v_user_id := auth.uid();
  IF v_user_id IS NULL THEN
    RETURN json_build_object('success', false, 'error', 'Authentication required');
  END IF;

  IF NOT has_any_role(v_user_id, ARRAY['super_admin'::app_role]) THEN
    RETURN json_build_object('success', false, 'error', 'Hanya super_admin yang dapat membatalkan SO yang sudah delivered');
  END IF;

  IF reason IS NULL OR length(trim(reason)) < 20 THEN
    RETURN json_build_object('success', false, 'error', 'Alasan minimal 20 karakter');
  END IF;

  SELECT status, sales_order_number INTO v_status, v_so_number
  FROM sales_order_headers
  WHERE id = order_id AND (is_deleted = false OR is_deleted IS NULL);

  IF v_so_number IS NULL THEN
    RETURN json_build_object('success', false, 'error', 'Order not found');
  END IF;

  IF v_status NOT IN ('delivered', 'partially_delivered') THEN
    RETURN json_build_object('success', false, 'error', 'RPC ini khusus SO yang sudah delivered. Gunakan cancel biasa.');
  END IF;

  SELECT COALESCE(json_agg(t), '[]'::json) INTO v_items
  FROM (
    SELECT soi.product_id, soi.batch_id, SUM(soi.qty_out)::int AS qty
    FROM stock_out_items soi
    JOIN stock_out_headers soh ON soh.id = soi.stock_out_id
    WHERE soh.sales_order_id = order_id AND soh.booking_status = 'delivered'
    GROUP BY soi.product_id, soi.batch_id
  ) t;

  UPDATE sales_order_headers
  SET status = 'cancelled',
      cancel_reason = trim(reason),
      cancelled_by = v_user_id,
      cancelled_at = now(),
      updated_at = now()
  WHERE id = order_id;

  UPDATE delivery_requests
  SET board_status = 'archived', moved_by = v_user_id, moved_at = now(), updated_at = now()
  WHERE sales_order_id = order_id AND board_status <> 'archived';

  INSERT INTO audit_logs (user_id, user_email, action, module, ref_table, ref_id, ref_no, new_data)
  VALUES (v_user_id, get_user_email(v_user_id), 'CANCEL_DELIVERED', 'Sales Order', 'sales_order_headers', order_id, v_so_number,
          json_build_object('status', 'cancelled', 'reason', trim(reason)));

  RETURN json_build_object('success', true, 'sales_order_number', v_so_number, 'delivered_items', v_items);
EXCEPTION WHEN OTHERS THEN
  RETURN json_build_object('success', false, 'error', get_sanitized_error_message(SQLSTATE, SQLERRM));
END;
$$;
