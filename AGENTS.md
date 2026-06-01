<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

## Startup Routine

Read all files in context/ - this is your foundation

Read MEMORY.md - this is what you've learned over time
Use both to shape every task

If don’t have those file, create it.

Memory System
When I correct you or you learn something new, update the relevant section in MEMORY.md:

Voice - tone, phrasing, writing corrections

Process - how I want tasks done

People - who people are, relationships

Projects - active work, current tasks, status

Output - formats, naming, delivery preferences

Tools - which tools to use and how

Keep MEMORY.md current. When something changes, update it in place - replace outdated info, don't just append below it. The file should always reflect the latest state.

If any of those files or directories are missing, create them.

## Flora Atlas Project Notes

Flora Atlas is a Next.js/Tailwind educational site for plant taxonomy and habitat-based popular science. The Chinese product name is `万植图谱`. The current first topic is arid/xerophyte plants, and the UX is route-first:

- The first viewport temporarily offers only region selection: the enlarged ecological map is the primary visual, with compact region text links as the accessible alternate path.
- The current accepted homepage visual direction is the AI-generated concept mockup from 2026-06-01: one-screen map-first layout, dark terrain-style world map, right-side `区域档案` dossier, and bottom 8-region selection rail. Treat that mockup as a visual spec/reference, not as an implementation screenshot.
- Family browsing is retained for internal/detail-page navigation, but it should not appear as a homepage entry point.
- The homepage should stay quiet and region-focused for the current arid-plant topic: brand, short intro, compact counts, the enlarged ecological map, and compact region links only.
- The homepage region flow is two-step: the first click/tap/keyboard activation on a map region or region text entry only selects that region in-place and expands its homepage content; it must not change pages.
- After a region is selected on the homepage, use a clear CTA to enter the real `/regions/[id]` route.
- Do not show specimen drawers, reference/source sections, taxonomy background plates, long family ledgers, or lower-page archive/reference material on the initial homepage.
- The main route-aware UI lives in `src/app/atlas-experience.tsx`, with static data indexes in `src/app/atlas-model.ts`.
- Detail pages use real Next routes: `/families/[slug]`, `/regions/[id]`, and `/species/[id]`.
- The intended homepage drilldown path is `home -> region -> family/species`; family/genus/species browsing can still appear after a regional or detail-page context.
- Keep `Flora Atlas` broad enough for future topics such as tropical plants. Do not hard-code the global brand as only desert/xerophyte plants; describe desert/xerophyte content as the current topic.
- The homepage must not default to a single species detail; species details are separate pages reached after drilling down.
- Keep mobile usable without precise map tapping: every map region must also have a text/list entry.
- Homepage map clicks should select and expand the corresponding region in place; routing to `/regions/[id]` should happen only through the selected region's explicit CTA, and every map region should also be reachable by a text/list entry.

## Map System

- The ecological map uses `/public/world-map-base.svg` as a real world outline and country-border base layer, generated from Natural Earth 1:110m data via `world-atlas@2`.
- Do not replace the base map with a hand-drawn or abstract continent sketch. Region shapes are overlays on top of the real map.
- Region overlay coordinates live in `atlasRegions`; use longitude/latitude pairs with the `geoMap` helper instead of hardcoded viewport-only path coordinates when adding or adjusting regions.
- Preserve the 960x520 map aspect ratio so desktop and mobile do not create extra empty vertical space around the map.
- Region overlays must remain clickable, keyboard-accessible, labeled, and visually distinct from the real base map.
- On the homepage, region overlays and the matching text/list entries select and expand a region in place. They should not directly navigate away from the homepage.

## Content And Data

- Core taxonomy and species data live in `src/app/atlas-data.ts`.
- `atlasRegions` is the stable map/data layer for clickable ecological regions. Do not infer map regions from free-text `FamilyEntry.regions` at render time.
- Each cactus species has a detail entry in `speciesDetails` with summary, habitat, field marks, habit, care, conservation, taxonomy/confusion notes, and related species.
- Non-Cactaceae families currently have family/genus/region overview content but do not all have full species detail pages. Make this explicit in empty states instead of implying every path reaches a complete species drawer.
- Cactaceae genera should include entries for all detailed cactus species, including `Cylindropuntia`, `Ferocactus`, `Astrophytum`, and `Lophophora`.
- Keep naming notes explicit for species with common horticultural confusion:
  - `Kroenleinia grusonii` should retain `Echinocactus grusonii` as a common old name.
  - `Selenicereus undatus` should retain `Hylocereus undatus` as a common old name.
  - 碧岩玉 should not be treated as a perfectly stable one-to-one Chinese name; explain possible Gymnocalycium label drift.

## Image Assets

- Species images live under `public/species/<species-id>.png`.
- The current image style should match the main atlas plate: natural-history botanical specimen plate, watercolor/colored-pencil texture, clean off-white paper, centered full plant, light gravel/bark base, no readable labels, no watermark.
- Do not replace these with CSS/vector placeholders unless the user asks for placeholders.
- If adding a new species, add a matching 4:3 image asset and wire it by the species `id`; `SpeciesPortraitFigure` derives the path as `/species/${species.id}.png`.
- Keep `/public/specimen-plate.png` as the general xerophyte overview plate in the taxonomy background section.
- Keep `/public/world-map-base.svg` as the real world map base layer. It is generated from Natural Earth 1:110m data via `world-atlas@2`; clickable ecological overlays should remain in `atlasRegions`.

## Verification

Before finishing substantial UI/content changes:

- Run `npm run lint`.
- Run `npm run build`.
- Check the page in a browser at desktop and mobile widths.
- Confirm no horizontal overflow.
- Confirm the homepage does not show a `按科浏览` entry point.
- Confirm the homepage does not show specimen drawers, references/sources, or lower archive/reference sections before a drilldown action.
- Confirm `/public/world-map-base.svg` loads and the visible map reads as a real world map with ecological overlays.
- Confirm homepage map regions are clickable and keyboard-accessible, and that the region text/list entries also select and expand the same in-page region content without routing away.
- Confirm the expanded homepage region content has a clear CTA that navigates to the matching `/regions/[id]` route.
- Confirm the real routes `/families/[slug]`, `/regions/[id]`, and `/species/[id]` still exist and render the expected routed pages.
- Confirm species pages show image, field marks, habit/adaptation, care, conservation/taxonomy/confusion, and related species.
