"""Diffuse daylight exchange between the surveyed surfaces.

A second, coarser parameterization follows the exact same facade patches
as the high-frequency visibility map. Cosine-weighted paths carry the
daylight at their first intersection back to the receiver. Keep the direct
sky and the colour transfer separate, so the browser can relight them.
"""
from pathlib import Path
import json
import os

import numpy as np
from PIL import Image
from embreex import rtcore_scene, mesh_construction
from ray_batches import fingerprint, trace_batches
from interreflection import interreflection
from textile import sheet_transport, optical_split
from sky_transfer import moments, sky_codes
from lightcharts import assign, inner_coordinates
from solar_exchange import canopy, sectors, illumination, quantize, DIRECTIONS


def terrain(root):
    # The near campus is sufficient for colour bleeding. Subtract a small
    # offset from the grade below the actual steps and concrete decks.
    ground = np.fromfile(root / "substrate.bin", "<f4").reshape(1024, 1024)
    k = np.arange(0, 1024, 2, dtype='i')
    h = ground[k[:, None], k]
    coord = k.astype('f') - 511.5
    x, z = np.meshgrid(coord, coord)
    p = np.stack((x, h-.068, z), 2).reshape(-1, 3)
    n = len(k)
    base = np.arange(n*n, dtype='i').reshape(n, n)[:-1, :-1].ravel()
    tris = np.concatenate([base[:, None]+np.array(face, 'i')
                           for face in ((0, n, 1), (n, n+1, 1))])
    # This is the same colour data as the WebGL ground, in linear light.
    ext = json.loads(Path('public/data/campus.json').read_text())['extent']
    image = np.asarray(Image.open('public/data/basepaths.webp').convert('RGB'))
    i = ((p[:, 0] - ext[0]) * (image.shape[1]/ext[2])).astype('i')
    j = ((p[:, 2] - ext[1]) * (image.shape[0]/ext[3])).astype('i')
    colour = (image[j, i].astype('f')/255.)**2.2
    plants = (colour[:, 1] > colour[:, 0]*.921) & (colour[:, 1] > colour[:, 2]*1.27)
    colour[plants] *= [.54, .58, .716]
    return p, tris, colour


def sky_exchange(root, meshes, pts, faces, ambient, uv, directional):
    albedo = np.concatenate([
        np.fromfile(root / f'{m["id"]}.color', '<f4').reshape(-1, 3) for m in meshes
    ])
    mode = np.concatenate([np.fromfile(root / f'{m["id"]}.f', 'u1') for m in meshes])
    # Coated vision glass reflects mostly specularly. The diffuse lobe
    # excludes the energy that will be carried by planar reflections.
    albedo[np.isin(mode, [1, 22, 57, 60, 62])] *= .159
    albedo[np.isin(mode, [2, 7, 9, 10])] *= .518
    albedo[np.isin(mode, [14, 17, 26])] *= .364
    albedo[mode == 8] = 0.
    membranes = np.flatnonzero(mode[faces[:, 0]] == 30)
    textile = albedo[faces[membranes, 0]]
    albedo[mode == 30] = optical_split(albedo[mode == 30])[0]
    pos, tris, floor = terrain(root)
    albedo = np.vstack((albedo, floor))
    uv_floor = np.rint(pos[:, (0, 2)]+512.5).astype(uv.dtype)
    chart = np.vstack((uv, uv_floor)).astype('f')-1.
    F = np.vstack((faces, tris+len(pts))).astype('i')
    P = np.vstack((pts, pos)).astype('f')
    if directional:
        trees, leaves = canopy(root)
        F = np.vstack((F, leaves+len(P)))
        P = np.vstack((P, trees))
        albedo = np.vstack((albedo, np.tile(np.array([.088, .143, .059], 'f'), (len(trees), 1))))
        chart = np.vstack((chart, np.zeros((len(trees), 2), 'f')))
    surface = P[F]
    normal = np.cross(surface[:, 1]-surface[:, 0], surface[:, 2]-surface[:, 0])
    normal /= np.maximum(.00001, np.linalg.norm(normal, axis=1))[:, None]
    # Irradiance of a slope under a diffuse sky, with partial return
    # from the rest of the hemisphere for subsequent bounces.
    incoming = .084+.916*(.5+.5*normal[:, 1])
    pigment = np.minimum(.827, albedo[F[:, 0]])
    transfer = pigment*incoming[:, None]
    reflectance = (pigment[:, 0]*.2126+pigment[:, 1]*.7152+pigment[:, 2]*.0722).astype('f')
    structure = rtcore_scene.EmbreeScene()
    geo = mesh_construction.TriangleMesh(structure, P, F)
    structure.run(np.zeros((1, 3), 'f'), np.array([[0, 1, 0]], 'f'))
    lookup = chart[F]
    # Triangle UV deltas have the same origin as Embree's barycentrics.
    lookup[:, 1:] -= lookup[:, 0:1]
    light = (ambient.astype('f')/63.)**1.51
    light[0, 0] = .806
    return structure, geo, P, F, transfer, lookup, normal, light, reflectance, membranes, textile


