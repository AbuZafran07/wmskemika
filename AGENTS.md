# Agent rules

- MCP server lives in `src/lib/mcp/` (bundled by `mcpPlugin` into `supabase/functions/mcp`, never hand-edit); tools are read-only and query as the OAuth user so RLS applies — keeps agent access within each user's role.
- Completed delivery cards are fetched with stable pagination and bounded SO enrichment queries; all board columns share search and label filters so older delivered orders remain searchable without overwhelming initial rendering.
- Sidebar presentation uses the existing permission-filtered menu tree with collapsible sections and a shared sidebar Button variant; this keeps navigation and authorization unchanged when styling evolves.
- SO recomputation and PI insertion enforce the SO tax setting server-side; PI detail, preview and PDF use a shared saved-snapshot summary including all fees, preventing inconsistent totals without silently changing historical invoices.
- Calibration delivery uses the existing finance/admin RPC and permits its delivered/in_progress statuses; checklist writes must succeed before header synchronization, keeping failed saves from closing an SO.
- Database backups discover public tables dynamically and read them with primary-key keyset pagination; external runs upload bounded parts and a final manifest so incomplete backups are never treated as successful.
- Google Drive backup attempts persist running status before acknowledgement and return a unique run ID; UI polling accepts only that attempt's terminal status so old results cannot resolve retries.
- Sales Pulse SO approved/updated webhooks derive wms_so_id, total_value, subtotal_gross, first-approval approved_at, shipping_cost, tax_rate and tax_amount (grand_total − total_amount − shipping_cost, never from tax_rate) server-side from the SO row and earliest APPROVE audit log; client bodies cannot misstate incentive values and legacy tax_rate mismatches do not skew PPN.
- Calibration SOs are created with tax_rate 11 and their totals come only from the DB recompute triggers; SPK/PI always charge PPN, so the SO must record it too.
- Role helpers (has_role/has_any_role/get_user_role/get_user_email) are not executable by anon, answer only for the caller (admins and server contexts excepted) and treat profiles.is_active=false as no role; deactivating a user also bans the auth account, so inactive staff lose all data access.
- Stock balances (inventory_batches) and plan-order status change only through SECURITY DEFINER workflow RPCs; there is no direct-write RLS for warehouse/purchasing, which keeps approval workflows from being bypassed.
- Sales Pulse sync builds every outbound SO/product/customer payload from WMS rows (caller only names the record); push notifications from non-admins are attributed to the sender and go only to active staff.
- All CSV exports go through csvUtils (toCsvCell/buildCsv), which neutralises leading formula characters.
- SO deep links (?id=/?so=) fall back to a single RLS-scoped fetch when the SO is not in the loaded list; access rules are never widened for links.
- SO cancellation reads booking references from stock_out_headers.stock_out_number; regression tests roll back all fixtures and cancellation writes to protect live transactions.
- migrate-helper is an authenticated no-op scaffold; keep it free of migration and data writes until explicitly requested.

- SPK and calibration certificates embed the existing letterhead JPEG in their PDF module and draw it once per page before content; missing public-asset requests or repeated table hooks must never remove the letterhead or cover document content.
