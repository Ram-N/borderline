# Todo / Future Extensions

## 1. Microstates

Bring microstates (Monaco, Andorra, San Marino, Liechtenstein, Vatican City, etc.) back as valid puzzle targets.

Currently filtered out because their SVG bounding boxes are too small to identify by shape. To include them meaningfully:
- Zoom in much tighter when a microstate is the target (compute viewBox from the microstate's own bbox with aggressive padding)
- Possibly render a zoomed inset panel alongside the regional map
- Or use a text label hint like "this country is very small" to avoid frustrating players

## 2. Lakes, Seas, and Oceans as Borders

Add water bodies as named neighbors so questions can ask "which sea does France border?" or "which ocean lies to the west?".

Requires:
- A water-bodies dataset (e.g. Natural Earth lakes/oceans) with matching ISO-style codes
- Extending `adjacency.json` to include water neighbor entries (e.g. `"FR": { neighbors: [..., "MED"] }`)
- SVG paths for water bodies (or just colored regions) rendered distinctly (blue fill)
- Puzzle logic update: water bodies can appear as visible context or as the hidden answer

## 3. Next Maps for LandMark

Current coverage (Nov 2026): Countries group has France, Germany, UK,
Spain, Italy, India, China, Japan, USA and Brazil; InBounds also has
the continent maps. Gaps: no Oceania, no African or Central American
country, and crowded areas (Balkans, Central America) are hard to play
on a whole-continent map.

Add with `/add-landmark-city` (all three games unless noted). Source:
Natural Earth admin-1, as for USA/Brazil.

| # | Map | Units | Why | Watch out for |
|---|---|---|---|---|
| 1 | Australia | 8 states/territories | First Oceania map; great landmarks (Uluru, Great Barrier Reef) | Only 8 regions — fine for PinPoint, thin for InBounds regions mode (lean on cities mode). Tasmania needs `keepIslands`; ACT is tiny (`hideLabels`) |
| 2 | Mexico | 32 states | First Latin American country beyond Brazil; strong landmarks (Chichén Itzá, Teotihuacan) | Tiny central states (CDMX, Tlaxcala, Morelos) crowd labels — `hideLabels` |
| 3 | Canada | 13 provinces/territories | Second North American country; easy level | Arctic islands stretch bounds and add hundreds of pieces — keep only large islands; very tall map |
| 4 | South Africa | 9 provinces | First African country | Lesotho and Eswatini sit inside/against it — check they show as holes, not filled |
| 5 | Central America & Caribbean (InBounds only) | ~25 countries | Small countries are hard to tap on the North America map | Many island nations — `keepIslands`; small labels |
| 6 | The Balkans (InBounds only) | ~11 countries | Crowded corner of the Europe map; good "hard" level | Kosovo naming; Montenegro/North Macedonia are small |

Considered but not first: **Sub-Saharan Africa** — the existing Africa
map already covers ~48 of its countries, so a tighter sub-region such as
**West Africa** (16 small countries) adds more. Also later: Egypt (its
governorates are thin slivers along the Nile), Central Asia, Scandinavia.
