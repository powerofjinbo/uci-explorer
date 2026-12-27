"""Inspect individual 3DEP returns in building-local metres.

Run after fetch.py. This is an offline measuring aid, independent of the
lower-resolution terrain mesh. Never shift a footprint to match the top
of a tall building in a single oblique aerial.
"""
import argparse
import json
from pathlib import Path

import laspy
import numpy as np
from shapely.geometry import Polygon
from scipy.ndimage import gaussian_filter1d
from scipy.signal import find_peaks
from fetch import CACHE, RAW, TILES
from terrain import inverse, origin, FOOT, LEFT, TOP, WIDTH, DEPTH

BLOCKS = CACHE / 'survey' / 'blocks'
STEP = 96
BUILDINGS = json.loads(Path('public/data/campus.json').read_text())['buildings']
IDS = {str(b['id']): b for b in BUILDINGS}
CODES = {b['c']: b for b in BUILDINGS if b['c']}


def index(tile):
    """Split a LAZ tile into inexpensive spatial blocks on first use."""
    raw = RAW / (tile + '.laz')
    root = BLOCKS / tile
    ready = root / 'count'
    if ready.exists() or not raw.exists():
        return
    root.mkdir(parents=True, exist_ok=True)
    points = {}
    with laspy.open(raw) as src:
        for chunk in src.chunk_iterator(500000):
            e, n = chunk.x - origin[0], chunk.y - origin[1]
            x = e*inverse[0, 0] + n*inverse[0, 1]
            z = e*inverse[1, 0] + n*inverse[1, 1]
            y = chunk.z - FOOT
            keep = ((x >= LEFT) & (z >= TOP) & (x <= LEFT+WIDTH) & (z <= TOP+DEPTH)
                    & (y > -30) & (y < 150) & ~np.isin(chunk.classification, [7, 18]))
            if not keep.any():
                continue
            data = np.column_stack((x[keep], z[keep], y[keep], chunk.intensity[keep],
                                    chunk.classification[keep], np.asarray(chunk.return_number)[keep])).astype('f4')
            code = (np.floor(data[:, 0]/STEP) + 100*np.floor(data[:, 1]/STEP)).astype('i4')
            order = np.argsort(code)
            code = code[order]
            for ids in np.split(order, np.flatnonzero(np.diff(code)) + 1):
                k = int(np.floor(data[ids[0], 0]/STEP) + 100*np.floor(data[ids[0], 1]/STEP))
                points.setdefault(k, []).append(data[ids])
    n = 0
    for key, parts in points.items():
        pts = np.concatenate(parts)
        np.save(root / str(key), pts)
        n += len(pts)
    ready.write_text(str(n))
    print(tile, n, 'usable returns', flush=True)


def cloud(xmin, zmin, xmax, zmax):
    result = []
    roots = [p.parent for p in BLOCKS.glob('*/count')]
    for i in range(int(xmin//STEP), int(xmax//STEP)+1):
        for j in range(int(zmin//STEP), int(zmax//STEP)+1):
            for root in roots:
                f = root / f'{i+100*j}.npy'
                if f.exists():
                    q = np.load(f)
                    x, z = q[:, :2].T
                    result.append(q[(x >= xmin) & (z >= zmin) & (x <= xmax) & (z <= zmax)])
    if not result:
        raise ValueError('No returns in this bounding box. Run survey.py --index first.')
    return np.concatenate(result)


def axes(angle):
    c, s = np.cos(angle), np.sin(angle)
    return np.array([[c, -s], [s, c]])


def frame(code, angle=None, center=None):
    b = IDS.get(str(code)) or CODES[str(code)]
    x, z = center if center is not None else (b['x'], b['z'])
    vertices = np.asarray(b['p']).reshape(-1, 2)
    if angle is None:
        box = Polygon(vertices).minimum_rotated_rectangle
        v = np.diff(np.array(box.exterior.coords)[:3], axis=0)
        v = v[np.linalg.norm(v, axis=1).argmax()]
        angle = (np.arctan2(v[1], v[0])+np.pi/2) % np.pi-np.pi/2
    return x, z, angle, (vertices-[x, z]) @ axes(angle), b


def survey(code, angle=None, center=None, pad=4):
    x, z, angle, poly, b = frame(code, angle, center)
    r = np.max(np.linalg.norm(poly, axis=1)) + 1.5*pad
    data = cloud(x-r, z-r, x+r, z+r)
    data[:, :2] = (data[:, :2] - [x, z]) @ axes(angle)
    mask = np.all((data[:, :2] >= poly.min(axis=0)-pad) & (data[:, :2] <= poly.max(axis=0)+pad), axis=1)
    return data[mask], poly, b


def peaks(values, n=10, step=.05):
    """Return the n strongest modes, in metres, with support per bin."""
    if not len(values):
        return []
    hist, edges = np.histogram(values, np.arange(values.min()-step*8, values.max()+step*9, step))
    smooth = gaussian_filter1d(hist.astype(float), 1.25)
    maxima, _ = find_peaks(smooth, distance=5)
    pos = maxima[np.argsort(-smooth[maxima])[:n]]
    return [(round(float(edges[i]+step*.5), 2), int(round(smooth[i]))) for i in pos]


if __name__ == '__main__':
    cli = argparse.ArgumentParser()
    cli.add_argument('--index', action='store_true')
    cli.add_argument('buildings', nargs='*')
    args = cli.parse_args()
    if args.index:
        for tile in TILES:
            index(tile)
    for code in args.buildings:
        data, poly, b = survey(code)
        x, z, yaw = frame(code)[:3]
        print(code, b['n'], x, z, round(yaw, 5), 'ground', b['base'], 'nominal roof',
              round(b['base']+b['h'], 2), len(data), 'returns')
        print('  y, count:', peaks(data[:, 2], 12))
        wall = data[(data[:, 2] > b['base']+3) & (data[:, 2] < b['base']+b['h']-3)]
        for i, label in enumerate(['  u, count:', '  v, count:']):
            print(label, peaks(wall[:, i], 8, .075))
