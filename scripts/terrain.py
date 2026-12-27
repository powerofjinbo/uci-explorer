"""Resample public 3DEP elevations and lidar returns to a local east/south grid."""
import numpy as np
from pyproj import Transformer
import rasterio
from rasterio.windows import Window
from scipy.ndimage import gaussian_filter, map_coordinates
from pathlib import Path
from fetch import CACHE, RAW, TILES

OUT = Path('public/data')
OUT.mkdir(exist_ok=True, parents=True)
LAT, LON = 33.64593, -117.84274
XM, ZM = 92767., 110917.
LEFT, TOP, WIDTH, DEPTH = -1280, -1152, 3072, 2304
FOOT = 24.0  # Local Y datum in metres above NAVD88

to_utm = Transformer.from_crs(4326,26911,always_xy=True)
origin = np.array(to_utm.transform(LON,LAT))
basis = np.array([np.array(to_utm.transform(LON+1/XM,LAT))-origin,
                  np.array(to_utm.transform(LON,LAT-1/ZM))-origin]).T
inverse = np.linalg.inv(basis)


def ground():
    dest=CACHE/'ground.npy'
    if not dest.exists():
        with rasterio.open(RAW/'gaps.tif') as src:
            cy,cx = src.index(*origin)
            win = Window(cx+LEFT-40,cy+TOP-40,WIDTH+80,DEPTH+80)
            srcdata = src.read(1,window=win)
            t = ~src.window_transform(win)
            x = np.arange(LEFT,LEFT+WIDTH+1)[None,:]
            z = np.arange(TOP,TOP+DEPTH+1)[:,None]
            i,j = t*(origin[0]+x*basis[0,0]+z*basis[0,1], origin[1]+x*basis[1,0]+z*basis[1,1])
            elev = map_coordinates(srcdata,(j-.5,i-.5),order=1)
            assert elev.min()>-20 and elev.max()<150
            np.save(dest,elev-FOOT)
    return np.load(dest)


def surface():
    # Aggregate the highest plausible return in each square metre. This is
    # intentionally independent of the variable ground classifications.
    import laspy
    result = np.full((DEPTH+1,WIDTH+1),-100,dtype=np.float32)
    for tile in TILES:
        dest = CACHE / (tile+'.npz')
        if not dest.exists():
            src = RAW / (tile+'.laz')
            if not src.exists():
                continue
            print('Sampling', tile, flush=True)
            with laspy.open(src) as srcfile:
                tiledata = np.full_like(result,-100)
                for chunk in srcfile.chunk_iterator(600000):
                    e,n = chunk.x-origin[0], chunk.y-origin[1]
                    x = np.rint(e*inverse[0,0]+n*inverse[0,1]-LEFT).astype(np.int32)
                    z = np.rint(e*inverse[1,0]+n*inverse[1,1]-TOP).astype(np.int32)
                    y = np.array(chunk.z-FOOT,dtype=np.float32)
                    mask = (x>=0)&(z>=0)&(x<=WIDTH)&(z<=DEPTH)&(y<150)&(y>-30)&(~np.isin(chunk.classification,[7,18]))
                    np.maximum.at(tiledata,(z[mask],x[mask]),y[mask])
                np.savez_compressed(dest,points=tiledata)
        result = np.maximum(result,np.load(dest)['points'])
    return result


def sample(elev,x,z):
    return float(elev[int(np.clip(round(z)-TOP,0,DEPTH)),int(np.clip(round(x)-LEFT,0,WIDTH))])


def soften_bridge(z,x,samples):
    # A pedestrian bridge near West Peltason appears as a second surface
    # within the DEM. Interpolate the street between the unaffected samples
    # on its two approaches. Taper into the banks outside the road width.
    along = (x + 443.3) * .507 - (z + 172.6) * .862
    across = (x + 443.3) * .862 + (z + 172.6) * .507
    mask = np.clip((19 - abs(along))/6, 0, 1) * np.clip((16 - abs(across))/6, 0, 1)
    desired = -5.397 - .0154*along
    return samples + mask*(desired - samples)


def save_ground(elev):
    import zlib
    from scipy.ndimage import zoom
    # Suppress isolated classification spikes against the neighbourhood,
    # keeping the one metre posting of the USGS terrain surface.
    base=gaussian_filter(elev,1.7)[::4,::4]
    broad=zoom(base,[(DEPTH+1)/base.shape[0],(WIDTH+1)/base.shape[1]],order=1)
    measured=gaussian_filter(elev,.581)
    refined=broad+np.clip(measured-broad,-.779,.779)
    # Preserve the registered engineering decks and multi-storey ramp.
    z,x=np.ogrid[TOP:TOP+DEPTH+1,LEFT:LEFT+WIDTH+1]
    u=.5988*x-.8009*z
    v=.8009*x+.5988*z-1.5
    keep=np.clip((u-274.)/12,0,1)*np.clip((525.-u)/15,0,1)*np.clip((55.-abs(v))/9,0,1)
    refined+=keep*(broad-refined)
    fine=soften_bridge(z,x,refined)
    cm=np.rint(fine*100).astype('<i2')
    cm[::4,::4].tofile(OUT/'relief.bin')
    # Mixed finite differences are small on roads and slopes. Separate
    # the two byte planes before DEFLATE. Round trip is bit-exact in cm.
    residual=cm.copy()
    residual[:,1:]-=cm[:,:-1]
    residual[1:]-=residual[:-1].copy()
    encoded=residual.view('u1').reshape(-1,2).T.copy()
    payload=zlib.compress(encoded,9)
    (OUT/'contours.bin').write_bytes(payload)
    print('1 m elevations',cm.shape,'compressed',len(payload))
    return fine[::4,::4]


if __name__=='__main__':
    g=ground()
    print('Terrain range',g.min()+FOOT,g.max()+FOOT,'centre',sample(g,0,0)+FOOT)
    save_ground(g)
    if list(RAW.glob('*.laz')):
        s=surface()
        print('Lidar coverage', (s>-100).mean())
