import {Section} from './construction'
import type {Inscriptions} from './craft'
import {ALUMINUM,GLASS,RAIL_GLASS} from './mesh'
import type {XY} from './surveySites'
import {charcoal,faceOf,graphite,sheet,steel} from './brandywineDetail'
import {cheek,diningEnd,diningFloor as floor,frontage,glassEnd,hallDoor,marketDoor,pierEnd,shopA,shopB,soffit,span} from './brandywinePlan'
import {directory} from './brandywineSign'

const header=floor+2.354
const bronze='#302f2c'
// Mark the double-leaf pairs independently of the glass grid. The market,
// dining hall and side exits all have different module widths.
type Pair={at:number,open:boolean}
function doubleDoor(s:Section,film:Section|undefined,x:number,open:boolean) {
  const w=.936
  s.box(x,header-.061,0,2*w,.122,.14,graphite,ALUMINUM)
  s.box(x,floor+.011,0,2*w,.022,.189,steel,ALUMINUM)
  for(const d of [-1,1]) {
    const a=x+w*d
    s.box(a,(header+floor)/2,0,.075,header-floor,.165,bronze,ALUMINUM)
    const angle=d===-1&&open?1.106:0
    const edge=s.turn(a,0,angle),pane=film?.turn(a,0,angle)
    const b=-d*(w-.018)
    sheet(edge,pane,Math.min(0,b),Math.max(0,b),floor+.147,header-.198,.002,1,'#426566')
    for(const u of [-d*.064,b+d*.041])
      edge.box(u,(floor+header-.093)/2,0,.069,header-floor-.127,.077,bronze,ALUMINUM)
    for(const [y,h] of [[floor+.113,.183],[floor+.959,.066],[header-.159,.091]])
      edge.box(b*.5,y,0,w-.068,h,.074,bronze,ALUMINUM)
    const handle=b+d*.112
    for(const side of [-1,1]) {
      edge.pipe([handle,floor+.774,.12*side],[handle,floor+1.398,.12*side],.016,'#c5c0b4',8)
      for(const h of [.829,1.342])edge.pipe([handle,floor+h,0],[handle,floor+h,.118*side],.014,steel)
    }
    edge.box(b*.5,header-.208,-.081,.362,.071,.061,charcoal,ALUMINUM)
    if(angle)edge.pipe([b*.437,header-.196,-.081],[b*.178,header-.105,-.199],.015,steel)
  }
}
function bank(s:Section,film:Section|undefined,p:XY,q:XY,pairs:Pair[],detail:boolean) {
  const edge=faceOf(s,p,q),glass=film&&faceOf(film,p,q),l=span(p,q)
  const frame=(x:number,y:number,h:number,w:number,d=.149,z=.031)=>
    edge.box(x,y,z,w,h,d,bronze,ALUMINUM)
  const bay=(a:number,b:number,door:boolean)=>{
    const n=door?1:Math.max(1,Math.round((b-a)/1.517))
    for(let i=0;i<n;i++) {
      const start=a+i*(b-a)/n,end=a+(i+1)*(b-a)/n
      if(!door) {
        if(i)frame(start,(soffit+floor)/2,soffit-floor,.064)
        sheet(edge,glass,start,end,floor+.062,header,0,1,'#324d4c')
        if(detail)frame((start+end)/2,floor+.784,.05,end-start,.097)
      }
      sheet(edge,glass,start,end,header,soffit-.046,0,1,'#28423f')
    }
  }
  for(const [y,h] of [[floor+.046,.092],[header,.079],[soffit-.059,.118]])
    if(y>floor+.08)frame(l*.5,y,h,l)
  for(const x of [0,l])frame(x,(soffit+floor)/2,soffit-floor,.102)
  let last=0
  for(const {at,open} of pairs) {
    const a=at-.936,b=at+.936
    if(a>last) {
      bay(last,a,false)
      frame((last+a)*.5,floor+.046,.092,a-last)
    }
    bay(a,b,true)
    for(const x of [a,b])frame(x,(soffit+header)/2,soffit-header,.069)
    if(detail)doubleDoor(edge,glass,at,open)
    else {
      edge.face(a,b,floor,header,0,'#293f40',GLASS,2)
      for(const x of [a,at,b])frame(x,(header+floor)/2,header-floor,.058)
    }
    last=b
  }
  if(l>last) {
    bay(last,l,false)
    frame((l+last)*.5,floor+.046,.092,l-last)
  }
}
function innerDoors(s:Section,film:Section|undefined,x:number,w:number) {
  const f=s.turn(x,-1.799),g=film?.turn(x,-1.799)
  doubleDoor(f,g,0,false)
  for(const d of [-1,1]) {
    const wing=f.turn(w*d,0,Math.PI*.5*d),pane=g?.turn(w*d,0,Math.PI*.5*d)
    const a=Math.min(0,d*1.799),b=Math.max(0,d*1.799)
    sheet(wing,pane,a,b,floor,header,0,1,'#5f7578',RAIL_GLASS)
    sheet(f,g,Math.min(d*.936,d*w),Math.max(d*.936,d*w),floor,header,0,1,'#5f7578',RAIL_GLASS)
    f.box(w*d,(header+floor)/2,0,.059,header-floor,.073,graphite,ALUMINUM)
  }
  f.box(0,header+.064,.891,2*w,.131,1.817,'#4a4641',ALUMINUM)
}
export function storefront(s:Section,film:Section|undefined,detail:boolean,text?:Inscriptions) {
  bank(s,film,frontage[0],shopA,[{at:3.287,open:false},{at:17.588,open:false}],detail)
  bank(s,film,shopA,shopB,[{at:marketDoor,open:true}],detail)
  const corner=faceOf(s,shopB,pierEnd)
  directory(corner,text)
  bank(s,film,pierEnd,frontage[4],[{at:hallDoor,open:true},{at:hallDoor+2.01,open:false}],detail)
  const x=shopA[0]
  for(const [a,b] of [[x+.11,cheek+.146],[x+.153,shopA[1]-.058],[diningEnd,glassEnd[1]]])
    s.box(a,(soffit+floor)/2,b,.235,soffit-floor,.303,bronze,ALUMINUM)
  if(!detail)return
  const outer=faceOf(s,shopA,shopB)
  innerDoors(outer,film&&faceOf(film,shopA,shopB),marketDoor,1.577)
  const entry=faceOf(s,pierEnd,frontage[4])
  entry.box(hallDoor+1.005,header+.115,-.084,4.024,.177,.249,'#353836',ALUMINUM)
  entry.box(hallDoor+1.005,header+.221,-.116,3.305,.019,.092,'#e8ddba',ALUMINUM)
  entry.box(hallDoor+1.005,header+.282,.037,.59,.101,.084,'#819250')
  text?.put(entry.at(hallDoor+1.005,header+.282,.081),entry.grid.angle,'ENTER',.404,.072,'#e8edde')
}
