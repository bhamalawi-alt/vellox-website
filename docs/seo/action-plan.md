# Vellox SEO action plan

Written 29 November 2026 from [diagnosis-2026-11-29.md](diagnosis-2026-11-29.md). Each task below is self-contained, so a smaller model (Haiku or Sonnet) can pick up one task in a fresh session with no other context. Tasks are in priority order within each part.

## How to use this

- Give a model **one task at a time**. Paste the "Rules for every task" section together with the task card.
- Each card names the suggested model:
  - **Haiku** for mechanical edits.
  - **Sonnet** for writing and component work.
  - **Fable/Opus or a human** where judgment or a visual check is needed.
- A task is finished only when its "Done when" checks pass. If a check fails and the model can't fix it, it should stop and report. It must not weaken the check.

## Rules for every task (paste this with each card)

1. **Repo and stack.** The repo is `bhamalawi-alt/vellox-website`: Next.js 16 App Router, TypeScript, Bun. Read `AGENTS.md` first. This Next.js version differs from older ones, so check `node_modules/next/dist/docs/` before using a Next API.
2. **Bilingual.** Every user-facing string exists twice. English lives in `src/content/*.ts`, `src/content/pages/` and the `en` key of `src/content/guides/*.json`. Arabic lives in `src/content/ar/` and the `ar` key. Change both, or the tests fail.
3. **Site address.** It is `https://www.velloxstudio.com`, with www. Never change `BASE` in `src/lib/seo.ts`.
4. **Never invent facts.** No made-up clients, prices, statistics, testimonials, team names, awards or partner status. In particular, never write "Frappe Partner", "ERPNext Partner", "certified" or "gold partner"; a test forbids it. If a task needs a fact you don't have, leave a `TODO(owner):` note in your report, not in the site.
5. **Never name the studio's city or country.** The wording is "remote across Libya and the Gulf".
6. **Arabic.** Write natural Modern Standard Arabic, not a word-for-word translation. Spell Oman as `عُمان` (with the damma) and Libya as `ليبيا`; the tests match these exact spellings.
7. **Checks before committing.** Run `bun run typecheck`, `bun test`, `bun run lint`, `bun run build` and `bun run verify`. All must pass. Do not edit or delete a test to make it pass unless the task card says so.
8. **Git.** Work on a new branch from `main` and open a pull request. Do not deploy. Do not run `bun run deploy` or `bun run indexnow`.
9. **Scope.** Change only what the card describes. No drive-by refactors.

---

## Part A: for the owner (no model can do these)

These matter more than anything in Part B. The site has **0 external links**, and that is the main reason it doesn't rank.

| # | Action | Why |
|---|---|---|
| A1 | Merge PR #2, deploy, then in Search Console press **Validate fix** on "Not found (404)" and resubmit `sitemap.xml`. | Puts the fixes live. |
| A2 | Create a Google Business Profile and Bing Places listing using `docs/brand-listings.md` (do task B4 first so the text has no partner claim). | First trusted links and brand signals. |
| A3 | List on Clutch, GoodFirms and DesignRush. Add the website link to the LinkedIn company page, Behance, Instagram and Facebook. | 5–7 real links in a day. |
| A4 | Ask each client whose site or system you built to add a footer credit linking to `https://www.velloxstudio.com`. | Client links are the strongest links you can get. |
| A5 | Send 2 or 3 real testimonials (quote, name, role, company) and one measurable result per case study. | Unblocks tasks B10 and B11. |
| A6 | Decide who is named as author on guides (name, role, one-line bio, LinkedIn URL). | Unblocks task B9. |
| A7 | In GA4, add an internal-traffic filter for your team's IP addresses. | Today's numbers are mostly your own visits. |
| A8 | Apply for the Frappe partner listing if you qualify. | 16 impressions already come from "erpnext partner oman/dubai" searches that the site can't answer honestly yet. |

---

## Part B: tasks for models

### B1. Shorten the titles that get cut off (Haiku)

**Goal:** every `<title>` is 60 characters or fewer, so Google shows it whole.

**Files:** `src/content/articles.ts`, `src/content/guides/online-store-oman-libya.json`, `src/content/ar/pages/home.ts`, `src/content/ar/pages/services-index.ts`, `src/content/ar/services.ts`, plus the Arabic titles inside `articles.ts` and `src/content/guides/*.json`.

**Steps:**
1. Replace these English titles exactly:
   - `ERPNext in Arabic: Open-Source ERP for Libya & Gulf Companies` → `ERPNext in Arabic: Open-Source ERP for Libya & the Gulf`
   - `How to choose a web design company: 8 questions to ask before you sign` → `How to Choose a Web Design Company: 8 Questions to Ask`
   - `How much does ERPNext cost? Licence, Hosting & Implementation` → `How Much Does ERPNext Cost? Licence, Hosting & Setup`
   - `Starting an online store in Oman and Libya: payments, licences and delivery` → `Starting an Online Store in Oman & Libya: What You Need`
