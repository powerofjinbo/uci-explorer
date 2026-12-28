# From the Humanities Bridge to Brandywine

[Play](https://powerofjinbo.github.io/uci-explorer/) · [Campus directory](directory.md) · [Coordinates and data sources](data.md) · [Project overview](../README.md)

## Enter Aldrich Park under the arch

[Look at the bridge from the park](https://powerofjinbo.github.io/uci-explorer/#view/jao-bridge) or [start beneath the arch facing the park](https://powerofjinbo.github.io/uci-explorer/#view/jao-vault). Follow the path south to the Jao Family Sculpture Garden. Ring Mall crosses overhead. The asphalt path below runs in both directions. At the crossing, the two paths share horizontal coordinates. The game uses your height, heading and current level to keep you on the right surface, even if you dismount inside the tunnel.

![Concrete arch, asphalt path and the sunlit exit](ring-underpass.jpg)

[Park photographs](https://udisc.com/courses/uci-aldrich-park-PKGN/photos) show the pale concrete arch meeting the grassy bank. Each end follows its own fitted curve. The model spans about 12.7 m. Differences in laser return intensity between grass and asphalt helped trace the width and bends of the path. The vault, retaining walls and shoulders share a cross section. Skylight and reflected light reach the underside from both ends as the sun moves.

## Jao Family Sculpture Garden

[View all four stone figures from the path](https://powerofjinbo.github.io/uci-explorer/#view/jao). [Reporting and photos in the student newspaper](https://newuniversity.org/2025/05/02/frozen-in-time-taking-a-tour-of-the-statues-at-uci/) identify Li Bai, Magu, Qu Yuan and Lao Zi. Magu stands in the circular hedge. Each carving has its own sleeves, gesture, hairstyle and base. The table runs north to south. Select a name to see the figure up close. See the [map notes](data.md) for the origin and units.

| Figure | Distinguishing features | East (m) | South (m) |
| --- | --- | ---: | ---: |
| [Lao Zi](https://powerofjinbo.github.io/uci-explorer/#view/jao-lao-zi) | Seated, with a long beard across his chest | −32.16 | −197.31 |
| [Qu Yuan](https://powerofjinbo.github.io/uci-explorer/#view/jao-qu-yuan) | Standing, with broad sleeves gathered in front | −22.46 | −191.25 |
| [Magu](https://powerofjinbo.github.io/uci-explorer/#view/jao-magu) | Holding peaches of longevity, with a flowing stole | −28.13 | −185.21 |
| [Li Bai](https://powerofjinbo.github.io/uci-explorer/#view/jao-li-bai) | Raising a cup on a narrow plinth, head tilted back | −22.48 | −179.13 |

![The four figures and their individual bases in the game](ring-garden.jpg)

The plinths and circular planting beds follow City of Irvine [2024 aerial imagery](https://gis.cityofirvine.org/arcgis/rest/services/Aerial/Aerial_2024/ImageServer), [2026 aerial imagery](https://gis.cityofirvine.org/arcgis/rest/services/Aerial/Aerial_2026/ImageServer) and USGS 3DEP data. The coordinates describe the model. The backs, surface texture and obscured parts of the figures follow proportions visible in photographs. The plaques carry only verified names.

## Steps, ramps and entrances

- At [Gateway Plaza](https://powerofjinbo.github.io/uci-explorer/#view/gateway-ramp), a ramp beside the steps rises to the terrace. The lower landing, upper platform and planters meet the ground independently. The gradient and clear width are estimates for the game.
- At [McGaugh Hall](https://powerofjinbo.github.io/uci-explorer/#view/bio-steps), stairs and handrails lead to the upper landing near the lecture hall. A separate flight descends from the [BC’s Cavern terrace](https://powerofjinbo.github.io/uci-explorer/#view/bio-north). See the [plaza plan](https://www.studentcenter.uci.edu/wp-content/uploads/2026/03/Plaza-Biological-Sciences.pdf), [lecture hall information](https://classrooms.uci.edu/classrooms/hslh/) and [photographs](https://evanescentlight.com/UCI/BioSci.html).
- The two [Starbucks](https://powerofjinbo.github.io/uci-explorer/#view/bio-cafe) service windows face a curved bench. The stone facing, dark canopy, tie rods and louvers follow [the architect’s photographs](https://www.sternarchitects.com/uci.html). The roof openings and equipment positions are estimates from aerial and elevation data. The round sign uses an original coffee bean and steam design.
- At [Brandywine and the Middle Earth Towers](https://powerofjinbo.github.io/uci-explorer/#view/brandywine), the ground floor has angled glass walls, horizontal fascia and a [recessed lobby](https://powerofjinbo.github.io/uci-explorer/#view/brandywine-hall). The residence floors above have window grids, colored surrounds and terraces. An upper walk skirts the courtyards and planters. See the [design team’s project page](https://mithun.com/project/university-california-irvine-middle-earth-expansion/) and [entrance photograph](https://commons.wikimedia.org/wiki/File:Brandywine_Front_Shot.jpg).

![Order windows and the curved bench in Biological Sciences plaza](ring-kiosk.jpg)

![Brandywine dining hall below the two residence towers](ring-brandywine.jpg)

## Roof measurements

The [building results](ring-roofs.csv) compare v12 and v13. For each point, a downward ray measures the absolute height difference between the first surface it hits and the survey return. A miss uses the building base. Both runs use the same v13 wall outlines, excluding courtyards. The CSV also includes the area extending six meters beyond the original footprint to show the influence of neighboring buildings. For the kiosk, the 90th percentile in that larger area is still 8.20 m.

| Fixed footprint | Samples | Median difference (m) | 90th percentile (m) | Within 1 m |
| --- | ---: | ---: | ---: | ---: |
| Brandywine and towers | 29,782 | 0.280 → 0.040 | 20.020 → 0.150 | 67.57% → 91.30% |
| Biological Sciences Starbucks | 381 | 1.650 → 0.058 | 3.505 → 0.388 | 21.00% → 93.70% |
| Engineering Tower | 10,457 | 0.036 → 0.028 | 1.331 → 0.170 | 83.46% → 94.03% |
| Engineering Hall | 17,813 | 0.049 → 0.018 | 0.205 → 0.062 | 94.64% → 96.78% |
| Science Library | 26,599 | 0.058 → 0.030 | 0.357 → 0.166 | 91.91% → 93.82% |
| Natural Sciences II | 21,705 | 0.060 → 0.060 | 0.200 → 0.210 | 97.39% → 96.85% |

The same point clouds informed the models. These numbers describe how closely the roofs fit that data. They cannot establish accuracy for facades, interiors or statues. Survey dates, tree cover and equipment changes also affect the comparison. See [check_roofs.py](../scripts/check_roofs.py) for the method. For a repeat comparison, save one set of wall outlines with [registered_roofs.mjs](../scripts/registered_roofs.mjs) and use it for both runs.

Rendering and movement tests cover the [underpass](../tests/jaoBridge.test.mjs), [figures](../tests/jaoFigures.test.mjs), [gardens and paths](../tests/jaoGarden.test.mjs), [ramp](../tests/gatewayRamp.test.mjs), [kiosk](../tests/bioCafe.test.mjs) and [dining terraces](../tests/brandywineCourt.test.mjs).
