/* City + product pages: /<town>/<keyword>, for example /mangalore/kids-toys.
   Only towns in LIVE_TOWNS are built and listed in the sitemap. Add towns in small batches. */
const C = require('../assets/catalog.js');
const V = require('../assets/views.js');
const L = require('./locations.js');
const { esc, fmt, url, gridOf } = V;
const { P, CATS, SITE } = C;

// Clothing sits in the Toys & Kids shelf too; it does not belong on a toys page.
const KIDS_WEAR_SUB = /^(kids dress|tops & tees|t-?shirts?|tees|kurta|shirt|jeans|socks|sweatshirts|raincoat|baby boy|baby girl|winter|winter earmuffs|baby booties)$/i;
const KIDS_WEAR = /\b(jeggings?|leggings?|t-?shirts?|shirts?|kurta|kurti|frock|jeans|shorts|pants|pyjamas?|night ?suit|lehenga|saree|dress|sweatshirt|hoodie|socks|tracksuit|dungaree|romper|jumpsuit|clothing|innerwear|trousers?|kids wear|top & bottom)\b/i;
// keyword (the page address), heading words, shop category, what people buy, what to check,
// options: { skip(product) leaves an item off the page, answer: true opens with a 40 to 60 word direct answer, guide: [path, text] links one of our own related guides,
//   local: { town: text } adds a true local tip, sourced from LOCAL_SRC }
const KEYS = [
  ['kitchen-items', 'Kitchen items', 'kitchen', 'choppers, organisers, bottles, cookware and small tools', 'Check the size in centimetres and the material before you order, so it fits your shelf and your stove.', { answer: true, local: { mangalore: 'Mangalore gets about 3,770 mm of rain in a normal year, and evening humidity stays above 80% from June to August. In that damp air, rice, rava and spices keep better in airtight jars, and steel knives and graters last longer if you dry them before they go back in the drawer.' } }],
  ['home-decor', 'Home decor', 'home', 'lights, wall pieces, fittings and small things that finish a room', 'Measure the wall or table first. Most returns happen because the piece was larger or smaller than expected.', { answer: true, guide: ['/guides/best-interior-designers-in-mangalore', 'Planning a whole room, not just one piece? Read our guide on choosing an interior designer for a coastal home'], local: { mangalore: 'Evening humidity in Mangalore is around 85% in July and August. Untreated wood, paper and fabric pieces can warp or grow mould in that air, so metal, glass, ceramic or sealed pieces cope better, and frames on outer walls do best with a small gap behind them.' } }],
  ['mobile-accessories', 'Mobile accessories', 'electronics', 'earbuds, speakers, chargers, cables and smart gadgets', 'Match the plug and charging type to your phone, and check what is in the box.'],
  ['beauty-products', 'Beauty products', 'beauty', 'grooming tools, hair care, massagers and bath items', 'Read the ingredients and try a small area first if your skin is sensitive.'],
  ['fashion-accessories', 'Fashion accessories', 'fashion', 'bags, wallets, jewellery and everyday accessories', 'Check the strap length, closure and inside pockets in the photos.'],
  ['kids-toys', 'Kids toys', 'kids', 'remote control toys, puzzles, games and baby items', 'Follow the age on the product page, and keep small parts away from children under three.', { answer: true, local: { mangalore: 'In July it rains in Mangalore on about 29 of the 31 days, with more than 1,100 mm of rain in the month. Puzzles, board games and building sets keep children busy indoors in the monsoon; for remote control cars, check whether the toy is made for indoor floors.' }, skip: (p) => KIDS_WEAR_SUB.test(p.sub || '') || (KIDS_WEAR.test(p.title || '') && !/\b(toys?|game|rattle)\b/i.test(p.title || '')) }],
  ['drone-camera', 'Drone camera', 'drones', 'foldable drones with cameras for learning and fun', 'Check the current DGCA rules and no fly areas before you fly, and start in an open field.'],
  ['cleaning-products', 'Cleaning products', 'cleaning', 'mops, lint rollers, racks and storage boxes', 'For storage, note the outside size of the box and the space you have.'],
  ['car-accessories', 'Car accessories', 'auto', 'holders, cleaning tools, jump starters and bike items', 'Check that the size and fitting suit your vehicle.'],
  ['stationery', 'Stationery', 'office', 'desk organisers, pens, notebooks and craft supplies', 'Look at the pack count, so you compare the price of one piece.'],
  ['sports-goods', 'Sports goods', 'sports', 'fitness, travel and garden gear', 'Start with a lighter weight or lower resistance if you are new to exercise.'],
  ['hand-tools', 'Hand tools', 'tools', 'hand tools, tapes, locks and repair items', 'Wear gloves and check the size of the tool against the job.'],
  ['pooja-items', 'Pooja items', 'festive', 'pooja needs, festive decor and gifts', 'Order at least two weeks before the festival, because deliveries take longer in the season.'],
];
// Source for local climate tips (IMD normals for Mangalore, checked 1 Jan 2027).
const LOCAL_SRC = ['https://en.wikipedia.org/wiki/Dakshina_Kannada#Climate', 'IMD normals, as listed on Wikipedia'];
const BY_KEY = Object.fromEntries(KEYS.map((k) => [k[0], k]));
// Batch 1. Next batches are in the Shopeiz SEO System PDF.
// Towns open 8 at a time, in this order. Raise WAVE by 1 to open the next 8.
const WAVE = 1;
const TOWN_LIST = ['mangalore', 'puttur', 'udupi', 'sullia', 'bantwal', 'moodbidri', 'karkala', 'kasaragod', 'kanhangad', 'payyanur', 'kannur', 'thalassery', 'kozhikode', 'malappuram', 'perinthalmanna', 'thrissur', 'aluva', 'kochi', 'kottayam', 'thiruvananthapuram', 'madikeri', 'chikmagalur', 'mysuru', 'bengaluru', 'hubballi', 'belagavi', 'panaji', 'coimbatore', 'chennai', 'hyderabad', 'mumbai', 'pune', 'delhi'];
const LIVE_TOWNS = TOWN_LIST.filter((s) => L.townInfo(s)).slice(0, 8 * WAVE);
const LIVE = new Set(LIVE_TOWNS);
const list = (a) => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]);
const hash = (s) => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
const itemsOf = (cat, skip) => P.filter((p) => p.cat === cat && p.available !== false && !(skip && skip(p)));
const itemsFor = (k) => itemsOf(k[2], k[5] && k[5].skip);
const path = (town, key) => `/${town}/${key}`;

