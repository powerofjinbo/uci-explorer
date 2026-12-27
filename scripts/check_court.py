"""Vertical residuals on the two levels of the Social Science court.

The same 3DEP data informs the model. These are in-sample checks, directed
at specific structures. Use the export directory described in check_roofs.py.
"""
import argparse
from pathlib import Path
import numpy as np

from survey import axes, cloud
from check_roofs import architecture


def samples():
    origin = np.array([229.689, -58.718])
    points = cloud(162, -102, 298, 43).astype('f8')
    u, v = ((points[:, :2] - origin) @ axes(-.135534)).T
    y = points[:, 2]

    def box(x, end, z, front, low, high):
        return (u > x) & (u < end) & (v > z) & (v < front) & (y > low) & (y < high)

    # Riser samples use the unobstructed portions of the respective
    # treads. The second test includes the vertical guard and side rails.
    flights = (box(36.834, 42.804, 13.184, 17.327, 8.868, 10.966) |
               box(36.838, 42.807, 37.48, 41.721, 8.868, 10.966))
    full = (box(36.81, 43.18, 12.36, 18.31, 8.78, 12.04) |
            box(36.81, 43.18, 36.7, 42.58, 8.78, 12.04))
    entries = (box(3.752, 23.367, 16.116, 18.312, 4.87, 6.716) |
               box(3.752, 23.367, 36.651, 38.714, 4.87, 6.716))
    yield 'eastern treads', points[flights], 60
    yield 'eastern stairs with rails', points[full], 60
    yield 'lower stair and landing', points[box(36.258, 43.65, 21.447, 33.377, 6, 9.293)], 9.43
    yield 'hall approaches', points[entries], 60
    yield 'west bridge with rails', points[box(-6.137, 0, 12.46, 42.42, 10.263, 11.912)], 60
    yield 'fabric shelters', points[box(-54, -42, 14, 41, 8.1, 13.6)], 60


def assess(scene, points, top):
    start = points[:, [0, 2, 1]].astype('f4')
    start[:, 1] = top
    rays = np.zeros_like(start)
    rays[:, 1] = -1
    distance = scene.run(start, rays, query='DISTANCE')
    error = abs(top - distance - points[:, 2])
    return np.quantile(error, [.5, .9]), np.mean(error <= .3)


if __name__ == '__main__':
    cli = argparse.ArgumentParser()
    cli.add_argument('folder', type=Path)
    args = cli.parse_args()
    scene, meshes = architecture(args.folder, plaza=True)
    print('surface                       n    median       P90   within 0.3m')
    for name, points, top in samples():
        (median, p90), fraction = assess(scene, points, top)
        print(f'{name:26s}{len(points):5d}{median:9.3f}{p90:10.3f}{fraction:13.1%}')
