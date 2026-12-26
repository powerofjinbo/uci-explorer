"""Extract footprints, surfaces, bridges, vegetation and path data for a static game."""
import json
from shuttle import shuttle
import math
from collections import Counter, defaultdict
from random import Random
import numpy as np
import shapely
from shapely.geometry import box, LineString, Polygon, Point
from shapely.geometry.polygon import orient
from shapely.ops import polygonize
from shapely.strtree import STRtree
from scipy import ndimage as ndi
from terrain import OUT,LAT,LON,XM,ZM,LEFT,TOP,WIDTH,DEPTH,ground,surface,sample,save_ground
from fetch import CACHE, OSM_BOUNDS

# Directory numbers, independent from street addresses.
NUMBERS = {
  707966331:'2',171550874:'5',171550890:'6',123484927:'7',
  723286314:'8',964615365:'23',964673109:'30',219173864:'41',
  158056898:'58',158056899:'59',2465617:'80',184993889:'232',
  2465618:'233',184993830:'234',171550888:'236',171550887:'238',
  964615366:'533',964615367:'535',964673102:'626',1196185732:'627',
  184960301:'682',849908682:'684',157979899:'712',964673100:'6533',
  964673101:'6537',
  35599084:'1',171550880:'3',171550906:'4',35599403:'101',157979852:'103',157979895:'105',
  157979894:'113',157979900:'113',157979873:'204',184993828:'210',184993895:'214',
  184993856:'221',633498602:'222',184993888:'230',184993894:'231',
  158053283:'313',171550878:'325',158053308:'404',783484955:'419',171550897:'423',
  365183897:'450',157979876:'506',158053271:'512',158056897:'514',158053285:'521',
  158053305:'522',631379319:'605',157979859:'611',157979864:'625',
  184993826:'653',158053269:'711',158053307:'713',638340600:'721',
  168468700:'722',158053289:'723',168468697:'725',157979871:'726',168468698:'727',
  168468701:'728',184993833:'800',219172690:'801',171557395:'802',184993896:'810',
  178680116:'811',171557392:'812',184993827:'813',171557397:'817',171557393:'819',
  184993886:'820',178680117:'821',178680115:'825',184993841:'827',184993836:'829',
  184993893:'831',184993887:'835',184993829:'836',171557394:'837',171557398:'839',
  184993832:'843',171557396:'845',1302917041:'847',365182747:'850',1027467059:'854',
  953889353:'856',171550893:'897',171550902:'899',168468696:'900',1037004309:'901',
  171170902:'903',171550900:'907',171550899:'919',
}
NAMES = {
  707966331:'Multipurpose Academic & Administrative Building',171550890:'Student Health Center II',723286314:'Continuing Education 1',184993889:'Continuing Education 4',
  2465618:'ANTrepreneur Center',184993830:'Continuing Education 3',171550888:'Continuing Education 6',171550887:'Continuing Education 5',
  157979899:'Beall Center for Art + Technology',
  184993888:'Undergraduate Education B',184993894:'Undergraduate Education A',
  171550880:'Education Building',171550906:'Law Building',
  157979867:'Murray Krieger Hall',157979878:'Frederick Reines Hall',
  158053307:'Robert Cohen Theatre & Dance Studios',157979852:'Cross-Cultural Center',
  1302917041:'Falling Leaves Foundation Medical Innovation Building',
  365182747:'Gavin Herbert Eye Institute',171557396:'Sue & Bill Gross Hall',
  171557395:'Berk Hall',157979881:'Howard Schneiderman Lecture Hall',
  157979895:'Student Services I & II',157979886:'Social Science Laboratory',
  184993826:'Anteater Instruction & Research Building',
  168468700:'Art Studio',783484955:'Interdisciplinary Science & Engineering Building',
  171550897:'Administrative Modular',171169299:'Anteater Parking Structure',
  171550878:'Calit2',184993895:'Social & Behavioral Sciences Gateway',
  953889353:'Susan & Henry Samueli College of Health Sciences',
  158053311:'Donald Bren Hall',
}
# Floor counts are visual estimates unless supplied by the footprint.
FLOORS = {'1':3,'3':5,'4':5,'101':2,'102':4,'103':2,'105':3,'111':4,'113':3,
          '200':2,'201':6,'202':3,'210':3,'211':4,'213':4,'214':4,'215':3,
          '221':4,'222':5,'302':5,'303':8,'304':3,'308':5,'314':6,'321':5,
          '323':3,'325':4,'400':6,'401':4,'402':5,'403':2,'417':4,'419':6,
          '502':4,'503':5,'517':4,'519':5,'520':6,'600':3,'601':3,'605':4,
          '610':3,'611':4,'653':4,'680':2,'721':4,'726':3,'847':8,'901':3}
