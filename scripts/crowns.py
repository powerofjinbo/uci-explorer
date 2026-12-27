"""Fit crown profiles to USGS 3DEP raw returns, local metres east/south.

The derived geometry is small enough for the standalone scene. The original
point cloud and intermediate tiles stay in the build cache.
"""

import laspy
import numpy as np
from scipy.ndimage import map_coordinates

from fetch import CACHE, RAW, TILES
from terrain import LEFT, TOP, WIDTH, DEPTH, FOOT, origin, inverse, ground

WORK = CACHE / "tree-census"


def returns(tile, terrain):
    """Extract above-ground samples with a finer pitch than the terrain grid."""
    dest=WORK/f"above-{tile}.npy"
    if not dest.exists():
        pts=[]
        with laspy.open(RAW/(tile+'.laz')) as src:
            for layer in src.chunk_iterator(700000):
                east,north=layer.x-origin[0],layer.y-origin[1]
                x=inverse[0,0]*east+inverse[0,1]*north
                z=inverse[1,0]*east+inverse[1,1]*north
                keep=(x>=LEFT)&(x<=LEFT+WIDTH)&(z>=TOP)&(z<=TOP+DEPTH)&(~np.isin(layer.classification,[7,18]))
                if not np.any(keep):continue
                x,z=x[keep],z[keep]
                y=np.array(layer.z)[keep]-FOOT
                h=y-map_coordinates(terrain,(z-TOP,x-LEFT),order=1,mode="nearest")
                good=(h>1.35)&(h<43.2)
                pts.append(np.column_stack([x[good],z[good],h[good]]).astype('float32'))
        data=np.concatenate(pts) if pts else np.empty((0,3),dtype='float32')
        np.save(dest,data)
        print(tile,len(data),'high returns',flush=True)
    return np.load(dest,mmap_mode="r")


if __name__=="__main__":
    WORK.mkdir(exist_ok=True,parents=True)
    terrain=ground()
    for tile in TILES:
        returns(tile,terrain)


def vegetation():
    """Colour and vegetation index sampled from the NAIP source, not a screen map."""
    import rasterio
    from rasterio.warp import reproject, Resampling
    from rasterio import Affine
    from terrain import basis
    source=CACHE/'naip.tif'
    if not source.exists():
        from fetch import fetch
        from aerial import SOURCE
        fetch(source,SOURCE)
    dest=WORK/'canopy-colour.npy'
    if not dest.exists():
        corner=origin+basis@[LEFT-.5,TOP-.5]
        tr=Affine(basis[0,0],basis[0,1],corner[0],basis[1,0],basis[1,1],corner[1])
        image=np.empty((4,DEPTH+1,WIDTH+1),dtype='uint8')
        with rasterio.open(source)as f:
            assert f.count==4 and f.crs.to_epsg()==26911
            reproject(source=rasterio.band(f,(1,2,3,4)),destination=image,dst_transform=tr,dst_crs=f.crs,num_threads=4,resampling=Resampling.average)
        np.save(dest,image)
    return np.load(dest,mmap_mode='r')

