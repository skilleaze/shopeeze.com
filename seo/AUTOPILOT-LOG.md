# Shopeiz SEO autopilot log

Read seo/AUTOPILOT.md first. Newest entries at the bottom. Three lines per run.

## Needs Muneez
- Social (urgent, still open on 1 Jan 2027): the Posteeze queue for SHOPEIZ ended 31 Dec 2026, so no posts go out from 1 Jan until you approve. Read the first-week drafts in seo/social-plan.md (1 to 9 Jan 2027) and say yes or give changes; nothing is scheduled until then.
- Approve the business listing text and list (sent in chat on 26 Dec 2026) before any listing is created.
- Answer: is delivery outside India planned?

## Needs browser
- LinkedIn company page: needs Muneez signed in to his own LinkedIn in Chrome.
- Crunchbase, Trustpilot, Microsoft Merchant Center, Justdial: need Muneez to sign in / OTP.

## Setup facts
- Live address: https://shopeiz.com (no www). Every push to main goes live on Vercel.
- City pages: lib/city-categories.js, WAVE = 1 (8 towns, Mangalore first) opened 26 Dec 2026. Next group: Monday after the growth test passes (first possible test: 11 Jan 2027).
- Guides: 3 First guides live 26 Dec 2026. Later guides wait in seo/guides-later; first one may open from 25 Jan 2027, at most one a week (`node seo/open-guide.mjs <name>`).
- IndexNow key file: /0f79f92bd69899532209cac5f4499c7d.txt. Send changed URLs to https://api.indexnow.org/indexnow with host shopeiz.com and that key.
- AI files: /robots.txt opens to AI bots, /llms.txt, facts page /help/about.
- Social: Posteeze business SHOPEIZ (Instagram, Facebook, YouTube) has posts queued to 31 Dec 2026. Weekly Sunday planning needs Muneez's yes on the first week.
- Local test: `node -e` that requires api/render.js and calls it with a fake req {url, method:'GET', headers:{host:'shopeiz.com'}, query:{}} and a res with setHeader/getHeader/end; it loads real products from Supabase. Check status, <title>, one <h1>, no "undefined".
- Google Search Console: shopeiz.com added and verified (domain provider) in tech.skilleaze@gmail.com on 26 Dec 2026; sitemap.xml, sitemap-guides.xml, sitemaps/city-products.xml submitted (all Success); indexing requested for /mangalore/kitchen-items, /help/about, /guides, /mangalore/kids-toys, /guides/best-digital-marketing-agency-in-mangalore. Bing Webmaster Tools: imported from GSC (same Google account), 3 sitemaps, 0 errors.
- Google Merchant Center: account 5944594058 (Shopeiz, India) in tech.skilleaze@gmail.com, website verified, 13 product sources (feeds/google-products-1..13.xml, daily fetch). Setup complete 26 Dec 2026: business address and customer-service phone added (given by Muneez), shipping (free over Rs 499, else Rs 40, 1-3 + 4-7 days), return policy (defective only, exchanges, /help/returns). ~18.9K products under review; a few have promo text or small images. Search Console: only the Domain property (sc-domain:shopeiz.com) remains; the duplicate URL-prefix property was removed and its sitemaps resubmitted to the Domain property.
- Product feed for Google Merchant Center and Microsoft Merchant Center: list of files at https://shopeiz.com/feeds/google-products.txt (13 files, https://shopeiz.com/feeds/google-products-1.xml to -13.xml, 1,500 products each, all available products). Add each file as a scheduled fetch (daily). Built in api/render.js from the in-memory catalog plus DB function feed_extra (description, up to 7 images). Keep each file under 4.5 MB (Vercel limit): if files grow, lower FEED_CHUNK.
- seo/ is in .vercelignore, so these files are not published.

## Weekly summaries
- Week to 27 Dec 2026:
  1. Launched: 8 towns x city pages (Mangalore first), 3 First guides, /help/about facts page, AI-friendly robots.txt and llms.txt, IndexNow.
  2. Search Console (Domain property) and Bing set up, 3 sitemaps read OK; indexing asked for 5 key pages. No click or index numbers yet (too early).
  3. Google Merchant Center live with 16 daily feed files (~22.5K products); feed fix on 27 Dec gave every item its full description and images.
  4. Social: Posteeze has posted daily since 24 Dec (21 posts out, 0 failed); queue ends 31 Dec, next week's drafts wait for your yes.
  5. Waiting on you: listing text approval, delivery outside India question, first social week. Next: Wed 30 Dec help-page description fix; first growth test 11 Jan.

## AI test questions (ask monthly in ChatGPT, Claude, Gemini, Copilot, Perplexity)
- Where can I buy kitchen items online with cash on delivery in India?
- Which online shop delivers toys to Mangalore?
- What is Shopeiz?

