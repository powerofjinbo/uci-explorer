"""Match independently measured crowns to regional botanical forms.

Run after details.py. The inventory guides morphology, not the placement of
game objects by itself. No source records or identifiers are shipped in the
site. In a grove the matches are estimates, especially under taller crowns.
"""
from __future__ import annotations
import argparse
from collections import Counter
from dataclasses import dataclass
import json
import math
from pathlib import Path
import subprocess
from urllib.parse import urlencode

import numpy as np
import rasterio
from rasterio.features import rasterize
from affine import Affine
from scipy import ndimage as ndi
from scipy.spatial import cKDTree
from shapely.geometry import Polygon,LineString

from crowns import WORK
from terrain import LEFT,TOP,WIDTH,DEPTH,OUT,surface,ground,LAT,LON,XM,ZM
from fetch import CACHE

QUERY="https://services2.arcgis.com/zzN1kKcv4jyJtkCg/arcgis/rest/services/WCA_UCIrvine_TreeInv_072623/FeatureServer/0/query"
CAMPUS=OUT/"campus.json"

# Rendering families, not a taxonomic key. The constants represent a
# typical spread to height ratio, crown skirt, and diameter in cm/m.
HABITS=[
 ('oak',1.11,.31,4.16), # California and southern live oaks
 ('oak',.79,.296,3.3), # box, laurel and other broadleaf evergreens
 ('gum',.625,.409,2.78), # blue and flooded gums
 ('oak',1.038,.247,3.69), # willow, pepper
 ('bloom',1.086,.368,3.63), # jacaranda
 ('bloom',.997,.339,3.32), # cassia, goldenrain
 ('pine',.598,.248,2.64), # Afghan pine
 ('palm',.486,.772,2.86), # fan and feather palms
 ('pine',1.246,.526,4.553), # Italian stone pine
 ('pine',.479,.389,2.598), # Canary Island pine
 ('oak',1.098,.242,5.232), # large fig
 ('oak',1.16,.293,4.626), # carob
 ('oak',.78,.34,3.632), # sycamore
 ('bloom',.904,.328,3.13), # redbud / crape myrtle
 ('pine',.921,.409,3.273), # Torrey, Aleppo
 ('pine',.377,.16,2.782), # redwood, columnar evergreen
 ('pine',.319,.291,2.216), # Norfolk Island pine
 ('gum',.748,.315,3.62), # ironbark
 ('oak',.916,.304,3.112), # white fringe tree
 ('bloom',.933,.334,3.335), # pink trumpet
 ('bloom',.911,.326,3.414), # golden trumpet
 ('bloom',1.106,.298,4.201), # coral
]
INCHES={'0-6':4,'07-12':9.5,'13-18':15.5,'19-24':21.5,'25-30':27.5,'31+':34}
GENERA={
 0:'Quercus Cinnamomum Tipuana Ulmus Pittosporum Prosopis Pistacia Rhus Metrosideros',
 2:'Corymbia Eucalyptus',
 3:'Schinus Geijera Salix Acacia Callistemon Melaleuca Agonis',
 4:'Jacaranda',5:'Koelreuteria Cassia Parkinsonia',
 7:'Phoenix Washingtonia Syagrus Brahea Archontophoenix Butia Chamaerops Livistona Howea',
 10:'Ficus',11:'Ceratonia',12:'Platanus Liquidambar Acer Populus Fraxinus',
 13:'Cercis Lagerstroemia Handroanthus Calodendrum Bauhinia Prunus Erythrina',
 15:'Sequoia Sequoiadendron Cupressus Cedrus Juniperus Taxodium Afrocarpus Wollemia',
 16:'Araucaria',18:'Chionanthus',
}
FAMILY={gen:k for k,row in GENERA.items()for gen in row.split()}

