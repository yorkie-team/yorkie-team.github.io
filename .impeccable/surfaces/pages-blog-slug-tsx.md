---
version: 1
slug: "pages-blog-slug-tsx"
primary_target: "pages/blog/[slug].tsx"
related_targets: ["pages/blog/index.tsx"]
---

# Surface: Blog (index + post)

Mode: Read. Visitor: an engineer comparing sync engines in depth (secondary audience in PRODUCT.md). Job: understand one hard problem Yorkie solved, why the obvious design failed, what shipped, and where the limits are. Content: long-form posts rewritten from yorkie `docs/design/` documents, with hand-drawn technical diagrams. Constraints: existing Shared Canvas system (DESIGN.md) is fixed; light and dark themes; MDX like the docs; static export to GitHub Pages. The blog must not pull the landing-page funnel away from Docs and Examples: one header link.

Unresolved: publishing cadence; whether to add RSS in the first release.

## Direction contract

THESIS: A post is an engineering decision record told as a story. It opens with a spec sheet (problem, what we chose, where it shipped, what to read next) so a comparing engineer can judge relevance in five seconds, then earns the long read with diagrams. Refuses the category default of a hero image over a centered title and an undifferentiated wall of prose.

OWN-WORLD: Warm paper ground, Ink text, hairline gray-400 borders, 8px panels, no shadows. Orange marks only the brand, the active nav item, and the spec sheet's first row. Diagrams are drawn as rows of character cells on paper: live cells bordered, tombstones hatched, and replicas labelled by peer hues (blue and purple as two collaborators), so peer color keeps meaning "a person". Figures are step-through scenarios (Back, Play, Next, step dots) whose cells slide between steps; the range figure is a six-tab interactive that runs the SDK's own reconcile arithmetic. Hatch colour names who deleted a cell.

STORY: The reader learns why undo in a shared document is not "apply the inverse", sees each failed design fail in a diagram, believes the shipped design because its limits are stated, and leaves for the Docs or the History API.

FIRST VIEWPORT: Breadcrumb "Blog", then a two-column top: title (52px, 800) with lede and byline on the left; the spec sheet dl panel (about 400px) on the right. Below, a 680px reading column with the first diagram, and an "On this page" rail on the right. Header Blog item active.

FORM: Spec sheet opener, position 6 of 7 on the ranked list; seed:67cb68abcb23f49e

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
