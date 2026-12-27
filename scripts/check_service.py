"""Compare the Student Center service drive with a fixed set of laser returns.

Run on an exported scene. The test includes the rendered terrain, which can
otherwise protrude through a service entrance without affecting a roof test.
The entrance ramp and yard were fitted to these same measurements.
"""
from argparse import ArgumentParser
from pathlib import Path
import json

import numpy as np
from scipy.spatial import cKDTree
from check_roofs import architecture
from survey import axes, cloud


def sections():
    data = cloud(31, -406, 139, -301)
    x, z = ((data[:, :2] - [53.25, -342.13]) @ axes(1.43347 - np.pi/4)).T
    # Fixed interior strips avoid curb faces and the mature hedge. Range
    # cuts separate the vehicle bodies from the asphalt in the east row.
    for name, a, b, c, d, low, high in [
            ('approach', -4.4, 4.46, -45.86, -34.73, -4.86, -3.47),
            ('openCourt', -5.44, 28.45, -27.84, -17.34, -5.84, -4.45),
            ('eastStalls', 27.58, 32.03, -30.6, -16.26, -5.81, -5.04),
            ('undercroft', 32.62, 40.94, -30.41, -15.74, -5.81, -5.11),
            ('dock', 11.32, 24.06, -9.924, -7.927, -4.84, -4.26),
            ('lowThreshold', -5.84, 8.83, -8.617, -7.75, -5.899, -5.56),
            ('incline', 11.47, 24.11, -11.494, -10.51, -5.43, -4.371)]:
        pick = ((x > a) & (x < b) & (z > c) & (z < d)
                & (data[:, 2] > low) & (data[:, 2] < high))
        p = data[pick, :3].astype('f8')
        tree = cKDTree(p*[1., 1., .833/.21])
        near = tree.query_ball_point(tree.data, .833, return_length=True) >= 3
        if not near.any():
            raise ValueError('No ground returns in ' + name)
        yield name, p[near]


def ground(grid, p):
    # The project uses a 1 m triangulated grid with the shared edge
    # running from lower left to upper right in array coordinates.
    q = p[:, :2]+[64, 464]
    i, j = np.floor(q).astype(int).T
    u, v = (q-np.floor(q)).T
    a, b = grid[j, i], grid[j, i+1]
    c, d = grid[j+1, i], grid[j+1, i+1]
    return np.where(u+v < 1., a+(b-a)*u+(c-a)*v, d+(c-d)*(1-u)+(b-d)*(1-v))


def compare(scene, grid):
    result = {}
    for name, q in sections():
        # Start above walking height errors but below the soffits, in
        # particular the covered court underneath the upper bookstore.
        p = q[:, [0, 2, 1]].astype('f4', order='C')
        p[:, 1] = -2.381
        direction = np.zeros_like(p)
        direction[:, 1] = -1
        h = p[:, 1]-scene.run(p, direction, query='DISTANCE')
        level = np.maximum(h, ground(grid, q))
        d = abs(level-q[:, 2])
        result[name] = {'n': len(q), 'median': round(float(np.median(d)), 4),
                        'p90': round(float(np.percentile(d, 90)), 4),
                        'within10cm': round(float(np.mean(d <= .1)*100), 2)}
    return result


if __name__ == '__main__':
    parser = ArgumentParser()
    parser.add_argument('folder', type=Path)
    parser.add_argument('--save', type=Path)
    args = parser.parse_args()
    scene, meshes = architecture(args.folder, plaza=None)
    grid = np.fromfile(args.folder/'studentGround.f32', '<f4').reshape((192, 256))
    report = json.dumps(compare(scene, grid), indent=2)
    print(report)
    if args.save:
        args.save.write_text(report+'\n')
