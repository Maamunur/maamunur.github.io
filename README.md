# maamunur.github.io — Executive Portfolio of Md. Mamunur Rashid, PMP

Static website (HTML5, CSS3, vanilla JavaScript) built for free hosting on GitHub Pages.
No backend, no build step, no paid services. One third-party script: Cloudflare Web Analytics on the home page (cookie-free visitor counts). No other trackers.

**Live address after deployment:** https://maamunur.github.io

---

## 1. Before you publish (must-do)

Do not make the site public until every box is ticked.

- [x] **Contact email approved** (28 Nov 2026): `maamunur@gmail.com`.
- [x] **Photo added** (28 Nov 2026): `assets/img/profile.jpg`, from your LinkedIn headshot, 800 × 1000 px, 74 KB.
- [ ] **Review every page** (homepage + 5 case studies) for accuracy. Every figure is labelled Actual, Ongoing, Forecast or Illustrative.
- [ ] **Resolve the open items in §6** or leave them out as they are now.
- [ ] **Confirm Mirsaige management is comfortable** with the case studies as written (no names, values or supplier details are published).

---

## 2. Folder structure

```
maamunur.github.io/
├── index.html                 Home page (all main sections)
├── 404.html                   "Page not found" page
├── projects/                  Case-study pages
│   ├── greenfield-concrete-plant.html
│   ├── capex-equipment-sourcing.html
│   ├── freeze-dried-food-plant.html
│   ├── project-controls-dashboard.html
│   ├── sipoc-process-model.html
│   ├── multi-category-retail-sourcing.html
│   ├── demandiq-forecasting-tool.html
│   └── mrp-planning-tool.html     MRP Tool case study
├── mrp-demo/index.html        MRP Tool live demo (standalone, demo data)
├── assets/
│   ├── css/style.css          All styling (colours at the top)
│   ├── js/main.js             Mobile menu, section highlight, footer year
│   ├── js/dashboard.js        Interactive charts on the dashboard case study (illustrative data)
│   ├── js/scorecard.js        Interactive supplier scorecard on the CAPEX case study (illustrative scores)
│   ├── fonts/                 Inter + Source Serif 4 (self-hosted, SIL Open Font Licence)
│   ├── img/                   Profile photo, favicon, social share image
│   │   └── projects/          (empty) for future case-study images
│   └── cv/Md_Mamunur_Rashid_CV.pdf   Downloadable web CV (no phone number)
├── robots.txt, sitemap.xml    Search engine files
├── .nojekyll                  Tells GitHub Pages to serve files as-is
├── README.md                  This file
├── MAINTENANCE.md             How to update the site
└── QA-CHECKLIST.md            Desktop and mobile checks
```

All internal links and asset paths are relative, so the site also works when opened from any folder.

---

## 3. Deploy to GitHub Pages (no command line needed)

You manage GitHub yourself. Never share your password, OTP, recovery codes or tokens with anyone.

1. Sign in to GitHub as **Maamunur**.
2. Click **+** (top right) → **New repository**.
3. Repository name: **`maamunur.github.io`** (exactly this; it must match your username).
4. Visibility: **Public** (GitHub Pages on a free account requires a public repository).
5. Leave "Add a README" **unticked**. Click **Create repository**.
6. On the empty repository page, click **uploading an existing file**.
7. Open the `maamunur.github.io` folder on your computer, select **everything inside it** (not the folder itself) and drag it into the upload area. Use Chrome or Edge, which keep the sub-folders.
8. Commit message: `Initial portfolio`. Click **Commit changes**.
9. Check that `index.html` sits at the top level of the repository, next to the `assets` and `projects` folders.
10. Go to **Settings → Pages**. Under **Build and deployment**: Source = **Deploy from a branch**, Branch = **main**, folder = **/ (root)**. Click **Save**.
11. Wait 1–10 minutes. Refresh **Settings → Pages** until it shows "Your site is live at https://maamunur.github.io/".
12. Open the site on desktop and phone and run **QA-CHECKLIST.md**, Part B.

**Note on `.nojekyll`:** it is a hidden file, so drag-and-drop may skip it. The site works without it. If you want it anyway: **Add file → Create new file**, name it `.nojekyll`, leave it empty and commit.

### Preview without publishing

To check the site privately on your own computer before uploading:

- **Quick:** double-click `index.html`. Pages work, but your browser may block the custom fonts, so text appears in a fallback font.
- **Exact:** if Python is installed, open a terminal in the `maamunur.github.io` folder, run `python -m http.server 8000`, then visit http://localhost:8000.

---

## 4. After it is live

- Add the URL to your LinkedIn profile (Contact info → Website) and to your CV header.
- Optional, free: submit `https://maamunur.github.io/sitemap.xml` in Google Search Console to speed up indexing.
- Test the share preview by pasting the URL into a LinkedIn post draft. LinkedIn caches previews; use the LinkedIn Post Inspector to refresh.

---

## 5. Content rules this site follows

| Rule | How it is applied |
|---|---|
| No confidential company or supplier information | No project or brand name for the concrete plant, no supplier names, no contract values, no investment figures, no commercial terms |
| Concrete plant anonymised | Described only as a greenfield automated concrete bricks and blocks plant |
| 10–18% savings under One Direction Companies Ltd. | Homepage key figures, Achievements, CV |
| Actual vs. ongoing vs. forecast vs. illustrative | Status label on every achievement, case-study row and project card; legend in Achievements |
| No invented dates or outcomes | Only confirmed dates; no production or financial results claimed for unfinished projects |
| No mobile number | Removed from the site and the web CV |
| Black Belt not claimed as issued | "Examination passed, certification pending" |

---

## 6. Open items: confirm, then update

These were left out or kept general because they are not yet confirmed:

| # | Item | Current treatment | Action if confirmed |
|---|---|---|---|
| 1 | ~30% faster purchase approvals at Mirsaige | Not published | Add only with measured before/after data |
| 2 | Number of supplier contracts signed (2 or 3) | "contracted the selected suppliers" | Add the confirmed number |
| 3 | Maven Analytics Power BI certificate | Not listed | Add once issued |
| 4 | Power BI executive dashboard | Shown as **Ongoing** | Change to **Actual** when finished |
| 5 | Department for Assistant Executive at Navana (2016–2018) | Shown as "Planning" | Correct if different |
| 6 | OTIF 72% → 91% (on LinkedIn) | Not published | Publish only with evidence |
| 7 | PMP issue date (Jan vs Nov 2025) | Year only (2025) | Optional: add the month from your PMI record |
| 8 | SIPOC content | ✅ Resolved 28 Nov 2026: your actual SIPOC-R is now on the page | — |
| 10 | Real supplier scores (CAPEX scorecard) | Illustrative scores, Supplier 1–5 | Replace with your evaluation scores in `assets/js/scorecard.js` and change the label to Actual |
| 9 | Supplier factory visit "late 2026" (freeze-dried plant) | General wording | Adjust if needed |

The **10–18% savings** are attributed to **One Direction Companies Ltd.**, as you instructed on 28 Nov 2026. This replaces an earlier note that placed them at AAA High-Tech.
