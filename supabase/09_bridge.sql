-- 27 Nov 2026: bridge Shopify store for Dropdash and vFulfill (both only connect to Shopify stores).
-- Products: supplier-sync reads the bridge store through the Admin API (platform 'shopify_admin').
--   The price set in the bridge store is our COST; Shopeiz adds the usual margin.
-- Orders: when an order with bridge items is "confirmed" (COD) or paid (UPI), pg_cron calls the
--   bridge-order edge function, which creates the same order in the bridge store; the Dropdash/vFulfill
--   app picks it up there. Admin can also press "Send to bridge store" (rpc bridge_send_now).
-- Setup: update suppliers set base_url = 'https://<store>.myshopify.com', enabled = true where id = 'bridge';
--        insert into private_config (k, v) values ('token_bridge', '<Admin API access token>');
insert into suppliers (id, name, base_url, fee, enabled, cod_ok, platform, notes) values
  ('bridge', 'Bridge store (Dropdash & vFulfill)', null, 0, false, true, 'shopify_admin', 'Our own Shopify store.')
on conflict (id) do update set platform = 'shopify_admin';
-- bridge_pending(), bridge_send_now(bigint) and cron job 'bridge-orders' (every 3 min): see live database.

-- 28 Nov 2026: loss guards (applied live)
-- sell_price = greatest(ceil((cost + supplier fee) * (1 + margin)), ceil(cost + fee + settings.min_profit))
-- price_floor(cost, supplier) = ceil(cost + fee + min_profit); a hand-set price_override never goes below it
-- place_order: coupon capped so (total - cost - fees) >= settings.min_order_profit;
--   COD refused when (total - cost - fees) < sum(suppliers.rto_fee) of the suppliers in the order
-- settings.min_profit = 60, settings.min_order_profit = 60; suppliers.rto_fee: baapstore 99, dropplier 50, bridge 70

-- ── Net-margin pricing (2026-11-29) ─────────────────────────────────────────────────────────────
-- margin_pct is now NET profit as % of what we pay (cost + supplier fee), after every expense:
--   price = ceil((cost + fee + greatest((cost+fee)*margin_pct/100, min_profit) + rto_fee*rto_rate/100)
--               / (1 - (gateway_pct + ads_pct)/100))
-- settings: gateway_pct 2.36 (gateway 2% + GST), rto_rate 25 (% of parcels assumed to come back), ads_pct 0.
-- price_floor() = sell_price(): a manual price can only go higher.
-- place_order: the coupon only uses order_room() above the net target; an order below target is refused.
-- Welcome coupon switched off (promo_pct 0, catalog.js PROMO.pct 0).
