# Ishan, portfolio: design record (v4, "revamp" branch)

## Brief

- **Subject:** Ishan Sharma, final-year B.E. Computer Science student (class of 2027). No work experience yet, so projects
  lead.
- **Audience:** recruiters and engineers hiring new graduates.
- **Job:** within five seconds, show who Ishan is, what Ishan builds, the projects, GitHub and the résumé download.
- **Direction (Dec 2026):** a complete change from the compass design. Inspired by the structure of a friend's portfolio
  (one narrow column, dashed rules, an ASCII picture up top, labelled sections) but with its own identity: Android
  green instead of red, Geist instead of Archivo, a left-aligned identity block, an animated robot, and a project carousel
  that shows how each system works instead of screenshots.
- **Owner's rules kept from v3:** the phone number stays in the PDF, off the pages. One author on commits.

## System

| | |
|---|---|
| Layout | One column, 680 px, dashed side rules; outside it a 14 px dot grid. Sections are split by dashed rules and numbered `01`, `02`… in green mono. |
| Colour | Dark by default (`#0b0c0c` column, `#070808` page). One accent: Android green `#3ddc84` (`#087a3d` in the light theme, for contrast). Amber only for "in development". |
| Type | Geist for text, Geist Mono for labels, numbers, tags and the ASCII art. |
| Hero | An ASCII sun over two mountain ridges (`src/lib/sky.ts`). Night in the dark theme: deep blue sky, twinkling stars, a shooting star every few seconds, a gold sun with sleepy eyes and a warm glow. Day in the light theme: blue sky, drifting clouds, birds, an orange sun. The sun's eyes follow the pointer, it blinks, says a line every so often, and a click sets off a flare ring and a remark. Three `<pre>` layers (sky, hills, sun) so each gets its own colour; both variants are in the HTML and the theme shows one. 160 × 40 cells; phones zoom to 96 columns around the sun. |
| Motion | The robot waves every 8 s with a line of text, blinks, and follows the pointer. The project cards' "how it works" steps light up in turn. The status dot pings. All of it stops under `prefers-reduced-motion`, and the still frame is in the HTML. |
| Footer | The quote in Instrument Serif italic (the one serif on the site, for the one literary line). An ASCII ocean, night or day with the theme (stars, or clouds and gulls), the quote "from each drop, doth the ocean rise" over it, the robot's head bobbing in the swell. A click drops a drop: it falls, lands and ripples out, which is the quote made literal. |
| Interaction | Shared motion tokens (`--fast` 140 ms for feedback, `--med` 240 ms, `--slow` 520 ms for travel; a springy curve for presses). Buttons lift on hover and press down; arrows nudge the way they point; cards glow green and their terminal lights go red, yellow, green; the theme switch grows out of its button as a circle; a project's logo and title travel from its card to its page; numbers count up; sections ease in once. A pause button stops all of it. |
| Light mode art | A clear morning: deep blue overhead warming to a sunrise band, a gold sun, white clouds with a hint of shadow, hills shaded by distance (hazy blue to forest green). The day sea's waves change colour with depth, dark crests at the surface and pale foam below. Per-row colour comes from a vertical gradient clipped to the characters. |
| Theme | Dark or light, from the OS, then from the toggle (stored in `localStorage`). The ASCII art and the terminal panels stay dark: they are pictures. |

## Decisions

- **The robot is maths, not an image.** Signed distance functions in `src/lib/robot.ts` describe it; the same function
  renders the static frame at build time and every animation frame in the browser. Shading uses the SDF gradient for a lit
  rim, so it reads as a solid object in plain characters.
- **Attribution.** The Android robot is CC BY 3.0 (Google). The hero carries a visible credit, like a photo credit.
- **Projects are a carousel on a native scroll-snap track.** It works by swipe, trackpad and keyboard with no script; the
  script only adds the buttons and the counter.
- **Project cards show the real product.** Every project's repository has screenshots; the card shows one, the project
  page two or three, and the pipeline lives on the project page.
- **ASCII only, and fractional glyph widths.** Any non-ASCII character falls back to another font with another width and
  shortens its row; Chrome on Linux also rounds small glyph advances to whole pixels unless the layer asks for
  `text-rendering: geometricPrecision`.
- **Logos where they exist, honest placeholders where they don't.** AgentProbe, InvestorLens and SnapCode CLI have no logos, so they
  get simple marks in the same rounded-tile format as StockPilot's icon, labelled as placeholders in the code.
- **Continuous motion can be stopped.** WCAG 2.2.2 asks for a pause on anything that moves for more than five seconds;
  the top bar's pause button covers the robot, the ocean and every CSS animation, and remembers the choice.
- **No animation library.** GSAP and Lenis are gone; the page uses CSS and two small scripts.