MINIMUM = {'101':11,'102':17,'111':16,'113':10,'201':24,'303':35,'314':23,'400':22,
           '419':25,'520':24,'847':34,'900':23,'901':16}
APPROX = {'101':13,'102':20,'111':19,'113':15,'201':27,'303':38,'314':26,'400':26,
          '419':29,'520':27,'847':36,'900':25,'901':19}
EXTENT = box(LEFT,TOP,LEFT+WIDTH,TOP+DEPTH)


def parts(shape):
    if shape.is_empty:
        return
    if hasattr(shape,'geoms'):
        for child in shape.geoms:
            yield from parts(child)
    else:
        yield shape


def pos(n):
    return (round((n['lon']-LON)*XM,2),round((LAT-n['lat'])*ZM,2))


def load():
    nodes,ways,relations={},{},{}
    for i in range(len(OSM_BOUNDS)):
        for el in json.loads((CACHE/f'osm-{i}.json').read_bytes())['elements']:
            {'node':nodes,'way':ways,'relation':relations}[el['type']][el['id']]=el
    places={i:pos(n) for i,n in nodes.items()}
    lines={}
    for i,w in ways.items():
        coords=[places[n] for n in w['nodes'] if n in places]
        if len(coords)>=2:
            lines[i]=LineString(coords)
    polys={}
    for i,r in relations.items():
        if r.get('tags',{}).get('type')!='multipolygon':continue
        def collect(role):
            a=[lines[m['ref']] for m in r['members'] if m['role']==role and m['ref'] in lines]
            return shapely.union_all(list(polygonize(a)))
        p=collect('outer').difference(collect('inner'))
        if not p.is_empty:
            polys[i]=(r['tags'],p)
    for i,line in lines.items():
        t=ways[i].get('tags',{})
        if t and line.is_closed and len(line.coords)>=4:
            polys[i]=(t,Polygon(line).buffer(0))
    return nodes, ways, lines, polys


def flat(coords):
    return [round(v,2) for pair in coords for v in pair]


def ring(poly):
    return flat(poly.coords[:-1])