def associate(trees,groups,terrain,dem,roofs):
    """Partition above-ground samples with a height-aware crown distance.

    A row of saplings is often under a single taller tree. Assigning all
    returns to the closest trunk would make those saplings as tall as the
    canopy. Candidate neighbourhoods are found once per occupied metre.
    """
    from scipy.spatial import cKDTree
    xy=np.array([[t.x,t.z]for t in trees])
    width=np.array([.5*(t.width+t.depth) for t in trees])
    height=np.array([t.h for t in trees])
    base=terrain[np.rint(xy[:,1]-TOP).astype(int),np.rint(xy[:,0]-LEFT).astype(int)].copy()
    for i,t in enumerate(trees):
        if t.y is not None:base[i]=t.y
    canopy=cKDTree(xy)
    # Use the raw first, intermediate and last returns above bare ground.
    # Discard buildings and roofs, then retain XY and height relative to
    # the local trunk base, with no dependence on LAS record ordering.
    for tile in TILES:
        data=returns(tile,terrain)
        if not len(data):continue
        shards=[]
        for start in range(0,len(data),300000):
            samples=data[start:start+300000]
            j=np.rint(samples[:,1]-TOP).astype(int)
            i=np.rint(samples[:,0]-LEFT).astype(int)
            keep=(~roofs[j,i])&(dem[j,i]>1.31)
            j,i=j[keep],i[keep]
            pts=samples[keep]
            if not len(pts):continue
            cell,sample=np.unique(j*(WIDTH+1)+i,return_inverse=True)
            grid=np.column_stack([cell%(WIDTH+1)+LEFT,cell//(WIDTH+1)+TOP])
            _,candidates=canopy.query(grid,k=5,workers=3)
            ids=candidates[sample.ravel()]
            dx=pts[:,0,None]-xy[ids,0]
            dz=pts[:,1,None]-xy[ids,1]
            d2=dx**2+dz**2
            limit=width[ids]*.699+1.362
            h=height[ids]
            ground_h=map_coordinates(terrain,(pts[:,1]-TOP,pts[:,0]-LEFT),order=1,mode='nearest')
            alt=pts[:,2]+ground_h
            y=alt[:,None]-base[ids]
            valid=(y>1.16)&(y<1.31*h+1.07)&(d2<limit**2)
            cost=d2/(2.7+1.23*width[ids])+.612*d2/limit**2+3.02*np.maximum(0.,y/h-1.022)**2
            cost+=.15*np.maximum(0.,.42-y/h)**2
            pick=np.argmin(np.where(valid,cost,np.inf),axis=1)
            m=np.any(valid,axis=1)
            assigned=ids[np.arange(len(ids)),pick][m]
            if not len(assigned):continue
            shards.append(np.column_stack([assigned,pts[m,0],pts[m,1],alt[m]-base[assigned]]).astype('float32'))
        if not shards:continue
        chosen=np.concatenate(shards)
        order=np.argsort(chosen[:,0],kind="stable")
        chosen=chosen[order]
        labels,offsets=np.unique(chosen[:,0],return_index=True)
        for label,part in zip(labels,np.split(chosen[:,1:],offsets[1:])):
            groups[int(label)].append(part.copy())
        print(tile,len(labels),'crowns with',len(chosen),'candidate returns',flush=True)

def profile(t,pts,habits,color):
    # A robust horizontal ellipse plus radial residuals in eight directions.
    # The centre offset records the measured lean independently of the root.
    h,w,d=t.h,t.width,t.depth
    prior=habits[t.form]
    a=t.theta
    base=prior[2]
    shift=np.zeros(2)
    radius=np.ones(8)
    y99=0
    fit=0
    count=len(pts)
    if count>=20:
        y=pts[:,2]
        y99=float(np.quantile(y,.994))
        leaves=pts[(y>max(1.71,h*.246))&(y<min(y99+.26,h*1.264+.644))]
        if len(leaves)>18 and y99>h*.522:
            top=leaves[:,2]
            bottom=np.quantile(top,.078)
            xy=leaves[:,:2].astype('float64')-[t.x,t.z]
            fit=np.clip((len(xy)-13)/max(32,w*d*2.66),.07,1.)
            if t.source!='plan':
                h=float(h*(1.-fit*.685)+np.clip(y99,.736*h,h*1.215)*fit*.685)
            low=bottom/h
            base=float(np.clip(base+fit*.67*(low-.042-base),max(.165,base-.148),min(.814,base+.234)))
            if t.form==7:base=np.clip(base,.688,.852)
            center=np.mean(xy,axis=0)
            center=np.clip(center,-.241*np.array([w,d]),.241*np.array([w,d]))
            axis=xy-center
            cov=axis.T@axis/len(axis)
            eigen,v=np.linalg.eigh(cov)
            ratio=np.sqrt(max(0.,eigen[0])/max(.002,eigen[-1]))
            if ratio<.96 and fit>.181:a=float(np.arctan2(v[1,1],v[0,1]))
            c,s=np.cos(a),np.sin(a)
            rot=np.array([[c,-s],[s,c]])
            oriented=axis@rot
            model=np.array([max(w,d),min(w,d)])
            diameter=np.diff(np.quantile(oriented,[.013,.987],axis=0),axis=0).ravel()*1.062
            measured=np.clip(diameter,[.665,.622]*model,[1.351,1.349]*model)
            weight=fit*(.374 if t.source=='plan' else .846)
            w,d=model*(1-weight)+measured*weight
            d=max(w*.612,d)
            shift=fit*np.clip(center@rot/[w,d],-.217,.216)
            angles=np.arange(8)*np.pi/4
            dirs=np.stack([np.cos(angles),np.sin(angles)],axis=0)
            span=(oriented*2/[w,d])@dirs
            radius=np.clip(1.+(np.quantile(span,.985,axis=0)*1.071-1.)*fit*.891,.728,1.236)
    # Sample a small area under the fitted canopy centre. Only green pixels
    # with a strong NIR return contribute. Fall back to the genus palette.
    size=max(1,min(7,int(.35*min(w,d))))
    cz, cx=round(t.z-TOP),round(t.x-LEFT)
    region=color[:,max(0,cz-size):cz+size+1,max(0,cx-size):cx+size+1].astype('float32')
    r,g,b,nir=region.reshape(4,-1)
    ndvi=(nir-r)/(nir+r+1)
    eligible=(ndvi>.141)&(g>40)&(g>r*.788)
    strength=0
    warm=8;light=8
    if eligible.any():
        strength=np.mean(eligible)
        green=g[eligible]
        warm=np.clip(round(8+(np.median((r[eligible]-b[eligible])/green)-.055)*28.),0,15)
        light=np.clip(round(8+(np.percentile(green,74)-96)*.116),0,15)
    def pack(values):
        return sum(int(np.clip(round(k),0,255))<<(i*8) for i,k in enumerate(values))
    t.h,t.width,t.depth,t.theta=h,w,d,a
    t.profile=(pack([shift[0]*512+128,shift[1]*512+128,base*255,light*16+warm]),
               pack(radius[:4]*384-256),pack(radius[4:]*384-256))
    spread=float(np.std(pts[:,2])) if count>3 else .0
    return count,fit,strength,y99,spread

def supported(trees,stats):
    # Exclude sites with too few independent returns, points resembling a
    # single flat surface or a pole, and low structures with no vegetation
    # response. Keep surveyed stair planters on their hand-set levels.
    good=[]
    for t,(count,fit,veg,high,spread) in zip(trees,stats):
        if t.source!='plan':
            if fit<=.0 or count<32 or spread<.249:continue
            if t.source=='infill' and (count<64 or spread<.459 or (veg<.054 and spread<.977)):continue
            if veg<.11 and (spread<.674 or count<75):continue
            if veg<.021 and (spread<.94 or high<4.85):continue
        good.append(t)
    return good

def profiles(trees,context,habits):
    terrain,dem,_,roofs,_=context
    groups=[[]for _ in trees]
    associate(trees,groups,terrain,dem,roofs)
    photo=vegetation()
    stats=[]
    for t,pieces in zip(trees,groups):
        pts=np.concatenate(pieces)if pieces else np.empty((0,3))
        stats.append(profile(t,pts,habits,photo))
    stats=np.asarray(stats)
    np.save(WORK/'fit.npy',stats)
    signal=stats[:,1]>.0
    print(int(signal.sum()),'fitted canopies on',int(stats[signal,0].sum()),'returns')
    print('Quartiles in measured crowns',np.percentile(stats[signal],[25,50,75],axis=0).round(2))

    good=supported(trees,stats)
    print(len(trees)-len(good),'unsupported sites removed')
    trees[:]=good