2. For Arabic, shorten each of these to 60 characters or fewer. Keep the main keyword at the start, and keep `عُمان` and `ليبيا` wherever they already appear in a service title:
   - `/ar` home
   - `/ar/services`
   - `/ar/services/user-experience-design`
   - `/ar/insights/erpnext-in-arabic` (must still contain `بالعربي`)
   - `/ar/insights/erpnext-zatca-e-invoicing`
   - `/ar/insights/erpnext-vs-odoo`
   - `/ar/insights/erpnext-uae-e-invoicing`
   - `/ar/insights/online-store-oman-libya`
3. If a title is repeated in `public/llms.txt`, update it there too.

**Done when:** rule 7 checks pass. After `bun run build`, this prints nothing:
`for f in $(find out -name "*.html"); do t=$(grep -o '<title>[^<]*' "$f" | head -1 | sed 's/<title>//; s/&amp;/\&/g'); [ ${#t} -gt 60 ] && echo "${#t} $f"; done`

### B2. Bring llms.txt up to date (Haiku)

**Goal:** `public/llms.txt` lists all 12 guides with their current titles.

**Steps:** in the `## Guides` list, add the three missing guides (`online-store-oman-libya`, `brand-identity-cost-oman-libya`, `app-development-cost-oman-libya`), using the same format and the English titles from `src/content/guides/*.json`. Fix any title that no longer matches its guide. Don't touch the other sections.

**Done when:** `grep -c "/insights/" public/llms.txt` prints 12, and rule 7 checks pass.

### B3. Add last-modified dates to the sitemap (Haiku)

**Goal:** service and project pages carry a real `lastmod`. Only guides have one today.

**Files:** `src/app/sitemap.ts`, `src/app/sitemap.test.ts`, `src/content/services.ts`, the project JSON files in `src/content/projects/`.

**Steps:**
1. Read the comment in `sitemap.ts`. It says dates must be real content dates, never build timestamps. Keep to that.
2. Add an optional `updated?: string` (ISO date) to the service type, and set `updated: "2026-11-29"` on every service. They were all edited in this round.
3. If project JSON has a date field, use it. If not, leave projects without `lastmod`.
4. Pass these through as `lastModified` in `sitemap.ts`. Leave `/`, `/about`, `/contact`, `/privacy` and `/terms` alone.
5. Extend `sitemap.test.ts` with one test that every service URL has a `lastModified`.

**Done when:** `grep -c "<lastmod>" out/sitemap.xml` is at least 40 after a build, and rule 7 checks pass.

### B4. Remove the partner claim from the listing kit (Haiku)

**Goal:** `docs/brand-listings.md` no longer says the studio is a Frappe Partner.

**Steps:** in both long descriptions, replace "ERPNext implementation as a Frappe Partner" with "ERP consulting and ERPNext implementation", and replace the Arabic "وتنفيذ نظام ERPNext بصفتنا شريكًا لـ Frappe" with "واستشارات ERP وتنفيذ نظام ERPNext". In the directories table, change the Frappe row's "Why" cell to "Apply once eligible; ERPNext buyers look here first".

**Done when:** `grep -ci "partner" docs/brand-listings.md` prints 1 (the directory row only).

### B5. New guide: ERPNext in Oman (Sonnet) — highest-value content task

**Goal:** one guide that answers the searches Google already shows the site for, where it sits at positions 27–55: "erpnext customization oman", "erpnext support oman", "erpnext consultants oman", "erpnext implementation oman", "erpnext integration oman", "erpnext software oman", "erpnext muscat".

**Files:**
- New: `src/content/guides/erpnext-oman.json`. Copy the structure of `src/content/guides/erpnext-oman-e-invoicing.json` exactly: top-level `en` and `ar` keys, each with `slug`, `date`, `service`, `category`, `title`, `description`, `intro`, `sections`, `cta`.
- Edit: `src/content/articles.ts`. Import and register the guide the same way `omanEInvoicing` is registered.
- Edit: `public/llms.txt`. Add the guide.

**Content brief:**
- **Slug:** `erpnext-oman`. **Service:** `erp-implementation`. **Date:** the day you write it.
- **English title** (60 characters or fewer): `ERPNext in Oman: Implementation, Customisation & Support`
- **Arabic title:** your own wording, 60 characters or fewer, containing `ERPNext` and `عُمان`.
- **Description:** 110–160 characters, both languages.
- **Length:** 1,300–1,800 words in English. Arabic of equal coverage.
- **Sections, in this order:**
  1. What ERPNext is and why it suits Omani companies: Arabic and right-to-left, multi-currency including OMR, multi-company, no per-user licence.
  2. Implementation: what happens week by week. Use the 6–16 week range from the service page.
  3. Customisation: DocTypes, workflows, reports, print formats, with 3–4 examples of typical needs.
  4. Integration: banks and payment providers in general terms, eCommerce, and e-invoicing. For e-invoicing, link to `/insights/erpnext-oman-e-invoicing`; don't repeat it.
  5. Hosting options: Frappe Cloud or your own server.
  6. Support after go-live.
  7. What it costs. Link to `/insights/erpnext-cost`, and state only figures that guide already states.
  8. How to choose an ERPNext consultant: 5 questions.
  9. FAQ with 4 questions phrased like the searches above.
