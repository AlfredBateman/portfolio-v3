# portfolio-v3

[![Deploy](https://github.com/AlfredBateman/portfolio-v3/actions/workflows/deploy.yml/badge.svg)](https://github.com/AlfredBateman/portfolio-v3/actions/workflows/deploy.yml)

The portfolio of **Ishan Sharma**, a final-year Computer Science Engineering student at Chitkara University looking for a
software engineer role (backend / full-stack).

**Live:** https://alfredbateman.github.io/portfolio-v3/

One dark column, dashed rules and Android green. The hero is an ASCII evening: a big low sun half set behind two mountain
ridges, under a violet-to-gold sky with drifting clouds and birds. It watches the pointer, blinks, says a line now and
then, and a click sets off a flare. Every page ends on an ASCII night sea under the line "from each drop, doth the ocean
rise": the Android robot's head bobs in the waves, and each click drops a drop that ripples out. Both scenes look the
same in either theme. A pause
button in the top bar stops every animation (and `prefers-reduced-motion` stops them for you). The home page leads with five
projects (AgentProbe across the top, then StockPilot, InvestorLens, CanvasLint and SnapCode CLI two by two), then about,
education, stack, certifications and contact; each project has its own case-study page. A light theme is one click away.

## Stack

- [Astro](https://astro.build) 7: static output, cross-document view transitions
- Plain CSS in one file (`src/styles/global.css`); Geist and Geist Mono, self-hosted through Fontsource
- Brand logos from [simple-icons](https://simpleicons.org), inlined at build time
- No animation library: the ASCII robot is signed distance functions in `src/lib/robot.ts`, rendered once at build time
  (so it shows with JavaScript off) and animated in the page by `src/scripts/art.ts`
- No trackers, no cookies, no requests to anyone else's server

## Run it

```bash
npm install
npm run dev        # http://localhost:4321/portfolio-v3/
npm run build      # static site in dist/
npm run preview
npm run check      # type-check
npm test           # site checks (run build first)
node scripts/og.mjs   # re-render public/og.png (the link preview) after changing the name or role
```

`npm test` drives Chromium over every page at phone and desktop widths (HTTP 200, no console errors, no horizontal
overflow, no serious axe violations) and confirms reduced motion leaves all text visible; a failure blocks the deploy.

## Edit the content

Everything visible lives in **`src/data/site.ts`**: name, location, links, email, every project (summary, pipeline
steps, problem, idea, numbers, outcome, repo and live links), education, the grouped stack and certifications. The résumé
served for download is `public/ishan-sharma-resume.pdf`; replace that file to update it.

The avatar is an ASCII portrait of Ishan, drawn from the photo `src/assets/avatar.jpg` (480 × 480, head and
shoulders): it types itself in, blinks now and then, and lightens as the pointer comes near; hovering (or tapping) shows
the photo, which is also the top bar's small avatar. After replacing the photo, regenerate the portrait (and check the
eye positions at the top of the script):

```bash
node scripts/face.mjs   # writes src/lib/face-data.ts
```

## Deploy (GitHub Pages)

The workflow in `.github/workflows/deploy.yml` builds and publishes the site on every push to `main`.

1. Create an empty public repository named `portfolio-v3` under `AlfredBateman` on GitHub.
2. Push this repository:
   ```bash
   git remote add origin https://github.com/AlfredBateman/portfolio-v3.git
   git push -u origin main
   ```
3. In the repository on GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
4. The site appears at https://alfredbateman.github.io/portfolio-v3/ when the workflow finishes (Actions tab).

Using a custom domain later? In `astro.config.mjs`, set `site` to the domain and remove `base`, then update
`site.url` in `src/data/site.ts` and the sitemap line in `public/robots.txt`.

## Screenshots

Every project card and project page uses screenshots from that project's own repository (`docs/screenshots/`), copied
into `src/assets/<project>/` and listed in `src/data/site.ts` (`cover` for the card, `shots` for the page). A card's
cover is cropped to the part that proves something: `view: [left, top, width]` in the image's own pixels, in the card's
16:10 frame. The card also shows the project's first `details` figure. On a project page, screenshots open full size
in a viewer.

## Logos

Logos live in `src/assets/logos/` and are attached in `src/data/site.ts` (`logo`, or `icon` for a
[simple-icons](https://simpleicons.org) slug). Chitkara University's emblem is cut from the university's own SVG; AWS,
Playwright, LiteLLM, Zustand and Infosys Springboard come from their official sources; StockPilot and CanvasLint use
their own repositories' icons. **AgentProbe, InvestorLens and SnapCode CLI have no logo of their own: `agentprobe.svg`,
`investorlens.svg` and `snapcode.svg` are placeholder marks**, to replace when those projects get real ones.

## Node and Astro

Astro is held at 7.4.1 because every later 7.4 release needs Node 22.23.4 or newer, and Fedora currently ships 22.23.1.
`npm audit` still reports two Astro advisories: neither applies here (one needs dynamic tag names built from user input,
the other is in the `@astrojs/node` server adapter, and this is a static site). Once Node is 22.23.4 or newer, run
`npm install astro@latest` to clear them.

## Structure

```
src/data/site.ts          all content
src/pages/                home, work/[slug], 404 (about/ redirects to the home page's About section)
src/components/           top bar, footer, ASCII art, project card, icons
src/lib/robot.ts          the ASCII Android robot (pure functions, shared by the build and the browser)
src/lib/robot.ts          ... and the sea in the footer
src/lib/sky.ts            the hero: evening sun, sky and hills
src/lib/face.ts           the avatar: the ASCII portrait (its brightness grid is src/lib/face-data.ts, from scripts/face.mjs)
src/scripts/art.ts        animates the scenes: waving, blinking, speech bubbles, eyes on the pointer, drops and ripples
src/scripts/site.ts       theme switch, pause button, clock, top bar, copy email, reveals, counters, screenshot viewer
scripts/og.mjs            renders public/og.png, the link preview
src/styles/global.css     every style
DESIGN.md                 the design system and the decisions behind it
```

The Android robot is reproduced or modified from work created and shared by Google and used according to terms described
in the [Creative Commons 3.0 Attribution License](https://creativecommons.org/licenses/by/3.0/). On the site the credit is
the hover title of the footer sea and of the 404 robot.
