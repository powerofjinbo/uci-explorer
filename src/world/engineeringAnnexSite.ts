import {CourtGrade,courtSurface} from './highBayGrade'
import type {Finish,Ground} from './studentGradeField'
import {engineeringAnnexGrid,type XY} from './surveySites'
import type {XYZ} from './mesh'
import {
  annexShell,detachedShell,trailerShell,annexFloor,detachedFloor,trailerFloor,
} from './engineeringAnnexPlan'
import {
  westU,westStops,southV,southStops,eastU,ground,roadV,apron,
  highRamp,lowRamp,sideRamp,southRamp,flights,nosing,tread,
} from './engineeringAnnexGrade'

export const field=new CourtGrade()
export const lawns:typeof field.faces=[]
export const beds={
  annexBank:[[-13.46,-14.58],[-.48,-14.58],[-.48,-11.59],[-2.24,-11.59],
    [-2.24,-9.286],[-8.842,-9.286],[-8.842,-6.81],[-13.46,-6.81]],
  alley:[[14.38,-12.535],[16.905,-12.535],[16.905,5.458],[13.13,5.458],[13.13,-9.286],[14.38,-9.286]],
  trailer:[[7.51,36.22],[9.03,36.22],[9.03,33.004],[26.95,33.004],[26.95,35.653],
    [34.61,35.653],[34.61,41.876],[13.04,41.876],[13.04,40.186],[7.51,40.186]],
} satisfies Record<string,XY[]>

type FinishOrGrass=Finish|'grass'
type Surface=[FinishOrGrass,Ground]
const deck:Surface=['stone',()=>trailerFloor]
const paving:Surface=['walk',ground]
const earth:Surface=['earth',ground]
const lawn:Surface=['grass',ground]
const lane:Surface=['stall',ground]
const westKey=-13.78
const stations=(a:number[])=>Array.from(new Set(a)).sort((x,y)=>x-y)
function inside(p:XY[],u:number,v:number){
  let hit=false
  for(let i=0;i<p.length;i++){
    const [x,z]=p[i],[a,b]=p[(i+1)%p.length]
    if((z>v)!==(b>v)&&x+(a-x)*(v-z)/(b-z)>u)hit=!hit
  }
  return hit
}

function inFlight(u:number,v:number){
  for(const f of flights){
    const along=f.along==='u'?u:v,cross=f.along==='u'?v:u
    if(cross>f.left&&cross<f.right&&(along-f.start)*(along-f.end)<0)return true
  }
  return false
}

// Each coordinate belongs to exactly one surface. Reserve holes for the
// exterior stairs so the terrain clamp follows every individual tread.
function select(u:number,v:number):Surface|undefined{
  if(inFlight(u,v)||[annexShell,detachedShell,trailerShell].some(p=>inside(p,u,v)))return
  if(v< -9.286){
    if(u>=-.48&&u<12.876&&v< -13.066)return ['walk',lowRamp]
    if(u>=-.48&&u<14.223&&v>=-13.066&&v< -11.59)return ['walk',highRamp]
    if(u>=-2.24&&u<14.223&&v>=-11.59)return ['stone',(_,z)=>apron(z)]
    if(u>=20.936&&u<26.941)return ['walk',(_,z)=>11.514+.026*(z+15.038)/2.503]
    if(u>=26.941&&u<34.763&&v< -13.435)return ['walk',sideRamp]
    if(u>=34.763&&v< -13.435)return paving
  }
  if(u>35.61&&u<37.724&&v<6.405)return paving
  if(v<5.458)return u>=35.251&&u<35.61?lawn:earth
  if(v<8.956){
    if(v<6.455&&((u>20.927&&u<22.26)||(u>29.013&&u<30.347)))return ['stone',()=>detachedFloor]
    if(u>32.35&&v>=6.405||u>35.61&&u<37.724)return paving
    return earth
  }
  if(v<11.866){
    if(u>=4.803&&u<7.401&&v<11.401)return ['stone',()=>annexFloor]
    if(u< -4.175||u>=12.88&&u<17.034&&v<10.388)return earth
    if(u<1.539&&v>=10.91)return earth
    if(u>=9.011&&u<12.88&&v<10.388||u>=10.828&&u<12.88&&v<11.401)return earth
    if(u>=17.034&&u<21.039&&v<10.388)return earth
    if(u>=23.577&&u<35.344)return earth
    if(u>=37.724)return earth
    return paving
  }
  if(v<13.921)return u<37.724?lane:earth
  if(u>=34.611&&u<36.864)return v<39.102?lane:paving
  if(v<33.004){
    if(u< -12.714&&v>=31.979)return paving
    return earth
  }
  if(u< -12.714&&v<39.102)return v<34.641?paving:earth
  if(u>=26.953&&u<31.919&&v<35.595)return deck
  if(u>=31.919&&u<34.611&&v<35.595)return paving
  if(v<40.29&&u<7.507&&u>=-12.714&&(u<2.057||v<40.186))return deck
  if(v>=40.186&&u>=2.057&&u<8.739&&v<41.816)return ['walk',southRamp]
  if(v>=40.186&&u>=8.739&&u<13.04)return ['walk',(x,z)=>{
    const h=ground(x,z)
    return h+Math.max(0,1-(x-8.739)/4.301)*Math.max(0,(southV-z)/(southV-40.186))*.267
  }]
  if(u< -13.39529)return earth
  if(v>=40.29&&u<13.04)return paving
  return u>36.864?earth:lawn
}

