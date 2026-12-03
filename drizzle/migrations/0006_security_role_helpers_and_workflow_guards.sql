
-- 1) Role helpers: inactive accounts lose access; callers may only check themselves
--    (admins and server/service contexts excepted); no anonymous access.
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role app_role)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT
    (_user_id = auth.uid() OR auth.uid() IS NULL OR EXISTS (
       SELECT 1 FROM public.user_roles a
       WHERE a.user_id = auth.uid() AND a.role IN ('super_admin','admin')))
    AND EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
    AND NOT EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = _user_id AND p.is_active = false)
$function$;

CREATE OR REPLACE FUNCTION public.has_any_role(_user_id uuid, _roles app_role[])
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT
    (_user_id = auth.uid() OR auth.uid() IS NULL OR EXISTS (
       SELECT 1 FROM public.user_roles a
       WHERE a.user_id = auth.uid() AND a.role IN ('super_admin','admin')))
    AND EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = ANY(_roles))
    AND NOT EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = _user_id AND p.is_active = false)
$function$;

CREATE OR REPLACE FUNCTION public.get_user_role(_user_id uuid)
 RETURNS app_role
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT ur.role FROM public.user_roles ur
  WHERE ur.user_id = _user_id
    AND (_user_id = auth.uid() OR auth.uid() IS NULL OR EXISTS (
       SELECT 1 FROM public.user_roles a
       WHERE a.user_id = auth.uid() AND a.role IN ('super_admin','admin')))
    AND NOT EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = _user_id AND p.is_active = false)
  ORDER BY CASE ur.role WHEN 'super_admin' THEN 1 WHEN 'admin' THEN 2 ELSE 3 END
  LIMIT 1
$function$;

-- 2) get_user_email: only for the caller themself, staff with a role, or server contexts.
CREATE OR REPLACE FUNCTION public.get_user_email(_user_id uuid)
 RETURNS text
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT u.email FROM auth.users u
  WHERE u.id = _user_id
    AND (
      _user_id = auth.uid()
      OR auth.uid() IS NULL
      OR (EXISTS (SELECT 1 FROM public.user_roles r WHERE r.user_id = auth.uid())
          AND NOT EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.is_active = false))
    )
$function$;

-- 3) Policies that call the role helpers apply to signed-in users only (anon could never pass them).
DO $$
DECLARE r record;
BEGIN
  FOR r IN
    SELECT schemaname, tablename, policyname
    FROM pg_policies
    WHERE schemaname IN ('public','storage')
      AND roles && ARRAY['public','anon']::name[]
      AND concat(qual, ' ', with_check) ~ '(has_role|has_any_role|get_user_role|get_user_email)\('
  LOOP
    EXECUTE format('ALTER POLICY %I ON %I.%I TO authenticated', r.policyname, r.schemaname, r.tablename);
  END LOOP;
  IF EXISTS (SELECT 1 FROM pg_policies WHERE roles && ARRAY['public','anon']::name[]
             AND concat(qual, ' ', with_check) ~ '(^|[^A-Za-z0-9_.]|public\.)(has_role|has_any_role)\(') THEN
    RAISE EXCEPTION 'a policy that calls a role helper still applies to anon';
  END IF;
END $$;

REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM public, anon;
REVOKE EXECUTE ON FUNCTION public.has_any_role(uuid, public.app_role[]) FROM public, anon;
REVOKE EXECUTE ON FUNCTION public.get_user_role(uuid) FROM public, anon;
REVOKE EXECUTE ON FUNCTION public.get_user_email(uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.has_any_role(uuid, public.app_role[]) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.get_user_role(uuid) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.get_user_email(uuid) TO authenticated, service_role;

-- 4) Plan orders: no direct writes by warehouse/purchasing; workflow goes through RPCs.
DROP POLICY IF EXISTS "Authorized users can manage plan orders" ON public.plan_order_headers;
CREATE POLICY "Admins can update plan orders" ON public.plan_order_headers
  FOR UPDATE TO authenticated
  USING ((select public.has_any_role((select auth.uid()), ARRAY['super_admin','admin']::app_role[])))
  WITH CHECK ((select public.has_any_role((select auth.uid()), ARRAY['super_admin','admin']::app_role[])));

-- 5) Inventory balances: only changed by stock workflow RPCs, never by direct table writes.
DROP POLICY IF EXISTS "Authorized users can manage inventory" ON public.inventory_batches;

