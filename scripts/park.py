"""Apply cross-sections along Inner Ring and the paths of Aldrich Park.

The small source table stores fitted center lines at curvature-dependent
intervals. Distances and full widths are in the campus metric frame. The
reference endpoints select an OSM line independently of extract ordering.
Keeping both endpoints makes an updated extract fail closed if a route is
split. Such a route must be reviewed before reusing the old fit.

The survey is a reconstruction. Field-like precision in the crossing
coordinates keeps topology intact and does not imply that much accuracy.
"""
from pathlib import Path
import json
from shapely.geometry import LineString


def park_paths(routes):
    plan=json.loads(Path(__file__).with_name("park-survey.json").read_text())
    fits={tuple(item["ref"]):item for item in plan["paths"]}
    joints={(x,z):(a,b)for x,z,a,b in plan["attach"]}
    for i,(_,trail) in enumerate(routes):
        coords=trail["p"]
        lookup=tuple(coords[:2]+coords[-2:])
        if lookup in fits:
            fit=fits.pop(lookup)
            trail.update({k:v for k,v in fit.items() if k!="ref"})
            trail["park"]=True
        else:
            start=tuple(coords[:2])
            last=tuple(coords[-2:])
            if start not in joints and last not in joints:continue
            if start in joints:coords[:2]=joints[start]
            if last in joints:coords[-2:]=joints[last]
        coords=trail["p"]
        geom=LineString(zip(coords[::2],coords[1::2]))
        routes[i]=(geom,trail)
    if fits:
        print("Unmatched park centerlines with changed endpoints",list(fits))
    print("Reconstructed park paths",len(plan["paths"])-len(fits))
    return routes

