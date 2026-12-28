# Student Center · From the sunken courtyard to the roof

[Project overview](../README.md) · [Building checks](architecture.md) · [Data sources](data.md)

Walk north from the [south wing on Ring Mall](student-south.jpg), past the [stage](terrace-stage.jpg) and restaurants, toward a tall glass entrance. A suspended anteater hangs over the doors. Stone walls flank the glass up to the eaves. On the west side, tables, chairs and umbrellas rise above the rail of the upstairs dining terrace. Continue to the [west courtyard](west-court.jpg) to see the ramp, tiers of railings and raised bridge deck.

| [Main terrace entrance](student.jpg) | [Doheny Patio under the bridge](doheny.jpg) |
| --- | --- |
| ![Glass entrance wall, deep eaves and hanging sculpture](student.jpg) | ![Trellis, dining tables and the Mesa Court footbridge overhead](doheny.jpg) |

## Matched views

Each pair uses identical browser camera coordinates, viewing direction, field of view, date, time and weather. The first group starts with the campus before the Student Center rebuild. Ground levels, vegetation and rendering also changed.

| Before | After |
| --- | --- |
| ![Original entrance](sc-gate-prior.jpg) | ![Main entrance and sheltered space between the columns](sc-gate-new.jpg) |
| ![Original southern passage](sc-portal-prior.jpg) | ![View through the gap between the wings to the terrace](sc-portal-new.jpg) |
| ![Original plaza](sc-stage-prior.jpg) | ![Stage and shade structures on both sides](sc-stage-new.jpg) |
| ![Original bookstore side](sc-hill-photo-prior.jpg) | ![The Hill storefront and paving](sc-hill-photo-new.jpg) |
| ![Original roof](sc-roof-prior.jpg) | ![Stepped roofs and offset courtyards](sc-roof-new.jpg) |

The next four pairs start from the version before each local change. Both upper roofs and lower entrances need inspection. From above, skylight and louver heights affect shadow length. Under the trellis, retaining wall ends and root heights determine whether the planter stays intact.

| Before refinement | After refinement |
| --- | --- |
| ![Earlier skylight](ro-glass-prior.jpg) | ![Sloping skylight and adjoining louvers](ro-glass-new.jpg) |
| ![Earlier mechanical area](ro-iron-prior.jpg) | ![Steel trusses, drainage surface and equipment](ro-iron-new.jpg) |
| ![Earlier west corner](ro-tables-prior.jpg) | ![Upper terrace, umbrellas and recessed entrance](ro-tables-new.jpg) |
| ![Slope crossing the patio](cf-garden-prior.jpg) | ![Planter and trees wrapping around the end of the trellis](cf-garden-new.jpg) |

## Sources and alignment

