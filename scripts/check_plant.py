"""Score the Student Center roof planes, terrace and plant rooms.

Pass the same --sites student.json for every generation. Masks include
overlapping geometry. A downward ray may see a railing or truss before
the surface which produced the measured return. These are diagnostics
of fit, including all misses, not an estimate of survey accuracy.
"""
from shapely import contains_xy

from check_bookstore import run
from fit_membranes import returns, patches
from survey import axes

# x0, x1, z0, z1, low, high on the main Student Center grid, metres.
SECTIONS = {
    'bookScreen': (34.93, 39.64, -6.954, 2.16, 6.01, 6.79),
    'bookLow': (36.117, 42.134, -6.913, 1.14, 3.86, 4.17),
    'westFoodPaving': (-39.848, -34.712, 8.322, 15.381, 3.387, 3.553),
    'westFoodParasol': (-39.476, -36.639, 12.627, 15.448, 5.933, 6.444),
    'westPlant': (-72, -61.226, -9.893, 6.652, 4.014, 7.451),
    'eastPlant': (-8.017, 11.1, -7.531, 1.26, 4.322, 7.241),
    'returnDuct': (-70.462, -66.784, -8.58, -3.677, 4.587, 6.116),
    'pyramid': (-67.265, -62.842, -14.118, -9.654, 4.189, 5.69),
    'clerestory': (-33.842, -23.219, -15.92, -12.493, 4.091, 6.731),
    'crystalDrain': (-33.761, -23.092, -12.139, -2.171, 6.568, 6.827),
    'crystalSteel': (-22.509, -7.826, -17.183, -1.816, 6.223, 6.624),
    'upperOffice': (-68.561, -34.188, -25.522, 16.467, 7.227, 9.12),
}


def sections(site):
    p = returns(site)
    x, z, h = p.T
    grid = site['grid']

    def campus(mask):
        q = p[mask]
        q[:, :2] = q[:, :2] @ axes(grid['angle']).T + [grid['x'], grid['z']]
        return q

    for name, (a, b, c, d, low, high) in SECTIONS.items():
        keep = (x > a) & (x < b) & (z > c) & (z < d) & (h > low) & (h < high)
        yield name, campus(keep), 26., False
    for name, poly, band, _ in patches(site):
        keep = contains_xy(poly.buffer(-.254), x, z) & (h > band[0]) & (h < band[1])
        yield name+'Field', campus(keep), 26., False


if __name__ == '__main__':
    run(sections)