- **Sources:** every fact must come from an existing page of this site (`src/content/services.ts`, `faq.ts`, the other ERP guides) or from an official source you link (frappe.io, erpnext.com, taxoman.gov.om). There must be no invented Omani regulations, no client names, no prices that aren't in the cost guide, and no partner claim.
- **Opening:** the first paragraph answers "who does this and what do I get" in 2–3 sentences, the same answer-first style as the existing guides.
- **Internal links:** link to the ERP service page twice (`/services/erp-implementation`), and to `erpnext-cost`, `erpnext-oman-e-invoicing`, `erpnext-in-arabic` and `erpnext-vs-odoo` once each. Use the same Markdown-style `[text](/path)` links the other guides use.
- **Links into the new guide:** add one sentence linking to it from `erpnext-oman-e-invoicing.json` (both languages) and from the ERP service `intro` in `services.ts` and `ar/services.ts`.

**Done when:**
- Rule 7 checks pass.
- `out/insights/erpnext-oman.html` and `out/ar/insights/erpnext-oman.html` exist.
- The title is 60 characters or fewer and the description is 110–160.
- `grep -ci "partner" src/content/guides/erpnext-oman.json` prints 0.
- The report lists every external source used.

**Review:** a human or a stronger model should read this guide before it merges, because it makes claims about a regulated market.

### B6. New guide: ERPNext in Saudi Arabia (Sonnet)

Same pattern as B5, with these differences:

- **Target searches:** "افضل وارخص مزود خدمات لنظام erpnext للسعودية", "erp software saudi arabia", "خدمات erpnext … بالسعودية".
- **Slug:** `erpnext-saudi-arabia`.
- **Language priority:** Arabic leads here, since the searches are Arabic. Write the Arabic first and make it the fuller version.
- **ZATCA:** link to the existing `erpnext-zatca-e-invoicing` guide for anything about ZATCA; don't restate it.
- **Pricing:** no claims beyond the cost guide. Never write "cheapest" or "best"; describe what drives cost.

**Do it after** B5 has been reviewed, and reuse the corrections from that review.

### B7. Improve the Arabic "What is ERP" guide (Sonnet)

**Goal:** the Arabic guide `/ar/insights/what-is-an-erp-system` gets 206 impressions, the most on the site, at position 78. Add the sub-topics people search for and it doesn't cover.

**File:** the `ar` entry for `what-is-an-erp-system` in `src/content/articles.ts`. Make matching additions to the `en` entry so both languages stay parallel.

**Steps:**
1. Read the current Arabic guide.
2. Add or strengthen a section for each topic below, but only if the guide lacks one. Each section is 80–150 words. Use the query wording in the heading:
   - ما معنى ERP وما اختصاره
   - مكونات نظام ERP
   - أنواع أنظمة ERP
   - نظام ERP أم برنامج محاسبة؟
   - نظام ERP للمتاجر الإلكترونية
3. Set `updated` to today's date on both language entries.
4. Keep the title, slug and description as they are.

**Done when:** rule 7 checks pass, and each topic above appears as an `<h2>` in `out/ar/insights/what-is-an-erp-system.html`.

### B8. Link the under-linked guides (Sonnet)

**Goal:** `erpnext-vs-odoo`, `erpnext-uae-e-invoicing` and `app-development-cost-oman-libya` have only 4 pages linking to them. The `visual-content` service has no guide linking to it.

**Steps:**
1. In `src/content/articles.ts`, find `ALSO_FOR`. Add:
   - `"erpnext-vs-odoo": ["web-development"]` only if that guide discusses websites. If it doesn't, skip this entry.
   - `"online-store-oman-libya": ["visual-content"]`, since stores need product photos.
2. Add one natural in-text link (both languages) from:
   - `what-is-an-erp-system` → `erpnext-vs-odoo`
   - `erpnext-cost` → `erpnext-vs-odoo`
   - `erpnext-zatca-e-invoicing` → `erpnext-uae-e-invoicing` (wording like "the UAE follows a similar model")
   - `how-much-does-a-website-cost` → `app-development-cost-oman-libya`
   - `online-store-oman-libya` → `/services/visual-content`
3. Each link must sit in a sentence that makes sense without it. Don't add "see also" lists.

