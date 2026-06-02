# Flora Atlas Memory

Project-specific memory for `/Users/d/code/flora-atlas`. Keep detailed Flora Atlas state here rather than in Thursday's global memory.

## Current State

- The project is `Flora Atlas` / `万植图谱`, a Next.js/Tailwind educational plant atlas. It was created on 2026-05-31 as `Xero Atlas`, then renamed so the brand can later include tropical plants and other biomes.
- The current first topic is arid/xerophyte plants, but the global brand should not be hard-coded as desert-only.
- Homepage direction: one-screen map-first layout inspired by the accepted AI-generated concept mockup, with a world map stage, right-side `区域档案` dossier, and bottom 8-region rail.
- Homepage `区域档案` uses representative ecological-region data, not administrative or full geographic areas. The dossier metric is now `代表面积`, rounded from RESOLVE Ecoregions 2017 `ecoregion_area_km2` for named representative ecoregions, with a visible note that climate values are typical ranges rather than whole-region averages.
- Homepage `区域档案` photos now use per-region real-photo carousels sourced from Wikimedia Commons: 10 photos per atlas region, visible credit/license links in the caption, automatic playback with hover/focus pause, and no mini map overlay on top of the image.
- Homepage interaction is region-first and in-page: clicking/tapping/keyboard-activating a map region or rail item selects and expands that region on the homepage. Routing to `/regions/[id]` happens only through the explicit `进入地区页` CTA.
- Detail drilldown uses real Next routes: `/families/[slug]`, `/genera/[slug]`, `/regions/[id]`, and `/species/[id]`. Family, genus, region, and species detail routes are statically generated.
- The first complete genus-to-plant sample is `墨西哥与中美干灌丛 -> 仙人掌科 -> 星球属 Astrophytum -> 鸾凤玉 Astrophytum myriostigma`; use it as the reference pattern for future genus pages.
- The 13 Cactaceae species images live under `public/species/` and use a natural-history botanical plate style.

## Map Preferences

- Use a real world map base. Do not replace it with a hand-drawn or abstract continent sketch.
- Region overlay coordinates live in `atlasRegions`; use longitude/latitude rings with `geoMap` rather than viewport-only coordinates.
- The satellite base should be a clear sourced/generated raster asset, not a dark image lightened with runtime CSS filters. The user specifically disliked CSS-filter lightening because it reads as foggy.
- Semi-transparent region overlays should follow the relevant land or continental contours as closely as practical. For region 02, avoid one broad polygon across ocean; split Baja and Mexico/Central America shapes when needed.
- The homepage region overlays now use generated RESOLVE Ecoregions 2017 rings from the UNEP-WCMC ArcGIS service (`src/app/ecoregion-rings.ts`). Keep the overlays tied to real ecoregion IDs and real polygons rather than broad conceptual circles.
- Region overlays should read as solid translucent area blocks with real dissolved outer boundaries. Do not show every internal ecoregion subdivision line on the homepage map; those make the selection feel fragmented.
- Keep homepage map labels restrained: avoid visible region-name pills and numeric badges inside the map because they obstruct the continent view. Use small anchor dots on the map and let the right dossier plus bottom rail carry the region names and numbers.
- Do not mix unrelated ecoregions into a region just because the biome is similar. For example, keep California chaparral out of the homepage `mediterraneanCoasts` overlay because it visually belongs on North America and can steal interaction from region 01.
- The homepage map should use a land mask so region overlay color is clipped to real land instead of painting across ocean. Keep this mask-based approach when polishing visible selection areas.
- The homepage satellite layer, region overlays, grid, mini map, and masks must share the same full `960x520` coordinate frame. Do not return to the old inset projection (`left:50 top:44 width:860 height:432`) because it visibly shifts the color blocks away from the satellite land.
- The current homepage overlay clipping uses `public/world-map-land-mask.png`, a transparent mask derived from the satellite raster itself, so the visible color edges follow the displayed coastline rather than a separately scaled outline image.
- In homepage outline mode, render `/world-map-base.svg` inside the same `960x520` SVG coordinate layer as the region overlays with `preserveAspectRatio="none"`; do not render it as a separate `next/image` background, because the SVG document can preserve its own aspect ratio and make color blocks look shifted.
- Avoid heavy white oval/hand-drawn active outlines on region overlays. Active selection should read through the land-clipped translucent color plus marker/label state.
- The current satellite asset is `public/world-map-satellite-hd.webp`, generated from NASA Blue Marble Next Generation with Topography and Bathymetry July imagery, then locally processed into a clearer, paler WebP.