def diffuse_light(root, meshes, pts, faces, patches, normals, scale, vertices,
                  raw_swap, pack, visibility, uv, key, jobs, log):
    edge = 2048
    rays = int(os.getenv('BOUNCE_RAYS', '96'))
    # Save room for the soffits, reveals and plazas. Beyond the academic
    # core haze dominates the chromatic contribution from nearby walls.
    length = np.linalg.norm(patches[:, [1, 3]]-patches[:, 0:1], axis=2)
    distance = np.linalg.norm(patches[:, 0, (0, 2)], axis=1)
    keep = ((distance < 690) & (length.prod(1) > .012)) | (scale >= 4.2)
    ids = vertices[keep]
    length = length[keep]
    n = normals[keep]
    corners = patches[keep].copy()
    weight = np.sqrt(scale[keep])*.61
    weight *= np.where(distance[keep] < 446., 1., .403)
    weight *= np.where(length.prod(1) > 139., .68, 1.)
    density = 1.0
    for _ in range(7):
        size = np.clip(1.+np.floor(length*weight[:, None]*density+.18), 1., 116.).astype('i')
        adjustment = (edge*edge*.976/np.sum(size[:, 0]*size[:, 1]))**.5
        if .995 < adjustment < 1.005:
            break
        density *= adjustment
    while True:
        rows, sizes, origins, swapped = pack(size, edge, 0)
        if rows <= edge:
            break
        density *= .976
        size = np.clip(1.+np.floor(length*weight[:, None]*density+.18), 1., 116.).astype('i')
    corners[swapped] = corners[swapped][:, [0, 3, 2, 1]]
    start = corners[:, 0]
    span = corners[:, 1]-start
    rise = corners[:, 3]-start
    twist = corners[:, 2]-start-span-rise
    texel = np.zeros_like(uv)
    final_swap = swapped ^ raw_swap[keep]
    assign(texel, ids, final_swap, origins, sizes)
    triangles = ids[:, 2] < 0

    area = sizes[:, 0]*sizes[:, 1]
    end = area.cumsum()
    pixels = int(end[-1])
    log("bounce atlas", len(ids), "charts", pixels, "texels",
        round(pixels*rays/1e6, 2), "million rays")
    # Keep the vertex data and its owning buffers alive through all workers.
    paths = min(rays, int(os.getenv('SOLAR_SAMPLES', '48')))
    directional = paths > 0
    angular = directional and os.getenv('SKY_ANGULAR', '1') != '0'
    grid = sectors(rays, paths) if directional else None
    scene, geometry, P, F, colour, coords, hit_normal, sky, pigment, fabric, dye = sky_exchange(
        root, meshes, pts, faces, visibility, uv, directional)
    sheet_id, cloth_sky, cloth_sun = sheet_transport(scene, P, F, hit_normal, fabric, dye, grid)
    log("fabric transmission", len(fabric), "triangles")
    if directional:
        log('diffuse sunlight', paths, 'rays per sector,', len(P)-len(pts)-512*512, 'canopy vertices')

    def samples(count, phase=0.):
        t = np.arange(count, dtype='f') + .5
        r = np.sqrt(t/count)
        a = t*2.39996323 + phase
        return np.stack((r*np.cos(a), r*np.sin(a), np.sqrt(1.-t/count)), axis=1)

    def orient(hemisphere, normal):
        north = np.zeros_like(normal)
        vert = np.abs(normal[:, 1]) > .965
        north[~vert, 1] = 1
        north[vert, 2] = 1
        side = np.cross(north, normal)
        side /= np.maximum(.000001, np.linalg.norm(side, axis=1))[:, None]
        basis = np.stack((side, np.cross(normal, side), normal), 1)
        return (hemisphere @ basis).reshape(-1, 3).astype('f', copy=False)

    primary = samples(rays)

    def hemisphere_light(point, normal):
        dirs = orient(primary, normal)
        rays_from = np.repeat(point+normal*.032, rays, axis=0)
        hit = scene.run(rays_from, dirs, query='INTERSECT', output=1)
        face = hit['primID']
        up = dirs[:, 1]
        # Evaluate an overcast sky distribution on the open directions.
        empty = ((face < 0) | (hit['tfar'] > 116.)) & (up > 0.)
        skylight = (empty*(.638+.543*up)).reshape(-1, rays).mean(1)
        valid = np.flatnonzero((face >= 0) & (hit['tfar'] < 91.))
        surface = face[valid]
        uv0, du, dv = coords[surface].transpose(1, 0, 2)
        ij = np.rint(uv0+du*hit['u'][valid, None]+dv*hit['v'][valid, None]).astype('i')
        x, y = np.maximum(ij, 0).T
        inc = (hit_normal[surface]*dirs[valid]).sum(1)
        front = np.where(inc < -.00001, 1., .054).astype('f')
        energy = front*(.072+.928*sky[y, x])
        flux = colour[surface]*energy[:, None]
        # Replace the opaque response, keeping the solid angle already
        # accounted for by cosine sampling from the receiving surface.
        row = sheet_id[surface]
        sheets = np.flatnonzero(row >= 0)
        if len(sheets):
            side = (inc[sheets] >= 0).astype('i')
            front[sheets] = 0.
            flux[sheets] = cloth_sky[row[sheets], side]
        total = np.zeros((len(point), 4), 'f')
        receiver = valid // rays
        for k in range(3):
            total[:, k] = np.bincount(receiver, flux[:, k], len(point))/rays
        total[:, 3] = skylight
        # Six bits for projected sky, five for each diffuse channel.
        total[:, :3] = np.sqrt(np.clip(total[:, :3]*1.49, 0., 1.))
        codes = np.array([31., 31., 31., 63.], 'f')
        packed = np.rint(np.rint(np.clip(total, 0., 1.)*codes)*(255./codes)).astype('u1')
        if directional:
            sun = illumination(scene, rays, paths, grid, point+normal*.032, dirs, hit, valid,
                               surface, receiver, front, hit_normal, pigment)
            if len(sheets):
                np.add.at(sun, receiver[sheets], cloth_sun[row[sheets], side]/rays)
            packed = np.hstack((packed, quantize(sun)))
        if angular:
            packed = np.hstack((packed, sky_codes(moments(dirs, empty, rays))))
        return packed

    def coordinates(bounds):
        lo, hi = bounds
        seq = np.arange(lo, hi)
        patch = np.searchsorted(end, seq, side='right')
        w, h = sizes[patch].T
        j, i = np.divmod(seq-end[patch]+area[patch], w)
        x, y = origins[patch].T
        offsets = (y+j)*edge+x+i

        def along(a, b):
            t = (.182+(b-1.-.364)*a/np.maximum(b-1, 1))/np.maximum(b-1, 1)
            return np.where(b == 1, .5, t).astype('f')[:, None]

        u, v = along(i, w), along(j, h)
        u, v = inner_coordinates(u, v, triangles[patch], w, h)
        p = start[patch]+span[patch]*u+rise[patch]*v+twist[patch]*(u*v)
        return offsets, p, n[patch]

    def gather(bounds):
        offsets, p, norm = coordinates(bounds)
        return offsets, hemisphere_light(p, norm)

    block = min(4096, max(512, 286720//rays))
    work = [(j, min(j+block, pixels)) for j in range(0, pixels, block)]
    shape = (edge, edge, 10 if angular else 8 if directional else 4)
    signature = fingerprint('exchange-6' if angular else 'exchange-5', key, rays, paths,
                            DIRECTIONS, P, F, colour, texel, fabric, cloth_sky, cloth_sun)
    result = trace_batches("bounce", signature, gather, work, np.zeros(shape, 'u1'), jobs, log)
    extra = min(rays, int(os.getenv('SECONDARY_RAYS', '72')))
    if directional and extra > 0:
        # Use a rotated sample sequence and the converged first field.
        # Separate cache keys let a surface exchange resume without
        # repeating the primary sky and sun paths.
        secondary = samples(extra, .81753)
        first = result

        def gather_second(bounds):
            offsets, p, norm = coordinates(bounds)
            directions = orient(secondary, norm)
            values = interreflection(scene, faces, hit_normal, colour, pigment, texel,
                                     first, offsets, p+norm*.032, directions)
            return offsets, values

        second_key = fingerprint('indirect-1', signature, extra, first)
        log("second reflection", round(pixels*extra/1e6, 2), "million rays")
        result = trace_batches("secondary", second_key, gather_second, work,
                               np.zeros(shape, 'u1'), jobs, log)
    # Four quadrants of the G channel share the R8 visibility texture.
    # The distinction matters on GPUs with only sixteen texture samplers.
    def quadrants(k):
        return np.block([[result[..., k], result[..., k+1]],
                         [result[..., k+2], result[..., k+3]]])
    return (quadrants(0), texel, quadrants(4) if directional else None,
            result[..., 8:].transpose(2, 0, 1) if angular else None)
