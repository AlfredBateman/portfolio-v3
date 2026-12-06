# Ishan, portfolio: design record (v4, "revamp" branch)

## Brief

- **Subject:** Ishan Sharma, final-year B.E. Computer Science student (class of 2027). No work experience yet, so projects
  lead.
- **Audience:** recruiters and engineers hiring new graduates.
- **Job:** within five seconds, show who Ishan is, what Ishan builds, the projects, GitHub and the résumé download.
- **Direction (Dec 2026):** a complete change from the compass design. Inspired by the structure of a friend's portfolio
  (one narrow column, dashed rules, an ASCII picture up top, labelled sections) but with its own identity: Android
  green instead of red, Geist instead of Archivo, a left-aligned identity block, an animated robot, and project cards
  that lead with what each system measurably does.
- **Owner's rules kept from v3:** the phone number stays in the PDF, off the pages. One author on commits.

## System

| | |
|---|---|
| Layout | One column, 680 px, dashed side rules; outside it a 14 px dot grid. Sections are split by dashed rules and numbered `01`, `02`… in green mono. |
| Colour | Dark by default (`#0b0c0c` column, `#070808` page). One accent: Android green `#3ddc84` (`#087a3d` in the light theme, for contrast). Amber only for "in development". |
| Type | Geist for text, Geist Mono for labels, numbers and the ASCII art (never prose: coursework, issuers and the project type line are Geist). One scale, 12 / 14 / 16 / 20 / 25 / 39 px plus the name and page-title clamps; weights 400, 500, 600. Reading text is in the primary colour; only labels and metadata are grey. |
| Hero | An ASCII evening (`src/lib/sky.ts`), the same in both themes: a violet sky warming through rose to gold, a big pale-gold sun with drowsy eyes half set behind the far of two mountain ridges, peach-lit clouds, birds, purple hill silhouettes. The sun's eyes follow the pointer, it blinks, says a line every so often, and a click sets off a flare ring and a remark. Three `<pre>` layers (clouds, hills, sun) so each gets its own colour; per-row colour on the hills comes from a vertical gradient clipped to the characters. 160 × 40 cells; phones zoom to 96 columns around the sun. The page shows a window of it, rows 5 to 32 (22 rows on phones), so the hero is about 230 px tall and the projects start sooner. |
| Motion | The sun and the sea animate (see Hero and Footer); the status dots are still. All of it stops under `prefers-reduced-motion` or the pause button, and the still frame is in the HTML. |
| Footer | An ASCII night sea, the same in both themes (dark water, blue waves, pale stars), the quote "from each drop, doth the ocean rise" over it, the robot's head bobbing in the swell. A click drops a drop: it falls, lands and ripples out, which is the quote made literal. |
| Interaction | Shared motion tokens (`--fast` 140 ms for feedback, `--med` 240 ms, `--slow` 520 ms for travel; a springy curve for presses). Buttons lift on hover and press down; arrows nudge the way they point; cards glow green and their screenshots zoom gently (nothing tilts or rotates, and nothing pulses forever); the theme switch grows out of its button as a circle; a project's logo and title travel from its card to its page; numbers count up; sections ease in once. A pause button stops all of it. |
| Theme | Dark or light, from the OS, then from the toggle (stored in `localStorage`). The ASCII art does not change with the theme: it is a picture. |

## Decisions

- **The avatar is an ASCII portrait made from a photo.** `scripts/face.mjs` turns the photo into a 48 × 29 brightness
  grid; `src/lib/face.ts` inks it on a paper tile (set solid, so the 4 px characters read as a picture even at 1×). It
  types itself in once, blinks every few seconds, and lightens as the pointer approaches; hovering shows the photo.
  Like the scenes, it looks the same in both themes, and the pause button and reduced motion leave the still portrait.
- **The robot is maths, not an image.** Signed distance functions in `src/lib/robot.ts` describe it; the same function
  renders the static frame at build time and every animation frame in the browser. Shading uses the SDF gradient for a lit
  rim, so it reads as a solid object in plain characters.
- **Attribution.** The Android robot is CC BY 3.0 (Google). The footer sea and the 404 robot carry the credit as their
  hover title, and the README repeats it.
- **All five projects are visible at once.** Recruiters scroll; they don't page sideways. AgentProbe runs across the top
  of the Projects section, which comes first; the other four sit two by two (one column on phones).
- **Project cards show the real product, at its most convincing.** Every project's repository has screenshots; the card
  shows the one that proves something (AgentProbe's verdict, StockPilot's "why this matched"), cropped in CSS, with the
  project's headline figure under its summary; the project page shows two or three, opening full size in a `<dialog>`.
- **Logos are grey until hovered,** so a red university tile never outweighs a project.
- **ASCII only, and fractional glyph widths.** Any non-ASCII character falls back to another font with another width and
  shortens its row; Chrome on Linux also rounds small glyph advances to whole pixels unless the layer asks for
  `text-rendering: geometricPrecision`.
- **Logos where they exist, honest placeholders where they don't.** AgentProbe, InvestorLens and SnapCode CLI have no logos, so they
  get simple marks in the same rounded-tile format as StockPilot's icon, labelled as placeholders in the code.
- **Continuous motion can be stopped.** WCAG 2.2.2 asks for a pause on anything that moves for more than five seconds;
  the top bar's pause button covers the sun, the sea and every CSS animation, and remembers the choice.
- **No animation library.** GSAP and Lenis are gone; the page uses CSS and two small scripts.
