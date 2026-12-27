"""Build the optional high-detail student heads from the CC0 MakeHuman base.

Run from the repository root with Python, NumPy, Pillow and ImageMagick.
All positions below are relative to the midpoint of the eyes. The output
contains only the head, with fitted eyes, brow and hair, and is attached
to the game's animated neck. No complete human model is included.
"""

from pathlib import Path
from zipfile import ZipFile
from urllib.request import Request, urlopen
from binascii import crc32
from concurrent.futures import ThreadPoolExecutor
from zlib import decompress
from subprocess import run
import io, os, re, struct
import numpy as np
from PIL import Image

root = Path(os.environ.get("CAMPUS_ASSET_CACHE") or
            Path(os.environ.get("UCI_DATA_CACHE") or ".cache") / "portraits").expanduser()
root.mkdir(exist_ok=True, parents=True)
out = Path("public/data")
base = root

sysasset = (
    "https://files.makehumancommunity.org/asset_packs/makehuman_system_assets/makehuman_system_assets_cc0.zip"
)


def read(url, r=None):
    return urlopen(Request(url, headers={"Range": r} if r else {}), timeout=75).read()


def save(name, b):
    p = base / name
    p.parent.mkdir(exist_ok=True, parents=True)
    p.write_bytes(b)
    return p


def get(name):
    if (base / name).exists():
        return
    path = "3dobjs/base.obj" if name == "base.obj" else "targets/macrodetails/" + name
    raw = read(
        "https://raw.githubusercontent.com/makehumancommunity/makehuman/a8bc2d54ff0ac92e78ff71431b1023eda42bf482/makehuman/data/"
        + path
    )
    print(len(raw), name, flush=True)
    save(name, raw)


def fetch():
    index = base / "index.dat"
    if not index.exists():
        save(index.name, read(sysasset, "bytes=-256000"))
    pack = ZipFile(io.BytesIO(index.read_bytes()))
    # Pinned MakeHuman system assets, 2024-04-14. Fetch only the individual ZIP members used below.
    length = 280737770
    keep = {}
    for name in pack.namelist():
        if (
            re.search("^eyebrows/eyebrow00[15]/.*(obj|mhclo|png)$", name)
            or name == "eyes/materials/brown_eye.png"
            or re.search("^hair/(short01|afro01|bob02|ponytail01|short04)/.*(diffuse.png|.obj|.mhclo)$", name)
            or re.search("^skins/young_[a-z]+_(fe)?male/.*diffuse[3]?.png$", name)
            or re.search("^eyes/low-poly/.+(.obj|.mhclo)$", name)
        ):
            entry = pack.getinfo(name)
            addr = entry.header_offset + length - index.stat().st_size
            keep[name] = [addr, entry.compress_size]
    print(len(keep), sum(i[1] for i in keep.values()) / 1048576, flush=True)

    def item(k):
        if (base / k).exists():
            return
        addr, n = keep[k]
        info = pack.getinfo(k)
        raw = read(sysasset, "bytes=%d-%d" % (addr, addr + 1024 + n - 1))
        assert raw.startswith(b"PK"), raw[:40]
        z = 30 + sum(struct.unpack("<HH", raw[26:30]))
        data = decompress(raw[z : z + n], -15) if info.compress_type else raw[z : z + n]
        assert crc32(data) == info.CRC
        print(len(data), k, flush=True)
        save(k, data)

    with ThreadPoolExecutor(max_workers=4) as pool:
        list(pool.map(item, keep))


def load_obj(path, body=False):
    a = []
    t = []
    f = []
    active = not body
    for line in path.read_text().splitlines():
        if line.startswith("v "):
            a.append(line[2:].split()[:3])
        if line.startswith("vt "):
            t.append(line[3:].split()[:2])
        if line.startswith("g ") and body:
            active = line.strip() == "g body"
        if line.startswith("f ") and active:
            ids = [[int(j) - 1 for j in p.split("/")[:2]] for p in line[2:].split()]
            f += [[ids[0], ids[i], ids[i + 1]] for i in range(1, len(ids) - 1)]
    return np.array(a, float), np.array(t, float), np.array(f, int)


def target(kind):
    a = np.loadtxt(root / f"{kind}-young.target")
    out = v.copy()
    out[a[:, 0].astype(int)] += a[:, 1:]
    return out


def fitted(obj, verts):
    p = obj.with_suffix(".mhclo")
    s = p.read_text()
    sizes = [s.split(n + "_scale ", 1)[1].splitlines()[0].split() for n in "xyz"]
    scale = np.array(
        [abs(verts[int(i), a] - verts[int(j), a]) / float(d) for a, (i, j, d) in enumerate(sizes)]
    )
    data = np.array(
        [
            l.split()
            for l in s.split("verts 0", 1)[1].splitlines()
            if len(l.split()) == 9 and l.strip()[0].isdigit()
        ],
        float,
    )
    if not len(data):
        ids = [int(l.strip()) for l in s.split("verts 0", 1)[1].splitlines() if l.strip().isdigit()]
        return verts[ids]
    return np.sum(verts[data[:, :3].astype(int)] * data[:, 3:6, None], axis=1) + data[:, 6:9] * scale


