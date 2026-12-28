# Campus map and source data

[Project overview](../README.md) · [Campus directory](directory.md) · [Full credits](../public/credits.txt)

## Coverage

The local coordinate origin is `33.64593, −117.84274` near Aldrich Park. The map spans about 3.07 km east to west and 2.30 km north to south. It covers Ring Road, the schools and the Student Center, extending east to the residence halls and ARC and north to University Center. The playable area ends just inside the terrain mesh to keep players from falling off its edges.

| File | Contents |
| --- | --- |
| `public/data/campus.json` | 1,804 building outlines, 4,464 road and path segments, 1,213 surface areas, 17,332 canopy records, 110 bench locations and shuttle data for the campus and nearby areas |
| `public/data/contours.bin` | 3,073 × 2,305 elevations at 1 m spacing, with 2D differences in centimeters and DEFLATE compression by byte plane |
| `public/data/relief.bin` | Compatibility grid of 769 × 577 elevations at 4 m spacing. Little-endian signed 16-bit integers in centimeters relative to 24 m above NAVD88 |
| `public/data/horizon.bin` | 601 × 601 distant elevations at 100 m spacing, in little-endian signed 16-bit meters |
| `public/data/aerial.webp` | 4096 × 3072 aerial color grid at 0.75 m spacing, aligned with elevation data |
| `public/data/meadow.webp` | Understory and lawn shading. The upper half covers a 384 m square at the center of the park and the lower half covers a 1,920 m square |
| `public/data/basepaths.webp` · `subsoil.webp` | Distant paving and close-up ground. The latter stores grass coverage in the alpha channel so the renderer can recover concrete and lawn colors separately. After changing plots, shade or grass encoding, run `node scripts/bake.mjs` to rebuild both maps. |
| `public/data/skylight-*.bin` | 4096 × 4096 sky visibility, 2048 × 2048 directional sky coefficients and two diffuse bounces, reflection coefficients for eight sun directions, tile indices and sample coordinates |
| `public/data/union.webp` · `bear.webp` | Designs for two outdoor flags |
| `public/data/portraits.bin` · `portraits.webp` | Compressed geometry and textures for six pedestrian heads |
| `src/content/stops.json` | English descriptions, entrances, sources and search aliases for 61 passport stops |
| `src/content/stars.json` · `public/data/moon.webp` | Celestial coordinates, magnitudes and color indices of 2,370 bright stars, plus a lunar color map |
| `src/content/waves.json` | Three historical events, each with 40 seconds of three-component waveforms, timing and scale |

Coordinates are in meters, with `x` east, `z` south and `y` up. The approximate local projection uses `x = (lon + 117.84274) × 92767` and `z = (33.64593 − lat) × 110917`. The ground grid starts at `(−1280, −1152)` and runs east within each row and south from row to row. Each building stores a flattened outline in `p`, courtyard cutouts in `holes`, processed height in `h`, ground reference in `base` and building number in `c`. Campus building numbers can differ from street addresses.

### Footprints, roads and stops

