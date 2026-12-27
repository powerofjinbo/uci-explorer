"""Run with python -m unittest discover -s tests -p '*_test.py'."""

from pathlib import Path
import sys
import unittest

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
from lightcharts import assign, charts, inner_coordinates
from solar_exchange import illumination, quantize, sectors


class ArchitecturalCharts(unittest.TestCase):
    def test_winding_and_ownership(self):
        points = np.zeros((12, 3), dtype="f")
        # A facade, a triangular soffit, and a roof cap. The roof starts
        # with a quad-like pair of triangles sharing an edge with a third.
        points[4:7] = [[3., 0., 0.], [0., 0., 1.], [0., 0., 0.]]
        faces = np.array([[0, 1, 2], [0, 2, 3], [4, 5, 6],
                          [7, 8, 9], [7, 9, 10], [7, 10, 11]], dtype="i")
        blocks = charts(points, faces)
        np.testing.assert_array_equal(blocks, [[0, 1, 2, 3], [6, 4, -1, 5]])
        xy = np.zeros((len(points), 2), dtype="i")
        assign(xy, blocks, np.array([False, True]), np.array([[2, 2], [8, 5]]),
               np.array([[6, 5], [4, 8]]))
        np.testing.assert_array_equal(xy[4:7], [[9, 13], [12, 6], [9, 6]])
        self.assertTrue((xy[7:] == 0).all())

    def test_triangle_borders_survive_bilinear_filtering(self):
        u, v = np.array([[.4], [.6], [.1], [.2], [.9]]), np.array([[.4], [.6], [.2], [.5], [.7]])
        triangular = np.array([True, True, True, True, False])
        u, v = inner_coordinates(u, v, triangular, np.array([5, 5, 1, 3, 5]),
                                 np.array([5, 5, 1, 1, 5]))
        np.testing.assert_allclose(u[0], u[1])
        np.testing.assert_allclose(v[0], v[1])
        np.testing.assert_allclose([u[2, 0], v[2, 0]], [1/3, 1/3])
        np.testing.assert_allclose([u[4, 0], v[4, 0]], [.9, .7])
        self.assertTrue(np.all((u+v)[triangular] < 1.))


class SolarPaths(unittest.TestCase):
    def test_packed_solar_coefficients(self):
        paths = np.array([[0., .046, .0225, .15, .002, .38, .556, .68]])
        packed = quantize(paths)
        raw = np.concatenate((packed & 15, packed >> 4), axis=1)
        delta = np.abs(raw/15 - np.sqrt(paths/.68))
        self.assertTrue(np.all(delta <= 1/30+.00001))

    def test_shadow_on_first_hit_and_one_sided_reflector(self):
        class District:
            def run(self, origins, dirs, query):
                # One open alcove, one deep in shadow, one occluded
                # beyond the local district, and one back face.
                return np.select([origins[:, 0] < .5, origins[:, 0] < 1.5],
                                 [1.e12, 3.], default=310.)

        n, samples = 96, 48
        selected, angles = sectors(n, samples)
        np.testing.assert_array_equal(selected.sum(axis=1), np.full(8, samples))
        np.testing.assert_allclose(np.linalg.norm(angles, axis=2), 1., atol=1.e-6)
        receivers = np.repeat(np.arange(4), n)
        origins = np.stack([np.arange(4), np.ones(4), np.zeros(4)], axis=1)
        total = illumination(District(), n, samples, (selected, angles), origins,
                             np.tile([0., -1., 0.], (4*n, 1)), {"tfar": np.ones(4*n)},
                             np.arange(4*n), np.zeros(4*n, dtype=int),
                             receivers, receivers < 3, np.array([[0., 1., 0.]]), np.array([.6]))
        self.assertGreater(total[0, 6], .45)
        np.testing.assert_allclose(total[0], total[2])
        np.testing.assert_array_equal(total[[1, 3]], np.zeros((2, 8)))

