"""Angular moments of the visible sky, integrated in the receiver frame.

Horizontal directions are expressed in the campus coordinate system.  The
other two modes distinguish high openings from the bright low-altitude band.
All four modes vanish for an unobstructed, upward-facing Lambertian patch.
"""
import numpy as np

# 2 * integral from 0 to 1 of h exp(-5 h) dh
HORIZON = 2. * (1. - 6. * np.exp(-5.)) / 25.
SPAN = np.array([.44, .44, .21, .13], dtype='f')


def moments(dirs, clear, rays):
    """The base exposure .638 + .543 h integrates to one at full sky."""
    h = dirs[:, 1]
    def project(sample):
        return (sample*clear).reshape(-1, rays).mean(1, dtype='f')
    return np.stack((project(dirs[:, 0]), project(dirs[:, 2]),
                     project(2./3. - h),
                     project(np.exp(-5. * np.maximum(h, 0.)) - HORIZON)), 1)


def sky_codes(integrals):
    # Symmetric signed power curve. Code zero is exactly zero even after
    # conversion to the unsigned RGBA8 texture on the client.
    v = np.clip(integrals / SPAN, -1., 1.)
    level = np.rint(np.sign(v)*np.abs(v)**(2./3.)*7.).astype('i1')
    code = (level.astype('u1') & 15)
    return code[:, ::2] | (code[:, 1::2] << 4)

