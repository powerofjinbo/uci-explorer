"""Compare model geometry to the same stable high-return sites across revisions.

    python scripts/survey.py --index
    mkdir -p /tmp/scene
    BAKE_DIR=/tmp/scene EXPORT_SCENE=1 node scripts/skylight.mjs
    python scripts/check_roofs.py /tmp/scene 303 314 308
    node scripts/registered_roofs.mjs > /tmp/outlines.json
    python scripts/check_roofs.py /tmp/scene 304 404 --outlines /tmp/outlines.json

The default uses the original map outline plus six metres. The optional
registered outlines select returns inside the corrected walls, without
light wells or the extra margin, and use the corrected roof threshold.
Pass one fixed outline file to both revisions. Report both sample sets.
Use --pooled to also report quantiles over all selected returns. Each site
contributes its own samples. Margins on adjacent sites can overlap.

This checks horizontal roof coverage and vertical fit, not window detail or
survey-grade ground truth. Mixed-age returns, canopies and small mechanical
fixtures can remain as outliers. Input scans also inform the modelling.
"""
import argparse
from pathlib import Path
import json

import numpy as np
from scipy.spatial import cKDTree
from shapely import contains_xy
from shapely.geometry import Polygon
from embreex import rtcore_scene, mesh_construction
from survey import axes, cloud, survey, frame


def architecture(folder, *, plaza=False):
    scene = rtcore_scene.EmbreeScene()
    meshes = []
    for m in json.loads((folder/'meshes.json').read_text()):
        if plaza is not None and (m['group'] == 'plaza') != plaza:
            continue
        base = folder / str(m['id'])
        vertices = np.fromfile(base.with_suffix('.pos'), '<f4').reshape(-1, 3)
        faces = np.fromfile(base.with_suffix('.j'), '<i4').reshape(-1, 3)
        meshes.append(mesh_construction.TriangleMesh(scene, vertices, faces))
    return scene, meshes


def supported(q):
    # Planar support in an 0.82 m neighbourhood with a 0.26 m vertical
    # semiaxis. Reject isolated points and most mid-canopy vegetation.
    tree = cKDTree(q * [1., 1., .82/.26])
    return q[tree.query_ball_point(tree.data, .82, return_length=True) >= 5]


def registered(code, outlines):
    # Two distinct buildings can share a number. Resolve the source object
    # first, in exactly the same way as in the original map check.
    source = frame(code)[-1]
    b = outlines.get(str(source['id']))
    if b is None:
        raise ValueError(f"No registered outline for {code} (id {source['id']})")
    boundary = Polygon(np.asarray(b['p']).reshape(-1, 2))
    inside = cloud(*boundary.bounds)
    u, v, h = inside[:, :3].T
    mask = contains_xy(boundary, u, v)
    for points in b.get('holes') or []:
        mask &= ~contains_xy(Polygon(np.asarray(points).reshape(-1, 2)), u, v)
    high = mask & (h >= b['base']+.65*b['h']) & (inside[:, 5] == 1)
    return supported(inside[high, :3].astype('f8')), b


def stable(code):
    x, z, angle, poly, b = frame(code)
    local, _, _ = survey(code, pad=6)
    u, v, h = local[:, :3].T
    inside = contains_xy(Polygon(poly).buffer(6), u, v)
    high = inside & (h >= b['base']+.65*b['h']) & (local[:, 5] == 1)
    q = supported(local[high, :3].astype('f8'))
    q[:, :2] = q[:, :2] @ axes(angle).T + [x, z]
    return q, b


def check(scene, code, outlines=None, *, pool=None):
    q, b = stable(code) if outlines is None else registered(code, outlines)
    count = len(q)
    if count == 0:
        raise ValueError(f'No stable returns at {code}')
    x, z, y = q.T
    start = np.column_stack([x, np.full(count, 180), z]).astype('f4')
    down = np.zeros_like(start)
    down[:, 1] = -1
    depth = scene.run(start, down, query='DISTANCE')
    model = np.maximum(b['base'], 180-depth)
    err = abs(model-y)
    covered = model >= b['base']+.65*b['h']
    if pool is not None:
        pool.append((err, covered))
    return dict(code=str(code), name=b['n'], **statistics(err, covered))


def statistics(err, covered):
    return dict(n=len(err), median=round(float(np.median(err)), 3),
                within1m=round(float(np.mean(err <= 1))*100, 2),
                coverage=round(float(np.mean(covered))*100, 2),
                p90=round(float(np.quantile(err, .9)), 3))


if __name__ == '__main__':
    cli = argparse.ArgumentParser()
    cli.add_argument('folder', type=Path)
    cli.add_argument('codes', nargs='+')
    cli.add_argument('--save', type=Path)
    cli.add_argument('--outlines', type=Path, help='Frozen output of registered_roofs.mjs')
    cli.add_argument('--pooled', action='store_true', help='Include a final row weighted by return count')
    args = cli.parse_args()
    outlines = json.loads(args.outlines.read_text()) if args.outlines else None
    scene, meshes = architecture(args.folder)
    table = []
    pool = [] if args.pooled else None
    for code in args.codes:
        record = check(scene, code, outlines, pool=pool)
        if outlines is not None:
            record['selection'] = 'registered'
        table.append(record)
        print(record, flush=True)
    if pool:
        errors, coverage = zip(*pool)
        summary = dict(code='total', name='All sites',
                       **statistics(np.concatenate(errors), np.concatenate(coverage)))
        if outlines is not None:
            summary['selection'] = 'registered'
        table.append(summary)
        print(summary, flush=True)
    if args.save:
        args.save.write_text(json.dumps(table, indent=2, ensure_ascii=False)+'\n')
