"""Sunlight reaching a diffuse receiver after one intervening surface.

Sample the visible arc of the sun at Irvine, including the lower winter
track. Estimate transmitted intensity in each sector. Colour comes from
the separate RGB transfer integral over the same first hits.
"""
import json
from pathlib import Path

import numpy as np

# East, southeast, winter noon, southwest, west, high east, high noon,
# high west. Local +Z runs south. The shader reconstructs a smooth lobe
# through these directions instead of selecting a single shadow image.
sectors_file = Path(__file__).parent.parent / 'src/world/solarSectors.json'
DIRECTIONS = np.array(json.loads(sectors_file.read_text()), 'f')
DIRECTIONS /= np.linalg.norm(DIRECTIONS, axis=1, keepdims=True)


def canopy(root):
    """Closed crown envelopes only for the low frequency diffuse pass.

    Preserve the eight measured radii, crown base and off-centre apex.
    A porous perimeter is smaller than the visual crown. Direct shadows
    still sample actual foliage in the renderer.
    """
    trees = np.fromfile(root/'crowns.bin', '<f4').reshape(-1, 16)
    x, y, z, width, height, depth, a, habit = trees[:, :8].T
    n = len(trees)
    rings = []
    theta = np.arange(8, dtype='f')*(np.pi/4.)
    r = np.clip(trees[:, 8:], .67, 1.32)
    conifer = np.isin(habit, [6, 8, 9, 14, 15, 16])
    for v, size in ((.064, .458), (.366, .927), (.722, .785), (.934, .392)):
        slope = np.where(conifer, 1.13-.89*v, 1.)
        w = r*(.48*size)*slope[:, None]
        u = w*width[:, None]*np.cos(theta)
        q = w*depth[:, None]*np.sin(theta)
        c, s = np.cos(a)[:, None], np.sin(a)[:, None]
        rings.append(np.stack((x[:, None]+u*c-q*s, (y+v*height)[:, None]+0*u,
                               z[:, None]+u*s+q*c), 2))
    p = np.stack(rings, 1).reshape(n, 32, 3)
    indices = []
    for layer in range(3):
        for i in range(8):
            j = (i+1) % 8
            lo = layer*8
            indices.extend([(lo+i, lo+8+i, lo+j), (lo+8+i, lo+8+j, lo+j)])
    for i in range(1, 7):
        indices.extend([(0, i, i+1), (24, 25+i, 24+i)])
    tri = np.array(indices, 'i')+32*np.arange(n, dtype='i')[:, None, None]
    return p.reshape(-1, 3).astype('f'), tri.reshape(-1, 3)


def sectors(rays, samples):
    # Stratified subsets of the shared Fibonacci hemisphere. The small
    # spread around each solar direction integrates soft indirect shadows.
    selected = np.zeros((8, rays), bool)
    dirs = np.empty((8, rays, 3), 'f')
    q = np.arange(rays, dtype='f')+.5
    for i, axis in enumerate(DIRECTIONS):
        index = np.floor((np.arange(samples)+.5)*rays/samples).astype(int)
        selected[i, (index+i*113) % rays] = True
        side = np.array([axis[2], 0., -axis[0]])
        side /= np.linalg.norm(side)
        up = np.cross(axis, side)
        t = 1.48326*q + i*.938
        size = .177*np.sqrt(np.mod(.68233*q+.317*i, 1.))
        d = (axis+side*(np.cos(t)*size)[:, None]+up*(np.sin(t)*size)[:, None])
        dirs[i] = d/np.linalg.norm(d, axis=1, keepdims=True)
    return selected, dirs


def illumination(scene, rays, samples, grid, points, direction, hit, valid,
                 surface, receiver, front, normal, albedo):
    """Trace secondary visibility from the actual first hit, in metres."""
    selected, axes = grid
    out = np.zeros((len(points), 8), 'f')
    if not len(valid):
        return out
    source = normal[surface]
    k = valid % rays
    bright = albedo[surface]
    hit_pos = (points[receiver]+direction[valid]*hit['tfar'][valid, None]
               + source*.039).astype('f')
    # A back face or a black absorber has no diffuse solar lobe.
    good = (front > .5) & (bright > .012)
    for i in range(8):
        use = np.flatnonzero(good & selected[i, k])
        sun = axes[i, k[use]]
        facing = (source[use]*sun).sum(1)
        take = facing > .012
        if not take.any():
            continue
        indices = use[take]
        dist = scene.run(hit_pos[indices], sun[take], query='DISTANCE')
        weight = (dist > 240.)*bright[indices]*facing[take]
        out[:, i] = np.bincount(receiver[indices], weight, len(points))/samples
    return out


def quantize(solar):
    # Two 4-bit coefficients per byte. Square-root encoding gives the
    # finest resolution to recessed doors and shaded soffits.
    level = np.rint(np.sqrt(np.clip(solar/.68, 0., 1.))*15.).astype('u1')
    return level[:, :4] | (level[:, 4:] << 4)

