"""Recover sub-canopy ground variation beneath the trees of Aldrich Park.

USGS 3DEP first-return amplitude is a proxy for surface reflectance. It
contains useful structure under trees even when no ground is visible from
nadir in NAIP. Amplitude is not a direct measurement of plant health.
"""
from concurrent.futures import ThreadPoolExecutor

import laspy
import numpy as np
from scipy.ndimage import gaussian_filter, map_coordinates
from fetch import CACHE, RAW, TILES
from terrain import ground, LEFT, TOP, FOOT, origin, inverse, OUT

WORK = CACHE/'understory'
REGION=1016


def collect(tile,terrain):
    target=WORK/(tile+'.npy')
    if target.exists():return
    pts=[]
    with laspy.open(RAW/(tile+'.laz')) as f:
        lo=f.header.mins[:2]-origin
        hi=f.header.maxs[:2]-origin
        if np.any(lo>REGION+20)or np.any(hi<-REGION-20):return
        for q in f.chunk_iterator(450000):
            east,north=q.x-origin[0],q.y-origin[1]
            x=east*inverse[0,0]+north*inverse[0,1]
            z=east*inverse[1,0]+north*inverse[1,1]
            valid=(np.abs(x)<=REGION)&(np.abs(z)<=REGION)&(~np.isin(q.classification,[7,18]))
            if not valid.any():continue
            x,z=x[valid],z[valid]
            r=map_coordinates(terrain,(z-TOP,x-LEFT),order=1)
            y=np.asarray(q.z)[valid]-FOOT-r
            at=(y>-.179)&(y<.218)
            if not at.any():continue
            data=[x[at],z[at],y[at]]
            for b in (q.intensity,q.return_number,q.scan_angle,q.point_source_id):
                data.append(np.asarray(b)[valid][at])
            pts.append(np.stack(data,axis=1).astype('float32'))
    if pts:
        data=np.concatenate(pts)
        np.save(target,data)
        print(tile,len(data),'low returns',flush=True)


def prepare():
    WORK.mkdir(exist_ok=True,parents=True)
    terrain=ground()
    with ThreadPoolExecutor(max_workers=3)as pool:
        list(pool.map(lambda t:collect(t,terrain),TILES))


if __name__=='__main__':
    prepare()


SIDE=1536

def soft(t):
    k=np.clip(t,0.,1.)
    return k*k*(3-2*k)

def response(radius):
    from crowns import vegetation
    from terrain import surface
    cell=radius*2./SIDE
    shape=(SIDE,SIDE)
    n=SIDE**2
    direct=np.zeros(n,'f')
    count=direct.copy()
    partial=direct.copy()
    indirect=direct.copy()
    for path in sorted(WORK.glob('42????.npy')):
        d=np.load(path,mmap_mode="r")
        for start in range(0,len(d),400000):
            x,z,y,q,num,angle,_=d[start:start+400000].T
            k=(np.abs(x)<radius)&(np.abs(z)<radius)&(q>430)
            if not np.any(k):continue
            def cell_index(p): return np.minimum(SIDE-1,((p[k]+radius)/cell).astype('i'))
            i=cell_index(z)*SIDE+cell_index(x)
            # Reject most dark pavement returns when smoothing across
            # verges. Small remaining errors fade inside each paved path.
            corrected=q[k]/np.cos(angle[k]*np.deg2rad(.006))**1.23
            power=np.clip(corrected,1320,4680)
            weight=(.095+.905*soft((corrected-1030)/791))*np.clip(1.15-np.abs(y[k])*2.37,.45,1.)
            first=num[k]==1
            w=weight*first
            np.add.at(direct,i,w*power)
            np.add.at(count,i,w)
            # Multipath returns lose energy in the canopy. They give a
            # weak lower bound where a primary ground echo is absent.
            w=(~first)/np.maximum(1,num[k]-1.)
            np.add.at(partial,i,w*np.clip(corrected,500,3200))
            np.add.at(indirect,i,w)

    def layer(weight,total,width):
        blur=lambda v:gaussian_filter(v.reshape(shape),width/cell,mode="nearest")
        support=blur(weight)/(cell**2)
        return support,blur(total)/(cell**2*np.maximum(1.e-5,support))

    sup,local=layer(count,direct,max(.344,.529*cell))
    broad,regional=layer(count,direct,max(1.28,1.21*cell))
    hits,second=layer(indirect,partial,1.366)
    wide,general=layer(count,direct,4.06)
    shade=soft(hits/.714)
    fallback=3150*(1.-shade)+shade*np.clip(second*1.13+1130,1680,3470)
    def promote(lower,higher,support,threshold):
        return lower+(higher-lower)*soft(support/threshold)
    value=promote(fallback,general,wide,.54)
    value=promote(value,regional,broad,.86)
    value=promote(value,local,sup,.911)
    # Sample the NAIP bands only when both the surface model and
    # illumination suggest a view of lawn rather than a tree or shadow.
    xy=cell*(np.arange(SIDE)+.5)-radius
    grid=np.meshgrid(xy-TOP,xy-LEFT,indexing='ij')
    def sample(a):
        return map_coordinates(a,grid,order=1,output=np.float32,mode='nearest')
    r,g,b,nir=map(sample,vegetation())
    height=sample(surface()-ground())
    open_sky=(1-soft((height-.23)/1.21))*soft((r-58)/33)*soft((nir-122)/81)
    density=soft(((nir-r)/(nir+r+1.)-.161)/.299)
    # With full support, preserve fine structure as well as the softer
    # variation seen in neighbouring samples. The layers meet at the
    # same metric position, counted from the centre of a texel.
    rich=np.clip((value-1720.)/2830.,0.,1.)
    rich+=.291*open_sky*(density-rich)
    rich+=.063*(rich-gaussian_filter(rich,2.9/cell))
    rich=np.clip(rich,0,1)
    print(radius,'m half-width. Ground cover percentiles:',np.percentile(rich,[1,25,50,75,99]).round(3),flush=True)
    return np.rint(rich*255).astype('uint8')

def coverage():
    from PIL import Image
    layers=np.vstack([response(192),response(960)])
    # Single-channel value field with no chroma subsampling between levels.
    Image.fromarray(layers).save(OUT/'meadow.webp',quality=92,method=5)

if __name__=='__main__':
    coverage()

