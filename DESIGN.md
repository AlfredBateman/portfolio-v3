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
| Hero | The Android robot in ASCII, on a black-to-grey gradient. Two `<pre>` layers: grey dither behind, green robot in front. 160 × 40 cells; phones zoom to 92 columns around the robot. |
| Motion | The robot waves every 8 s with a line of text, blinks, and follows the pointer. The project cards' "how it works" steps light up in turn. The status dot pings. All of it stops under `prefers-reduced-motion`, and the still frame is in the HTML. |
| Theme | Dark or light, from the OS, then from the toggle (stored in `localStorage`). The ASCII art and the terminal panels stay dark: they are pictures. |

## Decisions

- **The robot is maths, not an image.** Signed distance functions in `src/lib/robot.ts` describe it; the same function
  renders the static frame at build time and every animation frame in the browser. Shading uses the SDF gradient for a lit
  rim, so it reads as a solid object in plain characters.
- **Attribution.** The Android robot is CC BY 3.0 (Google). The hero carries a visible credit, like a photo credit.
- **Projects are a carousel on a native scroll-snap track.** It works by swipe, trackpad and keyboard with no script; the
  script only adds the buttons and the counter.
- **Project cards show the pipeline, not a screenshot.** Only one project has screenshots; the pipeline is real for all
  four, and it explains the work faster.
- **No animation library.** GSAP and Lenis are gone; the page uses CSS and two small scripts.
