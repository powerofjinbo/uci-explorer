import type {Section} from './construction'
import {ALUMINUM,STANDING_SEAM,type XYZ} from './mesh'
import type {XY} from './surveySites'
import {arcPoints,cap,ink,roof,slate,zinc} from './sciencePlan'
import {parapet} from './scienceLibraryPlan'

type Pair=[outer:XY,inner:XY]
const top=30.434,rim=28.716,upper=26.116,outer=29.734
const shade='#767d7d',steel='#6b7475'

// At every fold the mitres meet along a line from the low outer rim to the
// high inner edge. The entrance roof is a separate piece of the same cone.
function stations(detail:boolean):Pair[][]{
  const n=detail?72:28
  const p=Math.asin(16.191/outer),q=Math.asin(12.396/upper)
  const begin=arcPoints(outer,p,Math.PI-p,n),end=arcPoints(upper,q,Math.PI-q,n)
  const south:Pair[]=[
    [[47.573,3.598],[43.968,3.598]],[[47.573,16.191],[43.968,12.396]],
    ...begin.map((pt,i):Pair=>[pt,end[i]]),
    [[-29.388,16.191],[-33.061,12.396]],[[-29.388,43.684],[-33.061,40.074]],
    [[-56.17,43.684],[-52.553,40.074]],[[-56.17,29.391],[-52.553,33.019]],
    [[-43.982,29.391],[-40.36,33.019]],
  ]
  const north=south.map(([[x,v],[u,z]]):Pair=>[[x,-v],[u,-z]]).reverse()
  const m=detail?8:3,a=Math.asin(3.598/outer),b=Math.asin(3.598/upper)
  const low=arcPoints(outer,-a,a,m),high=arcPoints(upper,-b,b,m)
  return [[...south,...north],low.map((pt,i):Pair=>[pt,high[i]])]
}

const mid=(p:XYZ,q:XYZ,t:number):XYZ=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t,p[2]+(q[2]-p[2])*t]
const level=([x,,z]:XYZ,y:number):XYZ=>[x,y,z]

// Sky shows between the wall and the sheet: slender posts lift the inner
// edge, and one raking strut and tie at each frame reach out to the rim.
function frame(s:Section,low:XYZ,high:XYZ){
  const {g}=s,head=mid(low,high,.965),wall=level(mid(low,high,.6),parapet+.03)
  g.rod(level(head,roof),level(head,top-.2),.052,steel,6)
  g.rod(wall,level(mid(low,high,.13),rim+.13),.042,slate,5)
  g.rod(wall,level(head,top-.3),.036,steel,5)
  g.rod(level(mid(low,high,.06),rim-.04),level(head,top-.17),.047,shade,5)
}

function canopy(s:Section,line:Pair[],detail:boolean,pitch:number){
  const {g}=s
  const row=([a,b]:Pair)=>({low:s.at(a[0],rim,a[1]),high:s.at(b[0],top,b[1])})
  let travelled=0,seam=0
  for(let i=1;i<line.length;i++){
    const a=row(line[i-1]),b=row(line[i])
    const down=(p:XYZ,d:number)=>level(p,p[1]-d)
    const w=.5*(Math.hypot(b.low[0]-a.low[0],b.low[2]-a.low[2])+Math.hypot(b.high[0]-a.high[0],b.high[2]-a.high[2]))
    g.quad(a.low,a.high,b.high,b.low,'#adb6b7',STANDING_SEAM)
    g.mapUV(seam,0,seam,4,seam+w,4,seam+w,0)
    seam+=w
    g.quad(down(a.low,.093),down(b.low,.093),down(b.high,.12),down(a.high,.12),shade,detail?ALUMINUM:0)
    g.quad(down(a.low,.16),a.low,b.low,down(b.low,.16),zinc,ALUMINUM)
    g.quad(down(b.high,.21),b.high,a.high,down(a.high,.21),cap,ALUMINUM)
    if(!detail)continue
    g.rod(a.high,b.high,.045,cap,6)
    // Purlins and the long tube seen from the plaza along the wall head.
    for(const t of [.28,.7])g.rod(down(mid(a.low,a.high,t),.17),down(mid(b.low,b.high,t),.17),.046,steel,5)
    g.rod(level(mid(a.low,a.high,.6),parapet+.17),level(mid(b.low,b.high,.6),parapet+.17),.05,ink,6)
    for(let d=Math.ceil(travelled/pitch)*pitch;d<travelled+w;d+=pitch){
      const t=(d-travelled)/w
      frame(s,mid(a.low,b.low,t),mid(a.high,b.high,t))
    }
    travelled+=w
  }
  if(detail)for(const pair of [line[0],line[line.length-1]]){
    const {low,high}=row(pair)
    frame(s,low,high)
  }
}

export function scienceLibraryCanopy(s:Section,detail:boolean){
  const [ring,bridge]=stations(detail)
  canopy(s,ring,detail,4.33)
  canopy(s,bridge,detail,3.6)
}
