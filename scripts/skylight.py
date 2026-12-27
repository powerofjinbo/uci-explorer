"""Occlusion of diffuse skylight by the physical campus geometry.

The first 1024 x 1024 texels hold the ground survey at one metre spacing.
The rest of the atlas stores independently filtered surface patches, including
soffits and window returns that are lost in a height-field approach.

Run via node scripts/skylight.mjs. Requires numpy and embreex (Embree 4).
"""

from pathlib import Path
from time import monotonic
import json, sys, os, zlib, struct
from ray_batches import trace_batches, fingerprint
from lightcharts import charts, assign, inner_coordinates
import numpy as np
from embreex import rtcore_scene, mesh_construction

root = Path(sys.argv[1])
target = Path(sys.argv[2])
meshes = json.loads((root / "meshes.json").read_text())
edge, reserve = 4096, 1024
rays = int(os.getenv("SKY_RAYS", "64"))
jobs = int(os.getenv("SKY_JOBS", min(10, max(1, (os.cpu_count() or 3) - 1))))
density = float(os.getenv("SKY_DENSITY", "1.0"))
start = monotonic()


def log(*args):
    print(f"{monotonic()-start:6.1f}s", *args, flush=True)


def read(data, k, fmt):
    return np.fromfile(root / f'{data["id"]}.{k}', fmt)


def norm(v):
    return np.sqrt(np.sum(v * v, axis=-1))


def input_scene():
    pts, faces, patches, scales, ids = [], [], [], [], []
    offset = 0
    for meta in meshes:
        p = read(meta, "pos", "<f4").reshape(-1, 3)
        n = read(meta, "n", "<f4").reshape(-1, 3)
        f = read(meta, "f", "u1")
        t = read(meta, "j", "<i4").reshape(-1, 3)
        pts.append(p)
        faces.append(t + offset)
        # Include isolated triangular surfaces such as plaza insets,
        # roof fans, angled soffits and the ends of curtain walls.
        ids4 = charts(p, t)
        a = ids4[:, 0]
        keep = (f[a] != 8) & (np.sum(n[a] * n[a], axis=1) > 0.99)
        ids4 = ids4[keep]
        corner = p[ids4]
        tri = ids4[:, 2] < 0
        corner[tri, 2] = corner[tri, 1]+corner[tri, 3]-corner[tri, 0]
        ext = norm(corner[:, [1, 3]] - corner[:, 0:1])
        area = ext[:, 0] * ext[:, 1]
        keep = area > 0.004
        corner, ids4, area, ext = corner[keep], ids4[keep], area[keep], ext[keep]
        side = n[ids4[:, 0], 1]
        scale = {
            "plaza": 6.47,
            "landmark": 4.37,
            "inner": 1.53,
            "outer": 0.82,
            "periphery": 0.385,
        }[meta["group"]]
        # The dense samples are reserved for small architecture and the
        # first few floors. Large enclosed slabs only need a coarse grid.
        side_factor = np.where((np.abs(side) > 0.95) & (area > 85), 0.47, 1.0)
        size_factor = np.select(
            [area > 490, area > 195, area > 51, area < 3, area < 12],
            [0.51, 0.76, 0.91, 1.58, 1.32],
            default=1.0,
        )
        # Lower surfaces of normal plates are shadowed across their width.
        # Long slender soffits still retain samples along their span.
        k = scale * side_factor * size_factor
        k = np.where(np.max(ext, axis=1) < 0.083, 0, k)
        patches.append(corner)
        scales.append(k)
        ids.append(np.where(ids4 < 0, -1, ids4 + offset))
        offset += len(p)
    return (
        np.concatenate(pts),
        np.concatenate(faces),
        np.concatenate(patches),
        np.concatenate(scales),
        np.concatenate(ids),
    )


P, F, Q, weight, vertices = input_scene()
diag = np.stack([norm(Q[:, 1] - Q[:, 0]), norm(Q[:, 3] - Q[:, 0])], 1)
num = len(Q)


def dimensions(scale):
    # Sub-texel sides use one sample in the centre. Endpoints on larger
    # charts are placed at the centres of the first and last texels.
    return np.clip(1 + np.floor(diag * weight[:, None] * scale + 0.34), 1, 238).astype(
        "i"
    )