-- 6) Urgent/Cito approval fields on delivery comments can only be set by approvers.
CREATE OR REPLACE FUNCTION public.trg_guard_delivery_comment_approval()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_uid uuid := auth.uid();
  v_is_approver boolean;
BEGIN
  IF v_uid IS NULL THEN RETURN NEW; END IF; -- server / service context
  v_is_approver := public.has_any_role(v_uid, ARRAY['super_admin','admin','warehouse','finance']::app_role[]);

  IF TG_OP = 'INSERT' THEN
    IF (NEW.approval_status IS NOT NULL AND NEW.approval_status <> 'pending')
       OR NEW.approved_by IS NOT NULL OR NEW.approved_at IS NOT NULL OR NEW.rejected_reason IS NOT NULL THEN
      IF NOT v_is_approver THEN
        RAISE EXCEPTION 'Not authorized: hanya Warehouse/Finance/Admin yang dapat menyetujui permintaan' USING ERRCODE = '42501';
      END IF;
    END IF;
    RETURN NEW;
  END IF;

  IF NEW.approval_status IS DISTINCT FROM OLD.approval_status
     OR NEW.approved_by IS DISTINCT FROM OLD.approved_by
     OR NEW.approved_at IS DISTINCT FROM OLD.approved_at
     OR NEW.rejected_reason IS DISTINCT FROM OLD.rejected_reason
     OR NEW.label_request_id IS DISTINCT FROM OLD.label_request_id THEN
    IF NOT v_is_approver THEN
      RAISE EXCEPTION 'Not authorized: hanya Warehouse/Finance/Admin yang dapat menyetujui permintaan' USING ERRCODE = '42501';
    END IF;
    IF NEW.approved_by IS NOT NULL AND NEW.approved_by IS DISTINCT FROM OLD.approved_by AND NEW.approved_by <> v_uid THEN
      RAISE EXCEPTION 'approved_by harus pengguna yang menyetujui' USING ERRCODE = '42501';
    END IF;
  END IF;
  RETURN NEW;
END
$function$;

REVOKE EXECUTE ON FUNCTION public.trg_guard_delivery_comment_approval() FROM public, anon, authenticated;

DROP TRIGGER IF EXISTS guard_delivery_comment_approval ON public.delivery_comments;
CREATE TRIGGER guard_delivery_comment_approval
  BEFORE INSERT OR UPDATE ON public.delivery_comments
  FOR EACH ROW EXECUTE FUNCTION public.trg_guard_delivery_comment_approval();

