"""Estimate major rooftop returns and crown spans from the local surveys.

Run after campus.py and aerial.py. The one-metre point cloud cannot identify
mechanical systems or species. These are bounded geometry estimates, and each
component must fit inside its source footprint.
"""

import json
from pathlib import Path
import numpy as np
from scipy import ndimage as ndi
import shapely as sh
from shapely.geometry import Polygon
from shapely import affinity
from rasterio.features import rasterize
from affine import Affine
import rasterio
from terrain import LEFT, TOP, WIDTH, DEPTH, OUT, surface, ground
from aerial import CELL

CAMPUS = OUT / "campus.json"


def roof_returns(b, polygon, dsm, survey):
    x, z = b["x"], b["z"]
    if b["source"] != "lidar" or polygon.area < 100 or b["style"] == "residence":
        return
    top = b["base"] + b["h"]
    p = polygon.buffer(-0.8)
    if p.is_empty:
        return
    x0, z0, x1, z1 = p.bounds
    gx, gz = np.meshgrid(
        np.arange(max(LEFT, int(x0) - 2), min(int(x1) + 3, LEFT + WIDTH)),
        np.arange(max(TOP, int(z0) - 2), min(int(z1) + 3, TOP + DEPTH)),
    )
    valid = sh.contains_xy(p, gx, gz)
    values = dsm[gz - TOP, gx - LEFT] - top
    rgb = survey[
        :,
        np.floor((gz - TOP) / CELL).astype(int),
        np.floor((gx - LEFT) / CELL).astype(int),
    ].astype(float)
    red, green, blue = rgb
    foliage = (green > red + 7) & (green > blue + 8)
    solar = (
        (blue > red + 7)
        & (blue > green + 2)
        & (blue < 148)
        & (red < 101)
        & (green > 37)
    )
    raised = valid & ~foliage & (values > 0.48) & (values < 9.5)
    panels = valid & solar & (values > -0.75) & (values < 2.8)
    output = []
    for mode, mask in [(2, panels), (0, raised)]:
        mask = ndi.binary_closing(mask, np.ones((2, 2)))
        labeled, n = ndi.label(mask)
        for idx, sl in enumerate(ndi.find_objects(labeled)):
            component = labeled[sl] == idx + 1
            area = np.count_nonzero(component)
            if area < (21 if mode else 4) or area > polygon.area * 0.62:
                continue
            roof = values[sl][component]
            if np.std(roof) > 1.98 or (mode and np.std(roof) > 0.64):
                continue
            xx, zz = gx[sl][component], gz[sl][component]
            # Fit each group by its oriented bearings, including the support
            # of each return on the one-metre grid.
            rect = sh.minimum_rotated_rectangle(
                sh.multipoints(np.stack([xx, zz], axis=-1))
            )
            if rect.geom_type != "Polygon":
                continue
            if area < 0.46 * rect.area or (mode and area < 0.68 * rect.area):
                continue
            pts = np.array(rect.exterior.coords)
            sides = np.diff(pts, axis=0)
            dims = np.linalg.norm(sides, axis=1)
            choice = int(dims.argmax())
            angle = np.arctan2(*sides[choice][::-1]) % np.pi
            cx, cz = rect.centroid.x, rect.centroid.y
            height = np.clip(float(np.percentile(roof, 61)), 0.3 if mode else 0.51, 6.5)
            w, d = float(dims.max() + 0.74), float(dims.min() + 0.74)
            if d < 1.2 or w > 70:
                continue
            kind = 2 if mode else int(area > 39 or height > 2.35 or w > 10)
            if kind == 2 and (w < 6.0 or d < 2.3):
                continue
            if kind == 1 and (height < 1 or d < 2):
                kind = 0
            if kind == 0 and (w > 12 or d > 8):
                continue
            # Omit features likely to be trees growing over the edge.
            if np.mean(foliage[sl][component]) > 0.23:
                continue
            for scale in [1.0, 0.9, 0.8, 0.66]:
                shape = affinity.rotate(
                    sh.box(
                        cx - w * scale / 2,
                        cz - d * scale / 2,
                        cx + w * scale / 2,
                        cz + d * scale / 2,
                    ),
                    angle,
                    use_radians=True,
                )
                if not polygon.contains(shape):
                    continue
                if any(
                    j[0].intersection(shape).area > shape.area * 0.2 for j in output
                ):
                    continue
                output.append(
                    (
                        shape,
                        [
                            round(cx, 2),
                            round(cz, 2),
                            round(w * scale, 2),
                            round(d * scale, 2),
                            round(float(angle), 4),
                            round(float(height), 2),
                            kind,
                        ],
                    )
                )
                break
    if output:
        cap = 20 if x * x + z * z < 700 * 700 else 9
        return [v for _, v in sorted(output, key=lambda i: -i[0].area)[:cap]]


