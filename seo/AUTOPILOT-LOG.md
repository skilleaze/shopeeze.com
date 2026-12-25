# Shopeiz SEO autopilot log

Read seo/AUTOPILOT.md first. Newest entries at the bottom. Three lines per run.

## Needs Muneez
- Approve the business listing text and list (sent in chat on 26 Dec 2026) before any listing is created.
- Answer: is delivery outside India planned?

## Needs browser
- Google Search Console: check shopeiz.com is verified, sitemaps read, indexing requested for the top 5 pages.
- Bing Webmaster Tools: import from Google Search Console, check sitemaps.

## Setup facts
- Live address: https://shopeiz.com (no www). Every push to main goes live on Vercel.
- City pages: lib/city-categories.js, WAVE = 1 (8 towns, Mangalore first) opened 26 Dec 2026. Next group: Monday after the growth test passes (first possible test: 11 Jan 2027).
- Guides: 3 First guides live 26 Dec 2026. Later guides wait in seo/guides-later; first one may open from 25 Jan 2027, at most one a week (`node seo/open-guide.mjs <name>`).
- IndexNow key file: /0f79f92bd69899532209cac5f4499c7d.txt. Send changed URLs to https://api.indexnow.org/indexnow with host shopeiz.com and that key.
- AI files: /robots.txt opens to AI bots, /llms.txt, facts page /help/about.
- Social: Posteeze business SHOPEIZ (Instagram, Facebook, YouTube) has posts queued to 31 Dec 2026. Weekly Sunday planning needs Muneez's yes on the first week.
- seo/ is in .vercelignore, so these files are not published.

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
