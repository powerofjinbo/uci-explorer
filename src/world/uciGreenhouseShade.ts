import type {Section} from './construction'
import {ALUMINUM,EXPOSED,LOUVER,SAIL,SANDED} from './mesh'
import {crestY,type ShadeHouse} from './uciGreenhousePlan'
import {along,bar,extrude,sheet,slope,tone,type Cut} from './uciGreenhouseShape'

// Closed sheds with a dull olive covering in the 2026 aerial survey. Earlier
// photographs show the same roofs in white.
const cloth='#a4a68d',wall='#b1b3a2',trim='#d6d6c8',dark='#5b605a',concrete='#8f8c83'

export function uciGreenhouseShade(s:Section,h:ShadeHouse,detail:boolean){
  const {start,end,ridge,over,bays}=h
  const lift=(v:number)=>crestY(h,v)
  const top:Cut=[ridge,0],eW:Cut=[h.west-over,-h.dropW],eE:Cut=[h.east+over,-h.dropE]
  const sheets=detail?bays*3:1,a=start-.06,b=end+.06,step=(b-a)/sheets
  for(const eave of [eW,eE]){
    for(let i=0;i<sheets;i++)slope(s,eave,top,a+step*i,a+step*(i+1),detail?tone(cloth,i,eave===eW?0:4):cloth,SAIL,lift)
    if(detail)for(let i=1;i<sheets;i++)bar(s,eave,top,a+step*i,.028,.012,'#8f927c',SANDED,lift)
    // Pale edge strips along the eaves and both verges, as in the aerials.
    const edge=[along(eave,top,0,-.025),along(eave,top,.035,-.025),along(eave,top,.035,.012),along(eave,top,0,.012)]
    extrude(s,eave===eW?edge:edge.reverse(),a,b,trim,ALUMINUM,true,lift)
    for(const v of [a+.05,b-.05])bar(s,eave,top,v,.1,.03,trim,ALUMINUM,lift)
  }
  extrude(s,[[ridge-.09,-.035],[ridge+.09,-.035],[ridge+.05,.03],[ridge-.05,.03]],a,b,trim,ALUMINUM,true,lift)

  const n=detail?bays:1
  // The east wall stands along the service lane between the houses.
  const east=s.turn(h.east,0,-Math.PI/2),west=s.turn(h.west,0,Math.PI/2)
  const headE=(v:number)=>lift(v)-h.dropE,headW=(v:number)=>lift(v)-h.dropW
  for(let i=0;i<n;i++){
    const v0=start+(end-start)*i/n,v1=start+(end-start)*(i+1)/n
    east.face(-v1,-v0,h.foot,h.floor+.18,.03,concrete,EXPOSED)
    sheet(east,-v1,-v0,h.floor+.18,headE(v1),headE(v0),0,detail?tone(wall,i,1):wall,SAIL)
    west.face(v0,v1,h.foot,h.floor+.18,.03,concrete,EXPOSED)
    sheet(west,v0,v1,h.floor+.18,headW(v0),headW(v1),0,detail?dark:wall,SANDED)
    // Side panels hang from the eave and stand open at the foot on the
    // car park side. The scan follows their slope, not a vertical wall.
    const [u,y]=h.flap,g0=detail?.045:0,p=s.at
    const l=v0+g0,r=v1-g0,out=h.west-.03
    s.g.quad(p(u,y,l),p(u,y,r),p(out,headW(r)-.06,r),p(out,headW(l)-.06,l),detail?tone(cloth,i,2):cloth,SAIL)
    s.g.quad(p(out,headW(l)-.09,l),p(out,headW(r)-.09,r),p(u,y-.03,r),p(u,y-.03,l),'#77796a',SAIL)
    if(!detail)continue
    s.box(u,y-.012,(l+r)/2,.05,.05,r-l,trim,ALUMINUM)
    for(const v of [l+.03,r-.03])s.pipe([out,headW(v)-.05,v],[u,y,v],.018,trim,6)
    // Stay arms hold the lower rail clear of the wall.
    s.pipe([h.west,y+.1,(l+r)/2],[u,y,(l+r)/2],.014,'#7d817b',5)
    east.box(-v0,(h.floor+headE(v0))/2,.02,.07,headE(v0)-h.floor,.055,trim,ALUMINUM)
    west.box(v0,(h.floor+headW(v0))/2,.02,.07,headW(v0)-h.floor,.055,trim,ALUMINUM)
  }
  // Both ends have a paired leaf under the ridge. No image shows them.
  for(const [v,t,turn] of [[start,s.turn(0,start,Math.PI),true],[end,s.turn(0,end),false]] as const){
    const k=(u:number)=>turn?-u:u,mid=k(ridge),door=.86,head=h.floor+2.02
    const [l,r]=[k(h.west),k(h.east)].sort((i,j)=>i-j)
    const hl=turn?headE(v):headW(v),hr=turn?headW(v):headE(v),c=lift(v)
    const at=(u:number)=>u<mid?hl+(c-hl)*(u-l)/(mid-l):hr+(c-hr)*(r-u)/(r-mid)
    for(const [i,[x,z]] of ([[l,mid-door],[mid+door,r]] as const).entries()){
      t.face(x,z,h.foot,h.floor+.18,.03,concrete,EXPOSED)
      sheet(t,x,z,h.floor+.18,at(x),at(z),0,detail?tone(wall,i,5):wall,SAIL)
      if(detail){
        t.box((x+z)/2,h.floor+1.02,.018,z-x,.05,.04,trim,ALUMINUM)
        const w=(x+z)/2
        t.box(w,(h.floor+at(w))/2,.016,.055,at(w)-h.floor,.036,trim,ALUMINUM)
      }
    }
    sheet(t,mid-door,mid,head,at(mid-door),c,0,wall,SAIL)
    sheet(t,mid,mid+door,head,c,at(mid+door),0,wall,SAIL)
    t.face(mid-door,mid+door,h.foot,h.floor,.02,concrete,EXPOSED)
    t.lid(mid-door,mid+door,-.1,.02,h.floor,'#a09c92',EXPOSED)
    t.face(mid-door,mid+door,h.floor,head,-.1,'#bfc1b3',SANDED)
    for(const d of [-1,1]){
      t.block(mid+d*door-(d<0?0:.05),mid+d*door+(d<0?.05:0),h.floor,head,-.1,.03,trim,ALUMINUM)
      if(detail){
        t.box(mid+d*.1,h.floor+1.02,-.06,.03,.2,.05,dark,ALUMINUM)
        t.box(mid+d*.43,h.floor+.95,-.092,.74,.05,.018,trim,ALUMINUM)
      }
    }
    t.block(mid-door,mid+door,head-.05,head,-.1,.03,trim,ALUMINUM)
    t.box(mid,(h.floor+head)/2,-.09,.018,head-h.floor,.03,dark,ALUMINUM)
  }
  // Small hooded outlets on the lane side line up with the scan clusters.
  for(const v of h.vents){
    const y=headE(v)-.12,u=h.east
    extrude(s,[[u,y-.62],[u+.52,y-.62],[u+.52,y-.3],[u,y]],v-.42,v+.42,'#c9cabf',ALUMINUM)
    if(!detail)continue
    s.turn(u+.52,v,-Math.PI/2).face(-.36,.36,y-.58,y-.35,.006,dark,LOUVER)
  }
  const [u,v,y]=h.box,floor=h.floor-.1
  s.block(u-.4,u+.4,y-.5,y,v-.38,v+.38,'#d2d2c7',ALUMINUM)
  if(detail){
    s.turn(u-.4,v,Math.PI/2).face(-.3,.3,y-.43,y-.07,.006,dark,LOUVER)
    for(const i of [-.33,.33])for(const j of [-.31,.31])if(y-.5>floor)
      s.box(u+i,(floor+y-.5)/2,v+j,.045,y-.5-floor,.045,'#8b8e8b',ALUMINUM)
  }
}
