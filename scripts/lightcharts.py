"""Surface charts for the architectural visibility and exchange passes."""
import numpy as np


def charts(points, faces):
    """Identify independent quads and triangles from Batch.

    Roof caps may share vertices between many faces. Exclude them even
    when an ear happens to use three consecutive vertices. This also
    guards against a group of cap indices masquerading as Batch.quad.
    """
    count = np.bincount(faces.ravel(), minlength=len(points))
    i = np.flatnonzero(
        (faces[:-1, 0] == faces[1:, 0])
        & (faces[:-1, 2] == faces[1:, 1])
        & (faces[:-1, 0]+1 == faces[:-1, 1])
        & (faces[:-1, 0]+2 == faces[:-1, 2])
        & (faces[:-1, 0]+3 == faces[1:, 2])
    )
    quads = faces[i, 0, None]+np.arange(4, dtype='i')
    quads = quads[(count[quads] == [2, 1, 2, 1]).all(1)]
    singles = faces[(count[faces] == 1).all(1)]
    if not len(singles):
        return quads
    # Give the longest edge to the diagonal of a rectangular chart.
    # Rotate cyclically so the winding, hence its normal, stays intact.
    p = points[singles]
    edges = np.roll(p, -1, axis=1)-np.roll(p, 1, axis=1)
    origin = np.argmax(np.sum(edges**2, axis=2), axis=1)
    triangles = np.full((len(singles), 4), -1, 'i')
    cols = (origin[:, None]+np.arange(3)) % 3
    triangles[:, (0, 1, 3)] = np.take_along_axis(singles, cols, axis=1)
    return np.concatenate((quads, triangles))


def assign(texel, ids, swapped, origins, sizes):
    for j, corner in enumerate(((0, 0), (1, 0), (1, 1), (0, 1))):
        vertex = np.where(swapped, ids[:, (-j) % 4], ids[:, j])
        keep = vertex >= 0
        texel[vertex[keep]] = origins[keep]+(sizes[keep]-1)*corner+1


def inner_coordinates(u, v, triangular, width, height):
    """Reflect the unused half of each chart across the diagonal.

    The extension is continuous on the edge. In particular at a sharp
    mitre the bilinear sampler sees the same side of the wall on every tap.
    """
    short = triangular & (height == 1)
    v[short] = .5*(1.-u[short])
    point = short & (width == 1)
    u[point], v[point] = 1./3., 1./3.
    sel = triangular & ((u+v)[:, 0] > 1.)
    u[sel], v[sel] = 1.-v[sel], 1.-u[sel]
    # Scale the barycentric coordinates towards the interior by just
    # enough to keep sample origins away from a coplanar seam.
    u[triangular] = .008+.976*u[triangular]
    v[triangular] = .008+.976*v[triangular]
    return u, v
