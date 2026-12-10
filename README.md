# Kafeel A. — Personal Developer Portfolio

A custom, editorial portfolio for **Kafeel A**, a third-year Computer Science
Engineering student and aspiring software developer.

> Turning curiosity into code.

---

## Stack

- Semantic HTML5
- Hand-written CSS3 (no framework)
- Vanilla JavaScript (no dependencies)
- One Vercel serverless function for the contact form
- Google Fonts: Space Grotesk, Inter, JetBrains Mono

## Files

```
index.html               Page structure and content
style.css                Design system, layout and responsive styles
script.js                Navigation, skills orbit, projects, form, interactions
data.js                  Skills, projects and personal links (edit this)
wheel.html               Standalone interactive 3D skill wheel
wheel.css                Wheel, dialog, history and responsive styles
wheel.js                 Wheel spin, sound, history and dialog behaviour
api/contact.js           Real email submission endpoint (Vercel)
404.html                 Custom not-found page
favicon.svg              Site favicon
assets/icons/            Official technology logos (local SVG files)
assets/images/           Portrait, project screenshots, social cover
scripts/make_og.py       Regenerates the Open Graph cover image
```

---

## Run locally

The site is static, so any local server works:

```bash
python -m http.server 4173
```

Then open <http://127.0.0.1:4173>.

The contact form needs the serverless endpoint. To test the full form locally,
use the Vercel CLI:

```bash
npm i -g vercel
vercel dev
```

Without the endpoint, the form fails honestly and offers a pre-filled direct
email link. It never pretends to have sent a message.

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

`wheel.html` is a standalone page with a 3D CSS wheel. The portfolio links to it
from the skills section. It loads the same `data.js` and local skill icons, so
the six sections stay in sync with `window.SKILLS`.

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

## Contact form (real submission)

`api/contact.js` is a Vercel serverless function that sends mail through
[Resend](https://resend.com). It validates every field, blocks honeypot spam,
and returns honest errors.

### 1. Create a Resend account and API key

<https://resend.com/api-keys>

### 2. Verify a sending domain (recommended)

Add your domain in Resend and create a sender such as
`Portfolio <hello@yourdomain.com>`.

For a quick test before verifying a domain, Resend's onboarding sender can be
used, but it only delivers to the account owner's address.

### 3. Add environment variables in Vercel

| Variable | Value |
| --- | --- |
| `RESEND_API_KEY` | Your Resend API key |
| `CONTACT_TO_EMAIL` | `mohammedkafeel178@gmail.com` |
| `CONTACT_FROM_EMAIL` | `Kafeel Portfolio <hello@yourdomain.com>` |

`CONTACT_TO_EMAIL` defaults to the portfolio email. `CONTACT_FROM_EMAIL`
defaults to `Kafeel Portfolio <onboarding@resend.dev>`.

### 4. Redeploy

Environment variable changes require a new deployment.

Until this is configured, the endpoint returns **503** and the visitor sees a
direct email fallback. There is no fake success state.

---

## Deploy to Vercel

1. Push the repository to GitHub.
2. Import it at <https://vercel.com/new>.
3. Framework preset: **Other**. No build command. Output directory: root.
4. Add the three environment variables above.
5. Deploy.

The static site and `/api/contact` are deployed together. A custom domain can
be added from the Vercel project settings.

### GitHub Pages (static hosting)

The repository can also be served from GitHub Pages. Commit an empty
`.nojekyll` file at the root (already included) so the files are served as-is.
Everything except the contact endpoint works, including the skill wheel. The
`/api/contact` serverless function does not run on Pages, so the contact form
falls back to the pre-filled direct email link. Use Vercel (or another Node
host) when you need live form delivery.

After the first deploy, replace the relative `assets/images/og-cover.png` value
in the `og:image` and `twitter:image` tags with the full deployed URL (for
example `https://your-project.vercel.app/assets/images/og-cover.png`). Social
platforms require an absolute image URL. Add a `<link rel="canonical">` with the
same domain at the same time.

---

## Updating content

| What | Where |
| --- | --- |
| Name, role, email, social links, photo path | `data.js` → `SITE` |
| Contact phone number | `index.html` → contact section |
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
- Form errors are linked with `aria-describedby` and `aria-invalid`.
- The orbital animation pauses on hover and keyboard focus.
- `prefers-reduced-motion` disables the orbit, reveals and smooth scrolling.
- Hero and static section copy remain visible without JavaScript. The
  interactive skill orbit, project grid and contact form require it.
- On the wheel, the result dialog is announced with an assertive live region,
  the selected sector is marked visually, and Escape returns focus to SPIN.

---

## Notes

- No fake projects, metrics, certifications or achievements are included.
- No proficiency percentages are shown.
- All social URLs and the email address are the real ones supplied.
- The portrait is a real photograph. The labelled placeholder remains as a
  graceful fallback if `assets/images/kafeel.jpg` is missing.
