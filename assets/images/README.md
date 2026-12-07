# Images

## Portrait

The current portrait is:

```
assets/images/kafeel.jpg
```

It is 720 × 983 px and about 136 KB. To replace it, use a vertical 4:5 crop,
ideally around 1200 × 1500 px, compressed under ~400 KB. Keep the face in the
upper-middle of the frame; the hero uses `object-fit: cover` and
`object-position: center 22%`, so the image will not be stretched.

The labelled "Photograph pending" placeholder is a fallback that appears only
if this file fails to load.

## Social card

`og-cover.png` is the 1200 × 630 Open Graph / Twitter card. Regenerate it with:

```bash
python scripts/make_og.py
```

## Optional assets

- Project screenshots — 1600 × 1000 px (16:10), compressed

Project screenshots are referenced from `PROJECTS` in `data.js`.