dims = dimensions(density)
for i in range(6):
    area = int(np.sum(dims[:, 0] * dims[:, 1]))
    ratio = (edge**2 - reserve**2 - 445_000) / area
    if 0.985 < ratio < 1.01:
        break
    density *= 0.998 * np.sqrt(ratio)
    dims = dimensions(density)


def pack(dimensions, extent=edge, inset=reserve):
    # Try the actual ordered shelves. The area estimate cannot account for
    # the last (partial) row above the ground survey or for many identical
    # narrow mullions wrapping at once.
    dims = dimensions.copy()
    swapped = dims[:, 1] > dims[:, 0]
    dims[swapped] = dims[swapped, ::-1]
    order = np.lexsort((-dims[:, 0], -dims[:, 1]))
    x = inset
    y = 0
    line = 0
    origins = np.empty_like(dims)
    for k in order:
        w, h = map(int, dims[k])
        if x + w > extent:
            y += line
            x = inset if y < inset else 0
            line = 0
        origins[k] = (x, y)
        x += w
        line = max(line, h)
    return y + line, dims, origins, swapped


# Re-evaluate after rounding, retaining an in-bounds atlas if an additional
# row tips it over the limit. This also allows denser patches when possible.
if num > edge * edge - reserve * reserve:
    raise ValueError("Insufficient space even at one sample per surface")
fit = None
for _ in range(5):
    trial = pack(dimensions(density))
    rows = trial[0]
    if rows <= edge and (fit is None or density > fit[0]):
        fit = density, trial
    if edge - 26 <= rows <= edge:
        break
    density *= np.sqrt((edge - 11) / rows)
if fit is None:
    while True:
        density *= 0.986
        trial = pack(dimensions(density))
        if trial[0] <= edge:
            fit = density, trial
            break
density, (allocated, dims, origins, swapped) = fit
log(
    len(P),
    "vertices",
    len(F),
    "triangles",
    num,
    "patches",
    allocated,
    "rows",
    round(density, 3),
    "scale",
)
if os.getenv("DRY"):
    sys.exit(0)
# Reorder corners so that the long side always follows the scanline.
B = Q[:, 1] - Q[:, 0]
D = Q[:, 3] - Q[:, 0]
N = np.cross(B, D)
N = (N / np.maximum(1e-6, norm(N)[:, None])).astype("f")
Q[swapped] = Q[swapped][:, [0, 3, 2, 1]]
C = Q[:, 0]
B = Q[:, 1] - C
D = Q[:, 3] - C
twist = Q[:, 2] - C - B - D
uv = np.zeros((len(P), 2), "<u2")
assign(uv, vertices, swapped, origins, dims)
triangles = vertices[:, 2] < 0
log(int(triangles.sum()), 'triangular charts')
ground = np.fromfile(root / "ground.bin", "<f4").reshape(reserve, reserve)
scene = rtcore_scene.EmbreeScene()
geometry = mesh_construction.TriangleMesh(scene, P, F)
scene.run(np.zeros((1, 3), "f"), np.array([[0, 1, 0]], "f"))
log("Embree ready")


# A cosine-weighted Fibonacci hemisphere. Align its vertical meridian with
# gravity, so adjacent pieces of a large wall integrate the same directions.
t = np.arange(rays, dtype="f") + 0.5
r = np.sqrt(t / rays)
phi = t * 2.39996323
dx, dy, dz = r * np.cos(phi), r * np.sin(phi), np.sqrt(1 - t / rays)


def trace(points, normal):
    north = np.zeros_like(normal)
    vert = np.abs(normal[:, 1]) > 0.965
    north[~vert, 1] = 1
    north[vert, 2] = 1
    right = np.cross(north, normal)
    right /= np.maximum(norm(right)[:, None], 1.0e-6)
    up = np.cross(normal, right)
    directions = (
        right[:, None] * dx[:, None]
        + up[:, None] * dy[:, None]
        + normal[:, None] * dz[:, None]
    )
    sky = 0.254 + np.maximum(0.0, directions[:, :, 1])
    eyes = np.repeat(points + normal * 0.027, rays, axis=0)
    depth = scene.run(
        eyes.astype("f", copy=False),
        directions.reshape(-1, 3).astype("f", copy=False),
        query="DISTANCE",
    ).reshape(-1, rays)
    # Occluders at arm's length dominate. Remote buildings still take away
    # some of the sky, with a small residual for light bouncing off concrete.
    depth = np.minimum(depth, 128.0)
    shade = (
        0.493 * np.exp(depth * (-1.0 / 8.3))
        + 0.342 * np.exp(depth * (-1.0 / 0.921))
        + 0.157 * np.exp(depth * (-1.0 / 31.0))
    )
    visible = 1.0 - (shade * sky).sum(1) / sky.sum(1)
    return np.round(np.clip(visible, 0.0, 1.0) * 63).astype("u1")