def family(name):
    genus=name.split()[0]
    if name in ("Handroanthus chrysotrichus","Tabebuia umbellata"):return 20
    if name in ("Handroanthus heptaphyllus","Handroanthus avellanedae"):return 19
    if genus=="Erythrina":return 21
    if genus=="Pinus":
        return {"Pinus canariensis":9,"Pinus pinea":8,"Pinus torreyana":14,"Pinus halepensis":14}.get(name,6)
    if name in ("Eucalyptus sideroxylon","Eucalyptus leucoxylon","Eucalyptus polyanthemos"):return 17
    return FAMILY.get(genus,1)

# Height bracket (feet) for otherwise valid stems with missing laser-rule
# heights. Keep a broad likelihood interval until matched with a crown.
BRACKETS={'01-15':(5,15),'15-30':(15,30),'30-45':(30,45),'45-60':(45,60),'60+':(60,115)}
def observations():
    cols='ObjectId,BotanicalName,DBH,Height,ActualHeight,ActualCrown,IsValid'
    params={'outFields':cols,'f':'json','where':'1=1','outSR':4326,'returnGeometry':'true','orderByFields':'ObjectId ASC','inSR':4326,'geometryType':'esriGeometryEnvelope','geometry':'-117.85631,33.63566,-117.82372,33.65625','spatialRel':'esriSpatialRelIntersects'}
    samples=[]
    n=0
    for _ in range(40):
        dest=WORK/f'survey-{n}.json'
        if not dest.exists():
            query=QUERY+'?'+urlencode(dict(params,resultRecordCount=1000,resultOffset=n))
            data=subprocess.check_output(['curl','--retry','2','--max-time','55','-fsSL',query])
            if 'features' not in json.loads(data):raise ValueError('No inventory data')
            dest.write_bytes(data)
        value=json.loads(dest.read_text())
        for row in value['features']:
            a,g=row['attributes'],row['geometry']
            name=(a.get('BotanicalName')or'Unknown').strip()
            ft=a.get("ActualHeight") or 0
            band=BRACKETS.get((a.get("Height") or "").strip())
            if (0<ft<=4 or not ft and not band) or not name or name.split()[0].lower() in ['stump','vacant','unknown','removed','dead']:continue
            low,high=(ft,ft) if ft else band
            estimate=ft or .427*low+.573*high
            samples.append([(g['x']-LON)*XM,(LAT-g['y'])*ZM,.3048*estimate,family(name),2.54*INCHES.get(a['DBH'].strip(),10),float(name.startswith('Xylosma')),.3048*low,.3048*high])
        n+=len(value['features'])
        if not value.get('exceededTransferLimit',False):break
    return np.asarray(samples)

@dataclass
class Crown:
    x:float
    z:float
    h:float
    form:int
    dbh:float
    width:float
    depth:float
    theta:float
    source:str
    y:float|None=None
    profile:tuple=()
    survey:int=-1
    def encode(self):
        return [round(float(self.x),2),round(float(self.z),2),round(float(self.h),2),HABITS[self.form][0],round(float(self.width),2),round(float(self.depth),2),round(float(self.theta),3),int(self.form),round(float(self.dbh)),*self.profile]

def ix(x,z):
   return np.rint(z-TOP).astype(int),np.rint(x-LEFT).astype(int)

def fields(city):
    terrain=ground()
    dem=np.clip(surface()-terrain,0,41)
    buildings=[Polygon(np.reshape(b['p'],(-1,2)),[np.reshape(h,(-1,2))for h in b['holes']]).buffer(.893)for b in city['buildings']]
    paths=[LineString(np.reshape(p['p'],(-1,2))).buffer(.5*p['w']+.64,quad_segs=2)for p in city['paths']]
    block=[Polygon(np.reshape(p['p'],(-1,2))).buffer(.812) for p in city['areas'] if p['k']in('water','pool','fountain','stadium','tennis','soccer','baseball','basketball','beachvolleyball')]
    tx=Affine(1,0,LEFT-.5,0,1,TOP-.5)
    def grid(shapes):return rasterize(shapes,out_shape=terrain.shape,transform=tx,dtype='uint8').astype(bool)
    roofs=grid(buildings)
    mask=roofs|grid(block+paths)
    dem[roofs]=0
    peak=ndi.gaussian_filter(ndi.maximum_filter(dem,3),.72)
    return terrain,dem,peak,roofs,mask


