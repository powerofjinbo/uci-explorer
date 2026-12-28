import {type Section} from './construction'
import {ALUMINUM,CONCRETE,AGGREGATE,BRICK,FORMED,GLASS,type Tint} from './mesh'
import {exitStair,terrace,eastFlight,southFlight,pergola,base,niche,street,notchU,notchV,south,
  greyFace} from './engineeringHallPlan'
import {brick,buff,gold,pale,frame} from './engineeringHallFacade'
import {cableRail} from './metalwork'

type Finish={tread:Tint,side:Tint,rail:Tint,cables:number,waist:number,open?:boolean}
// Rise from (u,y) to (end,top) between v and front. Every tread is modelled;
// a solid sloping waist closes concrete flights, steel ones show daylight.
export function flight(s:Section,u:number,end:number,y:number,top:number,v:number,front:number,f:Finish){
  const n=Math.max(2,Math.round((top-y)/.168)),run=(end-u)/n,rise=(top-y)/n
  const mid=(v+front)/2,w=front-v
  for(let j=0;j<n;j++){
    const h=y+(j+1)*rise
    if(f.open)s.box(u+(j+.5)*run,h-.025,mid,Math.abs(run)+.02,.05,w-.08,f.tread)
    else s.box(u+(j+.5)*run,h-rise/2,mid,Math.abs(run),rise,w,f.tread)
  }
  const [a,b,lo,hi]=end>u?[u,end,y,top]:[end,u,top,y]
  const p=(x:number,h:number,z:number)=>s.at(x,h,z),{g}=s
  const band=(z:number,q:number,depth:number,upper=0)=>{
    g.quad(p(b,hi-depth,q),p(b,hi+upper,q),p(a,lo+upper,q),p(a,lo-depth,q),f.side)
    g.quad(p(a,lo-depth,z),p(a,lo+upper,z),p(b,hi+upper,z),p(b,hi-depth,z),f.side)
    g.quad(p(b,hi-depth,z),p(b,hi-depth,q),p(a,lo-depth,q),p(a,lo-depth,z),f.side)
    g.quad(p(a,lo+upper,q),p(b,hi+upper,q),p(b,hi+upper,z),p(a,lo+upper,z),f.side)
  }
  if(f.open)for(const z of [v+.03,front-.03])band(z-.03,z+.03,.17,.09)
  else band(v+.002,front-.002,f.waist)
  for(const z of [v+.05,front-.05]){
    const m=Math.max(2,Math.round(Math.abs(end-u)/1.35))
    for(let j=0;j<=m;j++)s.box(u+(end-u)*j/m,y+(top-y)*j/m+.5,z,.045,1.02,.045,f.rail,ALUMINUM)
    s.pipe([u,y+1.02,z],[end,top+1.02,z],.028,f.rail,6)
    for(let k=1;k<=f.cables;k++){
      const h=.12+k*.84/(f.cables+1)
      s.pipe([u,y+h,z],[end,top+h,z],.009,f.rail,3)
    }
  }
}

// The exit stair is a rotated steel structure with split landings: four
// risers separate each floor door from the start of the outer flight.
export function exitTower(s:Section,near:boolean){
  const e=exitStair,a=s.turn(e.u,e.v,e.angle),l=e.length/2,w=e.width/2
  const steel='#4c5150',deck='#6d6c66',outer=-l+1.9,inner=l-2.2
  const last=e.floors.length-1,top=e.floors[last]
  for(const [x,z] of [[-l+.08,-w+.08],[-l+.08,w-.08],[inner,-w+.08],[inner,w-.08],[l-.08,w-.08]])
    a.box(x,(10.9+top+1.05)/2,z,.17,top+1.05-10.9,.17,steel)
  for(let j=0;j<=last;j++){
    const y=e.floors[j]
    a.block(inner,l,y-.16,y,-w,.02,deck,near?CONCRETE:0)
    if(near)cableRail(a.turn(l-.06,0,-Math.PI/2),.05,w-.05,y,0,1.06)
    if(j===last){
      if(near)cableRail(a.turn(0,-w+.05,Math.PI),-l,-inner,y,0,1.06)
      break
    }
    const up=e.floors[j+1],split=y+(j===0?0:e.half),out=j===0?y+(up-y)*.56:y+e.turn
    a.block(-l,outer,out-.16,out,-w,w,deck,near?CONCRETE:0)
    if(j>0)a.block(inner,l,split-.16,split,.3,w,deck,near?CONCRETE:0)
    if(near){
      const finish={tread:'#8a8880',side:steel,rail:'#7b807e',cables:3,waist:.17,open:true}
      if(j>0)for(let k=1;k<4;k++)a.box((inner+l)/2,y+k*e.half/4-.03,.02+k*.075,l-inner,.06,.1,'#8a8880')
      flight(a,inner,outer,split,out,.1,w-.05,finish)
      flight(a,outer,inner,out,up,-w+.05,-.1,finish)
      cableRail(a.turn(-l+.05,0,Math.PI/2),-w+.05,w-.05,out,0,1.06)
      cableRail(a.turn(0,w-.05,0),-l,outer,out,0,1.06)
      cableRail(a.turn(0,-w+.05,Math.PI),-outer,l,out,0,1.06)
      // The doors are set in the solid notch wall beside each landing.
    }else for(const [u,v,x,z,q,r] of [[outer,out,inner,split,.1,w-.05],[outer,out,inner,up,-w+.05,-.1]]){
      const p=a.at
      a.g.quad(p(u,v,q),p(u,v,r),p(x,z,r),p(x,z,q),deck)
      a.g.quad(p(x,z-.02,q),p(x,z-.02,r),p(u,v-.02,r),p(u,v-.02,q),steel)
    }
  }
}

