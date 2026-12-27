"""Run with python -m unittest discover -s tests -p '*_test.py'."""

from pathlib import Path
import sys
import unittest

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
from lightcharts import assign, charts, inner_coordinates
from interreflection import incident, reflected, decode, combine
from sky_transfer import moments, sky_codes, SPAN
from solar_exchange import illumination, quantize, sectors
from textile import optical_split, sheet_transport


class ShadeFabric(unittest.TestCase):
    @staticmethod
    def shade(covered=False, n=2):
        class Courtyard:
            def run(self, origins, directions, query):
                # An opaque roof directly over the second triangle.
                blocked = (origins[:, 0] > 2.) & (directions[:, 1] > 0.)
                return np.where(blocked & covered, 1., 1.e12)

        points = np.array([[0., 0., 0.], [0., 0., 1.], [1., 0., 0.],
                           [4., 0., 0.], [4., 0., 1.], [5., 0., 0.]], 'f')
        faces = np.array([[0, 1, 2], [3, 4, 5], [2, 1, 0], [1, 4, 3]])
        normals = np.array([[0., 1., 0.], [0., 1., 0.], [0., -1., 0.], [0., 1., 0.]], 'f')
        dye = np.tile(np.array([.813, .424, .067], 'f'), (n, 1))
        return sheet_transport(Courtyard(), points, faces, normals, np.arange(n),
                               dye, sectors(48, 24))

    def test_pigments_absorb_some_light(self):
        dye = np.linspace(0., 1., 256)
        r, t = optical_split(dye)
        self.assertLess(np.max(r+t), 1.)
        self.assertTrue(np.all(np.diff(t) >= 0.))
        self.assertEqual(t[0]+r[0], 0.)

    def test_reverse_winding_preserves_receiver_side(self):
        indices, rgb, sun = self.shade(n=3)
        np.testing.assert_array_equal(indices, [0, 1, 2, -1])
        np.testing.assert_allclose(rgb[0], rgb[2, ::-1], atol=1.e-6)
        np.testing.assert_allclose(sun[0], sun[2, ::-1], atol=1.e-6)
        self.assertGreater(rgb[0, 1, 0], 2.*rgb[0, 1, 2])
        self.assertGreater(sun[0, 1, 6], .08)
        self.assertGreater(sun[0, 0, 6], sun[0, 1, 6])

    def test_upper_obstruction_and_empty_lookup(self):
        _, rgb, sun = self.shade(covered=True)
        self.assertGreater(rgb[0, 1].sum(), .3)
        np.testing.assert_array_equal(rgb[1], 0.)
        np.testing.assert_array_equal(sun[1], 0.)
        index, rgb, _ = self.shade(n=0)
        self.assertEqual(len(rgb), 0)
        np.testing.assert_array_equal(index, -1)


class IndirectReflection(unittest.TestCase):
    def test_energy_and_colour_at_a_diffuse_hit(self):
        # Two out of four rays find sunlit panels. The first receiver
        # sees a red wall. A second receiver sees no reflecting surface.
        field = np.zeros((2, 10), dtype='u1')
        field[:, :3] = 255
        field[:, 4] = 15
        pigment = np.tile(np.array([.6, .25, .05]), (2, 1))
        flux, lobes = reflected(field, pigment, np.array([.24, .24]),
                                np.array([0, 0]), 2, 4)
        np.testing.assert_allclose(flux[0], pigment[0] / (2*1.49), rtol=.00001)
        np.testing.assert_allclose(lobes[0, 0], .68*.24/2, rtol=.00001)
        np.testing.assert_array_equal(lobes[0, 1:], 0.)
        np.testing.assert_array_equal(lobes[1], 0.)
        result = np.zeros((2, 10), dtype='u1')
        result[:, [3, 8, 9]] = [242, 91, 188]
        out = combine(result, flux, lobes)
        np.testing.assert_array_equal(out[:, [3, 8, 9]], result[:, [3, 8, 9]])
        a, b = decode(out)
        np.testing.assert_allclose(a, flux, atol=.013)
        np.testing.assert_allclose(b, lobes, atol=.013)
        np.testing.assert_array_equal(combine(field, flux*0., lobes*0.), field)

    def test_unmapped_and_backfacing_contacts_do_not_leak(self):
        chart = np.array([[1, 1], [9, 1], [1, 9], [0, 0]], 'u2')
        faces = np.array([[0, 1, 2], [0, 1, 3]])
        hit = dict(primID=np.array([0, 0, 1, -1, 2, 0]),
                   tfar=np.array([1., 1., 1., 1., 1., 182.]),
                   u=np.full(6, .25), v=np.full(6, .5))
        directions = np.tile([0., -1., 0.], (6, 1))
        directions[1, 1] = 1.
        normal = np.tile([0., 1., 0.], (2, 1))
        valid, surface, x, y = incident(chart, faces, hit, directions, normal, 2)
        np.testing.assert_array_equal(np.stack((valid, surface, x, y)), [[0], [0], [2], [4]])


class SkyTransfer(unittest.TestCase):
    def test_bright_openings_at_equal_elevations(self):
        # A cosine-weighted hemisphere and two mirrors of an aperture.
        n = 1024
        h = np.sqrt((np.arange(n)+.5)/n)
        r = np.sqrt(1.-h*h)
        first = np.stack((r, h, h*0.), 1)
        d = np.vstack((first, first*[-1., 1., 1.])).astype('f')
        sign = d[:, 0] > 0.
        integral = lambda m: moments(d, m, len(d))[0]
        sky = integral(np.ones(2*n, bool))
        np.testing.assert_allclose(sky, 0., atol=.0001)
        plus, minus = integral(sign), integral(~sign)
        self.assertGreater(plus[0], .33)
        np.testing.assert_allclose(plus+minus, sky, atol=.0001)
        self.assertGreater(integral(d[:, 1] < .32)[-1], 0.)
        self.assertLess(integral(d[:, 1] > .72)[-2], 0.)
        np.testing.assert_array_equal(integral(d[:, 1] < 0.), np.zeros(4))

    def test_signed_codes_and_neutral_point(self):
        x = np.stack((np.zeros(4), SPAN, -SPAN, SPAN*[1,-1,-1,1]))
        np.testing.assert_array_equal(sky_codes(x),
            [[0,0], [0x77,0x77], [0x99,0x99], [0x97,0x79]])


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