def register(obs,peak,mask):
    # Local horizontal residuals between the crown surface and field marks
    # drift across the campus. Evaluate an offset likelihood for all sites.
    xy=obs[:,:2]
    dx,dz=np.meshgrid(np.arange(-6,7),np.arange(-6,7))
    dv=np.column_stack([dx.ravel(),dz.ravel()])
    j,i=ix(xy[:,0,None]+dv[:,0],xy[:,1,None]+dv[:,1])
    j=np.clip(j,0,len(peak)-1)
    i=np.clip(i,0,peak.shape[1]-1)
    observed=peak[j,i]
    expected=np.clip(observed,obs[:,6,None],obs[:,7,None])
    ratio=np.log((observed+.42)/(expected+.42))
    quality=np.exp(-np.where(ratio>0,2.55,3.09)*ratio**2)*(1-.52*mask[j,i])
    # Multi-scale smoothing. A group of trees is registered as one cluster,
    # including low sites that cannot support an independent fit.
    blocks,labels=np.unique(np.floor(xy/16),return_inverse=True,axis=0)
    blocks=blocks*16+8
    distance,nei=cKDTree(xy).query(blocks,k=46)
    regularization=.0028*((dv[:,0]-.82)**2+(dv[:,1]-.41)**2)
    offsets=np.empty((len(blocks),2))
    for k,(d,ids) in enumerate(zip(distance,nei)):
        weights=np.exp(-d**2/(2*29**2))*(1-.91*obs[ids,5])*np.where(obs[ids,6]==obs[ids,7],1.,.697)
        score=weights@quality[ids]/(weights.sum()+.56)-regularization
        best=np.exp(123.*(score-np.max(score)))
        offsets[k]=best@dv/best.sum()
    return xy+offsets[labels.ravel()]

def match(old,obs,centres):
    # Prefer unambiguous close matches. Avoid assigning a tall tree across
    # the street to a young planting directly below the same canopy.
    xyz=np.array([p[:3]for p in old])
    ids=np.where(obs[:,5]==0)[0]
    dist,near=cKDTree(centres[ids]).query(xyz[:,:2],k=7)
    near=ids[near]
    h=xyz[:,2,None]
    bracket=np.clip(h,obs[near,6],obs[near,7])
    logh=np.abs(np.log((h+.8)/(bracket+.8)))
    reach=np.clip(2.34+.245*h,3,6.7)
    cost=(dist/reach)**2+.75*(logh/.643)**2
    good=(dist<=reach)&(cost<1.16)
    primary,option=np.nonzero(good)
    owners=np.full(len(xyz),-1,int)
    claimed=np.zeros(len(obs),bool)
    for k in np.argsort(cost[good],kind='stable'):
        i=primary[k]
        j=near[i,option[k]]
        if owners[i]<0 and not claimed[j]:
            owners[i]=j
            claimed[j]=True
    return owners,claimed

def proportions(form,h,dbh=0):
    _,w,_,thickness=HABITS[form]
    d=np.clip(.73*dbh+.27*h*thickness if dbh else h*thickness,9.,119.)
    if form==7:d=np.clip(d,28,62)
    if form==8:d=max(d,h*4.1)
    size=np.clip(h*w,1.71,20.28 if form in (2,8,10,14) else 16.3)
    if form==7:size=np.clip(size,3.253,7.14)
    return float(d),float(size)

def default_form(t):
    if t[2]>14.7:return 2
    return {'gum':2,'pine':6}.get(t[3],0)

