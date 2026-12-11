# SEO Monitoring, Analytics & Maintenance Guide

## Telemetry & Conversion Events (`api/seo.php?action=event`)
Privacy-safe procurement interactions recorded in `seo_conversion_events` (zero personal emails/phones stored):
- `view_product`, `view_brand`, `view_category`, `search_catalog`
- `add_to_boq`, `remove_from_boq`
- `submit_rfq`, `request_custom_product`
- `click_whatsapp`, `click_email`

## Optional External Search Console / Analytics Integrations
Tables prepared in `001_seo_upgrade.sql` (`seo_analytics_snapshots`, `seo_settings`) support storing Google Search Console / GA4 / Bing imports without requiring paid subscriptions. When credentials are absent, the UI displays `Not configured` cleanly and never fabricates metrics.

## Scheduled Reconciliation
`seo/worker.php` processes `seo_indexnow_queue` retries (exponential backoff up to 5 attempts) and logs health runs to `seo_events`.
