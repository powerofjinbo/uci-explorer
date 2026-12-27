"""Measure the rendered Mesa Court Bridge against fixed 3DEP samples.

Run survey.py --index and export the mesh as for check_roofs.py, then
python scripts/check_mesa.py /tmp/scene. The models were fitted using
the same point cloud. This is a regression check, not independent validation.
"""
from argparse import ArgumentParser
from pathlib import Path
import json

import numpy as np
from scipy.spatial import cKDTree
from check_roofs import architecture
from survey import axes, cloud


def deck_returns():
    data = cloud(-64, -485, -17, -370)
    u, v = ((data[:, :2] - [-51.88, -467.71]) @ axes(1.3)).T
    # Stay inside the two guard rails. Exclude the skew joints at both
    # landings and use a broad elevation band above the roadway.
    high = ((u > 2) & (u < 91) & (v > -2.365) & (v < .024)
            & (data[:, 2] > -3.4) & (data[:, 2] < .1) & (data[:, 5] == 1))
    p = data[high, :3].astype('f8')
    if not len(p):
        raise ValueError('No bridge samples. Check the indexed survey.')
    tree = cKDTree(p * [1, 1, .75/.175])
    stable = tree.query_ball_point(tree.data, .75, return_length=True) >= 5
    return p[stable], u[high][stable]


def check_bridge(scene):
    q, u = deck_returns()
    start = np.column_stack((q[:, 0], np.full(len(q), 4.), q[:, 1])).astype('f4')
    down = np.zeros_like(start)
    down[:, 1] = -1
    # A miss counts against both tolerances. Do not omit points falling
    # outside a misplaced bridge or hitting an edge instead of the deck.
    d = scene.run(start, down, query='DISTANCE')
    hit = (d > 0) & (d < 9)
    err = np.where(hit, np.abs(4 - d - q[:, 2]), np.inf)

    def report(mask):
        a = err[mask]
        if not len(a):
            raise ValueError('Empty bridge section')
        finite = a[np.isfinite(a)]
        return {'n': len(a), 'hits': len(finite),
                'medianOnHits': round(float(np.median(finite)), 4) if len(finite) else None,
                'within10cm': round(100 * float(np.mean(a <= .1)), 2),
                'within50cm': round(100 * float(np.mean(a <= .5)), 2)}
    return {'deck': report(u > 0), 'mesaApproach': report(u < 31.621),
            'overRoad': report((u >= 31.621) & (u < 70.483)),
            'terraceApproach': report(u >= 70.483)}


if __name__ == '__main__':
    cli = ArgumentParser()
    cli.add_argument('folder', type=Path)
    cli.add_argument('--save', type=Path)
    args = cli.parse_args()
    scene, buffers = architecture(args.folder, plaza=True)
    result = json.dumps(check_bridge(scene), indent=2)
    print(result)
    if args.save:
        args.save.write_text(result + '\n')
