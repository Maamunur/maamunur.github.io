# Website maintenance guide

Every change follows the same three steps: **edit the file → check it locally → upload it to GitHub.**

To edit on GitHub directly: open the file in the repository → pencil icon (**Edit**) → make the change → **Commit changes**. The live site updates within a few minutes.

To replace a file such as a photo or the CV: open the target folder in the repository → **Add file → Upload files** → upload a file with **exactly the same name** → **Commit changes**.

---

## 1. Replace your photo

The current photo is `assets/img/profile.jpg` (800 × 1000 px, 4:5 portrait).

1. Prepare the new portrait: **4:5 ratio**, about **800 × 1000 px**, JPG, under **200 KB** (compress it free at squoosh.app).
2. Name it exactly `profile.jpg`.
3. In the repository, open `assets/img/` → **Add file → Upload files** → upload it → **Commit changes**. It replaces the old file; no HTML change is needed.

## 2. Update the CV

1. Export your new CV as PDF **without your mobile number**.
2. Name it exactly `Md_Mamunur_Rashid_CV.pdf` and upload it to `assets/cv/`, replacing the old one.
3. No HTML change is needed: all download buttons point to that file name.

## 3. Change the contact email

Search `index.html` for `maamunur@gmail.com` (it appears three times: two `mailto:` links and the visible text) and replace all three. Update the CV PDF too.

## 4. Edit text, figures and dates

- **Home page:** everything is in `index.html`, one section per block. Each block starts with a comment such as `<!-- ============ ACHIEVEMENTS ============ -->`.
- **Achievement card:** copy one `<article class="metric">…</article>` block and change the number, sentence, employer and status label.
- **Status labels** (use exactly one per item):
  - `<span class="status status-actual">Actual</span>`: completed result
  - `<span class="status status-ongoing">Ongoing</span>`: in progress
  - `<span class="status status-forecast">Forecast</span>`: planned or design figure
  - `<span class="status status-illustrative">Illustrative</span>`: sample data
- **Career timeline:** copy one `<li class="tl-item">…</li>` block. Only the current role has `class="tl-item current"`.
- **New certification:** copy one `<li>` inside `<ul class="cred-list">` and keep the list in order of importance.

Rule of thumb: never publish a number you could not prove in an interview.

## 5. Case studies

**Simple edits:** open the page in `projects/` and edit the text directly.

**Larger edits or a new case study:** the four pages are generated from one template, `tools/gen_pages.py`, which is in the ZIP package outside the website folder. Edit the content there, then run `python3 tools/gen_pages.py` from the package folder. This keeps the header, footer and styling identical across pages. Then:

1. Add a card to the Projects section of `index.html` (copy an `<a class="project-card">` block).
2. Add the new page URL to `sitemap.xml`.

**Adding an image to a case study:** save it to `assets/img/projects/` (compressed, under 300 KB) and insert:
`<img src="../assets/img/projects/your-image.png" alt="Describe what the image shows" loading="lazy">`
Remove supplier names, prices and logos from any screenshot first.

## 5b. Update the dashboard case study charts

The charts on `projects/project-controls-dashboard.html` are drawn by `assets/js/dashboard.js` from four small data lists at the top of that file: `MONTHS` (S-curve, % of budget), `MILESTONES` (slippage in days), `WORKSTREAMS` (% complete) and `EAC` (% of budget). The KPI tiles are plain text in the page.

1. Copy the new values from your workbook into those lists, keeping the same format.
2. Show money only as **% of budget**, never in BDT, so no real project values become public.
3. Keep the "Illustrative scenario" note unless the numbers are real and approved for publication.

## 5c. Update the supplier scorecard

`assets/js/scorecard.js` holds the criteria and weights (`CRITERIA`) and the scores (`SUPPLIERS`, 1–5 per criterion, in the same order). The scores shown now are illustrative. If you enter your real evaluation scores, keep supplier names anonymous (Supplier 1–5), then change the "Illustrative scores" label and note in `projects/capex-equipment-sourcing.html` (or in `tools/gen_pages.py`).

## 5d. Update the DemandIQ live demo

`projects/demandiq-forecasting-tool.html` runs a live demo from `assets/js/demandiq-data.js`, a small data file exported from the DemandIQ Excel workbook (demo data only). The calculations in `assets/js/demandiq.js` mirror the workbook's Demand Planning and Inventory Planning sheets. The Excel file itself is not published on the site; visitors request it by email.

To refresh the demo after changing the workbook, re-export the data file from the workbook with the same field names, then check that the demo's safety stock, reorder point and alerts match the Excel values for each SKU.

## 6. After every content update

- Update the `<lastmod>` date in `sitemap.xml` for the pages you changed.
- Run QA-CHECKLIST.md, Part B (5 minutes).
- If a link preview looks out of date on LinkedIn, refresh it with the LinkedIn Post Inspector.

## 7. Change colours or fonts

All colours are variables at the top of `assets/css/style.css`:

| Variable | Use |
|---|---|
| `--navy-800` | Primary navy (headings, buttons, dark sections) |
| `--blue-500` | Muted blue for labels and dates (kept dark enough for readability) |
| `--gold-500` | Decorative gold lines and accents |
| `--gold-700` | Gold used for text on light backgrounds (readability) |

Keep text contrast at **4.5:1 or higher**. A free checker: webaim.org/resources/contrastchecker.

## 8. Quarterly review (15 minutes)

- [ ] Current role, dates and achievements still correct
- [ ] Ongoing items that have finished moved to **Actual**, with real results only
- [ ] New certifications added (Black Belt once the certificate is issued)
- [ ] CV PDF matches the website
- [ ] LinkedIn profile, CV and website use the same figures
- [ ] All links work (CV download, LinkedIn, email, case studies)

## 9. Optional later (free)

- **Custom domain:** if you ever buy one (e.g. mamunurrashid.com), add it in Settings → Pages → Custom domain. Domains cost money, so this is not required.
- **Analytics:** GitHub Pages has no built-in visitor statistics. Add a tracker only if you accept a third-party script and update your privacy wording.