- Building footprints, the path network, surface areas and some amenities come from © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). [fetch.py](../scripts/fetch.py) defines the five query areas. The derived campus database is available under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) through Settings → About or directly as [campus.json](../public/data/campus.json).
- Names, abbreviations and building numbers follow the [UCI campus map](https://map.uci.edu/) and [map PDF](https://ce.uci.edu/uci/media/Documents/campus-map.pdf). Each passport stop in the [directory](directory.md) links to a source. Entrance coordinates undergo in-game collision checks.
- The bus draws on the [Anteater Express M Line map](https://shuttle.uci.edu/wp-content/uploads/2025/10/all-routes.pdf#page=9). The map displays 20 stops, 11 on the simulated loop. Puerta del Sol South is approximate. The build connects segments along directed roads. Buses follow smooth curves and slow before turns. Routes, lanes, stops, speeds and dispatch are simulated. For actual service see [Anteater Express](https://shuttle.uci.edu/).
- Walking directions use A* on a 1.6 m grid, favoring paths and avoiding buildings, water and bridge railings. Immersive walking adds local checks for tree trunks, lamps, benches, rails and changes in grade. The game includes overpasses, stairs and slopes. Routing lacks live construction, access restrictions and accessibility information.

### Terrain and appearance

The [USGS 3DEP](https://www.usgs.gov/3d-elevation-program) project `CA_CaliforniaGaps_B23` provides elevations and [lidar points](https://registry.opendata.aws/usgs-lidar/). A script crops the campus from the 1 m DEM `USGS_1M_11_x42y373_CA_CaliforniaGaps_B23`, removes isolated spikes and saves both a 1 m grid and a 4 m compatibility grid. Local interpolation keeps the road under a West Peltason footbridge at street level. The bridge deck is modeled separately.

Twelve LAZ tiles support canopy and roof estimates. Points inside building footprints inset by 0.8 m provide roof heights relative to ground elevation. Of the footprints, 1,755 use point cloud heights and the rest use floor counts, map tags or manual estimates. Selected buildings have custom models at close range and reduced detail at a distance. Facades, windows, floors, rooftop equipment and entrances contain simplifications.

The distant terrain uses Terrarium tiles from [AWS Terrain Tiles](https://registry.opendata.aws/terrain-tiles/), resampled at 100 m spacing. See the [Mapzen sources](https://github.com/tilezen/joerd/blob/master/docs/attribution.md). Tree locations combine map data, local peaks in the point cloud and procedural additions. Species, flowers, pedestrians, sound, weather and room contents are simulations. The 18 enterable locations use 13 illustrative interior types with approximate layouts.

### Close views and photo references

`scripts/aerial.py` resamples the May 6, 2024 [USDA NAIP](https://planetarycomputer.microsoft.com/dataset/naip) [60 cm imagery](https://naipeuwest.blob.core.windows.net/naip/v002/ca/2024/ca_060cm_2024/33117/m_3311718_sw_11_060_20240506.tif). Roofs, greenery and terrain sample local colors during shading. At close range, the renderer draws paths with separate edges, joints and materials. The imagery provides an overhead view only.

`scripts/details.py` extracts 713 groups of rooftop projections on 214 buildings from the surface elevation grid and aerial imagery. It also estimates long and short axes and orientation for some tree crowns. Different capture dates for terrain, imagery, maps and photos can affect crown sizes, equipment identification and building details.

The [Student Center notes](student-center.md) cover floor plans for 113, terrace layouts and measurements of the equipment level and bridge. Ground control points in City of Irvine [2024](https://gis.cityofirvine.org/arcgis/rest/services/Aerial/Aerial_2024/ImageServer), [2025](https://gis.cityofirvine.org/arcgis/rest/services/Aerial/Aerial_2025/ImageServer) and [2026](https://gis.cityofirvine.org/arcgis/rest/services/Aerial/Aerial_2026/ImageServer) imagery help locate features. Aerial images show boundaries and vegetation. Facades are hand-modeled from ground photos and visible returns. Some trees near the west courtyard, bookstore entrance and café moved or were added, bringing the loaded scene to 17,375 tree records. The file count excludes shrubs, flower beds and custom courtyard trees.

The [Croul Hall, Cross-Cultural Center and Student Services notes](campus-entrances.md) document entrance photographs, site data, calibration and before-and-after errors. Reference photographs guide component identification, size and orientation. All comparison images show the project’s 3D scene.

The [Ring Mall underpass and plaza notes](ring-mall.md) cover both walking levels, sculpture identities and locations, two stairways, the Gateway ramp and dining entrances. The tables use the same roof returns for two versions and report results inside fixed wall outlines and around the original footprints separately.

### Aldrich Park and trees

`scripts/park-survey.json` stores fitted centerlines and widths for 19 stretches of the Inner Ring and park paths. During rebuilds, `park.py` matches segments by their endpoints and adjusts adjoining trails. Rendering, routing and collisions share the geometry. Benches, flowers and shrubs along paths have separate close-up models.

`scripts/forest.py` matches lidar crowns locally with [WCA’s UC Irvine tree inventory](https://services2.arcgis.com/zzN1kKcv4jyJtkCg/arcgis/rest/services/WCA_UCIrvine_TreeInv_072623/FeatureServer/0). Imagery, crown spread, height and trunk estimates inform 22 shape groups. `growth.py` and `crowns.py` encode distribution and crown profiles for procedural branches and leaves. The 17,332 records span the full game area, including nearby streets and neighborhoods. They cannot establish a campus tree count or individual species.

`scripts/understory.py` estimates variations under trees from near-ground return intensity and the red and near-infrared bands of aerial imagery. Within lawns, the shader blends bare soil, litter and grass. The same local value controls blade length. Occlusion and scanning angle affect return intensity. Color, moisture and bloom periods are visual approximations.

### Buildings and reference photographs

The [UCI plaza plan](https://studentcenter.uci.edu/events/venue-information/outdoor-plazas/), [Ring Mall materials](https://studentcenter.uci.edu/events/venue-information/ring-mall/), [campus design documents](https://planningandsustainability.uci.edu/physical/pdf/UCI-Physical-Design-Framework.pdf), [Langson Library](https://evanescentlight.com/UCI/LangsonLibrary.html) and [Physical Sciences photographs](https://evanescentlight.com/UCI/Physical%20Sciences.html) inform plaza shapes, building outlines, column spacing and paving. Steps and terraces share elevations with their walkable surfaces. Weather, sky and lighting are simulated. Sky and surface resources come from [Poly Haven](https://polyhaven.com/license) and [ambientCG](https://docs.ambientcg.com/license/). Pedestrian faces use [MakeHuman core assets](https://static.makehumancommunity.org/about/license.html). The application generates clothing, gaits and campus characters.

The [UCI Admissions virtual tour](https://tour.admissions.uci.edu/uci/home/) opens on demand in a separate panel. `src/content/panoramas.ts` associates 44 selectable tour links with nearby 3D areas. Station cameras can differ from the simulated views. The original service provides the imagery and narration. The offline package omits the UCI player’s content.

### From the flagpoles to University Center

[Aldrich Hall](https://www.dfa.uci.edu/aldrich-hall/about/index.php) uses [campus photographs](https://evanescentlight.com/UCI/Aldrich%20Hall_Langston%20Library.html) and point cloud data for its massing, clock and elevated walkways. The [plaza plan](https://studentcenter.uci.edu/wp-content/uploads/2025/09/Ring-Mall-Flag-Poles.pdf) locates the flagpoles. The California flag uses a [public-domain vector](https://commons.wikimedia.org/wiki/File:Flag_of_California.svg). Delivery robots approximate [published dimensions](https://collection.sciencemuseumgroup.org.uk/objects/co8697500/starship-technologies-self-driving-delivery-robot) with simulated routes and yielding behavior. The rose garden bronze is a simplified interpretation of [Form No. 2](https://brianpellar.com/form-no-2-gallery). The theater entrance, curtain wall and plaza follow [city records](https://irvine.granicus.com/MetaViewer.php?event_id=2755&meta_id=179728&view_id=#page=44). Furnishings visible through the doors are estimates.

The [Watson Bridge](https://newuniversity.org/2025/07/21/building-history-forty-years-of-uc-irvines-watson-bridge/) deck, switchback stairs and spiral ramp follow lidar fits checked against [bridge approach photographs](https://www.physics.uci.edu/~silverma/build/bridgeouter.jpg). Both ends connect to ground paths. Multiple levels can share a horizontal position, so picking and walking distinguish the lower road, bridge and ramp. The opposite office tower and stores use [tower information](https://orionpropertypartners.com/content/uploads/2015/09/University-Tower-Brochure3.pdf) and a [shopping center plan](https://assets.ctfassets.net/l16b5usqno44/umb-media-18825/1b0f3155b68e61da0b86be23bb7c2e7d/SitePlan_6100_UniversityCenter.pdf). Storefronts, signage and paving are simplified.

### Lighting

The clock follows `America/Los_Angeles` with daylight saving time. The default date is May 6, 2026. [Astronomy Engine](https://github.com/cosinekitty/astronomy) calculates sun and moon positions, phase, sunrise and sunset for the campus. Horizon times exclude local obstructions. The night sky uses the [HEASARC Bright Star Catalog](https://heasarc.gsfc.nasa.gov/W3Browse/star-catalog/bsc5p.html) and the lunar surface uses LROC color imagery from the [NASA CGI Moon Kit](https://svs.gsfc.nasa.gov/4720/). Star brightness, clouds, rain and puddles use artistic adjustments.

Embree precomputes diffuse skylight for fixed buildings and plazas. Each surface receives samples by physical size, with occlusion tests over the hemisphere facing its normal. The ground has a separate 1,024 × 1,024 m region. At runtime the renderer validates data against meshes and adds direct sunlight, tree shadows and nearby screen-space occlusion. Up to three visible glass planes use clipped mirror cameras to redraw the scene. Other panes use approximate environment reflections. Tiled photos retain the same mirrors and projections across tiles.

Integration accounts for azimuth, elevation and sky brightness near the horizon. `python scripts/project_sky.py` recomputes six sets of RGB coefficients from the included daylight and dusk panoramas. Four integrated components use signed four-bit values in the `UCI7` lighting format. The renderer interpolates by solar altitude and cloud cover, distinguishing walls, overhangs and window recesses facing different parts of the sky. A separate shadow map handles hard sunlight shadows.

The first diffuse bounce preserves the lit surface color and sun direction. A second sampling sequence traces back to previously evaluated surfaces to add reflected light. Surfaces without coordinates, back faces and vegetation contribute no second bounce. Path length through canopy ellipsoids approximates leaf occlusion and transmission. Exposure follows center-weighted log luminance and highlights. These real-time approximations are unsuitable for architectural daylight analysis.

### Historical seismic traces

Replays use [SCEDC](https://doi.org/10.7909/C3WD3xH1) archives of [Southern California Seismic Network](https://doi.org/10.7914/SN/CI) channels HNE, HNN and HNZ at station CI.STG. USGS supplies the event metadata.

| Event | Data |
| --- | --- |
| [2008 Chino Hills](https://earthquake.usgs.gov/earthquakes/eventpage/ci14383980) | [SCEDC event archive](https://scedc-pds.s3.amazonaws.com/event_waveforms/2008/2008_211/14383980.ms) |
| [2014 Brea / La Habra](https://earthquake.usgs.gov/earthquakes/eventpage/ci15481673) | [SCEDC FDSN](https://service.scedc.caltech.edu/fdsnws/dataselect/1/) |
| [2019 Ridgecrest](https://earthquake.usgs.gov/earthquakes/eventpage/ci38457511) | [SCEDC FDSN](https://service.scedc.caltech.edu/fdsnws/dataselect/1/) |

Processing applies the channel sensitivities at the time of recording, a fourth-order 0.28–8 Hz Butterworth bandpass with forward and reverse zero-phase filtering and downsampling from 100 Hz to 25 Hz. It keeps 40 seconds around the strongest motion and normalizes each event to its own peak. The processing omits full instrument response correction. On-screen motion cannot establish building safety or actual campus shaking. The application provides no live monitoring or warnings.

## Optional data rebuild

Development, builds and gameplay use the supplied files. Run these commands only when refreshing the source map. Back up the existing data first. Use Python 3.11 or newer and `curl`, with ample storage for raw files and intermediate point cloud data. Set `UCI_DATA_CACHE` to an absolute directory on that disk or use the default project `.cache/`. Run all commands from the repository root.

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r scripts/requirements.txt
python scripts/fetch.py
python scripts/campus.py
python scripts/aerial.py
python scripts/details.py
python scripts/crowns.py
python scripts/forest.py
python scripts/understory.py
python scripts/horizon.py
python scripts/night.py
npx playwright install chromium
node scripts/bake.mjs
SKY_RAYS=144 BOUNCE_RAYS=192 SECONDARY_RAYS=72 SOLAR_SAMPLES=72 node scripts/skylight.mjs
node scripts/directory.mjs
npm test
```

The bake splits a single compressed stream into files of at most 16 MiB named `public/data/skylight-<digest>-<part>.bin`. Development and web builds check the digest and sequence of the full data. The browser loads parts in parallel and feeds them in order to one decoder. The offline HTML embeds the same parts. After a build, `node tests/daylightBuild.mjs` compares each part with the source byte for byte and checks the count of lighting batches loaded in the scene.

Run `npm ci` before any Node commands. `bake.mjs` and the preview scripts need ImageMagick’s `convert` with WebP support. Run `node scripts/bake.mjs` after changes to streets, trees, plots or `src/world/paint.ts`. Run `node scripts/skylight.mjs` after changing fixed building or plaza meshes. Defaults per sample are 64 sky visibility rays, 96 indirect rays, 48 reflection samples per sun direction and up to 72 additional second-bounce rays. Release settings use 144, 192, 72 and 72 respectively. Set `SKY_JOBS` to limit processes and `SKY_CACHE` for a resumable cache. Raw data and previews can use `UCI_DATA_CACHE`. See [building checks](architecture.md) for coordinates, measurements and methods. `node scripts/flags.mjs <california-flag.svg>` generates flag textures. After close-up changes, run `node scripts/views.mjs` to recapture all views or `node scripts/views.mjs langson infinity` to select scenes. `python scripts/nursery.py` downloads and processes bark and leaf materials, then `node scripts/foliage.mjs` builds the leaf atlas. The optional `python scripts/portraits.py` rebuilds pedestrian heads from CC0 assets. These resources ship with the source.

The cache includes raw data and derived point cloud grids. When rebuilding changed tiles, use a fresh working directory or update the matching grid cache. `campus.py` calls `terrain.py` and `shuttle.py`. As OSM changes, a refresh may change IDs, buildings and road connectivity. For stop or building number mismatches, check mappings in `scripts/campus.py`, `scripts/shuttle.py` and `src/content/`, then rerun the tests.

Updating the historical waveforms separately requires ObsPy.

```bash
python -m pip install 'obspy>=1.4'
python scripts/seismograms.py
npm test
```

The built 3D scene, map and sound assets run locally. Music and two ambience tracks were generated for this project. [Credits and licenses](../public/credits.txt) for Astronomy Engine, Three.js, Lucide and Manrope are included.