def crowns(data, shapes, heights):
    # Use regularly spaced rays through the height field, excluding roofs.
    valid = rasterize(
        shapes,
        out_shape=heights.shape,
        transform=Affine(1, 0, LEFT - 0.5, 0, 1, TOP - 0.5),
        dtype="uint8",
    )
    heights[valid.astype(bool)] = 0
    peaks = ndi.gaussian_filter(ndi.maximum_filter(heights, 2), 0.79)
    bearings = np.arange(24) * np.pi / 12
    radius = np.arange(1, 15)[None, :]
    dr = np.cos(bearings)[:, None] * radius
    ds = np.sin(bearings)[:, None] * radius
    trees = []
    for t in data["trees"]:
        x, z, h, kind = t[:4]
        u, v = 0.5988 * x - 0.8009 * z, 0.8009 * x + 0.5988 * z - 1.5
        if (150 < u < 232 and abs(v) < 14.8) or (233 <= u < 296 and abs(v) < 24.0):
            continue
        if x * x + z * z > 710**2 or kind == "palm":
            trees.append(t[:4])
            continue
        sel = peaks[
            np.rint(z + ds - TOP).astype(int), np.rint(x + dr - LEFT).astype(int)
        ]
        above = sel > max(2.74, h * 0.385)
        lengths = np.cumprod(above.astype(int), axis=1).sum(axis=1)
        if np.median(lengths) < 1.45:
            trees.append(t[:4])
            continue
        widths = lengths[:12] + lengths[12:] + 1
        model = 0.68 * h if kind == "gum" else 0.62 * h if kind == "pine" else 1.05 * h
        diam = np.clip(widths * 0.78, 0.64 * model, 1.39 * model)
        dx = np.mean(diam * np.cos(bearings[:12] * 2))
        dz = np.mean(diam * np.sin(bearings[:12] * 2))
        a = np.arctan2(dz, dx) * 0.5
        average = float(np.mean(diam) * 0.68 + model * 0.32)
        deviation = float(np.hypot(dx, dz) * 1.51)
        trees.append(
            [
                x,
                z,
                h,
                kind,
                round(average + deviation, 2),
                round(average - deviation, 2),
                round(float(a), 3),
            ]
        )

    # 2026 Student Center event plans and return peaks, in promenade coordinates.
    def add(u, v, h, kind, w):
        trees.append(
            [
                round(0.5988 * u + 0.8009 * (v + 1.5), 2),
                round(-0.8009 * u + 0.5988 * (v + 1.5), 2),
                h,
                kind,
                w,
                round(0.94 * w, 2),
                round(0.28 * u + 0.7 * v, 2),
            ]
        )

    for v in [-11.3, 11.3]:
        add(181.1, v, 9.88, "pine", 13.94)
    for row, u in enumerate([198, 204, 210, 216]):
        for j, v in enumerate([-10.8, -4.7, 4.7, 10.8]):
            if j == 3 and row in (1, 2):
                continue
            add(
                u,
                v,
                round(7.82 + 0.93 * np.cos((u + v) * 0.7), 1),
                "oak",
                round(7.42 + 0.65 * np.sin(u + v), 1),
            )
    for u in [249, 267]:
        for i, v in enumerate([-18, -6.5, 8, 20.5]):
            add(u, v, 10 + 0.39 * i, "oak", 10.7)

    def near_physics(t):
        x, z = t[:2]
        u, v = 0.487 * (x + 77.88) - 0.873 * (z - 142.32), 0.873 * (
            x + 77.88
        ) + 0.487 * (z - 142.32)
        # Keep repeated runs deterministic. The last entry is off the
        # normal planting strip, by the foot of the stairs.
        return (-71.5 < u < -17 and -6 < v < 16) or (
            abs(u + 15.1) < 0.04 and abs(v - 10.3) < 0.04
        )

    trees = [t for t in trees if not near_physics(t)]
    for n, u in enumerate([-35.1, -45.6, -56.2, -66.65, -24.2, -15.1]):
        v = 9.03 if n < 4 else 10.3
        height = [11.71, 10.76, 11.63, 10.95, 14.86, 16.65][n]
        trees.append(
            [
                round(-77.88 + 0.487 * u + 0.873 * v, 2),
                round(142.32 - 0.873 * u + 0.487 * v, 2),
                height,
                "oak",
                11.84 if n < 4 else 13.28,
                11.6,
                round(n * 1.378, 2),
            ]
        )
    data["trees"] = trees


