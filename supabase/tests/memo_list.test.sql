-- Memo list view. Clean slate inside a transaction that is rolled back.
begin;
select t.admin();
truncate public.order_holds, public.trade_holds, public.returns, public.payments, public.order_costs, public.trade_costs, public.orders, public.trades,
  public.expenses, public.memos, public.buyers;

do $$
declare
  owner_id uuid := '00000000-0000-0000-0000-000000000001';
  staff_id uuid := '00000000-0000-0000-0000-000000000002';
  seller_id uuid := '00000000-0000-0000-0000-000000000003';
  nobody uuid := '00000000-0000-0000-0000-0000000000ff';
  h1 uuid; tr uuid; m1 uuid; r record;
begin
  perform t.as_user(owner_id);
  perform public.save_order('{"style_no":"LA","sold_to":"ALPHA","memo_no":"L1","sale_price":"1000","date_sold":"2026-09-05"}'::jsonb);
  perform public.save_order('{"style_no":"LB","sold_to":"ALPHA","memo_no":"L1","sale_price":"500","date_sold":"2026-09-01"}'::jsonb);
  perform public.save_trade('{"item":"LT","sold_to":"BETA","memo_no":"L2","sale_price":"300","date_sold":"2026-10-01"}'::jsonb);
  h1 := public.save_order('{"style_no":"LH1"}'::jsonb);
  tr := public.save_trade('{"item":"LH2"}'::jsonb);
  perform public.set_order_hold(h1, 'OUTCO', null, null, 'L3');
  perform public.set_trade_hold(tr, 'OUTCO', null, null, 'L3');
  select id into m1 from public.memos where memo_no = 'L1';
  perform public.record_payment(m1, 400, '2026-09-10');

  select * into r from public.memo_list where memo_no = 'L1';
  perform t.ok('a part-paid memo: 2 pieces, bill 1500, paid 400, balance 1100',
    r.pieces = 2 and r.total_bill = 1500 and r.total_paid = 400 and r.balance = 1100 and r.payment_status = 'Partial');
  perform t.ok('billed on the earliest Date Sold (1 Sep, not 5 Sep)', r.billed_on = date '2026-09-01');
  perform t.ok('nothing is out on it', r.out_count = 0);
  perform t.ok('search text holds the memo, buyer and styles', position('l1' in r.search_text) > 0 and position('alpha' in r.search_text) > 0 and position('lb' in r.search_text) > 0);

  select * into r from public.memo_list where memo_no = 'L2';
  perform t.ok('a trade-only memo is billed on its trade date', r.pieces = 1 and r.billed_on = date '2026-10-01' and r.payment_status = 'Unpaid');

  select * into r from public.memo_list where memo_no = 'L3';
  perform t.ok('a memo with only pieces out has no bill and counts 2 out', r.pieces = 0 and r.total_bill = 0 and r.out_count = 2 and r.payment_status = 'Not Sold');
  perform t.ok('it is dated from the day it was created', r.billed_on = r.created_at::date);
  perform t.ok('its search text finds the pieces that are out', position('lh1' in r.search_text) > 0 and position('lh2' in r.search_text) > 0 and position('outco' in r.search_text) > 0);

  perform t.ok('one row per memo, the same as the memo summary', (select count(*) from public.memo_list) = 3 and (select count(*) from public.memo_summary) = 3);

  perform t.as_user(staff_id);
  perform t.ok('staff see all 3 memos', (select count(*) from public.memo_list) = 3);
  perform t.as_user(seller_id);
  perform t.ok('a seller sees all 3 memos', (select count(*) from public.memo_list) = 3);
  perform t.as_user(nobody);
  perform t.ok('someone with no role sees nothing', (select count(*) from public.memo_list) = 0);
  perform t.as_anon();
  perform t.denied('anonymous cannot read the memo list', $q$select * from public.memo_list$q$, 'permission denied');

  perform t.admin();
  raise notice 'ALL MEMO LIST TESTS PASSED';
end $$;
rollback;