def get_buildings(polys,ground,surface):
    result=[]
    for fid,(tags,shape) in polys.items():
        typ=tags.get('building')
        if typ is None or typ in ['no','roof','carport','shed','greenhouse:roof']:continue
        name=NAMES.get(fid,tags.get('name',''))
        code=NUMBERS.get(fid,tags.get('ref',''))
        if name=='Central Plant':code='902'
        if len(code)>3 or code=='67': code=''
        for poly in parts(shape):
            if poly.geom_type!='Polygon' or poly.area<14 or not EXTENT.contains(poly.centroid):continue
            poly=orient(poly.simplify(.18 if poly.centroid.distance(Point(0,0))<600 else .36),1)
            p=poly.centroid
            x,z=p.x,p.y
            apt=typ in ['apartments','terrace','residential','dormitory','detached'] or (not name and poly.area<750)
            parking='parking structure' in name.lower() or typ in ('parking','garage')
            if parking:style='parking'
            elif apt:style='residence'
            elif typ in ['retail','commercial']: style='store'
            elif typ in ['industrial','service'] or poly.area<120:style='utility'
            else:style='academic'
            level=FLOORS.get(code) or int(float((tags.get('building:levels') or '0').split(';')[0]))
            lo_x,lo_z,hi_x,hi_z=poly.bounds
            # Use the roof plane within the footprint. A high quantile catches
            # stepped façades while excluding most fans and thin antennae.
            gx=np.arange(max(math.floor(lo_x),LEFT),min(math.ceil(hi_x),LEFT+WIDTH))
            gz=np.arange(max(math.floor(lo_z),TOP),min(math.ceil(hi_z),TOP+DEPTH))
            a,b=np.meshgrid(gx,gz)
            inside=shapely.contains_xy(poly.buffer(-.8),a,b)
            if not inside.any():continue
            ix,iz=a[inside]-LEFT,b[inside]-TOP
            base=ground[iz,ix]
            floor=float(np.percentile(base,47))
            tops=surface[iz,ix]
            valid=tops[(tops>floor+2.6)&(tops<floor+73)]
            source='estimated'
            if len(valid)>len(ix)*.32:
                h=float(np.percentile(valid,68))-floor
                source='lidar'
            elif code in APPROX:h=APPROX[code]
            elif level: h=level*(3.2 if apt else 4.15)+.6
            elif tags.get('height'):
                try:h=float(tags['height'].split(' ')[0])
                except ValueError:h=8
                source='osm'
            else:h=15 if parking or poly.area>1800 else (8 if apt or poly.area>350 else 4.2)
            if code in MINIMUM and h<MINIMUM[code]:
                h=APPROX[code]
                source='estimated'
            if fid in (781126068,781125197):
                h=6.2 if fid==781126068 else 7.2
                level=1
                source='podium'
            if not level:level=min(12,max(1,round(h/(3.3 if apt else 3.55 if parking else 4.5))))
            if h<level*2.6:
                h=level*(3.3 if apt else 4)
                source='estimated'
            h=max(h,3.8)
            result.append((poly,dict(id=fid,n=name,c=code,x=round(x,2),z=round(z,2),base=round(floor,2),
                      h=round(h,2),source=source,levels=level,style=style,p=ring(poly.exterior),
                      holes=[ring(r) for r in poly.interiors if Polygon(r).area>5])))
    return result


def paths(ways,lines):
    widths={'footway':2.35,'steps':3.2,'cycleway':3.75,'path':1.7,'track':2.8,
            'pedestrian':4.5, 'service':4.7, 'tertiary':8, 'residential':7.6,
            'unclassified':7, 'primary':10.8, 'secondary':9, 'motorway':14,
            'motorway_link':6, 'primary_link':6,'secondary_link':6}
    bridges={171194239:5.8,624135494:4.2,171169264:4.5,171169272:4,171169271:4.4,
             171169260:9,1196280279:3,155705065:3,171194269:3.5}
    for i,line in lines.items():
        t=ways[i].get('tags',{})
        h=t.get('highway')
        if h not in widths or t.get('area')=='yes' or t.get('indoor')=='yes':continue
        w=widths[h]
        name=t.get('name','')
        k='street' if w>=6 else 'walk'
        if h=='service':
            k='road'
            if t.get('service')=='parking_aisle':w=5.8
        if h=='cycleway': k='bike'
        if h=='steps':k='stairs'
        if t.get('surface') in ['unpaved','dirt','compacted','ground','fine_gravel','gravel']:k='dirt'
        if name=='Ring Mall' or i==171169260:
            k='ring'
            w=5.8 if t.get('oneway:bicycle')=='yes' else 10.5
        if i in bridges:w=bridges[i]
        if name=='Inner Ring': w,k=5.2,'inner'
        if i in (171169297,171169255,171169254,171169258,171169298,1383198618):continue
        if i==171169249:continue
        for seg in parts(line.intersection(EXTENT)):
            if seg.geom_type!='LineString' or seg.length<.65:continue
            item=dict(k=k,w=w,p=flat(seg.simplify(.09).coords))
            if i in bridges:item.update(id=i,bridge=True)
            if name:item['n']=name
            yield seg,item


