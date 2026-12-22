# Bayaan website

The website of Bayaan, an advertising and marketing agency in Calicut, Kerala. It is a static site built with [Astro](https://astro.build), with GSAP and Lenis for animation and a hand-written WebGL shader for the home page hero. Production builds go to Hostinger.

## Run it locally

```bash
npm install
npm run dev        # http://localhost:4321, with live reload
npm run build      # outputs the static site to dist/
npm run preview    # serves dist/ at http://localhost:4321
```

Forms don't send anything on localhost. The submission is logged to the browser console and you're redirected to the thank-you page.

## Where things live

| What | Where |
|---|---|
| Phone, WhatsApp, email, address, hours, social links | `src/data/site.ts` |
| Services hub and the six service pages (all copy) | `src/data/services.ts` |
| Portfolio projects (one Markdown file each) | `src/content/work/*.md` |
| Portfolio images (`01.webp` is the first) | `src/assets/work/<project-slug>/` |
| Reels (short MP4s) | `public/media/` |
| Pages | `src/pages/` |
| Design tokens: colours, type, buttons | `src/styles/global.css` |
| Animation engine: smooth scroll, reveals, cursor, marquees | `src/scripts/app.ts` |
| Home hero shader | `src/scripts/hero-gl.ts` |
| Form handler (PHP, runs on Hostinger) | `public/api/enquiry.php` |
| Redirects, HTTPS, caching | `public/.htaccess` |

### Add a portfolio project

1. Put the images in `src/assets/work/<slug>/` as `01.webp`, `02.webp` and so on, about 2,000 px wide.
   - Or add the project to `scripts/build-assets.mjs` and run `PORTFOLIO_DIR=/path/to/Portfolio npm run assets`. This script renders PDF pages and needs `pdftoppm`.
   - Then run `npm run focus` (`npm run assets` does it for you). It finds where the subject sits in each image and saves it to `src/data/image-focus.json`, so cards and covers crop around the subject instead of the centre. Add `--preview /some/folder` to get contact sheets of the crops. If one looks wrong, set the point by hand in `OVERRIDES` in `scripts/analyse-images.mjs`.
   - Videos: list them in `VIDEOS` in `scripts/build-assets.mjs` with a `poster` time (seconds, a frame with no half-finished caption), and `npm run assets videos` writes the poster next to each video in `public/media/`. `CARD_PREVIEW` sets the short silent loop on the Reels card.
2. Copy an existing file in `src/content/work/` to `<slug>.md` and edit the front matter.
3. Set `featured: true` to show it on the home page with the full brief, what we did and result story. Set `cover: N` to choose which image is the cover.

### Brand assets

`node scripts/build-brand.mjs` regenerates the favicons and the social share image (`public/brand/`) from the PNG logos in `src/assets/brand/`.

## Deploy to Hostinger

Both sites are plain static files plus `api/enquiry.php` on Hostinger web hosting (not Node.js: the PHP form and `.htaccess` need Apache/LiteSpeed). GitHub Actions builds the site (`.github/workflows/deploy.yml`) and uploads `dist/` to the site's `public_html` over SSH with rsync (`.github/workflows/upload.yml`). Files no longer in the build are deleted from the server. Each run ends by checking that the live home page matches the build.

| Site | How it updates |
|---|---|
| https://stage.bayaan.co.in | every push to `main` |
| https://bayaan.co.in | manual: Actions → Deploy → Run workflow → `production`, or `gh workflow run deploy.yml -f target=production` |

A production deploy builds the latest `main`, so check it on staging first.

Hostinger blocks SSH from some GitHub runner IPs, so a failed upload is tried again in a new job (`upload-2`, `upload-3`) on a fresh runner. If one of those succeeds the site is deployed, even though the run shows as failed. The SSH login is the `github-actions-deploy` key on the Hostinger account (hPanel → Advanced → SSH Access); its private key and the server details are repository secrets named `HOSTINGER_*`. To revoke access, delete that key in hPanel.

Staging is kept out of search engines (an `X-Robots-Tag` header and `robots-stage.txt`, both set in `public/.htaccess`). Form emails sent from staging have `[STAGE]` in the subject.

## Before launch

Everything below is placeholder or still needs confirming. Run `grep -rn "TODO\|PLACEHOLDER" src public` to find every spot in the code.

- [ ] **Business details** in `src/data/site.ts`: phone, WhatsApp number, email, address, map coordinates, hours. *All current values are made up.*
- [ ] **Social links** in `src/data/site.ts`: real accounts only; delete any network you don't use.
- [ ] **Form inbox** in `public/api/enquiry.php`: `ENQUIRY_TO`, plus a `FROM` mailbox created on the domain in hPanel.
- [ ] **Client permission** for every project in `src/content/work/`. Set `permission: true` once each client agrees to be shown.
- [ ] **Real results**: each featured project has a `TODO` where a real number (enquiries, sales, site visits) should go.
- [ ] **Team**: names, roles, 25–40 word bios and square photos in `src/pages/our-team.astro`.
- [ ] **About**: founding year and origin story (`src/pages/about-us.astro`).
- [ ] **Home "Why us"**: one provable fact about regional experience (`src/pages/index.astro`).
- [ ] **Testimonials**: two real quotes with written permission. The block stays hidden until they arrive.
- [ ] **Outdoor, digital and web case studies**: these service pages show a "being prepared" note until real work arrives.
- [ ] **Logo as SVG**: the site uses the 530 px PNGs, which are fine for now. An SVG would be sharper on large screens.
- [ ] **Videos**: reels are copied as-is (3–7 MB each). Re-encode them with ffmpeg and add poster frames before launch; the 3D walkthrough is too large to use without re-encoding.
- [ ] **Privacy Policy and Terms**: have a lawyer review them.
- [ ] **Google Analytics 4 and Search Console**: the tag goes in `src/layouts/Base.astro`. Form and WhatsApp events are already pushed to `dataLayer`.
- [ ] **Old URLs**: check the staging site's real URLs against the redirects in `public/.htaccess`.
- [ ] **Speed**: run PageSpeed Insights on mobile. The target is LCP under 2.5 s.
