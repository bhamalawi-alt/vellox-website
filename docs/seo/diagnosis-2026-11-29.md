# Vellox Studio SEO diagnosis 2

29 November 2026. This is a second, independent pass, run on Fable against the fixed build (PR #2, commit `df874f4`). I measured all 62 pages of that build and read the full Search Console exports: 80 queries, 54 pages, countries and links. The task list that follows from this one is in [action-plan.md](action-plan.md).

## The short version

The site isn't technically broken. After PR #2 the technical base is clean, and more technical polish will barely move the numbers. What is holding the site back:

1. **It is four weeks old.** The first content went live on 31 October 2026.
2. **Nothing links to it.** Search Console reports 0 external links. With no links, Google has no reason to rank it above established sites, however good the pages are.
3. **Google mostly shows it for ERP head terms it can't win yet.** The site sits near position 80–95 for searches like "نظام erp".
4. **A small set of ERPNext + Oman searches is within reach,** at positions 27–55, but no page is dedicated to them.

So the plan is: deploy the fixes, get the first 10–20 real links and listings, publish a few pages aimed at the reachable searches, and add the proof (people, testimonials, results) that turns a visitor into an enquiry.

## What the data says

### Traffic is almost all your own

- **Clicks:** Search Console shows 10 clicks in four weeks. Seven came from Egypt, on searches for the brand or the home page.
- **GA4:** 20 users in 90 days, with 4–14 page views each, which is how a team browses its own site.
- **Conclusion:** treat real search traffic as roughly zero today. That is normal for a one-month-old site with no links.

### Where the impressions come from (590 in total)

| Group | Example searches | Impressions | Position | Verdict |
|---|---|---|---|---|
| Arabic "what is ERP" head terms | نظام erp, برنامج erp, ما هو نظام erp, معنى erp, سيستم erp | about 230 | 67–96 | Not winnable soon. The big ERP vendors own these results. One improvement to the guide is worth doing, then leave it. |
| English ERP head terms | erp, erp system | about 40 | 76 | Not winnable. Ignore. |
| **ERPNext + Oman** | erpnext customization / support / consultants / implementation / integration / software oman, erpnext muscat | **about 95** | **27–55** | **Best opportunity.** Low competition, buying intent, and no dedicated page yet. |
| ERPNext + UAE and Saudi | erpnext uae, erpnext uae e-invoicing, emaratax integration, مزود خدمات erpnext للسعودية | about 35 | 35–70 | Second opportunity. |
| ERPNext in Arabic | erpnext arabic, بالعربي erpnext | about 9 | 22–27 | Already close. The guide is sound; it needs links. |
| "ERPNext partner" searches | erpnext partner oman, gold partner dubai | about 16 | 8–50 | Don't chase these. The site makes no partner claim until Frappe lists you, and that rule is right. |
| Arabic web design prices | سعر تصميم موقع الكتروني, شركة تصميم مواقع في ليبيا | about 17 | 84–98 | Far off. A Libya-specific page would help later. |
| Brand and client names | amank, oryx erp, vellox | about 32 | 6–18 | Ranking already. People searching "amank" and "oryx erp" want those companies, not you. |

### Two cautions about the Oman opportunity

- **The searchers may not be in Oman.** Only 14 impressions came from Oman itself. The United States (120) and India (66) are larger, which suggests some of the "erpnext … oman" searches come from vendors and tools, not buyers.
- **The volume is small.** It is still the right first target, because it is winnable and matches what you sell, but expect a handful of enquiries a year from it, not a flood.

### Indexing

- 63 URLs are indexed and 65 are not. Nearly all the unindexed ones are harmless:
  - 30 are redirects (no-www, http and trailing-slash copies).
  - 21 are alternates with a correct canonical.
  - 8 were the 404s for old sample projects, which PR #2 redirects.
  - 6 are "crawled, not indexed", which is typical for a new site.
- `http://www.velloxstudio.com/services/erp-implementation` still appears in results at position 67. It redirects correctly and will drop out by itself.

### Page-level measurements (fixed build)

- **Basics:** all 62 pages have exactly one H1, a canonical on www, valid JSON-LD and two-way hreflang.
- **Guide depth:** guides run 1,000–1,900 words in English, which is solid.
- **Service pages:** these run 740–1,180 words with FAQ schema.
- **Thin pages:** case studies are 240–280 words, About is 332 and Contact is 137.
- **Long titles:** 4 English guide titles and 8 Arabic titles are still over 60 characters and will be cut off in results.
- **Sitemap:** only the 24 guide URLs carry `lastmod`.
- **llms.txt:** it lists 9 of the 12 guides.
- **Internal links:** `erpnext-vs-odoo`, `erpnext-uae-e-invoicing` and `app-development-cost-oman-libya` have only 4 pages linking to them, the fewest of any guide.
- **Article schema:** every article credits the Organization as author and uses the same default image.
- **Listing kit:** `docs/brand-listings.md` still says "as a Frappe Partner" in the English and Arabic descriptions. The site's own tests forbid that claim, so remove it before pasting the text into directories.

## What matters, in order

1. **Deploy PR #2.** Nothing else counts until the fixes are live.
2. **Links and listings (you).** Google Business Profile, Bing Places, Clutch, GoodFirms, DesignRush, the LinkedIn company page, a Behance link, and a link from each client site you built ("Website by Vellox Studio"). This is the largest gap and only you can close it.
3. **A page for the ERPNext + Oman searches.** Follow it with one for Saudi Arabia.
4. **Proof.** A named author on guides, 2 or 3 real testimonials, and one result per case study. At least one ERP or web case study is needed, because all three today are brand identity while almost all search demand is ERP.
5. **Small clean-ups.** The long titles, sitemap dates, llms.txt and a few internal links.
6. **Speed work** (JavaScript weight). Do this last. There isn't enough traffic for Google to measure Core Web Vitals yet.

## Decisions I still need from you

- **ERP as the search entry point?** The data says yes. Every reachable search is ERP. Brand and web can stay the lead on the home page for visitors who arrive some other way. I recommend aiming new search content at ERP and keeping the home page message as it is.
- **AI crawlers:** I recommend keeping them all allowed. You want AI assistants to recommend you.
- **Egyptian phone number:** the public number in the site's structured data and in the listing kit is +20 (Egypt), while the site says "remote across Libya and the Gulf". That's fine if intended. If not, tell me which number to use.
