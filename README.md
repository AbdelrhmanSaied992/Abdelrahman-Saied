# Abdelrahman Saied — portfolio

A fast, static portfolio for freelance clients and hiring teams. The updated CV is the source of truth for the five featured project case studies and employment history. Existing project screenshots remain in `screenshots/`; optimized copies are in `assets/`. Quran School and Yaschools use real captures of their public websites in both the project cards and case studies. The hero introduces Abdelrahman by name, role, location, and brief, with a callable phone number, email, WhatsApp, LinkedIn, and CV download directly above the project content in both languages.

## Preview and update

No Node framework, server backend, or build service is required to deploy the committed HTML.

```sh
python -m http.server 4173 --bind 127.0.0.1
```

Open `http://127.0.0.1:4173/` or `/ar/`. Edit content in `tools/build.py`, then regenerate:

```sh
python tools/build.py
```

Keep `SITE` in the generator aligned with the actual production domain. It currently uses the existing repository homepage: `https://abdelrahman-saied.vercel.app`. The generator updates HTML, metadata, JSON-LD, reciprocal language alternates, robots.txt, and sitemap.xml together. Case studies are English; Arabic cards explicitly label the language of those links.

Edit `style.css` and `script.js` directly for presentation and interactions. Replacing the root CV PDF immediately updates every download link. Do not manually edit generated HTML for ongoing content changes.

`tools/prepare_assets.py` optionally refreshes optimized screenshots and social assets using Pillow. It downloads the self-hosted Manrope font only if missing. The font license is included in `assets/manrope-LICENSE.txt`. Regular page generation needs only Python's standard library.

## Verification

```sh
python tools/check_metadata.py
node tools/verify.cjs
python tools/check_links.py
python tools/report.py
```

Metadata/image checks require Pillow. Browser checks require Playwright and Chrome; make Playwright resolvable through Node, or set `NODE_PATH` to its installation directory. Set `AXE_PATH` to an installed `axe-core/axe.min.js` to run the accessibility checks. Browser checks cover seven pages at six widths, mobile navigation, keyboard dismissal, project filters, FAQ disclosure, archive, clipboard, CV downloads, no-JavaScript content/navigation, and reduced motion. `PORTFOLIO_URL` overrides the local test origin.

Local reports and screenshots are generated in `reports/` and excluded from Git and deployment. `tools/report.py` builds the review artifact from saved Lighthouse JSON, browser verification, and external-link results; run those checks first. Lighthouse is an optional audit tool and is not a website dependency.

### Recorded results — 8 October 2026

| Local Lighthouse run | Performance | Accessibility | Best practices | SEO |
| --- | ---: | ---: | ---: | ---: |
| Previous homepage, mobile | 80 | 95 | 82 | 91 |
| Updated homepage, mobile | 98 | 100 | 100 | 100 |
| Updated homepage, desktop | 100 | 100 | 100 | 100 |
| Arabic homepage, mobile | 99 | 100 | 100 | 100 |
| Ayady case study, mobile | 100 | 100 | 100 | 100 |

Mobile LCP changed from 3.20s to 1.74s and total blocking time from 486ms to 28ms. All 14 page/viewport axe audits reported zero WCAG A/AA violations detected by the tool. Automated checks are not a complete accessibility certification.

Reference mobile snapshots from the same machine and Lighthouse 12.8.2: [Brittany Chiang](https://brittanychiang.com/) scored 57/96/100/100, and [Josh Comeau](https://www.joshwcomeau.com/) scored 54/100/100/100. These were fetched over the internet; this portfolio was measured locally. Different networks, hosting, features, and content make these contextual references, not a controlled ranking of portfolio quality or business success. Both references were also reviewed for clear positioning, evidence, and readable presentation. Initial and final Lighthouse scores varied, as expected for single-run lab measurements.

## Search and sharing

Every page has its own title, description, canonical and social URL. The two homepages have reciprocal `hreflang` and `x-default`. JSON-LD describes the person, website, profile, selected work, and case-study breadcrumbs using visible, CV-supported facts. The FAQ is useful content; no FAQ rich-result eligibility or AI citation guarantee is claimed.

The 1200×630 PNG cover has an absolute URL and image alt metadata. All core content is available in server-delivered HTML without JavaScript. These choices follow [Google's generative AI search guidance](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide) and the [Open Graph protocol](https://ogp.me/).

## Deployment

`vercel.json` configures clean URLs, trailing slashes, asset caching and security headers. `.vercelignore` excludes tools, original screenshot inputs, and local audit artifacts. This task did not push changes or deploy the public site.

After deployment, recheck actual redirects, headers, social scrapers, and page responses; verify Search Console ownership, submit `/sitemap.xml`, and inspect the published URLs. Production performance and search indexing are not established by local audits. Measure qualified enquiries and hiring conversations after launch rather than inferring business results from Lighthouse scores.

External checks reached the CV's five featured project websites and app-store links. LinkedIn blocked automated access with HTTP 999. The older Pharma Portal site timed out, so its archive entry retains the project visual without an active external link.