function build(){
  const xs=stations([westKey,-12.714,-12.474,-8.842,-8,-5.769,-4.175,-2.24,-2,-1.081,-.48,
    .44,1.007,1.539,1.876,2.057,3.671,3.861,4.803,4.82,6.624,7.401,7.507,8.642,8.739,8.968,
    9.011,10.77,10.828,10.881,11.132,12.876,12.88,12.96,13.04,14.223,14.66,16.905,17.034,19.18,
    20.927,20.936,21.039,22.26,22.871,23.577,25.72,26.941,26.953,29.013,30.347,30.73,30.78,31.919,
    32.35,34.321,34.333,34.611,34.763,35.251,35.344,35.41,35.61,36.864,37.724,eastU])
  const zs=stations([-14.56,-13.435,-13.066,-12.535,-11.59,-9.286,-6.81,-3.9,0,3.13,5.458,
    6.405,6.455,7.184,7.399,8.956,9.944,10.388,10.91,11.401,11.866,12.975,13.921,14.825,
    16.59,18.56,22.16,23.64,26.5,29.18,31.979,33.004,33.124,34.176,34.641,34.996,
    35.595,36.213,36.604,39.102,40.186,40.29,40.685,41.816,southV])
  // Split the perimeter strips at all the neighbours' survey stations.
  // Keep the interior mesh independent of the remote apron tessellation.
  const westZ=stations([...zs,...westStops.map(([v])=>v).filter(v=>v> -14.56&&v<southV)])
  const southX=stations([...xs,-13.39529,...southStops.map(([u])=>u).filter(u=>u> -13.39529&&u<eastU)])
  const edges=new Map<string,[XYZ,XYZ]>()
  function side(a:XYZ,b:XYZ){
    const key=(x:XYZ)=>x[0]*1024+x[2]
    const k=key(a)<key(b)?key(a)+','+key(b):key(b)+','+key(a)
    const other=edges.get(k)
    if(!other){edges.set(k,[a,b]);return}
    edges.delete(k)
    const [q,p]=other
    const diff=Math.max(Math.abs(a[1]-p[1]),Math.abs(b[1]-q[1]))
    if(diff<.002)return
    if(a[1]+b[1]>p[1]+q[1])field.side(a,b,diff+.047)
    else field.side(p,q,diff+.047)
  }
  function add(surface:Surface|undefined,a:XY,b:XY,c:XY,d:XY){
    if(!surface)return
    const [finish,Y]=surface
    const pts=[a,b,c,d].map(([x,z]):XYZ=>{
      const v=x===westKey&&z===southV?41.98881:z
      const u=x===westKey?westU(v):x
      return [u,Y(u,v),v]
    })
    const start=field.faces.length
    field.patch(pts[0],pts[1],pts[2],pts[3],finish==='grass'?'step':finish)
    if(finish==='grass')lawns.push(...field.faces.slice(start))
    for(let i=0;i<4;i++)side(pts[i],pts[(i+1)%4])
  }
  function cell(a:number,b:number,v:number,w:number){
    add(select((a+b)*.5,(v+w)*.5),[a,v],[b,v],[b,w],[a,w])
  }

  // Concrete treads and risers are both part of the court mesh.
  for(const f of flights)for(let j=0;j<f.count-1;j++){
    const x=nosing(f,j),end=nosing(f,j+1),a=Math.min(x,end),b=Math.max(x,end)
    const s=[a,b],t=[f.left,f.right]
    field.pad(f.along==='u'?s:t,f.along==='u'?t:s,()=>tread(f,j),'stone',Math.max(.27,tread(f,j)-f.low+.14))
  }
  for(let i=1;i<xs.length;i++){
    const a=xs[i-1],b=xs[i],mid=(a+b)/2
    const toe=mid<12.876?-14.56:mid<14.223?-15.24:mid<20.936?-14.56:mid<22.871?-16.155:-15.038
    const road=(x:number)=>roadV(x===westKey?-13.77879:x)
    const v=road(a),w=road(b)
    const approach=mid>=11.132&&mid<14.223||mid>=20.936&&mid<22.871||mid>=35.61&&mid<37.724
    add([approach?'walk':'gutter',ground],[a,v],[b,w],[b,w+.255],[a,v+.255])
    const band=approach?paving:mid>0&&mid<11.132?lawn:earth
    add(band,[a,v+.255],[b,w+.255],[b,toe],[a,toe])
    if(toe< -15.038)cell(a,b,toe,-15.038)
    if(toe< -14.56)cell(a,b,Math.max(toe,-15.038),-14.56)
    const cuts=a===westKey?westZ:zs
    for(let j=1;j<cuts.length;j++){
      const z=cuts[j-1],d=cuts[j]
      if(z>=40.186)continue
      cell(a,b,z,d)
    }
  }
  for(let i=1;i<southX.length;i++)for(const [a,b] of [[40.186,40.29],[40.29,40.685],[40.685,41.816],[41.816,southV]])
    cell(southX[i-1],southX[i],a,b)
  // Skirts also close the wall recesses and the outer edge against bare earth.
  for(const [a,b] of edges.values())field.side(a,b,.683)
}
build()

const surface=courtSurface(field,engineeringAnnexGrid,62)
export const engineeringAnnexLevel=surface.level
export const underEngineeringAnnex=surface.under
