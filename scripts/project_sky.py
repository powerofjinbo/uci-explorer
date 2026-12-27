"""Recompute the clear-sky RGB keys used by src/world/skyDistribution.ts.

This low-frequency model uses the same two panoramas as the runtime sky.
Work in the frame of the sun. Sample uniformly in solid angle and normalise
against an unobstructed horizontal receiver. The finite solar disc, moon,
atmospheric fog and cloud cover are handled separately at runtime.
"""
from pathlib import Path

import numpy as np
from PIL import Image


DATA = Path(__file__).resolve().parents[1]/'public'/'data'
HEIGHTS = (.05, .17, .31, .55, .78, .98)


def smooth(lo, hi, x):
    t = np.clip((x-lo)/(hi-lo), 0., 1.)
    return t*t*(3.-2.*t)


def project(steps=165):
    h, phi = np.meshgrid((np.arange(steps)+.5)/steps,
                         (np.arange(4*steps)+.5)/(4*steps)*2.*np.pi-np.pi)
    horiz = np.sqrt(1.-h*h)
    axis = horiz*np.cos(phi)
    basis = np.stack((axis, 2./3.-h, np.exp(-5.*h)-.07677), -1).reshape(-1, 3)

    def read(name):
        with Image.open(DATA/(name+'.webp')) as im:
            return np.array(im.convert('RGB'), dtype='f8')/255.

    def samples(img, scale, origin):
        u = (phi/(2.*np.pi)+origin) % 1.
        v = .5-np.arctan2(h*scale, horiz)/np.pi
        return img[(v*img.shape[0]).astype(int), (u*img.shape[1]).astype(int)]**2.2

    clear = read('cumulus')
    low = samples(read('dusk'), 1., .595)
    haze = .1+.9*smooth(0., .084, h)[..., None]
    for el in HEIGHTS:
        cos_a = np.clip(h*el + axis*np.sqrt(1.-el*el), 0., 1.)[..., None]
        scale = np.clip(1.105/max(.34, np.tan(np.arcsin(el))), .715, 1.47)
        day = samples(clear, scale, .598)*[.92, 1.12, 1.31]*.83 + [.003, .02, .066]
        glow = np.array([1.35, .36, .092])+smooth(.01, .32, el)*np.array([0., .77, .778])
        dusk = low*([1.64, .92, .58]-smooth(.035, .49, el)*np.array([.81, .14, -.42]))
        f = smooth(.035, .34, el)
        sky = dusk*(1.-f)+day*f
        sky += glow*(.17*cos_a**8 + .35*cos_a**96 + .82*cos_a**614)
        sky *= 1.+.16*(1.-smooth(0., .7, np.arcsin(h))[..., None])
        sky = sky*haze + (1.-haze)*[.56, .69, .861]
        ref = np.mean(sky*(2.*h)[..., None], (0, 1))
        coeff = np.linalg.lstsq(basis, (sky/ref-1.).reshape(-1, 3), rcond=None)[0]
        yield el, coeff


if __name__ == '__main__':
    for sine, rgb in project():
        print('  [' + f'{sine:.2f}, ' +
              ', '.join(','.join(f'{c:.3f}' for c in col) for col in rgb) + '],')
