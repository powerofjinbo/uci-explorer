"""A second diffuse reflection on the actual visible architecture.

Use the previously integrated fields at the first intersection. A path
from the sun to a pavement, then onto a wall, then to an overhang now has
a non-zero contribution on the overhang. Keep the eight sun directions
independent all the way through the exchange.
"""
import numpy as np
from solar_exchange import quantize


def decode(codes):
    # RGB transfer uses a separate power curve from the eight solar lobes.
    # Exclude the open sky field. Direct sky at the first intersection
    # is already included in the one-reflection solution.
    rgb = (codes[:, :3].astype('f')/255.)**2 / 1.49
    packed = codes[:, 4:8]
    sun = np.hstack((packed & 15, packed >> 4)).astype('f')**2 * (.68/225.)
    return rgb, sun


def combine(codes, rgb, solar):
    first, direct = decode(codes)
    diffuse = np.rint(np.sqrt(np.minimum(1., (first+rgb)*1.49))*31.)
    out = codes.copy()
    out[:, :3] = np.rint(diffuse*(255./31.)).astype('u1')
    out[:, 4:8] = quantize(direct+solar)
    return out


def incident(lookup, faces, hit, directions, normals, surface_count):
    """Map the hit to the appropriate incoming-light chart.

    The terrain and simplified crown volumes have no receiver charts.
    Ignore those hits, back faces and detached triangle corner data.
    """
    prim = hit['primID']
    keep = np.flatnonzero((prim >= 0) & (prim < surface_count) & (hit['tfar'] < 91.))
    surface = prim[keep]
    front = np.einsum('ij,ij->i', directions[keep], normals[surface]) < -.00001
    keep = keep[front]
    abc = lookup[faces[prim[keep]]]
    good = np.all(abc[:, :, 0] > 0, axis=1)
    keep = keep[good]
    a, b, c = abc[good].transpose(1, 0, 2).astype('f')
    uv = a + (b-a)*hit['u'][keep, None] + (c-a)*hit['v'][keep, None]
    i, j = np.rint(uv).astype('i').T - 1
    return keep, prim[keep], i, j


def reflected(codes, albedo, luma, receiver, count, rays):
    rgb, direct = decode(codes)
    def reduce(values):
        result = np.empty((count, values.shape[1]), 'f')
        for k in range(values.shape[1]):
            result[:, k] = np.bincount(receiver, values[:, k], minlength=count)/rays
        return result
    return reduce(rgb*albedo), reduce(direct*luma[:, None])


def interreflection(scene, faces, normal, diffuse, reflectance, charts, source,
                    offsets, origin, directions):
    # Integrate over the receiver hemisphere. The cosine belongs to the
    # sampling density. Only the diffuse reflectance of the hit remains.
    rays = len(directions)//len(origin)
    hit = scene.run(np.repeat(origin, rays, axis=0), directions,
                    query='INTERSECT', output=1)
    valid, surface, i, j = incident(charts, faces, hit, directions, normal, len(faces))
    # Remove the orientation factor used in the first diffuse-sky estimate.
    # The first-bounce irradiance here already accounts for orientation.
    weight = .084+.916*(.5+.5*normal[surface, 1])
    albedo = diffuse[surface]/weight[:, None]
    rgb, sun = reflected(source[j, i], albedo, reflectance[surface],
                         valid//rays, len(origin), rays)
    result = source.reshape(-1, source.shape[2])[offsets]
    return combine(result, rgb, sun)