def areas(polys):
    for i,(t,shape) in polys.items():
        if 'building' in t:continue
        leisure,lu,nat,am=t.get('leisure'),t.get('landuse'),t.get('natural'),t.get('amenity')
        k=None
        if t.get('area')=='yes' and 'highway' in t:k='apron' if t['highway']=='service' else 'plaza'
        elif am=='parking':k='parking'
        elif am=='fountain' or leisure=='swimming_pool' or nat=='water':
            k='fountain' if am=='fountain' else 'pool' if leisure=='swimming_pool' else 'water'
        elif leisure=='pitch':k=t.get('sport','field').split(';')[0]
        elif leisure=='garden' or lu in ('flowerbed','shrubs') or nat=='shrubbery':k='garden'
        elif lu=='grass' or leisure=='park':k='lawn'
        elif nat in ('wood','heath','scrub','grassland','wetland') or lu=='meadow': k='rough'
        elif i==184993949:k='stadium'
        if k is None:continue
        for p in parts(shape.intersection(EXTENT)):
            if p.geom_type!='Polygon' or p.area<4:continue
            poly=orient(p.simplify(.26),1)
            item=dict(k=k,p=ring(poly.exterior))
            if k in ('soccer','tennis','baseball','basketball','pool','stadium','fountain','beachvolleyball'):
                r=poly.minimum_rotated_rectangle
                item.update(r=ring(r.exterior),id=i)
            yield poly,item
    # Broad paved areas missing from the path centreline data. Keep the park
    # and plaza axes aligned to the true 37 degree orientation of the campus.
    for p in [
        [(94,-124),(60,-149),(165,-288),(201,-261)], # Gateway to Anteater Plaza
        [(122,-245),(141,-268),(190,-230),(172,-210)],
        [(158,-275),(180,-300),(234,-323),(254,-309),(193,-235)],
        [(89,-249),(151,-228),(148,-207),(87,-230)],
        [(5,-259),(85,-247),(122,-241),(91,-323),(9,-350)],
        [(-128,-234),(-45,-238),(-44,-208),(-111,-195)],
        [(-34,-238),(-6,-250),(9,-198),(-42,-182)],
        [(-169,-56),(-135,-48),(-143,13),(-244,18),(-233,-25)],
        [(121,154),(167,165),(199,189),(164,219),(114,190)],
        [(139,-15),(188,-23),(256,-38),(270,11),(164,26),(138,21)],
        [(-103,192),(-75,128),(-46,144),(-72,217)],
        [(-294,39),(-290,-24),(-333,-22),(-343,31)],
        [(-162,-432),(-209,-446),(-243,-431),(-212,-392),(-150,-391)],
    ]:
        poly=Polygon(p).buffer(0)
        yield poly,dict(k='plaza',p=ring(poly.exterior))