function page(town, key) {
  const k = BY_KEY[key];
  if (!k) return null;
  if (!LIVE.has(town)) { const to = L.resolveTown(town); return to && LIVE.has(to) ? { redirect: path(to, key) } : null; }
  const items = itemsFor(k);
  if (items.length < 2) return null; // no page for an almost empty shelf
  const t = L.townInfo(town), cat = CATS.find((c) => c.id === k[2]), p = path(town, key);
  const h1 = `${k[1]} in ${t.name}`, title = `${h1} | Shopeiz`;
  const prices = items.map((x) => x.price).filter(Boolean).sort((a, b) => a - b);
  const start = hash(p) % items.length, show = [...items.slice(start), ...items.slice(0, start)].slice(0, 24);
  const areas = t.areas.length ? t.areas.slice(hash(p) % Math.max(1, t.areas.length - 6)).slice(0, 6) : [];
  const description = `${h1}: ${k[3]}, from ${fmt(prices[0])}. Home delivery in ${t.name}, ${t.state}, with cash on delivery and ${C.POLICY.replaceDays}-day replacement.`;
  const faq = [
    [`How long does delivery to ${t.name} take?`, `Usually ${C.POLICY.minDays} to ${C.POLICY.maxDays} working days. The date for your order is shown on the product page before you pay.`],
    [`Can I pay cash on delivery in ${t.name}?`, `Yes, on products marked for cash on delivery. You can also pay by UPI.`],
    ['What if it arrives damaged?', `Tell us within ${C.POLICY.replaceDays} days and we replace it free.`],
    [`Does Shopeiz have a shop in ${t.name}?`, `No. Shopeiz is an online store. We deliver to your address in ${t.name}.`],
  ];
  const others = KEYS.filter((x) => x[0] !== key && itemsFor(x).length > 1).slice(0, 12);
  const near = LIVE_TOWNS.filter((s) => s !== town).sort((a, b) => (L.townInfo(b).state === t.state) - (L.townInfo(a).state === t.state)).slice(0, 8);
  const chips = (xs) => `<p>${xs.map(([n, u]) => `<a class="link" href="${u}">${esc(n)}</a>`).join(' &middot; ')}</p>`;
  const main = `<div class="wrap" style="padding-top:28px;padding-bottom:56px">
    <p><a class="link" href="/">Home</a> / <a class="link" href="${url.place(town)}">${esc(t.name)}</a> / ${esc(k[1])}</p>
    <h1>${esc(h1)}</h1>
    ${k[5] && k[5].answer
      ? `<p>Shopeiz delivers ${esc(k[1].toLowerCase())} to homes in ${esc(t.name)}, ${esc(t.district)}: ${esc(k[3])}, ${items.length.toLocaleString('en-IN')} products from ${fmt(prices[0])}. Delivery usually takes ${C.POLICY.minDays} to ${C.POLICY.maxDays} working days and is free over ${fmt(C.FREE_OVER)}. Pay by UPI, or cash on delivery on marked products, with ${C.POLICY.replaceDays}-day replacement if something arrives damaged.</p>`
      : `<p>Shop ${esc(k[3])} online and have them delivered to your home in ${esc(t.name)}, ${esc(t.district)}. ${items.length.toLocaleString('en-IN')} products, from ${fmt(prices[0])}.</p>`}
    ${gridOf(show, 'city')}
    <p style="margin-top:22px"><a class="link" href="${url.cat(cat.id)}">See all ${esc(cat.label)}</a></p>
    <h2 style="margin-top:44px">Delivery in ${esc(t.name)}</h2>
    <p>We deliver to ${t.pins.length > 1 ? `${t.pins.length} PIN codes in and around ${esc(t.name)}` : `PIN code ${t.pins[0]}`}${areas.length ? `, including ${esc(list(areas))}` : ''}. Delivery is free on orders over ${fmt(C.FREE_OVER)}.</p>
    <h2 style="margin-top:32px">Before you buy</h2>
    <p>${esc(k[4])}</p>
    ${k[5] && k[5].local && k[5].local[town] ? `<p>${esc(k[5].local[town])} (Source: <a class="link" href="${LOCAL_SRC[0]}" rel="noopener">${esc(LOCAL_SRC[1])}</a>.)</p>` : ''}
    ${k[5] && k[5].guide ? `<p><a class="link" href="${k[5].guide[0]}">${esc(k[5].guide[1])}</a>.</p>` : ''}
    <h2 style="margin-top:32px">Questions</h2>
    ${faq.map(([q, a]) => `<h3 style="margin-top:16px">${esc(q)}</h3><p>${esc(a)}</p>`).join('')}
    <h2 style="margin-top:32px">More for ${esc(t.name)}</h2>
    ${chips(others.map((x) => [`${x[1]} in ${t.name}`, path(town, x[0])]))}
    <h2 style="margin-top:32px">${esc(k[1])} in other cities</h2>
    ${chips(near.map((s) => [`${k[1]} in ${L.townInfo(s).name}`, path(s, key)]))}
  </div>`;
  const ld = [
    { '@context': 'https://schema.org', '@type': 'CollectionPage', '@id': SITE + p + '#webpage', url: SITE + p, name: h1, description, inLanguage: 'en-IN', mainEntity: { '@type': 'ItemList', numberOfItems: show.length, itemListElement: show.map((x, i) => ({ '@type': 'ListItem', position: i + 1, url: SITE + url.product(x), name: x.title })) } },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [['Home', '/'], [t.name, url.place(town)], [k[1], p]].map(([name, u], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + u })) },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
  ];
  return { head: { title, description: description.slice(0, 300), canonical: p, ld }, main, active: cat.id };
}
const allUrls = () => KEYS.filter((k) => itemsFor(k).length > 1).flatMap((k) => LIVE_TOWNS.map((t) => path(t, k[0])));
module.exports = { page, allUrls, KEYS, LIVE_TOWNS };