-- 7) New sales orders always start as draft.
CREATE OR REPLACE FUNCTION public.sales_order_create(header_data jsonb, items_data jsonb, attachment_meta jsonb DEFAULT NULL::jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_header_id UUID;
  v_user_id UUID;
  v_user_email TEXT;
  v_item JSONB;
  v_after_json JSONB;
  v_items_result JSONB;
BEGIN
  IF NOT public.has_any_role(auth.uid(), ARRAY['super_admin'::app_role,'admin'::app_role,'sales'::app_role]) THEN RETURN jsonb_build_object('success', false, 'error', 'Insufficient privileges'); END IF;
  v_user_id := auth.uid();
  v_user_email := get_user_email(v_user_id);
  
  INSERT INTO sales_order_headers (
    sales_order_number, order_date, customer_id, customer_po_number, sales_name,
    allocation_type, project_instansi, delivery_deadline, ship_to_address, notes,
    po_document_url, status, total_amount, discount, tax_rate, shipping_cost, grand_total,
    sales_pulse_reference_number, created_by, is_deleted
  )
  VALUES (
    header_data->>'sales_order_number',
    (header_data->>'order_date')::date,
    (header_data->>'customer_id')::uuid,
    header_data->>'customer_po_number',
    header_data->>'sales_name',
    header_data->>'allocation_type',
    header_data->>'project_instansi',
    (header_data->>'delivery_deadline')::date,
    NULLIF(header_data->>'ship_to_address', ''),
    NULLIF(header_data->>'notes', ''),
    NULLIF(header_data->>'po_document_url', ''),
    'draft', -- status is never taken from the caller; approval only via sales_order_approve
    COALESCE((header_data->>'total_amount')::numeric, 0),
    COALESCE((header_data->>'discount')::numeric, 0),
    COALESCE((header_data->>'tax_rate')::numeric, 0),
    COALESCE((header_data->>'shipping_cost')::numeric, 0),
    COALESCE((header_data->>'grand_total')::numeric, 0),
    NULLIF(header_data->>'sales_pulse_reference_number', ''),
    v_user_id,
    false
  )
  RETURNING id INTO v_header_id;
  
  FOR v_item IN SELECT * FROM jsonb_array_elements(items_data)
  LOOP
    INSERT INTO sales_order_items (sales_order_id, product_id, unit_price, ordered_qty, discount, notes)
    VALUES (
      v_header_id,
      (v_item->>'product_id')::uuid,
      COALESCE((v_item->>'unit_price')::numeric, 0),
      COALESCE((v_item->>'ordered_qty')::integer, 1),
      COALESCE((v_item->>'discount')::numeric, 0),
      NULLIF(v_item->>'notes', '')
    );
  END LOOP;
  
  IF attachment_meta IS NOT NULL AND attachment_meta->>'file_key' IS NOT NULL THEN
    INSERT INTO attachments (module_name, ref_table, ref_id, file_key, url, mime_type, file_size, uploaded_by)
    VALUES ('sales_order', 'sales_order_headers', v_header_id, attachment_meta->>'file_key', attachment_meta->>'url', attachment_meta->>'mime_type', (attachment_meta->>'file_size')::bigint, v_user_id);
  END IF;
  
  SELECT jsonb_agg(row_to_json(i)) INTO v_items_result FROM sales_order_items i WHERE i.sales_order_id = v_header_id;
  v_after_json := jsonb_build_object('header', (SELECT row_to_json(h) FROM sales_order_headers h WHERE h.id = v_header_id), 'items', COALESCE(v_items_result, '[]'::jsonb));
  
  INSERT INTO audit_logs (user_id, user_email, action, module, ref_table, ref_id, ref_no, old_data, new_data)
  VALUES (v_user_id, v_user_email, 'create', 'sales_order', 'sales_order_headers', v_header_id, header_data->>'sales_order_number', NULL, v_after_json);
  
  RETURN jsonb_build_object('success', true, 'id', v_header_id);
EXCEPTION WHEN unique_violation THEN
  RETURN jsonb_build_object('success', false, 'error', 'Sales order number already exists');
WHEN OTHERS THEN
  RETURN jsonb_build_object('success', false, 'error', SQLERRM);
END;
$function$;

-- 8) Plan order revision requests limited to Purchasing / Admin.
CREATE OR REPLACE FUNCTION public.plan_order_request_revision(order_id uuid, revision_reason text)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_user_id uuid; v_user_email text; v_plan_number text; v_current_status text;
  v_has_stock_in boolean;
BEGIN
  v_user_id := auth.uid();
  IF v_user_id IS NULL THEN RETURN json_build_object('success', false, 'error', 'Authentication required'); END IF;
  IF NOT public.has_any_role(v_user_id, ARRAY['super_admin','admin','purchasing']::app_role[]) THEN
    RETURN json_build_object('success', false, 'error', 'Not authorized: hanya Purchasing atau Admin yang dapat meminta revisi PO');
  END IF;
  
  IF revision_reason IS NULL OR trim(revision_reason) = '' THEN
    RETURN json_build_object('success', false, 'error', 'Revision reason is required');
  END IF;

  SELECT get_user_email(v_user_id) INTO v_user_email;
  SELECT status, plan_number INTO v_current_status, v_plan_number 
  FROM plan_order_headers WHERE id = order_id AND (is_deleted = false OR is_deleted IS NULL);
  
  IF v_current_status IS NULL THEN RETURN json_build_object('success', false, 'error', 'Order not found'); END IF;
  IF v_current_status != 'approved' THEN RETURN json_build_object('success', false, 'error', 'Only approved orders can request revision'); END IF;

  -- Check if there are stock in records
  SELECT EXISTS(SELECT 1 FROM stock_in_headers WHERE plan_order_id = order_id) INTO v_has_stock_in;
  IF v_has_stock_in THEN
    RETURN json_build_object('success', false, 'error', 'Cannot request revision: order already has stock in records');
  END IF;

  UPDATE plan_order_headers SET status = 'revision_requested', updated_at = now() WHERE id = order_id;
  
  INSERT INTO audit_logs (user_id, user_email, action, module, ref_table, ref_id, ref_no, new_data) 
  VALUES (v_user_id, v_user_email, 'REVISION_REQUEST', 'Plan Order', 'plan_order_headers', order_id, v_plan_number, 
    json_build_object('status', 'revision_requested', 'reason', revision_reason));
  
  RETURN json_build_object('success', true);
EXCEPTION WHEN OTHERS THEN
  RETURN json_build_object('success', false, 'error', get_sanitized_error_message(SQLSTATE, SQLERRM));
END;
$function$;
