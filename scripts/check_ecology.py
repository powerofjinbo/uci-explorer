"""Check individual roofs and lower levels in the Social Ecology district.

The high mask in check_roofs uses the old whole-building elevation range,
so misses a single-storey wing completely. Use a fixed site mask for both
exports, with the same local support criterion in all regions.
"""
import argparse
from pathlib import Path

import numpy as np
from scipy.spatial import cKDTree
from scipy.ndimage import map_coordinates

from check_roofs import architecture
from survey import axes, cloud


def areas():
    data = cloud(267, -223, 426, 13).astype('f8')
    u, v = ((data[:, :2] - [339.1244, -70.74773]) @ axes(-.13743877)).T
    h = data[:, 2]

    def stable(mask):
        q = data[mask & (data[:, 5] == 1), :3]
        tree = cKDTree(q * [1., 1., .82/.26])
        return q[tree.query_ball_point(tree.data, .82, return_length=True) >= 5]

    east = (u > 24.94) & (((u < 43.25) & (abs(v) < 12.82)) |
                          ((u < 49.35) & (abs(v) < 6.74)))
    yield 'east wing', stable(east & (h > 11.1) & (h < 16.9)), 28.
    yield 'east vault', stable((u > 30.) & (u < 43.2) & (abs(v) < 6.4) &
                               (h > 14.5) & (h < 16.4)), 28.
    yield 'west stair', stable((u > -24.9) & (u < -19.41) & (v > 6.69) &
                               (v < 12.88) & (h > 16.75) & (h < 21.82)), 28.
    yield 'north bridge', stable((u > 9.16) & (u < 11.76) & (v > -20.51) &
                                  (v < -13.18) & (h > 15.9) & (h < 16.27)), 17.02
    yield 'west landing', stable((u > -39.1) & (u < -27.1) & (v > 4.98) &
                                  (v < 10.92) & (h > 8.68) & (h < 9.13)), 10.6
    yield 'west approach', stable((u > -39.1) & (u < -25.6) & (v > -10.91) &
                                   (v < .24) & (h > 7.36) & (h < 8.08)), 10.1


    u, v = ((data[:, :2] - [339.197467, -70.79068]) @ axes(-.13580885)).T
    yield '210 west terrace', stable((u > -13.91) & (u < -7.64) & (v > 34.41) &
                                      (v < 61.84) & (h > 12.3) & (h < 14.7)), 33.
    yield '210 monitor', stable((u > 27.78) & (u < 54.67) & (v > 48.12) &
                                (v < 52.33) & (h > 20.83) & (h < 23.86)), 28.
    yield '210 skylight', stable((np.hypot(u-12.411, v-42.981) < 2.53) &
                                 (h > 16.97) & (h < 18.35)), 33.
    yield '210 bike plaza', stable((u > -36.8) & (u < -24.09) & (v > 49.1) &
                                   (v < 61.1) & (h > 9.472) & (h < 10.24)), 10.77
    yield '210 access ramp', stable((u > 3.7) & (u < 18.1) & (v > 66.5) &
                                    (v < 69.63) & (h > 8.47) & (h < 10.81)), 11.87

    u, v = ((data[:, :2] - [340.94, -160.59]) @ axes(.49093358)).T
    # Identify the triangular canopy separately from the two cooling
    # enclosures. Drop a second set of rays from just above each landing
    # so that the roof and the higher landings do not intercept them.
    yield '214 stair roof', stable((u > -6.2) & (u < 3.8) & (v > 3.41) &
                                   (v < 22.4) & (h > 29.69) & (h < 30.76)), 34.
    yield '214 end roofs', stable(((u > 41.8) | (u < -43.37)) & (abs(u) < 46.02) &
                                  (v > -12.63) & (v < 14.34) & (h > 23.) & (h < 23.91)), 34.
    for target in [10.677, 14.791, 18.904, 23.018]:
        yield f'214 gallery {target:.1f}', stable((u > -4.5) & (u < 2.51) & (v > 9.1) &
                                                  (v < 17.06) & (abs(h-target) < .18)), target+1.34
    yield '214 street ramp', stable((u > 23.2) & (u < 44.48) & (v > -14.51) &
                                    (v < -12.89) & (h > 4.42) & (h < 6.05)), 6.87
    yield '214 mall', stable((u > 56.2) & (u < 63.61) & (v > -19.21) &
                             (v < 15.88) & (h > 4.27) & (h < 6.08)), 6.54
    yield '214 sidewalk', stable((u > -5.88) & (u < 44.34) & (v > -18.87) &
                                 (v < -17.03) & (h > 3.07) & (h < 4.96)), 5.71
    yield '214 court', stable((u > .13) & (u < 43.9) & (v > 9.) & (v < 14.17) &
                              (h > 5.61) & (h < 6.18)), 7.77


def check_wall(scene):
    # Cast horizontally into the side elevation from the dining terrace.
    # Separate the spandrels from the sill-to-head bands. Keep both the
    # window openings and the piers in the latter sample.
    origin, axis = [340.94, -160.59], axes(.49093358)
    data = cloud(364, -150, 397, -115).astype('f8')
    u, v = ((data[:, :2]-origin) @ axis).T
    h = data[:, 2]
    wall = (u > 43.22) & (u < 45.25) & (v > -5.88) & (v < 8.843) & (h > 10.5) & (h < 23.12)
    band = np.minimum.reduce([abs(h-y) for y in (12.503, 16.617, 20.732)]) <= 1.037
    for label, mask in [('214 spandrels', wall & ~band), ('214 window bands', wall & band)]:
        p = np.column_stack([np.full(mask.sum(), 46.6), v[mask]]) @ axis.T + origin
        ray = np.column_stack((p[:, 0], h[mask], p[:, 1])).astype('f4')
        back = np.zeros_like(ray)
        back[:, [0, 2]] = -axis[:, 0]
        x = 46.6 - scene.run(ray, back, query='DISTANCE')
        delta = abs(x - u[mask])
        print(f'{label:18s}{len(x):6d}  median {np.median(delta):7.3f}  '
              f'within 0.3m {np.mean(delta <= .3):7.2%}')


def check(folder, masks):
    scene, meshes = architecture(folder, plaza=None)
    terrain = np.fromfile(folder/'substrate.bin', '<f4').reshape(1024, 1024)
    print(f'{folder.name}  {len(meshes)} static meshes')
    check_wall(scene)
    for name, q, y in masks:
        if not len(q):
            raise ValueError(f'No stable returns at {name}')
        ray = q[:, [0, 2, 1]].astype('f4')
        ray[:, 1] = y
        down = np.zeros_like(ray)
        down[:, 1] = -1
        surface = y - scene.run(ray, down, query='DISTANCE')
        # A ray missing a bridge or a roof meets terrain, not the
        # large positive sentinel distance returned by Embree.
        surface = np.maximum(surface, map_coordinates(terrain, q[:, [1, 0]].T + 511.5, order=1))
        error = abs(surface - q[:, 2])
        tolerance = .3 if y < 26 or 'skylight' in name or 'terrace' in name else 1.
        print(f'{name:18s}{len(q):6d}  median {np.median(error):7.3f}  '
              f'within {tolerance:g}m {np.mean(error <= tolerance):7.2%}')


if __name__ == '__main__':
    cli = argparse.ArgumentParser()
    cli.add_argument('folder', type=Path, nargs='+')
    masks = list(areas())
    for folder in cli.parse_args().folder:
        check(folder, masks)
