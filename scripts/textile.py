"""Two-sided diffuse transport through the campus shade sails.

Each visible receiver sees reflection from its side of the fabric and
transmission from the reverse side. Integrate the illumination incident on
each side separately. A second, overlapping shade sail can occlude the sky.
The dye and scattering fraction are appearance estimates, not lab readings.
"""
import numpy as np


def optical_split(pigment):
    dye = np.clip(pigment, 0., .827)
    rho = .773*dye
    tau = .285*np.sqrt(dye)
    return rho, tau


def hemisphere(normals, count):
    # World-space cosine-weighted directions for the incident sky.
    a = np.arange(count, dtype='f')+.5
    r = np.sqrt(a/count)
    phi = a*2.39996323
    local = np.stack((r*np.cos(phi), np.sqrt(1.-r*r), r*np.sin(phi)), 1)
    u = np.zeros_like(normals)
    vertical = np.abs(normals[:, 1]) > .91
    u[vertical, 2], u[~vertical, 1] = 1., 1.
    s = np.cross(normals, u)
    s /= np.maximum(np.linalg.norm(s, axis=1, keepdims=True), 1.e-6)
    return local @ np.stack((s, normals, np.cross(normals, s)), 1)


def unobstructed(scene, start, directions):
    shape = directions.shape[:2]
    origin = np.repeat(start, shape[1], 0).astype('f')
    rays = np.ascontiguousarray(directions.reshape(-1, 3), 'f')
    hit = scene.run(origin, rays, query='DISTANCE')
    return (hit.reshape(shape) > 240.) & (directions[:, :, 1] > 0.)


def side_light(scene, centers, normals, grid):
    result = np.zeros((len(normals), 9), 'f')
    start = centers + normals*.018
    sky = hemisphere(normals, 96)
    visible = unobstructed(scene, start, sky)
    result[:, 0] = np.mean(visible*(.638+.543*sky[:, :, 1]), axis=1)
    if grid is None:
        return result
    selected, axes = grid
    for i, directions in enumerate(axes):
        d = directions[selected[i]]
        dot = normals @ d.T
        beams = np.broadcast_to(d, (len(normals), *d.shape))
        exposed = unobstructed(scene, start, beams)
        result[:, i+1] = np.mean(np.maximum(0., dot)*exposed, axis=1)
    return result


def sheet_transport(scene, points, faces, normals, indices, pigment, grid):
    # Coincident triangles can return either winding from the intersection
    # engine. Store the two responses in winding order, then select the
    # one visible to the receiver with the actual incidence sign.
    index = np.full(len(faces), -1, 'i')
    index[indices] = np.arange(len(indices))
    rgb = np.zeros((len(indices), 2, 3), 'f')
    sun = np.zeros((len(indices), 2, 8), 'f')
    for a in range(0, len(indices), 2048):
        s = slice(a, a+2048)
        ids = indices[s]
        xyz = points[faces[ids]].mean(axis=1)
        n = normals[ids]
        first = side_light(scene, xyz, n, grid)
        second = side_light(scene, xyz, -n, grid)
        reflected, transmitted = optical_split(pigment[s])
        luma = np.array([.2126, .7152, .0722], 'f')
        for side, (near, far) in enumerate(((first, second), (second, first))):
            rgb[s, side] = reflected*near[:, :1] + transmitted*far[:, :1]
            sun[s, side] = ((reflected@luma)[:, None]*near[:, 1:]
                            + (transmitted@luma)[:, None]*far[:, 1:])
    return index, rgb, sun
