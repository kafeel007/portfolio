# Kafeel A. — Personal Developer Portfolio

A custom, editorial portfolio for **Kafeel A**, a third-year Computer Science
Engineering student and aspiring software developer.

> Turning curiosity into code.

---

## Stack

- Semantic HTML5
- Hand-written CSS3 (no framework)
- Vanilla JavaScript (no dependencies)
- Static, serverless-free contact links (email and phone)
- Google Fonts: Space Grotesk, Inter, JetBrains Mono

## Files

```
index.html               Page structure and content
style.css                Design system, layout and responsive styles
script.js                Navigation, skills orbit, projects and interactions
data.js                  Skills, projects and personal links (edit this)
wheel.html               Standalone interactive 3D skill wheel
wheel.css                Wheel, dialog, history and responsive styles
wheel.js                 Wheel spin, sound, history and dialog behaviour
404.html                 Custom not-found page
favicon.svg              Site favicon
.nojekyll                Static GitHub Pages marker
assets/icons/            Official technology logos (local SVG files)
assets/images/           Portrait, project screenshots, social cover
scripts/make_og.py       Regenerates the Open Graph cover image
```

---

## Run locally

The site is fully static, so any local server works:

```bash
python -m http.server 4173
```

Then open <http://127.0.0.1:4173>. No API keys, database or build step are
needed.

---

## Replace the photograph

A portrait is already included at `assets/images/kafeel.jpg` (720 × 983,
about 136 KB). To use a newer photo:

1. Replace `assets/images/kafeel.jpg` with the new image.
2. Use a vertical 4:5 crop, ideally around 1200 × 1500 px.
3. Compress it to keep the page fast (roughly under 400 KB).
4. Refresh — the hero crops it to the frame automatically.

No code changes are needed. Do not rename the file unless you also update
`SITE.photo` in `data.js` and the `data-src` attribute in `index.html`.

The designed **"Photograph pending"** placeholder is still in the markup as a
graceful fallback. It appears only if the image fails to load.

---

## Skill wheel

`wheel.html` is a standalone page with a 3D CSS wheel. It is reachable directly
at `/wheel.html` and is not linked from the portfolio. It loads the same
`data.js` and local skill icons, so all sections stay in sync with
`window.SKILLS`.

What it does:

- Spins with several full rotations, accelerates, then decelerates onto a
  randomly chosen sector. The result is selected before the animation starts,
  and the final angle is snapped under the top pointer.
- Locks while spinning, so repeated clicks, taps, Space or Enter cannot start a
  second spin.
- Synthesises whoosh, tick and chime sounds with the Web Audio API. Sound can be
  muted; the preference is stored locally.
- Saves the last eight spins in `localStorage`. The latest result and the recent
  spins list survive a reload, and Clear removes them.
- Opens the result in a native `<dialog>` with **Spin again**, **Keep this one**,
  Escape and backdrop-close support. Focus returns to the SPIN button.
- Works with mouse, touch and keyboard (`Space` or `Enter` on the focused SPIN
  button).
- Honours `prefers-reduced-motion` with a shorter, single-rotation spin and
  removes the decorative CSS animation.

There are no percentages, scores or invented achievements — each sector is just
a real skill with its real description from `data.js`.

To edit the sectors, update the `SKILLS` array. The wheel colour palette lives in
`wheel.js` (`PALETTE`), keyed by skill `id`, with a fallback palette. Sector
angles are calculated from the number of skills, so adding or removing entries
updates the wheel automatically.

---

## Add projects

Open `data.js` and add an object to the `PROJECTS` array. The grid, filters,
technology tags and links are generated from that data.

```js
const PROJECTS = [
  {
    title: "Library Management System",
    description: "A small Java application for tracking books and members.",
    image: "assets/images/library.jpg",        // optional
    tech: ["Java"],                            // used for filters
    github: "https://github.com/kafeel007/...", // optional
    demo: "https://...",                        // optional
    year: "2026",
    status: "In progress",
  },
];
```

The elegant empty state disappears automatically as soon as the array has a
project. Filters appear when there are at least two projects and two distinct
technologies. Use real links only.

Recommended screenshot size: **1600 × 1000 px** (16:10), compressed.

---

## Contact

The contact section uses direct links only:

- Email: `mohammedkafeel178@gmail.com`
- Phone: `+91 73392 11880` (a tap-to-call `tel:` link)
- GitHub: <https://github.com/kafeel007>
- LinkedIn: <https://www.linkedin.com/in/kafeel-a-381015453/>
- Instagram: <https://www.instagram.com/kafeelcodes/>

There is no contact form and no server-side email endpoint. Every link is real,
and the phone number is public by request. Update the phone or contact copy in
`index.html`; update the shared details in `data.js` → `SITE` when they change.

---

## Deploy

The site is static and is published with **GitHub Pages**:

- Live: <https://kafeel007.github.io/portfolio/>
- Source: <https://github.com/kafeel007/portfolio>

Push to the `main` branch of that repository and GitHub Pages rebuilds
automatically. The included `.nojekyll` file makes Pages serve the files
as-is. There is no build command or environment variable.

The original local remote named `pages` points at
`https://github.com/kafeel007/portfolio.git`. The older `origin` remote points
at a read-only repository and cannot be pushed to.

If the site moves to a custom domain, update the canonical and Open Graph image
URLs in `index.html` and `wheel.html` to absolute URLs on the new domain.

---

## Updating content

| What | Where |
| --- | --- |
| Name, role, email, social links, photo path | `data.js` → `SITE` |
| Contact email, phone and social links | `index.html` → contact section |
| Skills and descriptions | `data.js` → `SKILLS` |
| Projects | `data.js` → `PROJECTS` |
| Section copy, education, footer | `index.html` |
| Colours, type, spacing | `style.css` → `:root` |
| OG/Twitter image | `assets/images/og-cover.png` |

The current year in the footer is generated by JavaScript.

---

## Accessibility and motion

- Semantic landmarks, skip link, visible focus states.
- Mobile menu with `aria-expanded`, Escape-to-close and focus return.
- The orbital animation pauses on hover and keyboard focus.
- `prefers-reduced-motion` disables the orbit, reveals and smooth scrolling.
- Hero and static section copy remain visible without JavaScript. The
  interactive skill orbit and project grid require it.
- On the wheel, the result dialog is announced with an assertive live region,
  the selected sector is marked visually, and Escape returns focus to SPIN.

---

## Notes

- No fake projects, metrics, certifications or achievements are included.
- No proficiency percentages are shown.
- All social URLs, the email address and the phone number are the real ones
  supplied.
- The portrait is a real photograph. The labelled placeholder remains as a
  graceful fallback if `assets/images/kafeel.jpg` is missing.
