// Natural Sciences I. Coordinates in the long wing frame. The recessed
// front glass sits on the high court. A short stair links it to the
// eastern approach and its semicircular drop-off on the lower grade.
import type {Tree} from './campus'
import {naturalOneGrid,metric,plan,type XY} from './surveySites'
import {hall,arc,arcStart,arcEnd,divisions,main,slot,wing,wingSE,stair,round,toWing} from './naturalOnePlan'
import {GradeField} from './studentGradeField'
import {stations,triangulate} from './bonneyGrade'

const field=new GradeField()
export const frontCourt=field
const clamp01=(x:number)=>Math.max(0,Math.min(1,x))
const blend=(a:number,b:number,k:number)=>a+(b-a)*clamp01(k)
const ring={u:60.31,v:33.27,r:12.68}
export const dropOff=ring
const {u:cx,v:cz,r}=ring
export const arcAt=(u:number)=>
  cz-Math.sqrt(Math.max(0,r*r-(u-cx)**2))
export const radial=(a:number,k=0):XY=>[cx+(r+k)*Math.sin(a),cz-(r+k)*Math.cos(a)]
// The seven yellow-topped bollards repeat along the kerb, north of
// the curved rain gutter. The service lane has a very shallow crossfall.
export const guards=Array.from({length:7},(_,i)=>radial(-.372+i*.104,.456))
const landing=(u:number,v:number)=>11.032+.0098*(v-21)-.0018*(u-60)
const path=(u:number,v:number)=>10.06+.0466*v-.0023*(u-58)
export const lower=(u:number,v:number)=>blend(path(u,v),landing(u,v),(v-17.15)/3.47)
export const upper=(u:number,v:number)=>{
  const depth=Math.hypot(u-hall.u,v-hall.v)
  const near=11.319+.024*clamp01((depth-3.52)/3.95)
  const terrace=11.365+.012*clamp01((u-42)/4)
  const fall=blend(11.274-.014*(u-45),landing(u,v),(u-51)/3.35)
  return blend(blend(near,terrace,(u-43)/4),fall,(v-15.87)/6.19)
}

// The upper and lower nosings run parallel to the side garden wall.
// Both stair ends use the corresponding sloping walk as their datum.
export const risers=5,tread=.328,width=4.04
const angle=-.4114,c=Math.cos(angle),s=Math.sin(angle)
export const stepAt=(u:number,v:number):XY=>[49.309+c*u-s*v,11.12+s*u+c*v]
export const nosing=(i:number,v:number)=>blend(upper(...stepAt(0,v)),lower(...stepAt(tread*(risers-1),v)),i/risers)
export const narrowRun=Array.from({length:risers},(_,i)=>stepAt(i*tread,0))
export const wideRun=Array.from({length:risers},(_,i)=>stepAt(i*tread,width))
const last=risers-1
for(let i=0;i<last;i++){
  const [x,z]=narrowRun[i],[a,b]=wideRun[i],[d,e]=narrowRun[i+1],[h,k]=wideRun[i+1]
  const y=nosing(i+1,0),t=nosing(i+1,width)
  field.patch([x,y,z],[a,t,b],[h,t,k],[d,y,e],'step')
}
for(let i=0;i<risers;i++){
  const [x,z]=narrowRun[i],[a,b]=wideRun[i]
  field.side([x,nosing(i,0),z],[a,nosing(i,width),b],.221,'step')
}

// Densify long edges before constrained triangulation. Endpoints at
// the two wings coincide with the wall returns and glazing chords.
const start=round(hall.face,arcStart),end=round(hall.face,arcEnd)
const west:XY[]=[[34.76,17.62],[38.823,18.135],[44.347,21.21],[49.766,22.316],[52.043,22.74]]
const first=54.35,endX=68.72
const bend:XY=[first,arcAt(first)]
const head:XY=[48.3,9.39],corner:XY=[48.951,11.274]
const northLip:XY[]=[corner,...narrowRun,[51.811,10.03],[53.838,9.2],[54.556,5.72],[53.07,.847]]
const side:XY[]=[[51.912,14.261],[52.236,13.953],[54.253,14.211],[54.789,15.632],[54.578,18.16],bend]
const inside:XY[]=[wideRun[0],[50.105,15.615],[49.748,16.514],[50.327,17.652],
  [51.963,19.617],[53.092,21.782],bend]
const edge:XY[]=[...wideRun,...side.slice(1)]
export const bedsN1={
  right:[head,...northLip,[50.08,-.829],[48.796,.56],[49.35,2.97],[49.243,5.884],[48.866,7.825]] as XY[],
  island:[...edge,...inside.slice(1,-1).reverse()] as XY[],
  left:[[34.816,13.923],[38.51,13.241],[41.307,13.274],[43.566,14.7],[45.485,17.489],
    [46.886,19.57],[46.764,20.327],[44.648,19.965],[39.086,17.66],[34.815,17.097]] as XY[],
}
const border:XY[]=[start,...arc(hall.glass,divisions),end,wingSE,[50.08,-.829],
  ...bedsN1.right.slice(northLip.length+2),head,corner,narrowRun[0],
  ...inside,...west.slice().reverse()]
const rim:XY[]=Array.from({length:51},(_,i)=>{
  const u=first+(endX-first)*i/50
  return [u,arcAt(u)]
})
const pavement:XY[]=[...northLip.slice(last+1),[56.629,-2.772],[61.51,-3.118],[67.66,-2.504],
  [68.51,4.53],[68.721,12.32],...rim.slice().reverse(),...edge.slice(last,-1).reverse()]