def plant(nodes,buildings,paths,areas,elev,tops):
    # Build a planting exclusion grid. Thin local maxima in the lidar surface
    # so that a tree with multiple branches gets one crown.
    import rasterio.features
    from affine import Affine
    rng=Random(1965)
    shape=(DEPTH+1,WIDTH+1)
    tx=Affine(1,0,LEFT-.5,0,1,TOP-.5)
    hard=[p.buffer(1.6) for p,b in buildings]
    hard.extend(p.buffer(b['w']*.5+.62,quad_segs=2) for p,b in paths)
    no_tree={'pool','water','fountain','stadium','tennis','soccer','baseball','basketball','beachvolleyball'}
    hard.extend(p.buffer(1) for p,b in areas if b['k'] in no_tree)
    mask=rasterio.features.rasterize(hard,out_shape=shape,transform=tx,dtype='uint8')
    roof=rasterio.features.rasterize([p.buffer(2) for p,_ in buildings],out_shape=shape,transform=tx,dtype='uint8')
    result=[]
    def add(x,z,height,kind=None):
        j,i=round(x)-LEFT,round(z)-TOP
        if not (5<j<WIDTH-5 and 5<i<DEPTH-5) or mask[i,j]:return
        if kind is None:
            v=rng.random()
            kind='gum' if height>15 else 'palm' if v<.038 and height>6 else 'bloom' if v<.113 else 'pine' if v>.91 else 'oak'
        if kind=='palm':height=max(6,height)
        result.append([round(x,1),round(z,1),round(height,1),kind])
        r=max(2,min(6,int(height*.32)))
        mask[i-r:i+r+1,j-r:j+r+1]=1
    heights=np.clip(tops-elev,0,33)
    # Preference for individually recorded stems where available.
    for n in nodes.values():
        if n.get('tags',{}).get('natural')!='tree':continue
        x,z=pos(n)
        j,i=round(x)-LEFT,round(z)-TOP
        if not (5<j<WIDTH-5 and 5<i<DEPTH-5):continue
        h=float(np.max(heights[i-2:i+3,j-2:j+3]))
        add(x,z,h if 4<h<25 else rng.uniform(5,11))
    heights[roof==1]=0
    peaks=ndi.gaussian_filter(ndi.maximum_filter(heights,size=2),.85)
    maxima=(peaks==ndi.maximum_filter(peaks,size=7)) & (peaks>4.6) & (peaks<32)
    idx=np.argwhere(maxima)
    for i,j in idx[np.argsort(-peaks[maxima])]:
        local=peaks[max(0,i-3):i+4,max(0,j-3):j+4]
        if np.std(local)<.46 or np.max(local)-np.median(local)<.42:continue
        add(float(j+LEFT),float(i+TOP),min(26,float(peaks[i,j])*1.04))
    # Ring Mall trees, flagpole rows and jacarandas near the centre.
    for p,b in paths:
        if b['k']=='ring' and b['w']>8:
            for d in np.arange(5,p.length,14):
                x,z=p.interpolate(d).coords[0]
                for side in [-1,1]:
                    r=1+side*7.1/math.hypot(x,z)
                    add(x*r,z*r,rng.uniform(6.5,10),rng.choice(['oak','oak','bloom']))
    for step in np.arange(-37,39,8.7):
        for side in (-1,1):add(119+.602*step+.799*side*9,-157-.799*step+.602*side*9,8.5,'oak')
    for _ in range(25000):
        x,z=rng.uniform(LEFT,LEFT+WIDTH),rng.uniform(TOP,TOP+DEPTH)
        j,i=round(x)-LEFT,round(z)-TOP
        if tops[i,j]<-80 and (abs(x)+abs(z))<1530:add(x,z,rng.uniform(5,12))
    return result


def main():
    g=ground()
    s=surface()
    grid=save_ground(g)
    nodes,ways,lines,polys=load()
    buildings=get_buildings(polys,g,s)
    routes=list(paths(ways,lines))
    regions=list(areas(polys))
    trees=plant(nodes,buildings,routes,regions,g,s)
    # Omitted tiny interior courtyards stay closed for collision and routing.
    seats=[list(pos(n)) for n in nodes.values() if n.get('tags',{}).get('amenity')=='bench' and EXTENT.contains(Point(pos(n)))]
    result={'origin':[LAT,LON],'extent':[LEFT,TOP,WIDTH,DEPTH],
            'buildings':[b for _,b in buildings],'paths':[b for _,b in routes],
            'areas':[b for _,b in regions],'trees':trees,'benches':seats,
            'shuttle':shuttle(nodes,ways,pos)}
    print({k:len(v) for k,v in result.items()})
    print('height sources',Counter(b['source'] for _,b in buildings),'terrain',grid.shape)
    print('trees',Counter(t[3] for t in trees),'path types',Counter(w['k'] for p,w in routes))
    (OUT/'campus.json').write_text(json.dumps(result,ensure_ascii=False,separators=(',',':'))+'\n')


if __name__=='__main__':main()
