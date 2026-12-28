# From Ring Mall to Engineering and Humanities

This revision calibrated 22 building numbers and adjusted the paths around 417. The directory keeps the original building numbers. Both the rendering and the walkable area use the revised wall lines. Two examples show why the ground floor sometimes needs a separate outline.

- **304 · Information and Computer Science II** has roof wings about 51 m and 26 m long, meeting at 50°. At the center you can see sky through an octagonal steel frame. The colonnade below stays open. The south bays of the west wing follow photographs. The other windows and recessed doors are estimates. Aerial images show a roof renovation, so the point cloud cannot establish the exact rise of the new skylight.
- **611 · Humanities Gateway** has connected upper floors above arcades, entrances and open passages. The outer footprint encloses two light wells. The ground-floor walls turn around the openings. Continuous sunshades, recessed glass and raised lettering at the lecture hall entrance cast shadows of different widths throughout the day.

## Three approaches to campus

**Engineering** — In this [photo of the auditorium and Rockwell at 311](https://commons.wikimedia.org/wiki/File%3AMcDonnell_Douglas_Engineering_Auditorium_%26_Rockwell_Engineering_Center.jpg), the canopy and rear building occupy distinct volumes. The model separates the sloped roof, fascia, vertical daylight slots and two towers. At Engineering Gateway (321), the openings, ribbon windows and solar supports follow the roof positions. At 323, paving runs from the front door to the service yard. Timber steps, manhole covers and the loading bay follow the measured change in grade.

**Physical and Biological Sciences** — The [physics photo gallery](https://www.physics.uci.edu/~silverma/build.html) helped check the exteriors. At 401, the rotunda glass sits behind columns. At 402, the switchback stairs and lobby follow different axes. Building 403 spans several thresholds, while 404 has an open service yard outside its high roof. Paths fork between the entrance to 411 and [the round terrace at 417](417/READY.md). Buildings [413](https://classrooms.uci.edu/classrooms/pscb/) and [415](https://classrooms.uci.edu/classrooms/mstb/) each connect their entrances, covered paths and paving. Small windows and doors, lighting fixtures and wall colors at 404 remain estimates.

[Lecture hall 501](https://classrooms.uci.edu/classrooms/hslh/) has a hipped tile roof and an outer gallery. Building 502 changes its ground-floor height with the slope. At 503, the mechanical floor and stairs are separate. The court between 506 and 512 retains its low wings, corners and glazed entrance. The 24 bays of the rotunda at 517 have several rings of shades around the glass wall. [Photos of 519](https://classrooms.uci.edu/classrooms/bs3/) show bollards and green grilles in front of three openings at the lecture hall. Four steps at the east door, a short laboratory stair and planted strips meet the paving on the Ring Mall and library sides.

**Humanities** — The [plaza between 600 and 601](https://studentcenter.uci.edu/wp-content/uploads/2020/08/plaza-humanities-1024x670.jpg) has a bridge, galleries and terraces. The [classroom entrances at 601](https://classrooms.uci.edu/classrooms/hh/) and [curved wall at 610](https://classrooms.uci.edu/classrooms/hib/) follow separate axes. At 610, the curve changes direction near both wings. The north building across the stairs has its own outline and elevation.

## Checking roof elevations

Both comparisons pair the v10 (`55738f6`) and v11 meshes with the same [USGS 3DEP returns](https://rockyweb.usgs.gov/vdelivery/Datasets/Staged/Elevation/LPC/Projects/CA_CaliforniaGaps_B23/CA_CaliforniaGaps_2_B23/LAZ/) point by point. Each sample uses the first downward hit on the building mesh, falling back to the group’s base elevation for misses. Differences are absolute values in meters. P90 is the 90th percentile. The point cloud informed the models, so these numbers measure fit. They cannot verify window recesses, finish colors or the view from the path.

**Inside the calibrated walls** — Both versions use the v11 footprint and eave height. The selection excludes registered light wells and keeps first returns above the base plus 65% of building height, with enough nearby returns at similar elevations. This favors the main roof and can miss projecting canopies or low wings. The two buildings at 311 use separate source IDs. The north part of 610 has a separate row. Building 417 provides an unchanged roof for comparison.

|No.|Building|Samples|Median (m), old → new|P90 (m), old → new|Within 1 m, old → new|
|---|---|---:|---:|---:|---:|
|304|Information and Computer Science 2|6,467|4.980 → 0.026|5.100 → 0.100|0.05 → 97.80%|
|311 auditorium|McDonnell-Douglas Engineering Auditorium|1,961|0.770 → 0.022|8.312 → 0.070|63.79 → 97.81%|
|311|Rockwell Engineering Center|2,328|1.515 → 0.032|1.780 → 0.163|46.01 → 95.06%|
|321|Engineering Gateway|31,309|0.970 → 0.027|4.800 → 0.182|50.92 → 96.19%|
|323|Engineering Laboratory Facility|18,128|0.320 → 0.017|7.808 → 0.055|85.49 → 99.42%|
|401|Frederick Reines Hall|17,649|0.206 → 0.054|3.693 → 0.180|76.03 → 96.10%|
|402|Natural Sciences II|21,701|0.640 → 0.060|4.590 → 0.200|55.70 → 97.39%|
|403|Parkview Classroom Building|4,639|3.530 → 0.014|6.127 → 0.046|0.13 → 98.34%|
|404|Physical Sciences High Bay|5,362|0.120 → 0.015|0.300 → 0.051|97.13 → 99.72%|
|411|Physical Sciences Lecture Hall|5,893|0.130 → 0.018|3.400 → 0.062|59.95 → 98.59%|
|413|Physical Sciences Classroom Building|3,350|1.720 → 0.026|1.880 → 0.100|26.45 → 97.91%|
|415|Multipurpose Science and Technology Building|33,656|0.790 → 0.024|1.000 → 0.166|90.41 → 97.83%|
|417|Croul Hall|11,505|0.040 → 0.040|0.186 → 0.186|94.32 → 94.32%|
|501|Howard Schneiderman Lecture Hall|7,464|0.650 → 0.015|1.530 → 0.046|73.02 → 99.13%|
|502|Steinhaus Hall|15,366|1.020 → 0.021|3.730 → 0.151|49.20 → 94.61%|
|503|McGaugh Hall|25,053|0.480 → 0.050|5.050 → 0.160|60.89 → 95.83%|
|506|Qureshey Research Laboratory|4,730|0.924 → 0.020|5.390 → 0.056|52.79 → 99.11%|
|512|Bonney Research Laboratory|12,123|1.350 → 0.043|3.649 → 0.160|13.11 → 93.62%|
|517|Natural Sciences I|20,694|3.270 → 0.030|4.155 → 0.138|35.62 → 94.64%|
|519|Biological Sciences III|25,718|0.360 → 0.033|3.325 → 0.190|72.04 → 96.20%|
|600|Murray Krieger Hall|11,300|0.660 → 0.020|9.813 → 0.083|65.58 → 96.26%|
|601|Humanities Hall|21,515|0.300 → 0.022|0.793 → 0.092|90.78 → 98.08%|
|610|Humanities Instructional Building|16,883|0.170 → 0.025|3.353 → 0.125|75.24 → 97.15%|
|610 north|Humanities Instructional Building, north|4,547|0.090 → 0.050|0.340 → 0.150|92.35 → 100.00%|
|611|Humanities Gateway|24,879|0.080 → 0.040|3.710 → 0.150|70.73 → 97.56%|

**Original map plus six meters** — The [earlier method](../scripts/check_roofs.py) is sensitive to shifts in building position and also samples nearby roofs and tree crowns. For 304, the original base elevation of 7.88 m and building height of 12 m produced a cutoff of 15.68 m. Both main wings are about 14.8 m high, so the 1,170 samples below miss those roofs. Some high returns near 403, 404 and 512 also fall outside the measured walls. The tables use different samples, which limits direct comparisons of the percentages.

|No.|Building|Samples|Median (m), old → new|P90 (m), old → new|Within 1 m, old → new|
|---|---|---:|---:|---:|---:|
|304|Information and Computer Science 2|1,170|8.740 → 8.630|11.921 → 12.001|0.34 → 18.03%|
|311 auditorium|McDonnell-Douglas Engineering Auditorium|3,444|1.420 → 0.026|8.610 → 5.310|38.79 → 86.73%|
|311|Rockwell Engineering Center|2,587|1.620 → 0.037|2.663 → 0.256|41.86 → 91.92%|
|321|Engineering Gateway|32,659|1.030 → 0.028|4.820 → 0.401|48.85 → 92.87%|
|323|Engineering Laboratory Facility|17,969|0.320 → 0.017|2.013 → 0.059|86.70 → 98.12%|
|401|Frederick Reines Hall|17,973|0.210 → 0.060|3.763 → 0.200|75.01 → 94.91%|
|402|Natural Sciences II|23,049|0.650 → 0.060|4.590 → 0.200|57.36 → 96.85%|
|403|Parkview Classroom Building|1,039|6.230 → 0.106|13.102 → 13.034|28.20 → 64.29%|
|404|Physical Sciences High Bay|6,268|0.160 → 0.018|8.666 → 7.683|84.40 → 87.86%|
|411|Physical Sciences Lecture Hall|6,115|0.140 → 0.019|3.460 → 0.081|58.02 → 96.11%|
|413|Physical Sciences Classroom Building|3,581|1.740 → 0.030|1.930 → 0.146|24.80 → 93.52%|
|415|Multipurpose Science and Technology Building|34,808|0.790 → 0.025|1.030 → 0.246|88.35 → 95.06%|
|417|Croul Hall|13,048|0.037 → 0.037|0.205 → 0.205|94.11 → 94.11%|
|501|Howard Schneiderman Lecture Hall|8,092|0.700 → 0.017|1.860 → 0.116|67.46 → 91.71%|
|502|Steinhaus Hall|16,358|1.080 → 0.022|3.750 → 1.110|46.27 → 89.52%|
|503|McGaugh Hall|25,515|0.480 → 0.050|5.060 → 0.166|59.93 → 95.47%|
|506|Qureshey Research Laboratory|5,124|1.040 → 0.023|9.090 → 7.437|48.73 → 89.52%|
|512|Bonney Research Laboratory|14,988|1.370 → 0.064|10.190 → 10.200|14.30 → 70.12%|
|517|Natural Sciences I|20,712|3.250 → 0.030|4.124 → 0.150|35.68 → 94.17%|
|519|Biological Sciences III|27,034|0.372 → 0.032|4.680 → 0.190|68.68 → 95.91%|
|600|Murray Krieger Hall|12,078|0.730 → 0.022|15.400 → 0.269|61.36 → 90.59%|
|601|Humanities Hall|21,952|0.310 → 0.023|1.295 → 0.108|88.97 → 96.67%|
|610|Humanities Instructional Building|18,806|0.200 → 0.030|14.490 → 2.952|68.26 → 88.78%|
|610 north|Humanities Instructional Building, north|6,024|0.130 → 0.070|8.887 → 8.850|72.28 → 79.93%|
|611|Humanities Gateway|25,348|0.080 → 0.040|3.730 → 0.170|69.77 → 96.81%|

## Reproducing the comparison

Prepare and index the point clouds following the [data notes](data.md). Export each scene using the corresponding version of the code. Run these commands from the v11 project root with `OLD_SCENE` pointing at the v10 export. Export the fixed outlines once.

```sh
export BAKE_DIR="$(mktemp -d)"
EXPORT_SCENE=1 node scripts/skylight.mjs
node scripts/registered_roofs.mjs > "$BAKE_DIR/outlines.json"
set -- 304 158053286 311 321 323 401 402 403 404 411 413 415 417 501 502 503 506 512 517 519 600 601 610 157979896 611
for scene in "$OLD_SCENE" "$BAKE_DIR"; do
  python scripts/check_roofs.py "$scene" "$@"
  python scripts/check_roofs.py "$scene" "$@" --outlines "$BAKE_DIR/outlines.json"
done
```