area = dims[:, 0].astype("i8") * dims[:, 1]
stop = np.cumsum(area)
count = int(stop[-1])
chunk = 8256


def run(bounds):
    lo, hi = bounds
    seq = np.arange(lo, hi)
    if lo < 0:
        y, x = np.divmod(seq + reserve * reserve, reserve)
        points = np.column_stack(
            (x - (reserve - 1) * 0.5, ground[y, x] + 0.158, y - (reserve - 1) * 0.5)
        ).astype("f")
        normal = np.zeros_like(points)
        normal[:, 1] = 1
    else:
        face = np.searchsorted(stop, seq, side="right")
        w, h = dims[face].T
        j, i = np.divmod(seq - (stop[face] - area[face]), w)
        x, y = origins[face].T
        x = x + i
        y = y + j

        def along(i, n):
            # Start slightly inside the actual polygon at a joint. This avoids
            # dark seams due to round-off and leaks at two touching planes.
            u = (i / np.maximum(1, n - 1)).astype("f")
            inset = 0.139 / np.maximum(1, n - 1)
            return np.where(n <= 1, 0.5, inset + (1.0 - 2.0 * inset) * u)[
                :, None
            ].astype("f")

        u = along(i, w)
        v = along(j, h)
        u, v = inner_coordinates(u, v, triangles[face], w, h)
        points = C[face] + B[face] * u + D[face] * v + twist[face] * (u * v)
        normal = N[face]
    return (y * edge + x).astype("i"), trace(points, normal)


def write(transfer=None):
    # Keep samples linear. Six-bit visibility preserves soft falloffs and
    # compresses well on large exposed roofs. Texel zero in a UV is reserved.
    kind = 0x34494355
    if transfer is not None:
        kind = 0x37494355 if transfer[3] is not None else 0x36494355 if transfer[2] is not None else 0x35494355
    data = bytearray(struct.pack("<4I", kind, edge, edge, len(meshes)))
    data.extend(np.round(image.astype("f") * (255.0 / 63)).astype("u1").tobytes())
    if transfer is not None:
        pixels, diffuse_uv, sunlight, aperture = transfer
        data.extend(pixels.tobytes())
        if sunlight is not None:
            data.extend(sunlight.tobytes())
        if aperture is not None:
            data.extend(aperture.tobytes())
    j = 0
    for m in meshes:
        data.extend(struct.pack("<II", m["stamp"], m["size"]))
        data.extend(uv[j : j + m["size"]].tobytes())
        if transfer is not None:
            data.extend(diffuse_uv[j : j + m["size"]].tobytes())
        j += m["size"]
    out = zlib.compress(data, 7)
    path = target.with_suffix(".pending")
    path.write_bytes(out)
    path.replace(target)
    log("wrote", len(out), "bytes to", target)


image = np.full((edge, edge), 63, dtype="u1")
work = [
    (i, min(i + chunk, end))
    for a, end in [(-(reserve**2), 0), (0, count)]
    for i in range(a, end, chunk)
]
log(
    "tracing",
    round((count + reserve**2) * rays / 1e6, 2),
    "million rays in",
    len(work),
    "batches on",
    jobs,
    "workers",
)
if __name__ == "__main__":
    key = fingerprint('visibility-2', rays, P, F, uv, Q, ground)
    image = trace_batches("sky", key, run, work, image, jobs, log)
    result = None
    if os.getenv('SKY_BOUNCE', '1') != '0':
        from irradiance import diffuse_light
        result = diffuse_light(root, meshes, P, F, Q, N, weight, vertices, swapped, pack,
                               image, uv, key, jobs, log)
    write(result)