export const bedGrade=(u:number,v:number)=>upper(u,v)+.306+.015*(v-16)
export const islandGrade=(u:number,v:number)=>11.648+.017*(19-v)-.027*(u-52)
export const rightGrade=(u:number,v:number)=>11.496-.049*Math.max(0,u-50)-.071*Math.max(0,4.5-v)
const soil=(poly:XY[],y:(u:number,v:number)=>number)=>{
  triangulate(field,stations(poly),[],y,'earth')
}
triangulate(field,stations(border),[stations(bedsN1.left)],upper,'red')
triangulate(field,stations(pavement),[],lower,'red')
soil(bedsN1.left,bedGrade)
soil(bedsN1.right,rightGrade)
soil(bedsN1.island,islandGrade)
field.skirt([...west,bend],upper,.68)
field.skirt(pavement.slice(0,10),lower,.52)

// The drive is on the same vertical datum as the walk. Its perimeter
// and the lip of the rain channel share every sample on the arc.
for(let i=1;i<rim.length;i++){
  const [u,v]=rim[i-1],[x,z]=rim[i]
  const a=lower(u,v),b=lower(x,z)
  field.patch([u,a,v],[x,b,z],[x,b-.019,z+.311],[u,a-.019,v+.311],'gutter')
  const y=(u:number)=>11.15+.0025*(u-60)
  field.patch([u,a-.019,v+.311],[x,b-.019,z+.311],[x,y(x),28.426],[u,y(u),28.426],'stall')
  field.side([u,y(u),28.426],[x,y(x),28.426],.29)
}

// Paving in the west slot made of the same two-stage slab as the stone
// plinth. The first flights sit on a lower datum than the bank behind.
const westEntrance=(u:number,v:number)=>6.812+.009*clamp01((slot.back-u)/4)+.015*clamp01((v-slot.n)/2)
field.run([main.w,slot.back],()=>slot.n,()=>slot.s,westEntrance,'walk',false,.28)
field.run([-45.62,-43.35,main.w],()=>2.849,()=>7.418,westEntrance,'walk',false,.32)

const close=(x:number,z:number)=>Math.abs(x-naturalOneGrid.x)<82&&Math.abs(z-naturalOneGrid.z)<79
export function naturalOneLevel(x:number,z:number){
  if(!close(x,z))return
  const [u,v]=metric(naturalOneGrid,x,z)
  return field.level(u,v)
}
export function underNaturalOne(x:number,z:number,raw:number){
  if(!close(x,z))return raw
  const [u,v]=metric(naturalOneGrid,x,z)
  if(u< -46.93||u>70.24||v< -33||v>29.94)return raw
  if(v< -18&&u>37){
    const [a,b]=toWing(u,v)
    if(a>stair.w-1.5&&a<wing.e+1.52&&b>stair.n-1.49&&b<wing.n+1.49)
      return Math.min(raw,6.644)
  }
  if(u<main.w+4.8&&v>1.36&&v<8.922)return Math.min(raw,6.661)
  if(u<24.5||v< -6.01)return raw
  const d=Math.hypot(u-hall.u,v-hall.v)
  if(d<14.017&&u<hall.u+6.993)raw=Math.min(raw,11.167)
  // The terrain renderer shares vertices across stair treads, kerbs
  // and bed edges. Always cut to the lower of the two adjoining levels.
  let h=field.level(u,v)
  const shoulder=u>34&&u<57&&v>8.1&&v<23.9
  if(shoulder||h===undefined||u>47&&v<12){
    for(let du=-1;du<=1;du++)for(let dv=-1;dv<=1;dv++){
      if(!du&&!dv)continue
      const k=field.level(u+du*1.25,v+dv*1.25)
      if(k!==undefined)h=Math.min(h??k,k)
    }
  }
  if(h!==undefined)raw=Math.min(raw,h-.139)
  if(u>49&&u<53.85&&v>9.97&&v<16.16)
    raw=Math.min(raw,lower(u,v)-.08)
  return raw
}

// Both aerial years leave the centre of the glass rotunda clear. Two
// high clusters follow panel edges exactly, with no stem visible through
// the glazing. The taller eucalyptus stands in the bed by the stair.
export function naturalOneTrees(trees:Tree[]){
  const move=(t:Tree,u:number,v:number,h:number,w:number,d:number)=>{
    const [x,z]=plan(naturalOneGrid,u,v)
    t[0]=x;t[1]=z;t[2]=h;t[4]=w;t[5]=d
    if(t[9]!==undefined)t[9]=((t[9]&0xffff0000)|0x8080)>>>0
  }
  for(let j=trees.length-1;j>=0;j--){
    const t=trees[j],[x,z]=t
    if((x===-249&&z===147)||(x===-248&&z===139))trees.splice(j,1)
    else if(x===-241&&z===134.08){
      move(t,50.345,4.161,12.489,10.167,8.026)
      t[3]='gum';t[7]=2;t[8]=46
    }
    else if(x===-235.57&&z===136){
      move(t,51.921,1.742,10.842,7.198,5.264)
      t[3]='gum';t[7]=2;t[8]=37
    }
    else if(x===-232.28&&z===138.92){
      move(t,51.092,7.439,10.754,8.939,7.438)
      t[3]='gum';t[7]=2;t[8]=36
    }
    else if(x===-237.38&&z===156.69){
      move(t,38.732,16.594,10.308,10.396,8.038)
      t[7]=12;t[8]=33
    }
    else if(x===-225.44&&z===159.04){
      // Short ornamental in the island. All nearby foliage returns are
      // below 14.4 m on the same datum as the raised bed.
      move(t,52.248,16.817,2.604,3.266,2.719)
      t[3]='oak';t[7]=18;t[8]=8
    }
  }
}
