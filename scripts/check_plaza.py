"""In-sample 3DEP checks below the roofs of buildings 211, 212 and 213.

Use the static geometry export described in check_roofs.py. For each group
trace downward from below the next overhead structure. This includes the
actual mesh of the podium, weirs and railings, not the walking envelope.
"""
import argparse
import json
from pathlib import Path

import numpy as np

from shapely import Polygon, contains_xy
from survey import axes, cloud
from scipy.ndimage import map_coordinates
from check_roofs import architecture


def contains(path, p):
    return contains_xy(Polygon(np.asarray(path).reshape(-1, 2)), *p[:, :2].T)


def samples(water):
    p = cloud(237, -180, 378, -64).astype('f8')
    u, v = ((p[:, :2] - [294.9431, -123.1082]) @ axes(-.137581)).T
    y = p[:, 2]

    def box(x0, x1, z0, z1, y0, y1):
        return (u > x0) & (u < x1) & (v > z0) & (v < z1) & (y > y0) & (y < y1)

    yield 'south steps', p[box(14.6, 23.6, 28.2, 37.7, 6.23, 7.87)], 9.6
    yield 'turn to Ring Mall', p[box(22.9, 31.6, 37.6, 41.86, 6.26, 8.15)], 9.6
    yield 'under bridge', p[box(12.95, 22.65, 9.29, 17.55, 5.12, 7.3)], 10.3
    area = p[box(14.6, 19.27, 20.61, 25.93, 6.46, 8.71)]
    rim = contains(water['basin'], area)
    pool = contains(water['pool'], area)
    yield 'water and stone', area, 9.5
    yield '  weirs and water', area[pool], 9.5
    yield '  pool edge', area[rim & ~pool], 9.5
    yield '  around the seat', area[~rim], 9.5
    yield 'ramp and adjacent path', p[box(32, 37.6, 35.27, 45.26, 6.4, 7.25)], 9.5
    a, b = ((np.column_stack([u, v]) - [35.991, 35.342]) @ axes(.269)).T
    ramp = (abs(a) < .916) & (b > 0.) & (b < 10.306) & (y > 6.1) & (y < 7.54)
    yield '  ramp pavement', p[ramp], 9.45
    yield 'lower court', p[box(21.31, 42.17, 25.33, 34.84, 6.07, 7.32)], 9.6
    yield 'upper landing', p[box(6.98, 14.5, 31.58, 38.57, 7.4, 7.88)], 9.6
    yield 'top walkway', p[box(8.61, 23.41, 11.61, 15.743, 24.06, 24.46)], 24.68
    yield 'lower walkway', p[box(8.61, 23.41, 11.61, 15.74, 16.01, 16.36)], 16.64

    u, v = ((p[:, :2] - [269.88234, -131.55829]) @ axes(.64627716)).T
    yield 'lecture hall entry', p[box(-8.6, 10.03, -.4, 3.69, 4.68, 5.58)], 7.84
    yield 'lecture hall approach', p[box(-10.19, 2.2, 3.67, 8.126, 4.06, 5.58)], 7.84


def heights(scene, points, top, terrain, water):
    origin = points[:, [0, 2, 1]].astype('f4')
    origin[:, 1] = top
    down = np.zeros_like(origin)
    down[:, 1] = -1
    z = top - scene.run(origin, down, query='DISTANCE')
    # The lowest lecture-hall risers taper into the hillside. Where a
    # ray misses built geometry it sees the terrain beneath the landing.
    surface = map_coordinates(terrain, points[:, [1, 0]].T + 511.5, order=1)
    z = np.maximum(z, surface)
    wet = contains(water['pool'], points)
    z[wet] = np.maximum(z[wet], water['waterline'])
    return z


def assess(scene, points, top, terrain, water):
    delta = np.abs(heights(scene, points, top, terrain, water) - points[:, 2])
    return np.quantile(delta, [.5, .9]), np.mean(delta <= .3)


if __name__ == '__main__':
    cli = argparse.ArgumentParser()
    cli.add_argument('folder', type=Path)
    args = cli.parse_args()
    scene, _ = architecture(args.folder, plaza=None)
    terrain = np.fromfile(args.folder/'substrate.bin', '<f4').reshape(1024, 1024)
    print('surface                       n    median       P90   within 0.3m')
    water = json.loads((args.folder/'schonfeld.json').read_text())
    for name, points, top in samples(water):
        (median, p90), fraction = assess(scene, points, top, terrain, water)
        print(f'{name:26s}{len(points):5d}{median:9.3f}{p90:10.3f}{fraction:13.1%}')

