# Final QA checklist — desktop and mobile

**Part A** was run before delivery on 28 Nov 2026 and repeated in the final audit (Chrome, desktop 1440 × 900 and mobile 390 × 844, served over a local web server the same way GitHub Pages serves it).
**Part B** is for you to run on the live site after publishing.

## Part A — Pre-delivery checks (done)

| # | Check | Desktop | Mobile |
|---|---|---|---|
| 1 | All 6 pages load with no console errors or failed requests | ✅ | ✅ |
| 2 | No horizontal scrolling on any page | ✅ | ✅ |
| 3 | Fonts load (self-hosted, no external requests) | ✅ | ✅ |
| 4 | Navigation: desktop menu; mobile menu opens and closes, and closes on Esc and on link tap | ✅ | ✅ |
| 5 | All internal links, in-page anchors and asset paths resolve (automated scan) | ✅ | ✅ |
| 6 | CV download link points to an existing PDF | ✅ | ✅ |
| 7 | Status labels on every achievement, project card and case-study row | ✅ | ✅ |
| 8 | Phone number absent from all pages and from the CV PDF (automated scan) | ✅ | ✅ |
| 9 | No confidential terms: project/brand name, supplier names, investment figures, contract values (automated scan) | ✅ | ✅ |
| 10 | Black Belt shown only as "Examination passed, certification pending" | ✅ | ✅ |
| 11 | 10–18% savings attributed to One Direction Companies Ltd. | ✅ | ✅ |
| 12 | Milnars Pumps shown as an internship (Sep–Nov 2014) | ✅ | ✅ |
| 13 | Text contrast meets WCAG AA (4.5:1); gold and blue text darkened | ✅ | ✅ |
| 14 | Skip-to-content link, labelled navigation, alt text on images, keyboard focus outline | ✅ | ✅ |
| 15 | SEO: title, description, canonical URL on every page; sitemap.xml; robots.txt | ✅ | ✅ |
| 16 | Open Graph and Twitter card tags with a 1200 × 630 share image | ✅ | ✅ |
| 17 | Respects "reduce motion"; no animations beyond a colour fade on hover | ✅ | ✅ |
| 18 | Total site size about 0.45 MB; home page about 200 KB including fonts | ✅ | ✅ |
| 19 | Print style hides navigation and buttons | ✅ | — |
| 20 | HTML validation (html-validate, recommended rules): 0 errors on all 6 pages | ✅ | ✅ |
| 21 | Automated accessibility scan (axe-core, WCAG 2.1 AA + best practice): 0 violations on all 6 pages | ✅ | ✅ |
| 22 | Final content audit (28 Nov 2026): every claim checked against confirmed records | ✅ | ✅ |
| 23 | Dashboard case study: charts render, hover/touch/keyboard tooltips work, data table view present, money shown only as % of budget | ✅ | ✅ |
| 24 | CAPEX case study: anonymised (scan for supplier names, models and prices clean); scorecard weights, gates, reset and keyboard work | ✅ | ✅ |

## Part B — Your checks after publishing (about 10 minutes)

Run on a laptop browser **and** on your phone.

| # | Check | Laptop | Phone |
|---|---|---|---|
| 1 | https://maamunur.github.io opens, with no security warning | ☐ | ☐ |
| 2 | Your photo shows, sharp and not stretched | ☐ | ☐ |
| 3 | Every menu item scrolls to the right section | ☐ | ☐ |
| 4 | Mobile menu opens and closes | — | ☐ |
| 5 | **Download CV** downloads the correct, latest PDF | ☐ | ☐ |
| 6 | Each of the 5 case studies opens, and "Next" and "Back" work | ☐ | ☐ |
| 7 | **Email me** opens your mail app with the right address | ☐ | ☐ |
| 8 | LinkedIn link opens your profile | ☐ | ☐ |
| 9 | https://maamunur.github.io/anything shows the styled 404 page | ☐ | ☐ |
| 10 | Read every figure once more: nothing you could not defend in an interview | ☐ | ☐ |
| 11 | Paste the URL into a LinkedIn post draft: preview shows title and navy share image | ☐ | — |
| 12 | Google "Md. Mamunur Rashid PMP" after 1–2 weeks: site appears (optional) | ☐ | — |

**Optional free speed check:** run pagespeed.web.dev on the live URL. Expect high Performance and Accessibility scores. If anything scores low, check that the photo is compressed under 200 KB.