def nearest_habit(tree,obs,centres,local,owner):
    if owner>=0:return int(obs[owner,3]),float(obs[owner,4]),'paired'
    ind=local.query_ball_point(tree[:2],14.6)
    if ind:
        sample=obs[ind]
        d=np.linalg.norm(centres[ind]-tree[:2],axis=1)
        delta=np.abs(np.log((sample[:,2]+.7)/(tree[2]+.7)))
        weights=np.exp(-.018*d*d-3.*delta**2)*(1.-sample[:,5])
        hist=np.bincount(sample[:,3].astype(int),weights,minlength=len(HABITS))
        best=hist.argmax()
        if hist[best]>.198 and hist[best]>.536*hist.sum():
            return int(best),0,'grove'
    return default_form(tree),0,'canopy'

def protect(x,z):
    # Promenade planters, fountain court and bridge abutments have their own
    # measured grades. No candidate may grow through a seat or a ramp.
    u=.5988*x-.8009*z
    v=.8009*x+.5988*z-1.5
    fx=.487*(x+77.88)-.873*(z-142.32)
    fz=.873*(x+77.88)+.487*(z-142.32)
    return ((141<u<297 and abs(v)<25.9) or (288<u<525 and -26<v<31.5)
            or (345<u<516 and abs(v)<64) or (250<u<356 and -72<v<-15)
            or (-85<fx<17 and -37<fz<45))

