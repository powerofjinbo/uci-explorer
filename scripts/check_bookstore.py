"""Reproject the Student Center, shop roof, approaches and vehicle lanes.

Use --sites NEW_EXPORT/student.json to rescore a previous export against the
same outlines. Always report the unscreened campus-wide roof check alongside
this subset. The laser returns also informed the model. Fitting errors do
not establish independent accuracy or identify individual doors or treads.
"""
from argparse import ArgumentParser
from pathlib import Path
import json

import numpy as np
from scipy.spatial import cKDTree
from shapely import contains_xy
from shapely.geometry import Polygon
from check_service import ground
from check_roofs import architecture, stable
from survey import axes, cloud


def samples(sites):
    for code, ring in sites['outline'].items():
        q, _ = stable(code)
        outline = Polygon(np.reshape(ring['outer'], (-1, 2)),
                          [np.reshape(hole, (-1, 2)) for hole in ring['holes']])
        if not outline.is_valid:
            raise ValueError('Invalid outline ' + code)
        yield code, q[contains_xy(outline, q[:, 0], q[:, 1])], 180., False

    # Model and survey use the same local horizontal and vertical datum.
    data = cloud(50, -421, 159, -239)[:, :3].astype('f8')
    grid = sites['grid']
    x, z = ((data[:, :2] - [grid['x'], grid['z']]) @ axes(grid['angle'])).T
    y = data[:, 2]
    shop = Polygon(sites['roof']).buffer(-.03)
    roof = ((x > 32.4) & (x < 69.95) & (y > 3.684) & (y < 4.324) & (z < 56)
            & ((x > 41.91) | (z < -10.501)) & contains_xy(shop, x, z))
    yield 'shopRoof', data[roof], 120., False
    hood = ((x > 67.43) & (x < 70.01) & (z > 6.45) & (z < 14.08)
            & (y > 2.38) & (y < 2.695))
    yield 'entryCanopy', data[hood], 5.95, False

    # Use a constant origin below the soffits, above the adjacent high
    # pavement. Avoid undersides, bushes and moving objects wherever
    # possible by requiring support from neighbouring low returns.
    c, s = np.cos(-.543852), np.sin(-.543852)
    u = (x-67)*c+(z+35.36)*s
    v = (z+35.36)*c-(x-67)*s
    # Fixed lane sample leaves the edge of the planted bed and the
    # far-side kerb out of the road comparison for both revisions.
    curb = np.interp(z, [52.034, 53.641, 55.943, 56.494, 57.136, 57.774,
                         58.254, 58.789, 59.605, 60.331, 61.649],
                     [73.013, 72.871, 72.694, 72.547, 72.213, 71.694,
                      71.043, 70.074, 68.703, 67.994, 67.506])
    for name, region, lo, hi, start, density in [
            ('cafeBend', (x > curb+.274) & (x < 81.091-(z-40.498)*.191-.39)
             & (z > 52.11) & (z < 61.47), .755, 1.903, 2.074, 4),
            ('northSteps', (x > 61.65) & (x < 65.01) & (z > -41.35)
             & (z < -38.56), -2.804, -1.43, -.622, 1),
            ('diagonalSteps', (u > 1.36) & (u < 5.063) & (v > -.677)
             & (v < .947), -2.761, -1.137, -.541, 1),
            ('doorLanding', (x > 64.81) & (x < 68.627) & (z > -36.85)
             & (z < -33.673), -2.815, -2.476, -.692, 3),
            ('pereira', (x > -31.78) & (x < 86.19) & (z > -51)
             & (z < np.minimum(-44.46, -50.28+.104*x)), -5.9, -.907, -.444, 4),
            ('serviceLane', (x > 75.778) & (x < 80.508) & (z > -30.2)
             & (z < 21), -1.721, -.797, -.507, 4),
            ('eastParking', (x > 81.45) & (x < 85.244) & (z > -29.8)
             & (z < -1.02), -1.65, -.872, -.721, 4)]:
        q = data[region & (y > lo) & (y < hi)]
        if density > 1:
            tree = cKDTree(q * [1., 1., .813/.186])
            q = q[tree.query_ball_point(tree.data, .813, return_length=True) >= density]
        yield name, q, start, True


def compare(folder, sites, sections=samples):
    scene, meshes = architecture(folder, plaza=None)
    grid = np.fromfile(folder/'studentGround.f32', '<f4').reshape((-1, 256))
    result = {}
    for name, q, height, retain_grade in sections(sites):
        if not len(q):
            raise ValueError('Empty section ' + name)
        p = q[:, [0, 2, 1]].astype('f4', order='C')
        p[:, 1] = height
        direction = np.zeros_like(p)
        direction[:, 1] = -1
        level = height-scene.run(p, direction, query='DISTANCE')
        if retain_grade:
            uv = np.floor(q[:, :2]+[64, 464]).astype(int)
            if (uv < 0).any() or (uv >= np.array(grid.shape[::-1])-1).any():
                raise ValueError('Outside terrain export ' + name)
            level = np.maximum(level, ground(grid, q))
        missing = level < -100
        d = np.where(missing, np.inf, abs(level-q[:, 2]))
        # Keep misses in the denominator. Do not expose the renderer's
        # internal large positive sentinel as a metric error in metres.
        def quantile(p):
            if missing.mean() >= 1-p:
                return None
            return round(float(np.quantile(d, p, method='lower')), 4)
        result[name] = {
            'n': len(q), 'missed': int(missing.sum()),
            'median': quantile(.5), 'p90': quantile(.9),
            'within10cm': round(float(np.mean(d <= .1)*100), 2),
            'within1m': round(float(np.mean(d <= 1)*100), 2)}
    return result


def run(sections=samples):
    parser = ArgumentParser()
    parser.add_argument('folder', type=Path)
    parser.add_argument('--sites', type=Path)
    parser.add_argument('--save', type=Path)
    args = parser.parse_args()
    sites = json.loads((args.sites or args.folder/'student.json').read_text())
    report = json.dumps(compare(args.folder, sites, sections), indent=2)
    print(report)
    if args.save:
        args.save.write_text(report+'\n')


if __name__ == '__main__':
    run()