def main():
    global v, t, f
    for c in ["asian", "african", "caucasian"]:
        for sex in ["male", "female"]:
            get(c + "-" + sex + "-young.target")
    get("base.obj")
    fetch()
    v, t, f = load_obj(root / "base.obj", True)
    styles = [
        ("asian-male", "short04"),
        ("caucasian-female", "bob02"),
        ("african-male", "afro01"),
        ("asian-female", "ponytail01"),
        ("caucasian-male", "short01"),
        ("african-female", "ponytail01"),
    ]
    # All textures use a single color atlas, including the alpha-tested hair.
    # Crop to the head UV island and reserve a border for trilinear taps.
    size = 2048
    cmd = ["convert", "-size", f"{size}x{size}", "xc:none"]

    def tile(path, x, y, w, h, crop=None):
        cmd.extend(["(", str(path)])
        if crop:
            cmd.extend(["-crop", crop, "+repage"])
        cmd.extend(["-resize", f"{w}x{h}!", ")", "-geometry", f"+{x}+{y}", "-composite"])
        return lambda st: np.c_[x + st[:, 0] * w, size - y - (1 - st[:, 1]) * h] / size

    hairs = {}
    for i, hair in enumerate(sorted(set(h for _, h in styles))):
        hairs[hair] = tile(
            next((root / "hair" / hair).glob("*diffuse.png")),
            8 + (i % 3) * 680,
            654 + (i // 3) * 685,
            666,
            665,
        )
    eyes = tile(root / "eyes/materials/brown_eye.png", 1390, 1362, 359, 359)
    brows = {
        k: tile(root / f"eyebrows/eyebrow00{k}/eyebrow00{k}.png", 1765, 1361 + i * 299, 266, 266)
        for i, k in enumerate([1, 5])
    }
    stream = bytearray(struct.pack("<4sI", b"UCI2", len(styles)))
    for i, (name, hair) in enumerate(styles):
        a = target(name)
        obj = root / "eyes/low-poly/low-poly.obj"
        eye = fitted(obj, a).mean(0)
        pos = lambda pts: (pts - eye) * np.array([-0.1, 0.1, -0.1]) + np.array([0, 0.155, -0.083])
        # Bake the head island only. Other islands cover the mouth cavity and neck.
        uv = t[f[:, 0, 1]]
        use = (uv[:, 0] > 0.63) & (uv[:, 1] > 0.145) & (uv[:, 1] < 0.829)
        face = f[use & (a[f[:, :, 0], 1].min(1) > eye[1] - 1.42)]
        assert len(face) == 6232
        file = next((root / "skins" / ("young_" + name.replace("-", "_"))).glob("*diffuse*.png"))
        fn = tile(file, 4 + i * 340, 4, 332, 630, "752x1392+1296+364")
        uv1 = fn((t * size - np.array([1296, 292])) / np.array([752, 1392]))
        # Match the skin of an arm to the tone sampled near the cheek.
        centers = pos(a[face[:, :, 0]].mean(1))
        spot = np.argmin(np.linalg.norm(centers - np.array([0.044, 0.132, -0.081]), axis=1))
        u, w = t[face[spot, :, 1]].mean(0)
        with Image.open(file) as raster:
            pixels = np.array(raster)
            x, y = int(u * size), int((1 - w) * size)
            pigment = np.mean(pixels[y - 11 : y + 11, x - 11 : x + 11, :3], axis=(0, 1)).round().astype(int)
        # Quantize vertices to 0.1 mm, with 16-bit UVs.
        verts, idx = [], []

        def mesh(points, tex, triangles):
            pairs, inverse = np.unique(triangles.reshape(-1, 2), axis=0, return_inverse=True)
            local = pos(points[pairs[:, 0]])
            mapping = tex[pairs[:, 1]]
            assert np.isfinite(local).all() and mapping.min() >= 0 and mapping.max() <= 1
            records = np.c_[np.rint(local * 10000), np.rint(mapping * 65535)].astype("<i4")
            idx.extend((inverse.ravel() + len(verts)).tolist())
            verts.extend(records.tolist())

        mesh(a, uv1, face)
        brow = 5 if "female" in name else 1
        for path, fn in [
            (obj, eyes),
            (root / f"eyebrows/eyebrow00{brow}/eyebrow00{brow}.obj", brows[brow]),
            (root / f"hair/{hair}/{hair}.obj", hairs[hair]),
        ]:
            raw, tex, tri = load_obj(path)
            fitted_pos = fitted(path, a)
            assert len(fitted_pos) == len(raw)
            mesh(fitted_pos, fn(tex), tri)
        print(i, hair, len(verts), "vertices", len(idx) // 3, "triangles", pigment, flush=True)
        assert len(verts) < 65536 and len(idx) < 65536 and np.abs(np.array(verts)[:, :3]).max() < 3900
        stream.extend(struct.pack("<HH3Bx", len(verts), len(idx), *pigment))
        stream.extend(np.array(verts, dtype="<i4").astype("<u2").tobytes())
        stream.extend(np.array(idx, dtype="<u2").tobytes())
    run([*cmd, "-define", "webp:alpha-quality=93", "-quality", "90", str(out / "portraits.webp")], check=True)
    (out / "portraits.bin").write_bytes(stream)


if __name__ == "__main__":
    main()
