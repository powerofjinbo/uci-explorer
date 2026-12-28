# 417 · John V. Croul Hall model review

[Three entrances compared](../campus-entrances.md) · [Building plan](../../src/world/croulPlan.ts) · [Terrace and plaza](../../src/world/croulMall.ts) · [Project overview](../../README.md)

## Returning to the original cameras

| First draft `8d68018` | Integrated campus model |
| --- | --- |
| ![Original atrium and lawn edge](cr-quad-first.jpg) | ![Circular paving, low planter and building name in front of the atrium](cr-quad-final.jpg) |
| ![Original lawn below the wing](cr-court-first.jpg) | ![Revised masonry colors, planting bed and walk](cr-court-final.jpg) |

Both columns use the same camera position, orientation, date, time, weather, field of view and 880 × 546 resolution. The simulated date is May 6, 2026. Reference photographs span several years, so sunlight and exposure differ. Campus lighting and vegetation also changed after the first draft.

## Entrance, wings and grounds

| Reference | Detail checked | Browser view |
| --- | --- | --- |
| [Photo 0 · UCI Physics](https://www.physics.uci.edu/~silverma/build/croulhall.jpg) | Flanking piers, curtain wall corner, dark gray curved trim and low planter | [Front](cr-photo0.jpg) |
| [Photo 6 · Cannon](https://cannoncorp.us/wp-content/uploads/2022/10/IMG_0035-scaled-2.jpg) | Patio tables and umbrellas, reddish-brown squares along the loop, paired small bricks, joints and ornamental grasses | [Wide](cr-photo6.jpg) |
| [Photo 10 · Cannon](https://cannoncorp.us/wp-content/uploads/2022/10/IMG_0046-scaled-2.jpg) | Dark bronze serif lettering on the west wing, pores in the masonry, sills and arching flower spikes | [Low angle](cr-photo10.jpg) |

Each of the three original files matched the numbered local reference byte for byte. The patio uses the umbrellas visible in photo 6, which were absent in photo 0. Photos and orthophotos informed the model. All comparison images in this repository are browser renders.

- The [round terrace](../../src/world/croulCourt.ts) has a radius of about 12.2 m and a 0.46 m outer band. The low wall, planting beds and paving are separate objects. A bed holds 22 rosette plants. Large squares on the [older plaza](../../src/world/croulFinish.ts) repeat every 6.096 m with expansion joints between them. The newer path follows a 3.048 m grid.
- Before compression, the ground texture stores [lawn and paving coverage](../../src/world/soilLayers.ts) in its alpha channel. Seasonal color and grass placement both use that coverage to keep pink fringes off the concrete. The [fountain grass spikes](../../src/world/fountainGrass.ts) fan out from a curved stem with fine bristles visible at close range.
- The name beside the glazed atrium spans 4.53 m with letters about 29 cm tall. Beneath the west wing windows it spans about 2.50 m with 18 cm letters. The [individual bronze letters](../../src/world/croulPiers.ts) have serifs, bevels and side faces. The period in `V.` tucks under the diagonal. The letter widths and serifs follow the photos. The original typeface could not be identified.

<details>
<summary>Three camera setups and pavement sampling</summary>

These views use high quality at 1080 × 810, clear weather and simulated local time on May 6, 2026. Camera and target positions use Three.js `(x, y, z)` in meters and a vertical field of view. Visible corners, frames and curtain wall edges provided the camera estimates. The camera for photo 10 moved slightly to clear the nearby flower spikes.

| Photo | Camera | Target | Vertical field of view | Local time |
| --- | --- | --- | ---: | --- |
| 0 | −116.43625, 16.44687, 229.20591 | −120.34725, 16.75610, 230.04501 | 36.346° | 12:14 |
| 6 | −115.60120, 16.58730, 231.11830 | −127.38040, 18.69290, 233.40950 | 52.484° | 13:38 |
| 10 | −173.80097, 15.51800, 279.70187 | −174.41001, 18.13459, 275.69764 | 50.037° | 12:13 |

A square sample on a reddish-brown paver in photo 6 and its matching render is centered at 52.2% of image width and 91.2% of height. Its radius is 1.2% of width. Center and radius round down, with the boundary included. After conversion of channel medians to linear light, the red/green and blue/green ratios were 1.263 and 0.808 in the photograph and 1.260 and 0.774 in the render. The render has slightly less blue and brighter paving under its clear sky. Two hairline cracks follow positions estimated from brick corners. Aggregate sizes and chips are procedural.

</details>

## Tree locations

The comparison uses City of Irvine [2026 imagery](https://gis.cityofirvine.org/arcgis/rest/services/Aerial/Aerial_2026/ImageServer/exportImage?bbox=6076137.0318%2C2181344.3341%2C6076563.5401%2C2181770.8424&size=1706%2C1706&format=jpg&f=image&compressionQuality=95), [2024 imagery](https://gis.cityofirvine.org/arcgis/rest/services/Aerial/Aerial_2024/ImageServer/exportImage?bbox=6076137.0318%2C2181344.3341%2C6076563.5401%2C2181770.8424&size=1706%2C1706&format=jpg&f=image&compressionQuality=95) and the heights of laser returns near the eaves. The table uses [building coordinates](../../src/world/surveySites.ts) in meters, with an origin at `(-178.68, 247.15)` in campus space and rotation of `-1.0633` radians.

| Position | Decision |
| --- | --- |
| (11.93, 17.03) | Removed a false tree in front of the atrium. The returns came from the eaves and the imagery showed no crown. |
| (-23.23, 21.70), (-7.98, 22.38) | Removed two similar false detections at the south eaves. |
| (30.50, 8.80) | Kept the planter tree and centered its trunk in the round bed. |
| (45.06, 26.63) | Kept the large tree in the east plaza and four small trees along Ring Mall. |

## Wing colors

In photos 0 and 6, the gray tower wall and wing blocks face the same direction in sunlight. Small patches avoid glass, joints and signs. After converting median sRGB values to linear light, the calculation divides each wing’s red/green and blue/green ratios by the corresponding tower ratios in the same photo. This reduces the influence of lighting and white balance.

| Sample | Relative red/green | Relative blue/green |
| --- | ---: | ---: |
| Photo 0 | 1.191 | 0.900 |
| Photo 6 | 1.161 | 0.881 |
| Original material `#b9a18d` | 1.311 | 0.818 |
| Revised material `#b6a697` | 1.181 | 0.888 |

Both [masonry wings](../../src/world/croulWall.ts) use the revised base color. The gray tower remains `#b3b0a9`. Sky, sunlight, reflections and exposed aggregate also affect how the surfaces appear.

<details>
<summary>Sample bounds for reproduction</summary>

Each box lists left, top, right and bottom in pixels from the original image’s upper left, excluding the right and bottom edges. First take each box’s channel medians and convert them to linear light, then take medians across the boxes for each wall. Ratios use unrounded values.

| Source width × height | Wing | Gray tower |
| --- | --- | --- |
| 0 · 800 × 600 | `39,268,49,332` `90,249,107,350` `16,248,88,263` | `128,218,141,262` `127,266,139,312` `125,318,137,355` |
| 6 · 2560 × 1920 | `319,1222,344,1309` `417,1187,451,1320` `532,1140,561,1335` `678,1112,697,1330` | `759,941,787,1080` `756,1120,788,1242` `753,1280,782,1357` |

</details>

## Verification

Claude Code contributed paving, planters, ornamental grasses, masonry, lettering colors and focused tests in [3ea8ba3](https://github.com/powerofjinbo/uci-explorer/commit/3ea8ba398d6897495a56e23394567cefb650834c). Integration refined ground coverage, letter spacing, sills, flower spikes, paving divisions and final lighting.

- Tests for the [building](../../tests/croul.test.mjs), [grounds and trees](../../tests/croulSite.test.mjs), [materials and lettering](../../tests/croulFinish.test.mjs) and [grass and flower spikes](../../tests/croulPlanting.test.mjs) check geometry, surface intersections, sign visibility and planting boundaries.
- Over 13,048 elevated returns, the median absolute height error was 0.037 m, the 90th percentile was 0.205 m and 94.11% were within 1 m. These samples helped shape the roof. The results describe its fit and cannot establish the accuracy of each window or tree.
- A fresh campus export of buildings, plazas, tree crowns and terrain matched all 1,177 bake inputs byte for byte, including geometry, normals, indices, colors and materials. The static scene at integration had 234 batches and 5,419,359 vertices. After rebuilding the 4096 × 4096 skylight map and two diffuse bounces, `node --test --test-concurrency=1 tests/lighting.test.mjs tests/croul*.test.mjs` passed all 37 Croul Hall tests and eight lighting tests, including the [daylight bake](../../tests/lighting.test.mjs).

Reference photos cover only part of the building. The extent of the grasses behind the planter, some paving repairs, the interior stair runs and rear window depths remain estimates.
