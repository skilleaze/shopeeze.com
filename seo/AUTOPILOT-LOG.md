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
- Local test: `node -e` that requires api/render.js and calls it with a fake req {url, method:'GET', headers:{host:'shopeiz.com'}, query:{}} and a res with setHeader/getHeader/end; it loads real products from Supabase. Check status, <title>, one <h1>, no "undefined".
- Google Search Console and Bing: not set up yet. The Chrome on Muneez's Mac is signed in only as sketcheaze@gmail.com, which has no Search Console sites; waiting for Muneez to sign in with the account that owns muneezahmed.com (or the Skilleaze Google account).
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
- 2026-12-26 Sat (AI search): site, sitemaps, robots.txt and last publish OK. Facts match on home, /help/about, llms.txt, Organization data and help pages (Rs 499, COD on marked items, 7 days, Safwan, Eaze Group, hello@shopeiz.com).
- Improved the direct answer for "Which online shop delivers toys to Mangalore?": the 8 /<town>/kids-toys pages now open with a 52-word answer and no longer show kids clothing (about 300 items left off). Pushed and sent to IndexNow. Next Saturdays: roll the same answer out to one more keyword (lib/city-categories.js, option answer: true), max 10 pages a day.
- Listings: no follow-up possible, all wait for Muneez's yes. For Wednesday: meta descriptions of /help/contact and /help/returns run words together ("hello@shopeiz.comPhone"), and the /help/about page data has the same; fix the text-to-description step.
- 2026-12-26 Sat 07:45 scheduled run (AI search): home, robots.txt (10 user-agents, 2 sitemaps), sitemap index, guide sitemap, llms.txt, /help/about, IndexNow key file all 200; /mangalore/kids-toys has the right title, one H1, no "undefined". Last publish (a3e836f) is live.
- No change needed: today's Saturday job was already done in the earlier run (8 kids-toys pages changed, 10-a-day limit nearly used), so nothing published and nothing sent to IndexNow.
- Listings still wait for Muneez's yes; next listing follow-up and the next answer: true keyword roll-out move to Saturday 2 Jan 2027. Help-page description fix stays on Wednesday 30 Dec.