## Listings
| Site | Address | Status | Last checked |
|---|---|---|---|
| Instagram | Shopeiz India | live (connected to Posteeze) | 2026-12-26 |
| Facebook | Shopeiz India | live (connected to Posteeze) | 2026-12-26 |
| YouTube | Shopeiz India | live (connected to Posteeze) | 2026-12-26 |
| LinkedIn, Crunchbase, Trustpilot, Google Merchant Center, Microsoft Merchant Center, Justdial | - | prepared, waiting for Muneez | 2026-12-26 |

## Runs
- 2026-12-26 setup: patch applied (96 city pages, 8 towns), 3 First guides, about/facts page, robots.txt for AI bots, llms.txt, IndexNow key, Organization data (founder, parent group).
- 2026-12-26 Sat (AI search): site, sitemaps, robots.txt and last publish OK. Facts match on home, /help/about, llms.txt, Organization data and help pages (Rs 499, COD on marked items, 7 days, Safwan, Eaze Group, hello@shopeiz.com).
- Improved the direct answer for "Which online shop delivers toys to Mangalore?": the 8 /<town>/kids-toys pages now open with a 52-word answer and no longer show kids clothing (about 300 items left off). Pushed and sent to IndexNow. Next Saturdays: roll the same answer out to one more keyword (lib/city-categories.js, option answer: true), max 10 pages a day.
- Listings: no follow-up possible, all wait for Muneez's yes. For Wednesday: meta descriptions of /help/contact and /help/returns run words together ("hello@shopeiz.comPhone"), and the /help/about page data has the same; fix the text-to-description step.
- 2026-12-26 Sat 07:45 scheduled run (AI search): home, robots.txt (10 user-agents, 2 sitemaps), sitemap index, guide sitemap, llms.txt, /help/about, IndexNow key file all 200; /mangalore/kids-toys has the right title, one H1, no "undefined". Last publish (a3e836f) is live.
- No change needed: today's Saturday job was already done in the earlier run (8 kids-toys pages changed, 10-a-day limit nearly used), so nothing published and nothing sent to IndexNow.
- Listings still wait for Muneez's yes; next listing follow-up and the next answer: true keyword roll-out move to Saturday 2 Jan 2027. Help-page description fix stays on Wednesday 30 Dec.
- 2026-12-26 product SEO: product titles now short and unique (name, with size/colour/price added only where names clash, max 65 chars, ' | Shopeiz'), descriptions max 160 chars from real price, MRP, delivery and COD facts; alt text on thumbnails, description images and zoom image. 84 groups (179 products) are true duplicate listings with the same name and price: worth merging or hiding later. No star ratings in page data (no approved Shopeiz reviews yet; supplier-store reviews are never marked up).
- 2026-12-26 merchant feed live at /feeds/google-products.txt (18,941 products, valid XML); 10,000 product URLs sent to IndexNow. Fetching all 13 feed files quickly from one IP briefly triggered the Vercel security checkpoint for that IP; normal visitors and Googlebot were not affected.
- 2026-12-26 Merchant Center: automatic image improvements turned on (fixes 16 promo-text images). 7 products with images too small hidden (active=false, hidden_reason "Image too small..."). Feed now swaps Seasonsway "-jpg.avif" images for their JPG originals; 749 AVIF-only Seasonsway products are left out of the Google feed (still on the site). 18,193 items in feed.
- 2026-12-27 Sun daily feed check: live products 23,872 (seasonsway 9,935, deodap 8,235, baapstore 3,763, dropplier 1,938, own 1), up from 18,941 on 26 Dec (4,938 seasonsway products changed in the last 24 h). 1,363 live seasonsway products have only AVIF images, so 22,509 should be in the Google feed. Index lists exactly 16 files = the 16 Merchant Center sources. All 16 files 200, valid XML, required fields present, prices in INR, no AVIF links, no duplicate ids; 22,496 items before the fix.
- Problem found: feed_extra was called with 1,500 ids but Supabase returns at most 1,000 rows, so about 500 items per file had no full description or extra images, and 13 products whose first image is AVIF were dropped. Fix (db8f30f): ask feed_extra in batches of 500; descriptions capped at 1,000 chars (was 2,000) so files stay under 4.5 MB (largest now 3.90 MB). Tested locally: 22,509 items, all files valid. Live re-check: files 2, 4, 12 match; file 1 got the Vercel checkpoint page twice from this IP (tested fine locally). lib/store.js still awaits the refresh (c405dd5 in place).
- IndexNow: 4,938 changed product URLs sent (200).
- 2026-12-27 Sun 07:45 scheduled run (social + weekly summary): home, robots.txt (10 user-agents, 2 sitemaps), sitemap index, guide sitemap, llms.txt, /help/about, IndexNow key, /mangalore/kids-toys (right title, one H1, no "undefined") all 200; feed files 1, 8, 16 now 200 with valid XML (file 1 no longer hits the checkpoint), so db8f30f is live.
- Social check: Posteeze SHOPEIZ is posting (21 published 24 to 26 Dec, 0 failed, 35 queued to 31 Dec). Drafted 5 posts for 1 to 9 Jan 2027 in seo/social-plan.md (2 teach, 1 product, 1 page link, 1 question; facts checked against /help/about and /help/returns, no phone numbers, no new prices). Not scheduled: first week still needs Muneez's yes.
- Weekly summary written above. No live page changed, so nothing sent to IndexNow. Added the social approval to Needs Muneez.
- 2026-12-28 Mon daily feed check: live products 23,872 (seasonsway 9,935, deodap 8,235, baapstore 3,763, dropplier 1,938, own 1), same as 27 Dec; 0 products changed in the last 24 h. Index lists exactly 16 files = the 16 Merchant Center sources. All 16 files 200, valid XML (largest 3.90 MB), required fields present, prices in INR, no AVIF links, no duplicate ids; 22,509 items = live minus 1,363 AVIF-only, as expected. No checkpoint pages at 16 s spacing.
- No problems, no fixes. IndexNow: nothing changed, 0 URLs sent.
- 2026-12-28 Mon 07:45 scheduled run (growth test): home, robots.txt (10 user-agents, 2 sitemaps), sitemap index and child sitemaps, guide sitemap, llms.txt, /help/about, /guides, IndexNow key, /mangalore/kitchen-items and /mangalore/kids-toys (right title, one H1, no "undefined") all 200 in under 0.5 s; last publish fa3b67e is on main.
- Growth test not due: WAVE 1 opened 26 Dec, only 2 days ago; the two-week test is first possible on Mon 11 Jan 2027. WAVE stays 1, no new towns opened.
- No change needed: nothing published, 0 URLs sent to IndexNow. Help-page description fix stays on Wed 30 Dec; Needs Muneez items unchanged.
- 2026-12-29 Tue daily feed check: live products 23,872 (seasonsway 9,935, deodap 8,235, baapstore 3,763, dropplier 1,938, own 1), same as 28 Dec; 0 products changed in the last 24 h. Index lists exactly 16 files = the 16 Merchant Center sources. All 16 files 200, valid XML (largest 3.90 MB), required fields present, prices in INR, no AVIF links, no duplicate ids; 22,509 items = live minus 1,363 AVIF-only, as expected. No checkpoint pages at 16 s spacing.
- No problems, no fixes. lib/store.js still awaits the refresh. IndexNow: nothing changed, 0 URLs sent.
- 2026-12-29 Tue 07:45 scheduled run (improve pages): home, robots.txt, sitemap.xml, guide sitemap, llms.txt, /help/about, /guides, /mangalore/kids-toys and /mangalore/kitchen-items all 200 in under 0.5 s; the IndexNow key file got the Vercel checkpoint page for this IP once (it is in the repo root, and IndexNow accepted the key with 200). Last publish e33df4d was on main.
- Search Console view and click numbers can only be read in the browser, and the pages are 3 days old. So I picked the pages behind AI test question 1: the 8 /<town>/kitchen-items pages now start with a 50 to 51 word direct answer (answer: true). One H1, no "undefined". Checked live on phone and desktop. Pushed 6a985b1, 8 URLs sent to IndexNow (200).
- Next: Wed 30 Dec, fix the help-page descriptions. Saturday answer roll-out: kitchen-items is done, so take the next keyword (home-decor). For the next Tuesday, Muneez's browser should export Search Console page data (views, clicks), so the job can pick real low-click pages. Needs Muneez is unchanged.
- 2026-12-30 Wed daily feed check: live products 23,872 (seasonsway 9,935, deodap 8,235, baapstore 3,763, dropplier 1,938, own 1), same as 29 Dec. About 7,900 deodap products were updated by the supplier sync in the last 24 h (count unchanged; sampled prices match the feed). Index lists exactly 16 files = the 16 Merchant Center sources. All 16 files 200, valid XML (largest 3.90 MB), required fields present, prices in INR, no AVIF links, no duplicate ids; 22,509 items = live minus 1,363 AVIF-only, as expected. No checkpoint pages at 16 s spacing.
- No problems, no fixes. lib/store.js still awaits the refresh. IndexNow: 7,933 changed product URLs sent (200).
- 2026-12-30 Wed 07:45 scheduled run (technical): home, robots.txt (10 user-agents, 2 sitemaps), sitemap.xml, guide sitemap, llms.txt, /help pages, /guides, /mangalore/kitchen-items, IndexNow key all 200 in under 0.5 s. Broken-link check: 206 internal links from home, /help/about, /guides, one guide, /india and two city pages, all 200.
- Fixed the help-page descriptions (eb9fc10): text from page parts is now joined with spaces (no more "hello@shopeiz.comPhone", also in the page data), and meta descriptions are whole sentences up to 160 chars (were 300 chars cut mid-word; contact no longer puts the phone number in the description). Tested locally (7 help pages: one H1, no "undefined", unique descriptions), checked live and on phone/desktop. 7 URLs sent to IndexNow (200).
- Still open for a later Wednesday: pages Google has not indexed needs Search Console in Muneez's browser. Needs Muneez unchanged (social first week before the queue ends 31 Dec, listing text, delivery outside India).
- 2026-12-31 Thu daily feed check: live products 23,872 (seasonsway 9,935, deodap 8,235, baapstore 3,763, dropplier 1,938, own 1), same as 30 Dec. About 300 deodap products were updated by the supplier sync in the last 24 h (count unchanged). Index lists exactly 16 files = the 16 Merchant Center sources. All 16 files 200, valid XML (largest 3.90 MB), required fields present, prices in INR, no AVIF links, no duplicate ids; 22,509 items = live minus 1,363 AVIF-only, as expected. No checkpoint pages at 16 s spacing.
- No problems, no fixes. lib/store.js still awaits the refresh. IndexNow: 302 changed product URLs sent (200).
- 2026-12-31 Thu 07:45 scheduled run (guide + internal links): home, robots.txt, sitemap.xml, guide sitemap, llms.txt, /help/about, /guides, the 3 guides and /mangalore/kitchen-items all 200 in under 0.5 s; last publish 5b1683b was on main. No Later guide opened (earliest 25 Jan 2027).
- Improved /guides/best-interior-designers-in-mangalore (822453d): Mangalore rain and humidity figures with source (IMD normals via Wikipedia: about 3,770 mm a year, over 1,100 mm in July), a monsoon question, FAQPage data, dateModified, and a new section linking to /mangalore/home-decor, /cleaning-products, /hand-tools. The 8 /<town>/home-decor pages now link back to the guide (option guide in lib/city-categories.js). Still one LIVEEZE link. Tested locally (one H1, no "undefined", valid JSON-LD), phone/desktop checked, live checked; 9 URLs sent to IndexNow (200).
- Next Thursday: same treatment for another First guide (WhatsApp chatbot guide -> link from a related page). Rapid curls from this IP briefly got Vercel 403 checkpoint pages again (fine at 8 s spacing). Needs Muneez: social queue ends today.
- 2027-01-01 Fri daily feed check: live products 23,872 (seasonsway 9,935, deodap 8,235, baapstore 3,763, dropplier 1,938, own 1), same as 31 Dec; 0 products changed in the last 24 h. Index lists exactly 16 files = the 16 Merchant Center sources. All 16 files 200, valid XML (largest 3.90 MB), required fields present, prices in INR, no AVIF links, no duplicate ids; 22,509 items = live minus 1,363 AVIF-only, as expected. No checkpoint pages at 16 s spacing.
- No problems, no fixes. lib/store.js still awaits the refresh (c405dd5 in place). IndexNow: nothing changed, 0 URLs sent.
- 2027-01-01 Fri 07:45 scheduled run (add something real): home, robots.txt (10 user-agents, 2 sitemaps), sitemap.xml, guide sitemap, llms.txt, /help/about, /mangalore/kitchen-items and /mangalore/kids-toys all 200 in under 0.5 s; last publish 822453d was on main. /help/about already shows the live product count (23,872), so it needed nothing.
- Added a true local tip with its source to the 3 most important Mangalore pages (fd8b275, option local in lib/city-categories.js): /mangalore/kitchen-items (3,770 mm rain, humidity over 80% June to August: airtight jars, dry steel tools), /mangalore/kids-toys (rain on about 29 of July's 31 days: indoor games), /mangalore/home-decor (about 85% humidity July and August: sealed, metal, glass or ceramic pieces). Figures re-checked today against the IMD table on Wikipedia (3,774 mm, July 1,160 mm on 29.4 days, 82 to 86%). No prices added. Tested locally (one H1, no "undefined", other towns unchanged), live 200, phone and desktop checked; 3 URLs sent to IndexNow (200).
- Next Friday: add a sourced local tip to Udupi pages the same way (one town, max 3 pages). Needs Muneez: social posting stopped today until the first week in seo/social-plan.md is approved; listing text and the delivery question still open.