- [UCI floor plans](https://studentcenter.uci.edu/wp-content/uploads/2025/04/uci-student-center-map.pdf) distinguish entrances, wings and levels. Corners, courtyards, entry lines and elevated laser returns align the local grids. The main building and terrace use coordinate systems 45° apart. The model retains the original map IDs for comparisons against the same samples.
- The [Student Center Terrace event plan](https://studentcenter.uci.edu/wp-content/uploads/2026/03/Ring-Mall-Student-Center-Terrace-new.pdf), [Anteater Steps plan](https://studentcenter.uci.edu/wp-content/uploads/2025/09/Ring-Mall-Anteater-Steps.pdf) and [UCI entrance photos](https://news.uci.edu/2021/04/20/uci-announces-employee-student-back-to-campus-plans/) locate the stage, steps, planting beds and recesses. Event boundaries and walls are separate. The suspended sculpture uses a sequence of custom 3D profiles.
- [Doheny Patio](https://studentcenter.uci.edu/wp-content/uploads/2026/08/venue-info-doheny-patio-1.jpg), the [reverse view](https://studentcenter.uci.edu/wp-content/uploads/2026/08/venue-info-doheny-patio-2.jpg) and an [interior photo](https://studentcenter.uci.edu/wp-content/uploads/2026/08/venue-info-doheny-bcd-classroom.jpg) show the three sets of doors, paving squares, projecting windows and trellis. Tables and vines along the wall approximate the site. Rooms with parallax give the glazing depth.
- [Bridge construction photos](https://news.uci.edu/2016/06/20/walk-this-way-new-pedestrian-bridge-to-connect-campus-community/) show the diagonal members and guardrails. The [deck](mesa-bridge.jpg) follows separate fits for the approach ramps and center camber. Sixteen steel truss bays rise and fall along a roughly 114 m axis. At the terrace, the deck is about 6 m above the previous surface with the lower road still open underneath.
- The low roof of [The Hill](hill.jpg) extends over the lower drive. The [north entrance](hill-stairs.jpg) follows a curved wall with an approximate radius of 5.22 m. Two flights meet at the lower doors. The loading area, ramp, soffit and ground are separate surfaces. Beyond the reach of laser measurements, interior levels extend from adjoining elevations.
- The [café planter](cafe.jpg) follows the curb. Eight rows of cross sections control the inner and outer slopes. Tree inventory positions, aerial imagery and canopy returns locate the grove. Retaining blocks and both faces of the coping share miter lines at the corners. Close checks cover outside corners, hidden faces under eaves and the joints between paving and terrain.

## Light and shade

| [Ma Garden](ma-garden.jpg) | [Sail shadows on a summer solstice afternoon](ma-june.jpg) |
| --- | --- |
| ![Sunken courtyard between two glass walls](ma-garden.jpg) | ![Tables, slatted seats, sail shadows and pergola](ma-june.jpg) |

Four independent curved surfaces reproduce the overlapping shade sails in [UCI courtyard photos](https://studentcenter.uci.edu/wp-content/uploads/2023/02/study-ma-atrium.jpg). Both sides receive light, with reflected and transmitted colors estimated from the fabric. Colored light reaches the lower sail, with extra attenuation where the sails overlap. The mesh fit constrains shape only. Fabric scattering, interior brightness, furniture, door positions, plant species and equipment functions are visual estimates.

The [sloped skylight and roof equipment](ro-iron-new.jpg) have separate geometry. Each of the skylight’s 18 bays reflects light using its inclined glass normal. Drainage panels, grilles, duct elbows and fans receive light independently beneath the trusses. Each adjacent roof drains at its own slope, with a low parapet following the edge.

## Interpreting errors

The comparison projects the same elevated [USGS 3DEP](https://www.usgs.gov/3d-elevation-program) points vertically onto the browser’s building meshes and measures absolute elevation differences in meters. The search extends 6 m beyond each original map outline and filters by original height and local point density. These data also influenced modeling, so the results measure fit to the input. Independent survey accuracy remains unknown.

| Source map record | Elevated points | Median error (m) | 90th percentile (m) | Within 1 m | High coverage |
| --- | ---: | ---: | ---: | ---: | ---: |
| 157979894 main building | 29,127 | 2.790 → 0.029 | 11.280 → 7.443 | 5.73% → 83.35% | 84.94% → 82.16% |
| 157979900 south wing | 25,734 | 0.840 → 0.029 | 3.343 → 0.472 | 68.75% → 95.09% | 94.54% → 99.33% |

High coverage slipped slightly for the main building. It counts rays reaching 65% of the original height. The expanded area includes low wings, outdoor spaces and tree crowns. **About one tenth of main building samples still differ by at least 7.4 m.** To isolate interior points from edge effects, a second check uses the 24,232 and 25,203 points inside the new footprints. Respectively, 95.47% and 95.89% are within 1 m. These diagnostic subsets supplement the full table.

### Levels and facade details

A bridge, road, lintel and corridor may overlap in plan. Each row uses fixed samples and ray origins appropriate to that level. Road checks use whichever surface is higher, terrain or paving. For each sail sample, rays search both up and down for the closest surface so that overlapping layers remain distinct. Median errors for sails and the courtyard are capped at 0.5 m.

| Model surface | Points | Median height error (m) | Within 10 cm |
| --- | ---: | ---: | ---: |
| Mesa Court bridge deck | 2,531 | 0.0129 | 100.00% |
| Ma Garden shade sails | 994 | 0.0189 | 91.95% |
| Ma Garden courtyard floor | 115 | 0.0220 | 93.91% |
| Bookstore roof | 29,472 | 0.0139 | 93.53% |
| North entrance canopy | 131 | 0.0306 | 87.79% |
| Straight stairs | 16 | 0.0334 | 93.75% |
| Diagonal flight | 66 | 0.0349 | 87.88% |
| Entrance landing | 61 | 0.0220 | 96.72% |
| Pereira Drive | 2,263 | 0.0157 | 99.73% |
| Bookstore side lane | 2,965 | 0.0096 | 100.00% |
| Café bend | 622 | 0.0209 | 99.20% |
| Loading dock | 207 | 0.0091 | 99.52% |
| Loading ramp | 151 | 0.0256 | 96.69% |
| Driveway entrance under the bookstore | 94 | 0.0209 | 95.74% |
| Sloping skylight | 170 | 0.0517 | 74.71% |
| Drainage surface below the truss | 1,315 | 0.0126 | 99.85% |
| Metal grilles and trusses | 1,163 | 0.0620 | 65.09% |
| Bookstore equipment screen | 133 | 0.0710 | 59.40% |

Laser returns show approximate beam, screen and slab heights. Some rays still pass between narrow members or louvers. Straight stairs have very few samples. Tread counts, mullions, door pulls and rail profiles use photos and available lengths.

### Roof slopes

The [fitting script](../scripts/fit_membranes.py) divides the site into 1.6 m squares and holds out entire cells covering about one fifth of the points to compare flat and sloped surfaces. Roof boundaries were selected manually from the full map. The holdout checks only the fitted coefficients. The final mesh uses all samples.

| Section | Held-out points | Median error (mm) | 90th percentile (mm) |
| --- | ---: | ---: | ---: |
| West wing | 1,996 | 68 → 12 | 198 → 50 |
| Connector | 3,260 | 32 → 14 | 102 → 54 |
| East wing | 4,132 | 65 → 13 | 145 → 43 |
| Entrance roof | 61 | 372 → 18 | 412 → 126 |
| Office wing | 2,092 | 33 → 11 | 77 → 35 |

### Reproducing the checks

Follow the [building notes](architecture.md#local-verification) to prepare the point cloud, install dependencies and export the scene. Use the same `student.json` to project identical samples at each level onto both models. The refitted slopes go to a temporary directory for a byte comparison.

```bash
python scripts/check_roofs.py "$BAKE_DIR" 157979894 157979900
python scripts/check_mesa.py "$BAKE_DIR"
python scripts/check_atrium.py "$BAKE_DIR"
python scripts/check_service.py "$BAKE_DIR"
python scripts/check_bookstore.py "$BAKE_DIR" --sites "$BAKE_DIR/student.json"
python scripts/check_plant.py "$BAKE_DIR" --sites "$BAKE_DIR/student.json"
python scripts/fit_membranes.py "$BAKE_DIR/student.json" --out "$BAKE_DIR/studentFalls.ts"
cmp src/world/studentFalls.ts "$BAKE_DIR/studentFalls.ts"
node --test tests/student*.test.mjs tests/mesa.test.mjs tests/doheny.test.mjs tests/atrium.test.mjs tests/service.test.mjs tests/bookstore.test.mjs
```
