# Cover illustrations: style guide

Every article gets one illustration. The same drawing is used as the homepage
thumbnail, the homepage lead image and the wide cover at the top of the article
page. Code lives in `src/components/Illustrations.tsx`, keyed by the Notion `Slug`.
An article without one falls back to emoji over a generative pattern (homepage)
or its Notion image (article page).

## 1. Concept first

Draw the article's **idea**, not its subject. Read the title and description,
name the one tension or insight, then find a simple visual metaphor for it.

| Article | Idea | Metaphor |
|---|---|---|
| A guided start for a fitness app | A schedule, not a search box | A maze with the route already drawn |
| Free trials that don't trick people | Nothing hidden | A see-through gift box |
| The agent draws the line… | The machine draws, the human sees | A scribble that two dots turn into a face |
| One grocery product, many brands | One structure, many skins | One shape printed three times, off register |
| The grammar of luxury | Restraint and space | A vast empty field, one small precious mark |
| Digital receipts | Paper becoming digital | A receipt breaking into pixels |
| AI as my CTO | Human + machine | Two circles; the decisions are the overlap |
| A/B testing → agentic | From one fork to many | A fork that keeps branching |
| Trading bot → product decisions | Signal over noise | A noisy line with a calm trend through it |
| Onboarding → activation | Less friction | Stairs smoothed into a ramp |
| Fewer ad sizes, a bigger ad business | Standardise, then grow | A loose pile of odd shapes beside a tall wall of standard blocks |

Avoid: literal objects standing for the domain (phones, robots, dumbbells),
mascots, faces with expressions, logos, words. Letters are fine only when they
are the concept (A/B).

## 2. Three colours, no more

All three come from the article's tone (its position in the feed, see
`src/lib/colors.ts`) and switch with light and dark mode via CSS variables:

| Role | In code | Light mode | Dark mode |
|---|---|---|---|
| Background | (the cover) / `K` for knockouts | tone `from` | tone mixed into the page background |
| Ink | `currentColor` | near-black tinted with the tone | tone `from` |
| Paper accent | `A` | off-white tinted with the tone | tone `to`, darkened |

- **Ink** carries the concept: the route, the overlap, the trend.
- **Accent** is for backdrops (a circle behind the subject), paper, and the
  "other" layer. Use `fillOpacity` around 0.6–0.85 when shapes overlap so they
  read as see-through.
- **K** cuts shapes out of ink (a check mark, a letter).
- Never hard-code a hex colour in a drawing.

## 3. Drawing rules

- **Canvas:** `viewBox="0 0 400 240"`, scaled to cover (`slice`). Keep the subject
  inside **x 60–340, y 45–195**. The homepage lead crops to about 5:2, mobile
  thumbnails to about 7:5, and article covers to 21:9 (16:9 on mobile).
- **One idea, a few shapes.** Mostly empty space, with the subject centred or
  set slightly off centre. It must still read at 112 × 80 px (the mobile thumbnail).
- **Strokes:** use the `line` preset, with round caps and joins. Widths: 7 for primary, 5 for
  secondary, 3–4 for fine detail or texture. Fills are flat.
- **Geometry:** simple primitives (circles, rectangles, straight lines, smooth
  curves). The lo-fi feel comes from the treatment, so don't draw wobbly lines by hand.
- **Deterministic:** no `Math.random()`. Hard-code the noise or round your maths,
  or server and client renders won't match.

## 4. Lo-fi treatment (automatic)

`<Illustration>` wraps every drawing in a riso-print treatment. Don't add it per drawing:

- a misregistered copy in the accent colour, offset (6, 5) at 55% opacity
- ink at 90% opacity, blended `multiply` in light mode (`normal` in dark)
- slightly roughened edges (`feDisplacementMap`, scale 4)
- paper grain over the whole cover (`feTurbulence`, 14%)

## 5. Adding one

1. Write the concept row (idea → metaphor) and get it approved before drawing.
2. Add an entry to `ILLUSTRATIONS` in `src/components/Illustrations.tsx`, keyed by
   the exact Notion `Slug`, with a one-line comment naming the metaphor.
3. Check it in light and dark mode, as a thumbnail, as the homepage lead and as the article cover.
4. If a slug changes in Notion, rename the key, or the article falls back to the emoji.

## Scroll motion

- `Illustration` renders three stacked layers: the misprint copy, the ink (isolated together so the ink blends with the misprint only) and the grain. Keep the misprint as its own `<svg>`: scroll motion moves it with a cheap transform.
- Motion lives in `globals.css` under "Scroll parallax". `--parallax` is the total travel (24px desktop, 12px phone); set it to `0` to turn it off. It is off for reduced motion and in browsers without scroll-driven animations.
- Only decorative art moves: large covers drift inside their frame (`<Cover parallax>`, the old-format page cover), and every illustration's misprint layer slips a few pixels. Never animate article images, text or figures.

## Tall frames

`<Cover fit="contain">` (used for the homepage list on mobile, where the frame matches the text height) zooms to the safe area (x 40–360, y 30–210) and shows the drawing whole instead of cropping it. Keep the subject inside the safe area so it works in both modes.
