# BLK website measurement and discovery

## Website contact event

The shared website calls `window.dataLayer.push` once for each deliberate WhatsApp link activation. The five placements are `nav`, `home-hero`, `triage-section`, `final-cta` and `footer`. Submit and keyboard activation use the same link as a pointer. An opening click cannot confirm a sent message, the person's identity or the location of their land.

Example of a browser event with no advertising identifiers

```json
{
  "event": "whatsapp_click",
  "event_timestamp": "2026-12-25T14:00:00.000Z",
  "landing_page": "/regularizacao-rural/braganca-paulista/",
  "previous_page": "",
  "page_path": "/regularizacao-rural/braganca-paulista/",
  "service": "regularizacao-rural",
  "city": "braganca-paulista",
  "cta_location": "final-cta",
  "whatsapp_greeting_id": "default.final-cta.v1"
}
```

- The controlled city slug identifies the page. Use the GA4 page path to report the destination. Do not infer the visitor's situation from a click. The Ads group records the search hypothesis.
- A session and a seven-day first-touch cookie may supply campaign tags and a diagnostic click identifier. These do not set the paid conversion window. Keep the query string intact through redirects. Put it before any fragment.
- Keep free text, the composed message, the WhatsApp URL and any personal data out of the event. Never add `Click URL` or the final link as a parameter. Keep automatic outbound collection disabled on the GA4 stream and shared Google tag. Inspect automatic form and link events after any change.
- The notice explains measurement at page load. The existing implementation sets `ad_storage`, `analytics_storage`, `ad_user_data` and `ad_personalization` to `granted` before the GTM loader. OK only stores dismissal. This implementation does not document a visitor opt-in.

## Published tags

The [recipe](gtm-container-recipe.json) reflects website container `GTM-WL3NKNLP` version 7 on 25 December 2026. It omits administrative identifiers. Save the full original export before any change. Do not reimport this reference over a live workspace or add another Google script to the layout.

| Purpose | Configuration |
| --- | --- |
| Google initialization | One Google tag for `G-38GBP0L75Z` on Initialization – All Pages. The shared tag also routes to `AW-16512109726` |
| Contact conversion | One native Ads tag with conversion linking on and destination `AW-16512109726/G9eTCJylw9QdEJ6Zy8E9`. Use the exact `whatsapp_click` custom event |
| Analytics | One GA4 `whatsapp_click` per activation. Use `email_click` and `social_click` for supporting diagnostics only |
| Existing Meta tags | Page view and controlled events. Test the receiver and automatic parameters separately before a Meta campaign |

Use only **Tracked WhatsApp contact (click)** for rural Search optimization. Use primary status, One per ad interaction, a 30-day click window, data-driven credit and no monetary value. Select the campaign-specific WhatsApp-only goal. Exclude legacy calls, directions and duplicate GA4 imports. Do not upload a second conversion for the same action.

## Verification and reporting

1. Run the [site tests](agents/testing.md) with real external collection blocked. Check empty and filled fields, Enter, touch, keyboard, denied storage, malformed stored values and repeat clicks. Each location must point to the same effective business number.
2. In Tag Assistant, check zero contact tags at page load and one firing per action of each Google event tag. Compare the event number, conversion label and request identifier. A paired transport request can share one trigger. Inspect outgoing hits for a harmless test marker. Keep test traffic separate from campaign results.
3. Check receipt in GA4 Realtime. Verify Ads auto-tagging, the account link and the campaign-specific goal. Confirm real credited conversions after eligible traffic and reporting delay. Never click a paid ad for testing.
4. Calculate cost per tracked contact from the full matching Ads cost divided by the selected action's credited conversions by interaction date. Keep fractional credit. Leave cost per contact empty with zero credit. Mark missing, unserved and provisional periods separately. GA4 totals include uncredited traffic and repeat clicks.
5. A material measurement fault requires a pause and diagnosis. If needed, republish the previous verified GTM version and restore the site through a reviewed Git revert. Recheck the separate shared Google tag settings before allowing measurement of message-bearing URLs.

## Search and evidence

Keep the [sitemap](https://blk.aero/sitemap-index.xml) registered under the verified domain property. Inspect the six city URLs and homepage for crawl and index status in [Search Console](https://search.google.com/search-console). Keep the eight unfinished URLs crawlable with noindex and outside the sitemap.

Review organic search and the real Business Profile monthly. Compare the same completed periods and document any content changes. Check municipal links, access details and captions before each update. Use only material cleared for publication. Do not publish client names, logos, identifiable surveys, project screenshots or claims without evidence and permission. Keep potential new city or neighborhood pages out of the site until they add useful, distinct local information.