## Recent History

- 2026-06-01: Converted the atlas from hash-based drilldown to real Next routes and made the homepage a region-only entry.
- 2026-06-01: Rebuilt the homepage toward the accepted concept mockup: map stage, right-side region dossier, bottom 8-region rail, default selected region 02, generated arid landscape dossier image, and in-place selectable map labels/markers.
- 2026-06-01: Replaced the low-resolution/Natural Earth-only visual map with a higher-resolution NASA Blue Marble based satellite raster while keeping SVG ecological overlays and labels in the same coordinate system.
- 2026-06-01: Updated the map again after user feedback: removed runtime CSS image filters, replaced the satellite asset with a clearer sourced raster, and adjusted region overlay rings so the selection areas better follow land contours.
- 2026-06-01: Polished homepage map overlays and chrome: added a land mask for region color layers, removed heavy active oval strokes, shortened inactive map labels, reduced grid/tick visual weight, and changed the legend into a lighter cartographic note.
- 2026-06-01: Replaced the hand-shaped homepage region color areas with real RESOLVE Ecoregions 2017 polygon rings, using linear geographic projection so translucent selection areas match actual regions and continental coastlines.
- 2026-06-01: Dissolved those RESOLVE rings by atlas region and raised overlay opacity after feedback that internal subdivisions looked too fragmented and the translucent color blocks were too faint.
- 2026-06-01: Removed region-name pills and numeric badges from the homepage map, increased overlay contrast, and kept only small anchor dots so the selection areas remain visible without blocking the satellite view.
- 2026-06-01: Fixed the region-block/satellite mismatch by switching the map projection from the old inset frame to the full satellite frame, regenerating the outline base map, adding a satellite-derived land mask, and aligning grid ticks to the same coordinates.
- 2026-06-02: Corrected homepage region dossier data after audit: replaced misleading hand-entered area values with representative RESOLVE 2017 ecoregion-area sums, renamed labels to `代表面积` / `典型年降水`, added per-region basis notes and region-specific recognition traits, and made mobile metrics stack so long climate labels are not truncated.
- 2026-06-02: Replaced the shared generated dossier landscape with per-region Wikimedia Commons real-photo carousels, added 24 credited image assets under `public/region-dossiers/`, and removed the photo mini map overlay.
- 2026-06-02: Expanded the homepage dossier carousels from 3 to 10 real photos per region, bringing `public/region-dossiers/` and `credits.json` to 80 credited Commons images, and added automatic carousel playback with manual controls.
- 2026-06-02: Added genus routes and a complete 星球属 / 鸾凤玉 drilldown sample, surfaced region family/genus clues on the homepage map and dossier, fixed homepage layer/back-map click behavior, and aligned outline-mode map color blocks by drawing the outline base in the same SVG coordinate layer as overlays.
- 2026-05-31: Expanded taxonomy content into 35 families and added Cactaceae representative species including naming notes for cases like 金琥, 火龙果, and 碧岩玉.
- 2026-05-31: Generated and wired 13 natural-history botanical plate style PNG images for Cactaceae species under `public/species/`.
- 2026-05-31: After the user rejected the species-first interaction, redesigned the atlas into a region/family drilldown workbench, then simplified the homepage so lower reference/specimen/archive sections no longer appear before drilling down.
