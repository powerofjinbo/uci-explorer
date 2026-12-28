import type {Section} from './construction'
import {ALUMINUM,EXPOSED,SANDED,type XYZ} from './mesh'
import {rampEdge,southRamp} from './beallGrade'
import {rampHead,rampStart,rampY,stairs,stairEnd,tread} from './beallEntry'
import {red,gallery} from './beallPlan'
import {galleryRamp,galleryY} from './beallTerraces'

const tube='#c2c4bd',steel='#979993'
const lift=([x,y,z]:XYZ,a:number):XYZ=>[x,y+a,z]
function curb(s:Section,a:XYZ,b:XYZ,width:number,depth:number){
  const [x,y,z]=a,[u,h,v]=b,d=Math.hypot(u-x,v-z)
  const t=s.turn(x,z,Math.atan2(v-z,u-x)),p=t.at,w=width/2
  s.g.quad(p(0,y,-w),p(0,y,w),p(d,h,w),p(d,h,-w),'#c4b6a5',SANDED)
  for(const k of [-1,1]){
    const r=k>0?t:t.turn(d,0,Math.PI),m=k>0?y:h,n=k>0?h:y
    s.g.quad(r.at(0,m,w),r.at(0,m-depth,w),r.at(d,n-depth,w),r.at(d,n,w),'#b8ac99',EXPOSED)
    r.turn(0,0,Math.PI/2).face(-w,w,m-depth,m,0,'#bfb29d',EXPOSED)
  }
}
function rail(s:Section,points:XYZ[],wall=false,second=true){
  const levels=second?[.726,.926]:[.912]
  function support(a:XYZ){
    const [x,y,z]=a
    if(wall){
      s.pipe([red.e-.011,y+.648,z],[x,y+.648,z],.013,steel,5)
      s.post(x,y+.647,z,.014,.273,steel,5)
    }else{
      s.post(x,y-.064,z,.026,.985,tube,7,.026,ALUMINUM)
      s.post(x,y+.084,z,.048,.032,steel,7)
    }
  }
  for(let j=1;j<points.length;j++){
    const a=points[j-1],b=points[j],length=Math.hypot(b[0]-a[0],b[2]-a[2])
    const posts=Math.ceil(length/1.783)
    for(const y of levels)s.pipe(lift(a,y),lift(b,y),.022,tube,7)
    for(let n=0;n<posts;n++)support(a.map((v,k)=>v+(b[k]-v)*n/posts) as XYZ)
  }
  support(points.at(-1)!)
  if(!second)return
  for(const j of [0,points.length-1]){
    const a=points[j],b=points[j===0?1:j-1]
    const slope=Math.atan2(a[2]-b[2],a[0]-b[0])
    const p=(k:number):XYZ=>{
      const t=k*Math.PI/7,w=.1*Math.sin(t)
      return [a[0]+w*Math.cos(slope),a[1]+.826+.1*Math.cos(t),a[2]+w*Math.sin(slope)]
    }
    for(let k=0;k<7;k++)s.pipe(p(k),p(k+1),.022,tube,6)
  }
}

function redRails(s:Section){
  const deck=(x:number,z:number):XYZ=>[x,rampY(x,z),z]
  const u=rampEdge-.083,v=southRamp-.083
  const a=deck(rampStart+.021,v),b=deck(red.e,v),c=deck(u,v),d=deck(u,red.s),e=deck(u,rampHead)
  const outer=[a,b,c,d,e]
  for(let k=1;k<outer.length;k++)curb(s,lift(outer[k-1],.104),lift(outer[k],.104),.166,.984)
  rail(s,outer)
  const wall=red.e+.117
  rail(s,[deck(wall,red.s+.115),deck(wall,rampHead)],true)
  for(const h of [.726,.926])s.pipe(lift(deck(wall,red.s+.115),h),lift(deck(red.e,red.s+.115),h),.022,tube,7)
  rail(s,[deck(rampStart+.211,red.s+.115),deck(red.e,red.s+.115)])
  // The stair rail is carried off the side of the ramp curb. The
  // opposite railing stands on the exposed edge beside the bank.
  for(const [i,flight] of stairs.entries()){
    for(const x of [rampEdge+.106,stairEnd-.057]){
      const top=tread(flight,x,0),end=tread(flight,x,flight.n-1),side=i===0?1:-1
      const points:XYZ[]=[
        [x,flight.top,top-side*.373],[x,flight.top,top],
        [x,flight.base,end],[x,flight.base,end+side*.284],
      ]
      if(x>30||i===1)rail(s,points,false,false)
      else{
        for(let j=1;j<points.length;j++)s.pipe(lift(points[j-1],.862),lift(points[j],.862),.023,tube)
        for(const [k,p] of points.entries()){
          if(k===0)s.post(x,p[1]-.061,p[2],.022,.913,steel,6)
          else s.pipe([rampEdge-.02,p[1]+.821,p[2]],lift(p,.851),.014,steel,5)
        }
      }
    }
  }
  s.block(30.183,31.656,-.602,-.192,4.553,4.907,'#b1a89b',EXPOSED)
  s.block(30.128,31.701,-.234,-.133,4.498,4.992,'#cbbfb0',SANDED)
}

function galleryRails(s:Section){
  const {start,end,outer}=galleryRamp
  const wall=(x:number):XYZ=>[x,galleryY(x)+.716,outer-.094]
  curb(s,wall(end),wall(start),.188,1.482)
  const side=gallery.s+.121
  for(const z of [side,outer-.258]){
    const a:XYZ=[end,galleryY(end)+.896,z],b:XYZ=[start,galleryY(start)+.896,z]
    s.pipe(a,b,.024,tube,7)
    for(const p of [a,b]){
      const k=p===a?-1:1
      s.pipe(p,[p[0]+k*.225,p[1],z],.022,tube)
      s.post(p[0]+k*.225,p[1]-.112,z,.022,.11,tube,6)
    }
    for(let j=0;j<=5;j++){
      const x=end+(start-end)*j/5,h=galleryY(x)+.894
      s.pipe([x,h-.067,z===side?gallery.s:outer-.093],[x,h-.067,z],.014,steel)
      s.post(x,h-.072,z,.014,.072,steel,5)
    }
  }
  for(const x of [-19.36,-16.944])rail(s,[[x,-.568,10.482],[x,-.569,10.642],[x,-1.151,11.624],[x,-1.155,11.88]],false,false)
}

export function beallRails(s:Section){
  redRails(s)
  galleryRails(s)
}