function solidFlight(s:Section,u:number,end:number,y:number,top:number,v:number,front:number){
  const n=Math.round((top-y)/.166),run=(end-u)/n,rise=(top-y)/n
  for(let j=0;j<n;j++){
    const a=u+j*run,b=a+run
    s.block(Math.min(a,b),Math.max(a,b),y-.5,y+(j+1)*rise,v,front,'#bdb4a6',AGGREGATE)
  }
  for(const z of [v+.09,front-.09]){
    for(const t of [0,.5,1])s.box(u+(end-u)*t,y+(top-y)*t+.48,z,.045,.98,.045,'#8f938f',ALUMINUM)
    s.pipe([u,y+.96,z],[end,top+.96,z],.026,'#a5a9a5',7)
    s.pipe([u,y+.56,z],[end,top+.56,z],.018,'#a5a9a5',6)
  }
}

export function streetBase(s:Section,near:boolean){
  const {front,from,roof,sill,head,shade,shadeFront}=base
  const a=s.turn(front,notchV,-Math.PI/2),length=notchV-from
  // One-storey laboratories project beneath the individual windows above.
  s.block(street-.3,front+.03,roof-.24,roof,from-.04,notchV,'#a39a86',near?AGGREGATE:0)
  if(!near){
    a.face(0,length,9.9,roof-.24,0,brick,BRICK)
    a.face(.6,length-.6,sill,head,.01,'#3a4d55',GLASS,9)
    s.turn(front,from,Math.PI).face(0,front-street,9.9,roof-.24,0,buff)
  }else{
    a.block(0,length,head,roof-.24,-.4,0,buff,FORMED)
    a.block(0,length,9.9,sill-.1,-.45,.03,brick,BRICK)
    a.block(0,length,sill-.1,sill,-.36,.13,pale)
    const piers=[23.53,17.9,12.27,6.64,1.01].map(v=>notchV-v)
    let start=.08
    a.block(.004,start,sill,head,-.42,.016,brick,BRICK)
    for(const x of [...piers,length]){
      const lo=Math.max(.02,x-.3),hi=Math.min(length-.004,x+.3)
      a.block(lo,hi,sill,head,-.42,.016,brick,BRICK)
      if(lo-start>.5){
        const n=Math.max(1,Math.round((lo-start)/1.01))
        a.ribbon(start,lo,sill,head,-.2,n,'#374a50',frame,.075)
        for(const y of [13.47,14.11])a.box((start+lo)/2,y,-.145,lo-start,.06,.12,frame,ALUMINUM)
      }
      start=hi
    }
    s.block(street,front,9.9,roof-.24,from,from+.35,buff,FORMED)
  }
  // The south end stands above the lower terrace deck.
  s.turn(street,notchV,0).face(0,front-street,9.9,roof-.24,0,buff,near?FORMED:0)
  // Slatted cedar shade, surveyed separately at the edge of the planted roof.
  const lo=2.35,hi=length+.12
  if(near){
    for(let j=0;j<5;j++)a.box((lo+hi)/2,shade-.03,.1+j*.165,hi-lo,.045,.1,gold,ALUMINUM)
    a.box((lo+hi)/2,shade-.075,shadeFront-front,hi-lo,.17,.06,gold,ALUMINUM)
    for(let j=0;j<=17;j++)a.box(lo+.05+j*(hi-lo-.1)/17,shade-.14,.39,.075,.16,.78,'#a06e33',ALUMINUM)
  }else a.block(lo,hi,shade-.17,shade,0,shadeFront-front,gold)
  // Low roof immediately behind the free end of the grey masonry arc.
  s.block(street-.3,31.9,niche.roof-.22,niche.roof,niche.north,from,'#a9a294',near?AGGREGATE:0)
  s.block(street,31.86,9.9,niche.roof-.22,greyFace(31.86)+.4,from,'#77797c',near?BRICK:0)
}

