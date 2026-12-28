# Croul Hall, the Cross-Cultural Center and Student Services

[Project overview](../README.md) · [Model checks](architecture.md) · [Data sources](data.md)

Each pair compares releases 9 and 10 in the browser. Both views use the same world coordinates, orientation, focal length, weather, date and local time. Camera height uses the same campus datum. The buildings, grounds and lighting changed together, so several factors can explain a difference.

## 417 · John V. Croul Hall

[The Croul Hall review](417/READY.md) follows the model from its first draft to integration, including matched views, reference photos, tree locations, wing colors and lighting checks.

| Release 9 | Release 10 |
| --- | --- |
| ![Previous entrance view](cr-photo6-prior.jpg) | ![Round terrace, flanking masonry towers and main floors](cr-photo6-new.jpg) |
| ![Earlier close-up of the corner](cr-stair-prior.jpg) | ![Stairs, landings and glass balustrades behind the curtain wall](cr-stair-new.jpg) |
| ![Above the former entrance](cr-marquee-prior.jpg) | ![Entrance canopy, door frames and shadows under the eaves](cr-marquee-new.jpg) |

From the plaza, the entrance sits between two light gray piers. The curtain wall turns near the doors and the stairs rise along the glazed corner. The third-floor windows step back above the masonry under a deep overhang. A low wall follows a curve with a radius of about 12.2 m. The light well, footbridge and path to building 419 share a common elevation model.

- The [Earth System Science visitor page](https://www.ess.uci.edu/visit-us) and [UCI building directory](https://uci.cloud.vicinia.io/map/building/227) identify the building and entrance. [IMA’s site design](https://imadesign.com/projects/uc-irvine-croul-hall/), [Cannon’s project page](https://cannoncorp.us/project/john-croul-hall/) and [SchoolDesigns](https://schooldesigns.com/Projects/university-of-california-irvine-croul-hall/) show the glazing, eaves, paving and stairs.
- [Building coordinates and elevations](../src/world/croulPlan.ts) use wall and roof returns and corners visible in several photos. [Lobby](../src/world/croulLobby.ts) floor levels and stair runs are estimates from photographs. The laser cannot measure interiors through the roof. Service openings, interior depths and glass reflectivity remain approximate.
- The [plaza layout](../src/world/croulMall.ts) and [paving](../src/world/croulWalk.ts) follow edges, transverse brick bands and bicycle racks visible in two sets of City of Irvine orthophotos. The racks, planting beds and paths also contribute to shadows and reflections at close range.

## 103 · Cross-Cultural Center

| Release 9 | Release 10 |
| --- | --- |
| ![Earlier view of the front doors](qc-sign-prior.jpg) | ![Entry trellis, individual bronze letters and tree shadows](qc-sign-new.jpg) |
| ![Earlier driveway and ground surface](qc-curve-prior.jpg) | ![Grass bank following the curved drive to the lower porch](qc-curve-new.jpg) |

The entrance wing turns 15° from the main block. A continuous curb and sloping lawn join the upper entrance to the porch about 1.97 m below. The two entry trees use 444 and 762 elevated returns to estimate their crowns. Branches, grass blades, blossoms and gaps in the foliage are procedural.

The [Cross-Cultural Center](https://ccc.uci.edu/), [UCI student event photos](https://students.soceco.uci.edu/pages/get-involved) and [Unfiltered Life at UCI entrance photo](https://www.uciunfiltered.com/home/2018/11/16/housing-options-at-uci) show how the lettering, porch, walls and trees line up. The [entry coordinates](../src/world/culturalPlan.ts) and [lawn profile](../src/world/culturalBank.ts) are defined separately.

## 105 · Student Services I & II

| Release 9 | Release 10 |
| --- | --- |
| ![Previous Student Services frontage](ss-photo-prior.jpg) | ![Tall red wall, recessed windows and angled sign wall](ss-photo-new.jpg) |
| ![Earlier Counseling Center approach](ss-counsel-prior.jpg) | ![Counseling Center entrance, walkway and enclosure](ss-counsel-new.jpg) |
| ![Earlier career center approach](ss-career-prior.jpg) | ![Career center glazing and porch](ss-career-new.jpg) |

Two wings share a building number. The [plan](../src/world/servicesPlan.ts) records their entrance elevations separately. One office wing turns 30° in the courtyard. From below, the small windows in the red wall, the surrounds on the white block and the side masonry sit at different depths. From the park, the shades cast a row of vertical shadows.

The [Student Success Initiatives frontage](https://ssi.uci.edu/about-us/), [career center directions](https://career.uci.edu/about/directions/) and [New University photo of the Counseling Center](https://newuniversity.org/2019/10/17/new-online-program-tao-connect-promotes-self-help-resources-for-students/) identify the entrances, window rows and signs. Where back elevations lack photos, the model reuses bay spacing and proportions from the same wing.

## Reading the measurements

The [comparison script](../scripts/check_roofs.py) looks within 6 m of the mapped footprint. It keeps first returns at or above 65% of the original building height with at least five samples, including the point itself, in a surrounding ellipsoid. A downward ray at each point finds the nearest building surface. Error is the absolute difference between that surface elevation and the measured return. High coverage is the share of samples that hit a surface above the same threshold. Each cell lists releases 9 and 10 in that order.

| Building | Samples | Median error (m) | 90th percentile (m) | Within 1 m | High coverage |
| --- | ---: | ---: | ---: | ---: | ---: |
| 417 | 13,048 | 4.880 → 0.037 | 5.920 → 0.205 | 35.31% → 94.11% | 92.14% → 98.91% |
| 103 | 5,686 | 1.430 → 0.077 | 8.170 → 8.070 | 30.87% → 61.17% | 58.90% → 62.91% |
| 105 | 19,467 | 0.570 → 0.021 | 8.888 → 9.190 | 69.95% → 81.82% | 80.36% → 84.69% |

The same points helped shape the models, so these figures describe the fit. They cannot establish absolute location accuracy or the placement of individual frames. The fixed map search area also captures neighboring roofs, tree crowns and gaps beyond the eaves. The 90th percentile rose for 105, and 103 still has a group of large residuals. The entrance photographs and vertical measurements remain separate for future checks.