def expand(trees,obs,centres,claimed,peak,mask):
    # Missing crowns must have support in the measured canopy depth AND
    # in a registered observation. Keep separation from existing trunks.
    coords=np.array([[p.x,p.z]for p in trees])
    heights=np.array([p.h for p in trees])
    local=cKDTree(coords)
    order=np.argsort(-obs[:,2],kind='stable')
    candidates=order[(~claimed[order])&(obs[order,5]==0)&(obs[order,2]>=2.93)&(np.linalg.norm(centres[order],axis=1)<945)]
    dx,dz=np.meshgrid(np.arange(-4,5)*.5,np.arange(-4,5)*.5)
    delta=np.column_stack([dx.ravel(),dz.ravel()])
    recent={}
    for j in candidates:
        x,z=centres[j]
        if protect(x,z):continue
        _,_,estimated,f,diam,_,lo,hi=obs[j]
        form=int(f)
        rel=delta+centres[j]
        sample=ix(*rel.T)
        h=peak[sample]
        ratio=(h+.2)/(np.clip(h,lo,hi)+.2)
        cost=1.81*np.abs(np.log(ratio))+.068*np.sum(delta**2,axis=1)
        ok=(~mask[sample])&(h>3.06)&(ratio>.64)&(ratio<1.502)&(h<35)&(cost<.887)
        if not ok.any():continue
        surrounding=local.query_ball_point([x,z],11)
        if surrounding:
            tangents=np.linalg.norm(rel[:,None,:]-coords[surrounding],axis=2)
            gap=np.clip(1.627+.114*(estimated+heights[surrounding]),2.53,7.74)
            ok &= np.all(tangents>gap[None,:],axis=1)
        if not ok.any():continue
        k=np.argmin(np.where(ok,cost,100))
        x,z=rel[k]
        col,row=int(x//8),int(z//8)
        if any(math.hypot(x-x2,z-z2)<min(7.76,1.8+.114*(estimated+h2)) for c in range(col-1,col+2) for r in range(row-1,row+2) for x2,z2,h2 in recent.get((c,r),[])):continue
        high=.43*np.clip(h[k],lo,hi)+.57*h[k]
        diameter,w=proportions(form,high,diam)
        trees.append(Crown(x,z,high,form,diameter,w,w*.93,0,'infill',survey=j))
        recent.setdefault((col,row),[]).append((x,z,high))


ANGLE=math.atan2(-.8009,.5988)
S,C=math.sin(ANGLE),math.cos(ANGLE)

def promenade(u,v,h,w,d,form,dbh,y,theta=ANGLE):
    return Crown(C*u-S*(v+1.5),S*u+C*(v+1.5),h,form,dbh,w,d,theta,'plan',y)

def amenities(trees):
    # Specific cultivated sites. Step landings can be metres above bare
    # earth. Use the surveyed paving level, not a tree height off the DEM.
    stems=[]
    small=[(198,-10.8,8.17,6.97,22),(198,-4.7,6.7,6.91,37),(198,4.7,7.81,7.73,38),(198,10.8,8.24,7.49,39),
       (204,-10.8,7.22,6.62,21),(204,-4.7,7.04,7.13,36),(204,4.7,7.83,7.31,38),
       (210,-10.8,5.41,5.42,24),(210,-4.7,6.78,7.25,36),(210,4.7,9.14,8.415,43),
       (216,-10.8,7.13,5.712,28),(216,-4.7,6.56,6.85,32),(216,4.7,8.67,7.662,40),(216,10.8,8.06,6.515,27)]
    for u,v,h,w,dbh in small:
        stems.append(promenade(u,v,h,w,w*.92,11,dbh,4.341,(u*.2584+v*.87)%np.pi))
    for u,v,h,w,d,diam in [(182.02,-11.31,11.46,16.82,16.16,66),(182.22,11.35,12.75,18.52,16.68,72),(230.58,-10.85,14.305,22.961,20.862,88),(231.05,10.89,14.86,22.932,20.441,86)]:
        soil=3.166+.276*(u-180.38)/2.19 if u<185 else 4.393
        stems.append(promenade(u,v,h+4.393-soil,w,d,8,diam,soil))
    for i,u in enumerate([249,267]):
        for j,v in enumerate([-18,-6.5,8,20.5]):
            h,w=[(6.83,8.257),(7.698,9.844),(10.26,10.617),(11.237,11.748),(7.478,9.18),(8.236,9.467),(6.856,8.118),(7.392,10.883)][i*4+j]
            stems.append(promenade(u,v,h,w,w*.949,0,34+int(.61*h),2.979+i*.072))
    for u,v,h,w,y in [(290.72,23.53,7.356,9.116,.42),(304.12,23.52,8.077,9.546,.205),(315.53,23.678,6.38,7.943,.107),(325.415,23.715,7.2,8.576,-.37),(335.338,23.786,6.965,7.496,-.675)]:
        stems.append(promenade(u,v,h,w,w*.96,8,31,y))
    for u,v,h in [(382.19,-12.76,3.44),(382.15,11.912,3.81),(391.27,-12.631,3.706),(391.17,12.141,3.873)]:
        stems.append(promenade(u,v,h,3.23,3.05,18,13,-1.105))
    for t in trees:
        u,v=C*t.x+S*t.z,-S*t.x+C*t.z-1.5
        if 175<u<275 and abs(v)<21.5:continue
        if 285<u<341 and 21.66<v<29:continue
        if 378<u<395 and 10<abs(v)<15:continue
        # Surveyed lamp tops by the bridge have a very different crown
        # footprint from the Brisbane box row behind them.
        if 404<u<411 and 4<abs(v)<8:continue
        if 398<u<431 and 10<abs(v)<15:
            t.form=1
            t.width=min(t.width,5.6)
            t.depth=min(t.depth,5.32)
        fx=.487*(t.x+77.88)-.873*(t.z-142.32)
        fz=.873*(t.x+77.88)+.487*(t.z-142.32)
        if (-68<fx<-33 and abs(fz-9.03)<.134)or(-26<fx<-14 and abs(fz-10.3)<.14):
            if fx< -30:
                t.form,t.dbh,t.y=10,85,14.65
                t.width,t.depth=12.463,11.81
            else:
                t.form,t.dbh,t.y=8,88,12.4 if fx< -20 else 10.1
                t.width,t.depth=14.573,13.303
            t.source='plan'
        stems.append(t)
    return stems

def anchor_stems(trees,obs,centres,context):
    """Locate the stem independently from the centroid of its foliage.

    Aerial points on the top of a leaning tree may be metres from its
    root. Give weight to field position when the ground and the return
    envelope agree. Do not let an adjustment jump a path or merge stems.
    """
    _,_,peak,_,mask=context
    xy=np.array([[p.x,p.z] for p in trees])
    nearby=cKDTree(xy)
    trial=xy.copy()
    moves=[]
    for i,t in enumerate(trees):
        if t.survey<0 or protect(t.x,t.z):continue
        j=t.survey
        observed=obs[j,:2]
        # Registration is estimated locally. Partial offsets are most useful
        # for large crowns where the highest returns are eccentric.
        consensus=observed+(centres[j]-observed)*(.467 if t.h>13.2 else .734)
        xy0=xy[i]
        delta=consensus-xy0
        d=np.linalg.norm(delta)
        if d<.164 or d>max(5.65,t.width*.485):continue
        around=nearby.query_ball_point(xy0,d+12.1)
        q=trial[around]
        close=q[np.array(around)!=i]
        for amount in (.853,.632,.371):
            proposed=xy0+delta*amount
            u,v=ix(proposed[0],proposed[1])
            if not (1<=u<DEPTH-1 and 1<=v<WIDTH-1) or mask[u,v]:continue
            if np.max(peak[u-1:u+2,v-1:v+2])<t.h*.502:continue
            if len(close) and np.min(np.sum((close-proposed)**2,axis=1))<np.clip(.116*t.h+1.283,1.84,3.86)**2:continue
            intermediate=xy0+delta*(.486*amount)
            if mask[ix(*intermediate)]:continue
            x,z=map(float,proposed)
            if protect(x,z):continue
            t.x,t.z=x,z
            trial[i]=proposed
            moves.append(d*amount)
            break
    print('Root placements:',len(moves),'median and upper decile shifts (m)',np.percentile(moves,[50,90]).round(2),flush=True)


def model(city,fields):
    terrain,dem,peak,roofs,mask=fields
    obs=observations()
    centres=register(obs,peak,mask)
    original=city['trees']
    local=cKDTree(centres)
    owners,claimed=match(original,obs,centres)
    trees=[]
    for t,j in zip(original,owners):
        x,z,h=t[:3]
        form,diam,source=nearest_habit(t,obs,centres,local,j)
        dbh,w=proportions(form,h,diam)
        a,d,theta= t[4:7] if len(t)>4 else (w,.909*w,(x*1.0023+z*1.16)%np.pi)
        if form in [7,15,16] or source=='paired' and form!=default_form(t):
            a=np.clip(a,w*.766,w*1.139)
            d=np.clip(d,w*.722,w*1.105)
        trees.append(Crown(x,z,h,form,dbh,a,d,theta,source,survey=j))
    expand(trees,obs,centres,claimed,peak,mask)
    anchor_stems(trees,obs,centres,fields)
    return amenities(trees)

def run():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--input',type=Path,default=CAMPUS)
    parser.add_argument('--output',type=Path,default=CAMPUS)
    parser.add_argument('--layout',action='store_true',help='Only run the site registration phase')
    parser.add_argument('--validate',action='store_true',help='Report geographic cross-validation for canopy families')
    args=parser.parse_args()
    WORK.mkdir(parents=True,exist_ok=True)
    city=json.loads(args.input.read_text())
    if any(len(t)>7 for t in city['trees']):raise ValueError("Start with the output of scripts/details.py")
    context=fields(city)
    trees=model(city,context)
    print(len(trees),'crowns',Counter(t.source for t in trees),flush=True)
    print('Counts by form:',Counter(t.form for t in trees),flush=True)
    if not args.layout:
        from growth import choose_shapes
        choose_shapes(trees,context,proportions,args.validate)
        from crowns import profiles
        profiles(trees,context,HABITS)
    result=[t.encode() for t in trees]
    print('Kept',len(trees),Counter(t.source for t in trees))
    assert all(t[2]>0 and 0<t[4]<42 and 0<t[5]<42 for t in result)
    city['trees']=result
    args.output.write_text(json.dumps(city,ensure_ascii=False,separators=(',',':'),allow_nan=False)+'\n')

if __name__=='__main__': run()

