# Building models and measurements

Coordinates are in meters, with x east, z south and y above the project’s elevation datum. Building numbers follow the [UC Irvine map](https://map.uci.edu/). [surveySites.ts](../src/world/surveySites.ts) records local coordinate systems, ground-floor solid boundaries and marker positions. The original map outlines remain available so that revised meshes can be checked against the same points.

## Croul Hall (417), Cross-Cultural Center (103) and Student Services (105)

The [references and matched views for these three buildings](campus-entrances.md) show the glazed staircase in section, the difference in level between entrances, the two wing orientations and errors for points beyond the overhangs. All three models use the same campus datum.

| [417 curtain wall corner](croul-lobby.jpg) | [103 entrance and tree shadows](ccc.jpg) |
| --- | --- |
| ![Switchback landing and full-height curtain wall](croul-lobby.jpg) | ![Bronze lettering and tree shadows on concrete](ccc.jpg) |

## Student Center (113), bookstore and Mesa Court footbridge

The [Student Center study](student-center.md) covers the terrace, west courtyard, Doheny Patio, Ma Garden, bookstore and lower drive. The main building and south wing retain their two map IDs. On the same set of elevated points, the share within 1 m rose from 5.73% to 83.35% for the main building and from 68.75% to 95.09% for the south wing. Main building high coverage in the original area fell by 2.78 percentage points. See [sample boundaries](student-center.md#interpreting-errors).

| [Terrace between the stage and restaurants](terrace-stage.jpg) | [Fabric sails over Ma Garden](ma-garden.jpg) |
| --- | --- |
| ![Open-air stage and exterior gallery](terrace-stage.jpg) | ![Sunken courtyard with four overlapping shade sails](ma-garden.jpg) |

## Social & Behavioral Sciences Gateway and the two Social Ecology buildings

The [Gateway glass stair](sbsg-stairs.jpg) switches back from outdoors to the fifth floor. Follow the sills to the right as the east wall curves past tree wells and a corner ramp. Continue through the [Social Ecology west court](se.jpg). From [below Social Ecology II](se2.jpg), look up at the projecting walkway and the [north bridge](se2-cross.jpg) across to Social Science Plaza.

| [South side of Gateway](sbsg.jpg) | [Curved east wall and tree wells](sbsg-east.jpg) |
| --- | --- |
| ![South entry and stair tower](sbsg.jpg) | ![Stairs, curved sills and planting](sbsg-east.jpg) |

### Matched entrance, courtyard and roof views

Each pair comes from the browser with matching position, direction, field of view, date, time and weather. Buildings, ground, trees and lighting all changed, so the images combine their effects.

| Before | After |
| --- | --- |
| ![Original Gateway south face](sb-photo-prior.jpg) | ![Five-story segmented facade and entry](sb-photo-new.jpg) |
| ![Earlier corner](sb-stairs-prior.jpg) | ![Staggered stair flights, glass mullions and eaves](sb-stairs-new.jpg) |
| ![Earlier east bank](sb-east-prior.jpg) | ![Revised lawn, east stairs and ramp](sb-east-new.jpg) |
| ![Original Gateway roof](sb-roof-prior.jpg) | ![Roof zones, inclined canopy and mechanical level](sb-roof-new.jpg) |
| ![Social Ecology northwest corner](se-nw-prior.jpg) | ![Revised planting, corner and sheltered space](se-nw-new.jpg) |
| ![Earlier two-story east glazing](se-east-prior.jpg) | ![Low wing and sloped roof behind it](se-east-new.jpg) |
| ![Original Social Ecology roof](se-high-prior.jpg) | ![Stepped roofs, slopes and skylight](se-high-new.jpg) |
| ![Earlier Social Ecology II entrance](eco-photo2-prior.jpg) | ![West entrance, rails and forecourt level change](eco-photo2-new.jpg) |
| ![Original bank at Social Ecology II](eco-grade-prior.jpg) | ![West stairs, two landings and outside gallery](eco-grade-new.jpg) |
| ![Original Social Ecology II roof](eco-roof-prior.jpg) | ![East wing and vaulted roof](eco-roof-new.jpg) |

### Placement and interpretation

- **214** uses [construction photos](https://www.hathawaydinwiddie.com/project/university-of-california-irvine-social-behavioral-science-building/) and [School of Social Sciences records](https://www.socsci.uci.edu/newsevents/news/2009/2009-08-25-social-sciences-begins-move-into-new-social-and-behavioral-.php). Wall returns determine each wing’s depth, leaving a double-height entry between them. Four exterior walkways sit at 10.677, 14.791, 18.904 and 23.018 m. The roof canopy slopes in two horizontal directions. Separate fits for east window bands and solid walls place the outermost curve about 88 cm beyond the former straight line.
- **210** follows [UCI classroom plans](https://classrooms.uci.edu/classrooms/se/), a [west exterior view](https://commons.wikimedia.org/wiki/File:UCI_Social_Ecology_Building.jpg) and [UCI detail photographs](https://news.uci.edu/2021/01/26/uci-online-criminology-masters-program-ranked-1-in-the-nation-for-second-year-in-a-row/). Stepped roofs sit at about 12.86, 16.95 and 21.11 m. A spherical cap over room 101 has a radius of about 3.59 m and a base opening radius of about 2.51 m. The bank toward the bike racks, exterior plinth and ramp use local elevations.
- **215** uses [classroom entry photos and plans](https://classrooms.uci.edu/classrooms/se2/) for the low eastern wing and vaulted roof. On the west, eight steps connect two gently sloping terraces about 1.14 m apart vertically. The bridge underside, landings and base of the slope occupy separate levels. Tread spacing, narrow rails, doors, species and hedge shapes are approximate.

### Measurements

Vertical rays from above the roofs use identical elevated 3DEP samples for both versions. The samples also informed placement and modeling. These percentages describe the fit to those points. They cannot establish accuracy for an entire building or the campus.

| Building | Samples | Median absolute height error (m) | Within 1 m | Model coverage |
| --- | ---: | ---: | ---: | ---: |
| 210 Social Ecology | 21,798 | 0.125 → 0.038 | 56.92% → 92.86% | 92.94% → 95.64% |
| 214 Social & Behavioral Sciences Gateway | 27,910 | 0.120 → 0.026 | 81.97% → 96.70% | 88.81% → 99.47% |
| 215 Social Ecology II | 12,908 | 0.590 → 0.024 | 51.74% → 92.85% | 93.64% → 95.95% |

Across 62,616 elevated samples, the point-weighted share within 1 m rose from 67.02% to 94.57%. Since roof heights cannot check window depth, the east face of 214 also has a horizontal comparison.

| East wall area | Samples | Original median error | Straight wall | Curved wall | Curved wall within 30 cm |
| --- | ---: | ---: | ---: | ---: | ---: |
| Solid wall bands | 145 | 93.0 cm | 18.7 cm | 6.8 cm | 94.48% |
| Window bands | 178 | 79.8 cm | 19.6 cm | 14.9 cm | 81.46% |

Local rays from above check low roofs, skylights, stairs and ground missed by the overall analysis. Tolerances vary by feature. Some samples overlap.

| Feature | Samples | Median absolute height error (m) | Tolerance | Within tolerance |
| --- | ---: | ---: | ---: | ---: |
| 210 west terrace | 1,894 | 0.028 | 0.3 m | 99.47% |
| 210 skylight | 207 | 0.059 | 0.3 m | 97.58% |
| 210 ramp | 486 | 0.025 | 0.3 m | 93.83% |
| 214 triangular canopy | 1,131 | 0.010 | 1 m | 98.67% |
| 214 east path | 1,954 | 0.015 | 0.3 m | 100.00% |
| 215 east wing | 6,299 | 0.022 | 1 m | 97.63% |
| 215 north bridge | 126 | 0.010 | 0.3 m | 100.00% |
| 215 west stairs | 292 | 0.111 | 1 m | 74.32% |

The west stairs retain larger errors. Vertical rays a short distance apart may hit a thin rail, a landing edge or a step below. The point cloud cannot locate every rail member. The table includes these differences.

## Social Science Plaza and Social Science Lecture Hall

From the [south plaza](plaza.jpg), a three-level bridge links buildings A and B. Descend to the [fountain](schonfeld.jpg) and look past five stone spillways to see trees through the bridge opening. Beneath the [B stair tower](bridges.jpg), each flight turns at the corner and the white rails continue onto the bridge.

| [Bank and steps outside the lecture hall](sslh.jpg) | [Building B and outside stairs](sspb.jpg) |
| --- | --- |
| ![Lecture hall doors](sslh.jpg) | ![Plaza B](sspb.jpg) |

### Matched views of the plaza

Both columns use the same position, direction, focal length, date, local time and weather. The browser rendered the buildings, courtyard and reflected light together, with no image retouching.

| Before | After |
| --- | --- |
| ![Original plaza massing](plaza-walk-prior.jpg) | ![Three levels of bridges, segmented stairs and tree wells](plaza-walk-new.jpg) |
| ![Original fountain site](sp-weir-prior.jpg) | ![Schonfeld Memorial Fountain, stone steps and live reflections](sp-weir-new.jpg) |
| ![Original lecture hall outline](lecture-bend-prior.jpg) | ![Arched end wall, porch and steps tapering into the slope](lecture-bend-new.jpg) |
| ![Earlier roofs and campus streets](plaza-vault-prior.jpg) | ![Four cruciform wings and lecture hall roof](plaza-vault-new.jpg) |

### Plaza layout and construction

- **Plaza buildings 211 and 213** share axes. [UCI entry details](https://classrooms.uci.edu/classrooms/sspa/), [an oblique campus view](https://socialecology.uci.edu/pages/administrative-resources) and [courtyard photos](https://commons.wikimedia.org/wiki/File:UC_Irvine,_Social_Science.JPG) show four cruciform wings, rear exit stairs, glazed corners, metal spandrels and a three-level open bridge. These have separate geometry. A fit to 6,112 selected wall returns sets orientation and translation. In building A the two vault centers are 24.384 m apart, and the south wing sits about 4.07 m below the north wing. All four roofs have separate curvature fits and metal seams following their surfaces.
- **212 Social Science Lecture Hall** turns about 44.91° relative to the plaza buildings. [UCI lecture hall photos](https://classrooms.uci.edu/classrooms/sslh/) show pale masonry, a dark base, four porches, side door pulls and entry lights. Two arcs fit different front and back roof curvatures. The entry steps follow a broken line and disappear one at a time into the sloping pavement.
- **Courtyard levels** are 5.821 m under the bridge, 6.439 m on the lower plaza and 7.675 m at the upper terrace. The three bridge decks sit at 16.144, 20.197 and 24.192 m. Four steps below the bridge lead to the lower plaza. Eight diagonal steps fan out at the south corner. The adjoining ramp has an approximate longitudinal grade of 5.27%. Paving joints follow [overhead imagery](https://gis.cityofirvine.org/arcgis/rest/services/Aerial/Aerial_2026/ImageServer).
- **Schonfeld Memorial Fountain** uses [UCI architectural photographs](https://www.physics.uci.edu/~silverma/build.html) and entry references for building A. The pool walls, exposed aggregate rim, five wet steps, upper outlet and individual cascades have separate geometry. Water falls under gravity from the lip and throws droplets when it reaches the next stone. A reflection camera shows the actual facade and bridge on nearby water. Flow rate, stone color and submerged shapes are visual estimates.

| Building | Samples | Median absolute height error (m) | Within 1 m | Model coverage |
| --- | ---: | ---: | ---: | ---: |
| 211 Social Science Plaza A | 13,059 | 2.190 → 0.021 | 28.28% → 93.32% | 88.25% → 99.21% |
| 212 Social Science Lecture Hall | 10,261 | 0.840 → 0.021 | 52.49% → 94.23% | 95.28% → 96.46% |
| 213 Social Science Plaza B | 13,317 | 1.650 → 0.021 | 41.44% → 93.83% | 90.18% → 99.14% |

Across 36,637 elevated samples, the point-weighted share within 1 m rose from 39.84% to 93.76%. Additional vertical rays start just above local features so roofs cannot hide courtyards or bridges. The fountain check includes transparent water and uses the higher of water or stone.

| Area | Samples | Median absolute height error (m) | Within 0.3 m |
| --- | ---: | ---: | ---: |
| South plaza steps | 987 | 0.051 | 99.7% |
| Turn toward Ring Mall | 424 | 0.081 | 99.5% |
| Ramp paving | 229 | 0.020 | 98.3% |
| Ramp and adjoining walk | 486 | 0.058 | 79.8% |
| Under the bridge | 375 | 0.051 | 96.5% |
| Lower plaza | 2,007 | 0.041 | 99.9% |
| Top bridge deck | 618 | 0.028 | 98.5% |
| Lecture hall porch | 769 | 0.029 | 96.7% |
| Lecture hall bank | 633 | 0.051 | 98.1% |
| Fountain, rim and nearby steps | 215 | 0.065 | 89.3% |

These are checks against the 3DEP points used during modeling. Pool corners, rails and areas under trees still show larger errors. Leaves, brick joints, doors and jets follow photographic proportions. The comparisons cannot validate those details or establish survey accuracy or accessible routes.

## Social Sciences and Ring Mall

Look toward Social Science Tower from `#view/social` to see two ground levels in one frame. At the top of the stairs, `#view/tower` faces five levels of concrete sunshades. Down in the courtyard, `#view/ssh` shows the lecture hall’s sloped eaves, light through the canopy and reflected light beneath the gallery.

| [Social Science Tower](tower.jpg) | [Social Science Hall](ssh.jpg) |
| --- | --- |
| ![West bridge and deeply shaded tower windows](tower.jpg) | ![Palms, sloped eaves and courtyard shadows](ssh.jpg) |
| [Social Science Laboratory](ssl.jpg) · `#view/ssl` | [West court](canopies.jpg) · `#view/canopies` |
| ![East stairs and exterior laboratory walk](ssl.jpg) | ![Tables and chairs under blue and white shades](canopies.jpg) |

### Matched views of the Social Sciences court

Both columns use the same camera, lens, direction, date, time and weather. The three buildings, grounds, vegetation and lighting changed together.

| Before | After |
| --- | --- |
| ![Earlier Ring Mall edge](sst-outer-prior.jpg) | ![Stairs and tower in measured locations](sst-outer-new.jpg) |
| ![Earlier buildings and courtyard](sst-air-prior.jpg) | ![Three roofs, tree wells and perimeter galleries](sst-air-new.jpg) |
| ![Earlier facade](sst-gallery-prior.jpg) | ![Sunshades and bridge parapet](sst-gallery-new.jpg) |
| ![Earlier laboratory](ssl-stair-prior.jpg) | ![East laboratory face and planting under the bridge](ssl-stair-new.jpg) |

### Placement and structure

- **201 Social Science Tower** uses its external stair cores to set the long axis. Its center moved 1.46 m east and 0.96 m south of the original map marker. Upper rows along the north and south facades contain 36 bays on 1.524 m centers. Five horizontal shades sit 3.81 m apart vertically. Frames, recessed glazing, vertical fins, horizontal shades and roof plant rooms are separate. See [UCI classroom photos](https://classrooms.uci.edu/classrooms/sst/) and [seventh-floor office directions](https://www.calpha.socsci.uci.edu/contact.php).
- **200 Social Science Hall** has a lower entrance between two bridges. The roof peak rises about 3.72 m above the upper outside walk. [UCI photos](https://classrooms.uci.edu/classrooms/ssh/) show the hipped roof, chamfered entrance, projecting sloped eaves, black rails along the sunken path and four groups of pygmy date palms.
- **202 Social Science Laboratory** has exterior galleries between four corner stairs and three levels of projecting slabs roughly 4.27 m apart. The upper gallery meets the east stairs and ramp with a planting strip beneath. See [UCI classroom entrance photographs](https://classrooms.uci.edu/classrooms/ssl/) and [campus street views](https://www.uciunfiltered.com/home/nonstematuci).
- **The two-level courtyard** uses [City of Irvine aerial imagery](https://gis.cityofirvine.org/arcgis/rest/services/Aerial/Aerial_2026/ImageServer) and [tree inventory and point cloud data](data.md) for bridge piers, openings and tread edges. Each side flight has 13 treads about 0.394 m deep. Wide central stairs descend to the lower courtyard in two runs. Six western tree wells and four shade groups use their own ground heights. Four square wells on Ring Mall hold three mature stone pines and a young tree with different crown sizes. Branches, lighting fixtures, furniture and paving details involve estimates.

| Building | Samples | Median absolute height error (m) | Within 1 m | Model coverage |
| --- | ---: | ---: | ---: | ---: |
| 200 Social Science Hall | 4,555 | 0.640 → 0.035 | 70.82% → 91.22% | 79.52% → 91.26% |
| 201 Social Science Tower | 16,670 | 2.970 → 0.036 | 10.80% → 89.68% | 91.63% → 95.98% |
| 202 Social Science Laboratory | 14,131 | 1.050 → 0.057 | 49.08% → 93.38% | 84.84% → 99.24% |

For 35,356 elevated returns across the three buildings, the share within 1 m rose from 33.83% to 91.36%. See [method and limitations](#elevated-return-fit). The next table uses separate rays against the courtyard mesh. Lower origins beneath bridges avoid the upper slabs. The east stair sets overlap, and returns near rails can fall on different floors.

| Courtyard area | Points | Median absolute height error (m) | 90th percentile (m) | Within 0.3 m |
| --- | ---: | ---: | ---: | ---: |
| Clear part of east stairs | 615 | 0.042 | 0.079 | 99.7% |
| East stairs including parapet | 1,048 | 0.050 | 0.921 | 86.7% |
| Central stairs and landing | 981 | 0.028 | 0.083 | 97.3% |
| Recessed walks beside the hall | 709 | 0.036 | 0.170 | 92.2% |
| West bridge including parapet | 2,256 | 0.016 | 0.064 | 93.3% |
| Tensile shades | 1,656 | 0.058 | 0.154 | 95.6% |

## Science Library and Anteater Learning Pavilion

| Science Library | Anteater Learning Pavilion |
| --- | --- |
| [East wings](science.jpg) · `#view/science` | [Lecture hall forecourt](alp.jpg) · `#view/alp` |
| ![Faceted glazing seen from the tree-lined walk](science.jpg) | ![Steps, glass gallery and seating outside the lecture hall](alp.jpg) |
| [Rotunda](rotunda.jpg) · `#view/rotunda` | [West entry](pavilion.jpg) · `#view/pavilion` |
| ![Cantilevered reading rooms in the rotunda](rotunda.jpg) | ![Slab edges at the angled wall and open stairs](pavilion.jpg) |
| [Reading room](science-dusk.jpg) · `#view/science-dusk` | [Rear of the lecture hall](lecture.jpg) · `#view/lecture` |
| ![Bookshelves and lights behind the folded glazing](science-dusk.jpg) | ![Terracotta screen and sunshades](lecture.jpg) |

### Matched library and pavilion views

Each row uses the same viewpoint, focal length, time and weather. Geometry, daylight calculation and tone mapping all changed.

| Before | After |
| --- | --- |
| ![Earlier Science Library wall](sl-gallery-prior.jpg) | ![Faceted windows and deep colonnade](sl-gallery-new.jpg) |
| ![Previously enclosed central court](sl-study-prior.jpg) | ![Open court, columns and cantilevers](sl-study-new.jpg) |
| ![Earlier library roof](sl-air-prior.jpg) | ![Circular roof and west wing](sl-air-new.jpg) |
| ![Earlier ALP exterior](alp-steps-prior.jpg) | ![ALP gallery and oval lecture hall](alp-steps-new.jpg) |
| ![Earlier massing](alp-air-prior.jpg) | ![Sloped ALP roof, stairs and solar panels](alp-air-new.jpg) |

### Location, plan and elevations

- **520 Science Library** uses 1,174 wall points for a circle with a center about 11.48 m east of the original map polygon’s centroid and a radius of 27.595 m. Faceted windows span three stories over the east colonnade. Curved glass connects three cantilevered volumes in the rotunda. A west ramp reaches the central platform. The east-west passage, plaza bricks, six trees and tree wells share a measured axis. See the [Stirling and Wilford project archive at CCA](https://www.cca.qc.ca/en/archives/364164/james-stirling-michael-wilford-fonds/364165/professional-papers/367438/projects/387203/science-library-university-of-california), [Arquitectura Viva plans and photographs](https://arquitecturaviva.com/works/biblioteca-de-ciencias-irvine), [UCI facade photo](https://sites.uci.edu/architecture/files/2014/12/aya3.jpg), [rotunda photo](https://writing.uci.edu/files/2023/10/Sciencelibrary_171016_02_sz.jpg) and [library information](https://www.lib.uci.edu/mrc).
- **605 Anteater Learning Pavilion** uses 1,048 rear wall points to orient its long axis. The three-story main building tapers independently at each end. The two-story lecture hall has separate terracotta walls, an upper setback and an inclined roof. Three stair groups follow different orientations and elevations for a total of 30 steps. The west switchback ramp, curved east seats, tree wells and patio furniture use the point cloud, [LMN plans and architectural photographs](https://lmnarchitects.com/project/anteater-learning-pavilion-university-of-california-irvine) and [UCI classroom records](https://classrooms.uci.edu/classrooms/alp/). The [gallery seen from the forecourt](alp-dusk.jpg) shows how glazing, stair slabs and interior lights overlap.

| Building | Samples | Median absolute height error (m) | Within 1 m | Model coverage |
| --- | ---: | ---: | ---: | ---: |
| 520 Science Library | 33,952 | 1.740 → 0.050 | 37.82% → 92.93% | 93.84% → 99.30% |
| 605 Anteater Learning Pavilion | 26,642 | 0.814 → 0.061 | 51.04% → 97.40% | 95.22% → 99.13% |

Across 60,594 elevated samples for the two buildings, the share within 1 m rose from 43.63% to 94.90%. The comparison uses the modeling points. See [scope and limitations](#elevated-return-fit).

## Engineering and computer science

| Location | Real-time view |
| --- | --- |
| ISEB courtyard looking east, `#view/iseb` | ![Raised ISEB floors and bridges](iseb.jpg) |
| Southwest ISEB corner, `#view/samueli` | ![Staggered steps, folded walls and shades](samueli.jpg) |
| Calit2, `#view/calit2` | ![Calit2 entrance and arches](calit2.jpg) |
| Engineering Hall, `#view/engineering-hall` | ![East entrance to Engineering Hall](engineering-hall.jpg) |
| Engineering Tower, `#view/engineering` | ![Cruciform projections and cross braces](engineering.jpg) |
| ICS, `#view/ics` | ![Computer science entrance and passage](ics.jpg) |
| Donald Bren Hall, `#view/bren` | ![Rooftop shade structures on Donald Bren Hall](bren.jpg) |
| Aldrich Park, `#view/grove` | ![Light below the canopy](grove.jpg) |

### Matched Engineering Plaza views

Both views share a camera position, direction, date, time and field of view. The roofs, stairs, shades and furniture on the right all come from scene geometry.

| Before the plaza rebuild | After the plaza rebuild |
| --- | --- |
| ![Earlier Engineering Tower](engineering-prior.jpg) | ![Revised Engineering Tower](engineering-aerial.jpg) |

### Sources and modeling choices

- **302, 303 and 305** use elevated returns for the Engineering Tower’s cruciform plan, four wings and stepped roofs. The ICS ring-shaped floor is separate from the ground passage. South plaza stairs have two runs. North steps reach the lower park. Sills, brackets and arcades follow photos of the [west tower face](https://commons.wikimedia.org/wiki/File:Engineering_Tower_2025.jpg), [tower entrance](https://commons.wikimedia.org/wiki/File:UCI-Engineering_Tower_Entrance.jpg), [ICS](https://classrooms.uci.edu/classrooms/ics/) and [ELH](https://classrooms.uci.edu/classrooms/elh/).
- **308** sets Engineering Hall roof heights by section. The glass stairwell has diagonal flights and intermediate landings. A double-height passage connects curved steps and a tensile canopy. See [UCI classroom records](https://classrooms.uci.edu/classrooms/eh/) and [Orange Coast’s stairwell detail](https://orangecoast.com/news/in-plain-sight-the-glass-encased-stairwell-of-uc-irvines-engineering-hall).
- **314** gives Donald Bren Hall an L-shaped plan, an inset ground floor and screened roof equipment. The terraces, supports and glazed stair use [UCI photographs](https://classrooms.uci.edu/classrooms/dbh/), the [front elevation](https://commons.wikimedia.org/wiki/File:UCI_Donald_Bren_Hall.jpg) and a [project gallery](https://schooldesigns.com/Projects/university-of-california-irvine-donald-bren-hall/).
- **325** fits the Calit2 lab and turned north wing separately. The roof section follows `y = 39.235 + 0.31486v − 0.019594v²` in local coordinates. The glazed atrium, arches and shades use [Johnson Fain’s project page](https://www.johnsonfain.com/projects/architecture/education/cal-it2-university-of-california-irvine/) and [site photographs](https://commons.wikimedia.org/wiki/File:Calit2,_UCI.jpg).
- **419** has staggered bridges and terraces between ISEB’s wings. The four west facade units repeat about every 4.95 m and turn about 15°. Outside stairs rise along glass balustrades. See [LMN photographs and plans](https://lmnarchitects.com/project/interdisciplinary-science-engineering-building-university-of-california-irvine) and [Vertex project information](https://vertexeng.com/projects/uc-irvine-interdisciplinary-science-and-engineering-building-iseb/).
- **Planting and grounds** use the [WCA inventory](https://services2.arcgis.com/zzN1kKcv4jyJtkCg/arcgis/rest/services/WCA_UCIrvine_TreeInv_072623/FeatureServer/0), near-infrared imagery and point clouds for tree shape, spread and location. [City of Irvine imagery](https://gis.cityofirvine.org/arcgis/rest/services/Aerial/Aerial_2026/ImageServer) helps check paving, tree wells and edges under eaves. Since tall buildings shift in oblique views, 3D returns take priority for roofs.

### Elevated return fit

The check uses the [USGS 3DEP](https://www.usgs.gov/3d-elevation-program) CA_CaliforniaGaps_B23 point cloud. It expands the original footprint by 6 m and selects first returns at or above 65% of the original estimated height relative to the building base. At least five points, including the sample, must fall in an ellipsoid with horizontal radius 0.82 m and vertical radius 0.26 m. A downward ray at each position finds the first building triangle, skipping plaza meshes. Misses use the building base height.

| Building | Samples | Median absolute height error (m) | Within 1 m | Model coverage |
| --- | ---: | ---: | ---: | ---: |
| 302 ICS | 11,787 | 0.350 → 0.051 | 87.82% → 97.17% | 96.23% → 98.92% |
| 303 Engineering Tower | 10,611 | 4.030 → 0.036 | 25.85% → 82.79% | 80.81% → 99.21% |
| 305 Engineering Lecture Hall | 5,172 | 0.120 → 0.109 | 87.92% → 92.36% | 88.17% → 92.34% |
| 308 Engineering Hall | 18,980 | 0.380 → 0.049 | 70.67% → 92.70% | 96.58% → 98.45% |
| 314 Donald Bren Hall | 22,494 | 3.660 → 0.048 | 7.63% → 90.26% | 93.26% → 95.84% |
| 325 Calit2 | 22,273 | 5.050 → 0.041 | 22.70% → 94.25% | 95.54% → 99.39% |
| 419 ISEB | 24,617 | 0.383 → 0.028 | 60.16% → 94.40% | 92.86% → 99.70% |

Values on the left precede the rebuild. Values on the right follow the first detailed reconstruction of this group. Across 115,934 points on seven buildings, the weighted share within 1 m rose from about 45.4% to 92.4%. Coverage counts positions where the mesh intersection also met the elevation threshold.

Reusing the modeling data measures the fit of roofs and other high structures. These figures cannot give an overall building position error or a campus-wide accuracy score. Adjacent buildings, parapets, crowns and narrow equipment can affect the results. Exteriors, materials, interiors and vegetation involve some interpretation. Reference photos guided the shapes. Facades use modeled surfaces and materials.

## Lighting

At grazing angles a screen pixel can span many shadow texels. Sampling along the projection’s long axis and adjusting depth to the slope of the receiving surface preserves narrow shadows from lamps and handrails. The close-up uses the same camera with the original sampling above and the revised sampling below.

![Continuity of a thin lamp shadow](plaza-shadow.png)

Static meshes receive sampling coordinates per face. Sky visibility uses a 4096 × 4096 atlas. Four 2048 × 2048 atlases hold RGB channels and sky projection for indirect light. Rays estimate diffuse contributions from nearby walls, paving and roofs. Diagonal extension around narrow triangles reduces color leaks at slanted walls and soffits. Eight sun directions reuse the first-bounce intersections and test visibility to the sun separately. Interpolation across sun directions lets illuminated paving reflect color under eaves. Over 8,600 crowns in and near the core contribute to indirect light. Live foliage casts fine direct shadows. Under GPU memory pressure, only diffuse color and sky projection remain.

Each receiving surface also records sky azimuth, elevation and a component near the horizon. Six sets of linear color coefficients from clear panoramas give shaded porches different skylight according to opening direction. A second set of rays reads first-bounce color and sun response, carrying warm light from paving deeper along columns and wall bases. Center-weighted metering preserves material differences in shadow and limits the influence of bright sky. See the [lighting method and sampling settings](data.md#lighting).

Real-time sunlight adjusts penumbra width by occluder distance. Ground views usually use projections about 328 m and 53 m wide. Detail mode adds an 11.4 m projection ahead of the viewer for lintels, letter edges and dense foliage. The three scales blend in overlapping areas and adapt to camera altitude. Local lights beneath raised floors illuminate steps and tables. Glass reflections use up to three planar projections. Highlights use a GGX distribution with direct light visibility. Sun direction and occlusion influence crown transmission and atmospheric scattering. Indirect light and interior fixtures are approximate.

Near-camera projections compare depths using the receiver slope. A separate filter smooths narrow shadows from stairs and rails. Near-field screen-space occlusion estimates horizon angles along four axes in both directions and restores full resolution with depth guidance. Rounded highlights on parapet caps, aluminum frames and concrete slabs vary with member width and affect surface normals only. Nearby palms cast shadows from curved leaflets. Root contact shadows stay on the planting surface so raised galleries do not receive duplicate shadows.

A bright line under the Social Sciences bridge followed the sun. With the same camera, setting shadow bias to zero left the line visible. Letting both faces of beams and slabs cast shadows removed it. Only that shadow setting differs below. The beam joints and tie holes remain visible.

| Earlier beam underside | With two-sided shadows |
| --- | --- |
| ![Light leak at the beam and slab joint](beam-leak.jpg) | ![Corrected shadow at the joint](beam-corrected.jpg) |

## Local verification

Follow the [data guide](data.md) to install Python dependencies and prepare the raw point cloud. These commands write only local caches and verification reports.

```bash
export BAKE_DIR="$(mktemp -d)"
EXPORT_SCENE=1 node scripts/skylight.mjs
python scripts/check_roofs.py "$BAKE_DIR" 157979894 157979900 200 201 202 210 211 212 213 214 215 302 303 305 308 314 325 419 520 605 --save "$BAKE_DIR/architecture.json"
python scripts/check_court.py "$BAKE_DIR"
python scripts/check_plaza.py "$BAKE_DIR"
python scripts/check_ecology.py "$BAKE_DIR"
python -m unittest discover -s tests -p '*_test.py'
node --test tests/survey.test.mjs tests/social.test.mjs tests/plaza.test.mjs tests/ecology.test.mjs tests/lighting.test.mjs
```
