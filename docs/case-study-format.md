# Case-study format (Notion)

A page in the **Portfolio_website** database uses the scannable case-study template
when its body has an H2 called **In short**. Any other page (essays, old case
studies) keeps the classic layout. Parsing lives in `src/lib/caseStudy.ts`,
rendering in `src/components/case-study/`.

## Properties

| Property    | Shows as |
|-------------|----------|
| Title       | Page title (H1) and card title |
| Description | The homepage card sentence: open with the main result. Also the promise under the title when the page has no paragraph before In short. |
| Topics      | The first topic is the card tag |
| Order, Pick, Published | Unchanged |

## Page body, in order

Every block is optional: leave one out and nothing is drawn in its place.
Headings match loosely (case and a trailing colon don't matter).

1. Optional: one short paragraph before `## In short` becomes the promise under the title (otherwise Description is used).
2. `## In short`, then one paragraph per item, each starting with a **bold label and colon**:
   - **Problem:** …
   - **My role:** …
   - **Key decisions:** … (bullets right after the paragraph belong to it)
   - **Result:** … → shown in its own highlighted block
   - Concept projects: **What I'd test:** … instead of Result (dashed block)
3. `## Any heading that states the point`: 2 to 4 of these. One short paragraph and one image each. Export new images at 16:9 (e.g. 1600×900); the frame follows each image's own shape, so wide flows and tall screens still fit (portrait capped at 4:5, 640px tall).
   **Write an image caption**: it's the alt text and shows under the image.
4. `## Impact`: up to three bullets starting with a **bold figure**, e.g. `**+34%** free-to-paid conversion`,
   become large numbers. Any other text becomes the small "how it was measured" note.
   Concept projects: just write a paragraph describing the test, with no bold figures.
5. `## What I learned`: two or three bullets.
6. `## About this case`: short notes (aliases, recreated screens, approximate figures).

The thumbnail and "On this page" menu (large screens, left column), the "Also by me" note after the middle story section, the next project and the contact link are added automatically.

## Previewing without Notion

Put a markdown file at `.fixtures/<slug>.md` (git-ignored) and run
`PORTFOLIO_FIXTURE=1 npm run dev`. It replaces the Notion page with that slug, in local dev only.
Front matter: `title`, `description`, `topics` (comma list), `order`. See `src/lib/fixtures.ts`.