**Done when:** rule 7 checks pass. A grep of `out/**/*.html` for links to each of the three guides shows at least 6 English pages linking to each.

### B9. Named author on guides (Sonnet) — blocked on owner task A6

**Goal:** guides show a real author and reviewer, and the Article schema names a Person.

**Steps:**
1. Add `src/content/authors.ts` with one author object: `name`, `role` (en and ar), `bio` (en and ar), `linkedin`. Fill it only with the details the owner provided.
2. In `src/components/pages/ArticlePage.tsx`:
   - Render a byline under the H1 ("By {name}, {role}") and a short bio box at the end of the article.
   - Change the Article JSON-LD `author` to `{ "@type": "Person", name, jobTitle, sameAs: [linkedin], worksFor: { "@id": BASE + "/#organization" } }`.
   - Keep `publisher` as the Organization.
3. Add the new UI strings to both `src/content/ui.ts` and `src/content/ar/ui.ts`.
4. On the three e-invoicing guides, add a one-line note at the end (both languages): the guide is general information, not tax advice, and readers should confirm requirements with the tax authority.

**Done when:** rule 7 checks pass, and `out/insights/erpnext-cost.html` contains `"@type":"Person"` and the visible byline.

### B10. Testimonials (Haiku) — blocked on owner task A5

**Steps:** put the owner's testimonials into the `testimonials` array in `src/content/pages/about.ts` and its Arabic twin, in the existing shape `{ quote, name, initials, role, company }`. Translate the quotes for Arabic only if the owner approves a translation. Do not write or embellish quotes.

**Done when:** rule 7 checks pass and the testimonial section renders on `/about`.

### B11. Case studies with results (Sonnet) — blocked on owner task A5

**Goal:** each project page grows from about 250 words to 500–700, with a result.

**Steps:** each project has two files in `src/content/projects/` (`{slug}.en.json` and `{slug}.ar.json`) with `summary`, `body` and `results` fields. Expand `body` to cover the challenge, the approach and the outcome, and fill `results` with the owner's figures. Use only facts the owner supplied. Link each project to the service pages it used. If the owner supplies an ERP or web project, add it as a new project following the existing file pattern.

**Done when:** rule 7 checks pass and each project page is over 450 words.

### B12. Guide page helpers: table of contents and short answer (Sonnet)

**Goal:** guides are easier to scan, and easier for AI assistants to quote.

**Steps:**
1. In `ArticlePage.tsx`, render a table of contents after the intro, built from `article.sections[].heading`, linking to `id` anchors on each `<h2>`. Add the ids with a slug function that also handles Arabic headings (for example `section-${index}`).
2. Style it with the existing classes used for lists on the page. Add no new dependencies.
3. Add the label string ("In this guide" / "في هذا الدليل") to both ui files.

**Done when:** rule 7 checks pass, and every guide page has a `<nav>` with one link per section. Take a screenshot of one English and one Arabic guide at 390px and 1280px wide and confirm nothing overlaps.

### B13. Per-guide social image (Sonnet)

**Goal:** each guide has its own Open Graph image, not the shared `og-default.png`.

**Steps:** read `scripts/generate-og.mjs`. Extend it to write `public/og/insights/{slug}.png` (1200×630) with the guide title on the existing brand background, in both English and Arabic. Use each in `articleMetadata` and in the Article JSON-LD `image`. Keep every file under 200 KB.

**Done when:** rule 7 checks pass, and `out/insights/erpnext-cost.html` has an `og:image` containing `/og/insights/erpnext-cost`.

### B14. Reduce JavaScript (Fable/Opus or Sonnet with human visual review) — do last

**Goal:** cut the roughly 260 KB gzipped of JavaScript per page.

**Steps:**
1. Measure first: run `bun run build` and list the sizes of `out/_next/static/chunks/*.js`.
2. Switch framer-motion usage to `LazyMotion` with the `m` component and `domAnimation` features, where the components only use basic animation.
3. Load the shader and hero art components with `next/dynamic` so they are not in the first bundle. Check the Next 16 docs in `node_modules/next/dist/docs/` for the current API.
4. Compare screenshots of the home page, one service page and one guide before and after, in both languages. Animations must still play.

**Done when:** rule 7 checks pass, the total gzipped JS on the home page is down by at least 25%, and the before/after screenshots show no visual change.

---

## Suggested order

1. Owner: A1 (deploy), then A2–A4 (listings and links). Do B4 before A2.
2. Models, in parallel: B1, B2, B3, B4 (all Haiku, about an hour in total).
3. B5, then a review, then B6. B7 and B8 can run alongside.
4. When the owner sends A5 and A6: B9, B10, B11.
5. B12, B13, then B14.
6. Four weeks after deploy, re-read Search Console. Success looks like the Oman searches moving from positions 27–55 into the top 20, and the first non-brand clicks.
