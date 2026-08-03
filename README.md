# Flux

A full landing page built out from a single hero mockup — the gold Flux card on a black
podium. Everything below the fold is new: benefits, the card itself, security, membership
tiers, member quotes, FAQ, and an application CTA, all in the hero's language.

**Flux is not a real financial institution.** The brand, the tiers, the statistics, the
member quotes, and every claim on the page are invented for the concept.

## Stack

None. Three files and an assets folder — no build step, no dependencies, no external
requests at runtime.

```
index.html      markup
styles.css      full stylesheet, themed from CSS custom properties in :root
script.js       nav, mobile menu, scroll reveal, count-up, tilt, accordion, form
assets/         image crops + self-hosted Outfit subsets
design/         the original hero mockup, at full resolution
```

Open `index.html` directly, or serve the folder:

```sh
python3 -m http.server 8000
```

## Where the images came from

There is one source image: `design/hero-reference.png`, the 4320×2943 hero mockup. Every
photographic element on the page is a crop of it, so the whole site is lit by the same
render:

| Asset | Crop | Used in |
|---|---|---|
| `hero-stage.jpg` | everything below the CTA row, edges faded to black | hero |
| `card.jpg` | the card face alone | "18 grams of aerospace steel" |
| `coins.jpg` | the coin stack on its podium | "3% back, in metal you own" |
| `nugget.jpg` | the gold nugget on its podium | closing CTA |

The crops are re-derivable — the PIL snippets that produced them are straightforward
`crop()` calls against the reference at a 2000px-wide coordinate scale.

Two of these needed blending work, since a rectangular crop of a lit render lands on the
page as a visible box:

- **The hero stage** has its edge falloff *baked into the file* — a smoothstep ramp to
  black over the outer 10% and top 17%, applied in PIL. A CSS mask can't do it here,
  because `object-fit: contain` letterboxes the render inside the element and percentage
  mask stops land on the element box, not on the picture. Those black margins would then
  read as a dark rectangle sitting on the hero's warm glow, so the image is composited
  with `mix-blend-mode: screen`, which leaves pure black transparent.
  (If you ever go back to a CSS mask on an unfitted image: use the unprefixed properties.
  The `-webkit-` aliases don't support `intersect` and blank the layer out entirely, and
  splitting one mask onto the figure and another onto the image inside it fails the same
  way. One element, one `mask-image`, two gradient layers.)
- **The nugget** gets an elliptical mask and `mix-blend-mode: screen`, which reads as a
  glowing object on the dark background. Luminance-keying it to a transparent PNG was
  tried first and looked worse — it took the podium surface with it.
- **The coins** are left as a framed photograph filling half the wide feature card, with a
  gradient scrim on the text side. Cutting them out was not worth it.

## Design notes

Palette is in `:root`: near-black `#070705` ground, `#F0C24B` gold with a `#FFE9A8`
highlight and `#C99524` deep tone for the metal gradients, `#F6F0E2` cream for text. The
gold is used as accent and light source only — it never carries body copy on dark.

Type is [Outfit](https://github.com/Outfitio/Outfit-Fonts), self-hosted as the two
variable woff2 subsets (latin, latin-ext) Google serves, 47 KB total. The hero headline is
one line — "Future of Banking", the mockup's second line dropped so the render gets the
height back — at `min(clamp(2.3rem, 8.6vw, 7rem), 14vh)` with `-0.035em` tracking. The rem
floor is what keeps it on one line down to 320px.

**The hero is exactly one screen.** `min-height: 100svh` on a column flex container: the
copy is `flex: 0 0 auto` and the render is `flex: 1 1 0` — basis `0`, not `auto`, or the
image's intrinsic height sets the basis and the hero grows past the fold. The render is
`object-fit: contain` anchored to the bottom, so the card, all three podiums and the floor
stay in frame at any viewport ratio, cut off by the fold the way they are in the mockup;
filling instead loses the podiums on short screens, which is the one thing the composition
can't spare. Every vertical measure in the copy — top padding, headline size, the gaps —
is capped in `vh` so a short viewport gives its slack to the render rather than the type.

Motion: hero card float, marquee trust ticker, cursor-tracked glow on the feature cards,
pointer tilt on the card shot, an equaliser in the settlement card, count-up stats, and
scroll reveals. All of it is behind `prefers-reduced-motion`.

Verified against the browser: no horizontal overflow at 500/760/1020/1440px, no console
errors, no external network requests, form validation and the single-open accordion both
behave on real clicks.

---

Built by [Imaar Studio](https://imaarstudio.com)