export function southTerrace(s:Section,near:boolean){
  const t=terrace,y=t.deck
  const slab=(u:number,r:number,v:number,f:number)=>{
    s.block(u,r,12.3,y-.16,v+.02,f-.02,brick,BRICK)
    s.block(u-.03,r+.03,y-.16,y,v,f+.03,pale,near?AGGREGATE:0)
  }
  slab(notchU,t.east,notchV,t.edge)
  slab(notchU,eastFlight.u0-.08,t.edge,t.south)
  slab(t.west,notchU,south,t.south)
  if(!near){
    const p=s.at,e=eastFlight,q=southFlight
    s.g.quad(p(e.u0,y,e.from),p(e.u0,e.low,e.to),p(e.u1,e.low,e.to),p(e.u1,y,e.from),'#bdb4a6')
    s.g.quad(p(q.to,q.low,q.v0),p(q.to,q.low,q.v1),p(q.from,y,q.v1),p(q.from,y,q.v0),'#bdb4a6')
    s.g.tri(p(q.to,q.low,q.v1),p(q.from,q.low,q.v1),p(q.from,y,q.v1),'#bdb4a6')
    s.g.tri(p(e.u1,e.low,e.to),p(e.u1,e.low,e.from),p(e.u1,y,e.from),'#bdb4a6')
  }else{
    const e=eastFlight,q=southFlight
    solidFlight(s.turn(0,0,Math.PI/2),e.to,e.from,e.low,y,-e.u1,-e.u0)
    solidFlight(s,q.to,q.from,q.low,y,q.v0,q.v1)
    cableRail(s.turn(t.east-.07,0,-Math.PI/2),-t.edge,-notchV,y,0,.96)
    cableRail(s.turn(0,t.south-.07),t.west,eastFlight.u0-.1,y,0,.96)
    cableRail(s.turn(eastFlight.u0-.13,0,-Math.PI/2),-t.south,-t.edge,y,0,.96)
  }
  arbour(s,near)
}

// The timber frame turns at the south-east corner. Its centre is open to
// the sky, as shown by the complete absence of returns above the terrace.
function arbour(s:Section,near:boolean){
  const {y,inner,outer,north,south:end,west,southInner}=pergola
  const foot=(v:number)=>v<notchV?base.roof:v<terrace.edge?terrace.deck:12.85
  const posts=[23.45,26.6,29.75,32.7,35.35,37.85]
  const beam=(u:number,v:number,x:number,z:number,h:number,d:number,w:number)=>s.run(u,v,x,z,h,w,d,gold,ALUMINUM)
  for(const u of [Math.max(inner,street)+.06,outer-.1])beam(u,north,u,end,y-.28,.2,.12)
  for(const v of [southInner+.08,end-.1])beam(west,v,outer,v,y-.28,.2,.12)
  const pitch=near?.66:1.98
  const n=Math.round((end-north)/pitch)
  for(let j=0;j<=n;j++){
    const v=north+j*(end-north)/n
    s.box(((v<notchV?street:inner)+outer)/2,y-.085,v,outer-(v<notchV?street:inner),.17,.075,gold,ALUMINUM)
  }
  const m=Math.round((inner-west)/pitch)
  for(let j=0;j<m;j++)s.box(west+j*(inner-west)/m,y-.085,(southInner+end)/2,.075,.17,end-southInner,gold,ALUMINUM)
  for(const v of posts)for(const d of near?[-.14,.14]:[0]){
    const h=foot(v)
    s.box(outer-.1,(h+y-.38)/2,v+d,.1,y-.38-h,.1,gold,ALUMINUM)
  }
  for(const u of [20.2,23.2,26.2,29.2])for(const d of near?[-.14,.14]:[0]){
    const h=u<terrace.west?13.42:terrace.deck
    s.box(u+d,(h+y-.38)/2,end-.42,.1,y-.38-h,.1,gold,ALUMINUM)
    if(near&&d<0)s.box(u,(h+y-.38)/2,southInner+.18,.1,y-.38-h,.1,gold,ALUMINUM)
  }
}
