-- Memo list: one read-only row per memo for the Memos tab and memo page. Changes nothing that exists.
-- Runs with the viewer's own permissions, so every role sees exactly what it sees today.
create view public.memo_list with (security_invoker = true) as
select ms.id, ms.memo_no, ms.buyer, m.buyer_id, ms.created_at,
       ms.pieces, ms.total_bill, ms.total_paid, ms.balance, ms.payment_status,
       -- Billed date = earliest Date Sold on the memo; a memo with nothing sold yet uses the day it was created.
       coalesce(
         least((select min(o.date_sold) from public.orders o where o.memo_id = ms.id),
               (select min(t.date_sold) from public.trades t where t.memo_id = ms.id)),
         ms.created_at::date) as billed_on,
       ((select count(*) from public.order_holds h where h.memo_no = ms.memo_no)
        + (select count(*) from public.trade_holds h where h.memo_no = ms.memo_no))::integer as out_count,
       -- Lower-case text the list searches: memo number, buyer, and the styles / items sold or out on the memo.
       lower(concat_ws(' ', ms.memo_no, ms.buyer,
         (select string_agg(o.style_no, ' ') from public.orders o where o.memo_id = ms.id),
         (select string_agg(t.item, ' ') from public.trades t where t.memo_id = ms.id),
         (select string_agg(o.style_no, ' ') from public.order_holds h join public.orders o on o.id = h.order_id where h.memo_no = ms.memo_no),
         (select string_agg(t.item, ' ') from public.trade_holds h join public.trades t on t.id = h.trade_id where h.memo_no = ms.memo_no)
       )) as search_text
from public.memo_summary ms
join public.memos m on m.id = ms.id;

revoke all on public.memo_list from anon, authenticated;
grant select on public.memo_list to authenticated;
