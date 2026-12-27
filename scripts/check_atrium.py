"""Regress the Ma Garden floor and tensile roof against fixed 3DEP returns.

The four membranes overlap. Shooting a single ray from the sky would only
measure the upper layer and would hide both the lower canopy and the floor.
Measure each return from above and from below within its own height range.
The laser data informed the fit, so this measures agreement with the input.

    python scripts/check_atrium.py /tmp/scene
"""
from argparse import ArgumentParser
from pathlib import Path
import json

import numpy as np
from scipy.spatial import cKDTree
from check_roofs import architecture
from survey import axes, cloud


def samples():
    data = cloud(51, -306, 76, -279)
    x, z = ((data[:, :2] - [53.25, -342.13]) @ axes(1.43347 - np.pi / 4)).T
    y = data[:, 2]
    # Keep a 20 cm setback from the vertical reveals. Include later
    # returns through the gaps as well as first returns on the fabric.
    inner = (x > 35.548) & (x < 40.935) & (z > 24.39) & (z < 40.027)
    for name, low, high in [('canopy', .1, 3.79), ('floor', -4.72, -4.22)]:
        p = data[inner & (y >= low) & (y <= high), :3].astype('f8')
        if not len(p):
            raise ValueError('No atrium returns. Check the indexed survey.')
        tree = cKDTree(p * [1, 1, .8/.32])
        group = tree.query_ball_point(tree.data, .8, return_length=True) >= 4
        yield name, p, group


def deviations(scene, p):
    # Rays in both directions pick up the nearest sheet at the measured
    # (east, south) position even where two membranes overlap. A wall or
    # ground plane outside the 50 cm interval does not count as a hit.
    origin = p[:, [0, 2, 1]].astype('f4', order='C')
    delta = np.zeros_like(origin)
    delta[:, 1] = 1
    a = scene.run(origin, delta, query='DISTANCE')
    b = scene.run(origin, -delta, query='DISTANCE')
    return np.minimum(np.where(a >= 0, a, np.inf), np.where(b >= 0, b, np.inf))


def split_report(err):
    median = float(np.median(err))
    return {'n': len(err),
            'medianCappedAt50cm': round(min(median, .5), 4),
            **{f'within{n}cm': round(100*float(np.mean(err <= n*.01)), 2)
               for n in (5, 10, 25, 50)}}


def check_atrium(scene):
    result = {}
    for name, p, group in samples():
        err = deviations(scene, p)
        result[name] = {'all': split_report(err), 'supported': split_report(err[group])}
    return result


if __name__ == '__main__':
    cli = ArgumentParser()
    cli.add_argument('folder', type=Path)
    cli.add_argument('--save', type=Path)
    args = cli.parse_args()
    scene, buffers = architecture(args.folder)
    result = json.dumps(check_atrium(scene), indent=2)
    print(result)
    if args.save:
        args.save.write_text(result + '\n')