def surveyed_edges(data):
    # 4199 Campus Dr. The map polygon alternates between two wings. The
    # elevated returns resolve a single rectangular offset office slab.
    tower = next(b for b in data["buildings"] if b["id"] == 35598814)
    t = -0.48555

    def local(u, v):
        return [
            round(414.33 + u * np.cos(t) - v * np.sin(t), 3),
            round(-537.46 + u * np.sin(t) + v * np.cos(t), 3),
        ]

    tower.update(
        x=414.33,
        z=-537.46,
        h=44.82,
        levels=10,
        p=sum(
            [
                local(a, b)
                for a, b in [
                    (-15.445, -26.105),
                    (15.445, -26.105),
                    (15.445, 26.105),
                    (-15.445, 26.105),
                ]
            ],
            [],
        ),
    )
    tower.pop("rooftop", None)

    # Protect the open centre of the bridge and the clear width of the ramp.
    # Two crowns previously combined the deck returns with foliage.
    a = np.arctan2(-0.8009, 0.5988)
    for j, (x, z, *_) in enumerate(data["trees"]):
        u, v = np.cos(a) * x + np.sin(a) * z, -np.sin(a) * x + np.cos(a) * z - 1.5

        def tree(u, v, h, kind, w, d, angle):
            return [
                round(np.cos(a) * u - np.sin(a) * (v + 1.5), 3),
                round(np.sin(a) * u + np.cos(a) * (v + 1.5), 3),
                h,
                kind,
                w,
                d,
                angle,
            ]

        if 482.4 < u < 485.4 and 11.1 < v < 14.2:
            data["trees"][j] = tree(484.672, 13.405, 13.58, "oak", 8.75, 8.42, 0.11)
        if 485.7 < u < 488 and -6.83 < v < -2.95:
            data["trees"][j] = tree(486.571, -5.873, 7.74, "oak", 6.11, 5.51, 1.29)
        if 482.1 < u < 484.7 and 25.36 < v < 27.33:
            data["trees"][j] = tree(482.827, 26.501, 9.17, "oak", 6.27, 5.65, 1.136)


def run(path=CAMPUS):
    data = json.loads(Path(path).read_text())
    tops = surface()
    terrain = ground()
    with rasterio.open(OUT / "aerial.webp") as f:
        survey = f.read()
    shapes = []
    for b in data["buildings"]:
        shape = Polygon(
            np.reshape(b["p"], (-1, 2)), [np.reshape(h, (-1, 2)) for h in b["holes"]]
        ).buffer(0)
        shapes.append(shape)
        features = roof_returns(b, shape, tops, survey)
        b.pop("rooftop", None)
        if features:
            b["rooftop"] = features
    crowns(data, shapes, np.clip(tops - terrain, 0, 38))
    surveyed_edges(data)
    print("Crown measurements", sum(len(t) > 4 for t in data["trees"]))
    print("Buildings with equipment", sum("rooftop" in b for b in data["buildings"]))
    print("Rooftop groups", sum(len(b.get("rooftop", [])) for b in data["buildings"]))
    CAMPUS.write_text(
        json.dumps(data, ensure_ascii=False, separators=(",", ":")) + "\n"
    )


if __name__ == "__main__":
    run()
