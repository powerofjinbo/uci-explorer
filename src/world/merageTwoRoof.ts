import type {Section} from './construction'
import {ALUMINUM,GLASS,MEMBRANE,PANTILES,SANDED,SMOKED_GLASS,shade} from './mesh'
import {attic,drains,east,gutter,hall,hatches,pitch,rake,ridge,roofY,shoulder,south,step,tileEdge,west,type P} from './merageTwoPlan'
import {dark,lining,metal,plaster,tint,under} from './merageTwoWall'

const clay={south:'#ab6353',north:'#99604f'},membrane='#ddd1af',butt=.034
const fall=Math.hypot(1,pitch)
// Photo 14 resolves the horizontal courses: 26 of them, 0.364 m on the slope.
export const courses=26,exposure=tileEdge*fall/courses

// One slope between two gables. sign is -1 for the north face.
function tiles(s:Section,sign:number,a:number,b:number,edge:number,detail:boolean){
  const g=s.g,p=s.at,c=sign<0?clay.north:clay.south
  const run=exposure/fall,n=detail?Math.ceil(edge/run-.02):1
  for(let i=0;i<n;i++){
    const near=detail?i*run:0,far=detail?Math.min(edge,(i+1)*run):edge
    // Each tile rises to its exposed butt. Its mean stays on the fitted plane.
    const hi=roofY(near)-(detail?butt/2:0),lo=roofY(far)+(detail?butt/2:0)
    const t0=(tileEdge-near)*fall*.356/exposure,t1=(tileEdge-far)*fall*.356/exposure
    if(sign>0){
      g.quad(p(a,hi,near),p(a,lo,far),p(b,lo,far),p(b,hi,near),c,PANTILES)
      g.mapUV(a,t0,a,t1,b,t1,b,t0)
      if(detail)s.face(a,b,lo-butt,lo,far,shade(c,.62))
    }else{
      g.quad(p(a,lo,-far),p(a,hi,-near),p(b,hi,-near),p(b,lo,-far),c,PANTILES)
      g.mapUV(a,t1,a,t0,b,t0,b,t1)
      if(detail)g.quad(p(a,lo-butt,-far),p(a,lo,-far),p(b,lo,-far),p(b,lo-butt,-far),shade(c,.62))
    }
  }
}

// Pale metal edge following the gable, with its returned underside.
function verge(s:Section,u:number,out:number,from:number,to:number){
  const p=s.at,g=s.g,up=.05,down=.2
  for(const k of [-1,1]){
    const [l,r]=k<0?[-to,-from]:[from,to]
    const quad=(x:number,flip:boolean)=>{
      const q=[p(x,roofY(l)-down,l),p(x,roofY(l)+up,l),p(x,roofY(r)+up,r),p(x,roofY(r)-down,r)]
      if(flip)q.reverse()
      g.quad(q[0],q[1],q[2],q[3],metal,ALUMINUM)
    }
    quad(u+out,out<0)
    quad(u+out*.7,out>0)
    const a=Math.min(u+out*.7,u+out),b=Math.max(u+out*.7,u+out)
    g.quad(p(a,roofY(l)+up,l),p(a,roofY(r)+up,r),p(b,roofY(r)+up,r),p(b,roofY(l)+up,l),metal,ALUMINUM)
    const c=Math.min(u,u+out),d=Math.max(u,u+out)
    g.quad(p(c,roofY(l)-down,l),p(d,roofY(l)-down,l),p(d,roofY(r)-down,r),p(c,roofY(r)-down,r),shade(metal,.75),ALUMINUM)
  }
}

// Low roofs on both sides of the tiled gable. The membrane rises gently
// towards the clerestory and stops behind a 24 cm metal-capped lip.
function shoulders(s:Section,detail:boolean){
  const {y,back,lip}=shoulder,p=s.at,g=s.g,inner=9.86,flatV=8.85
  for(const k of [-1,1]){
    const strip=(v0:number,y0:number,v1:number,y1:number)=>{
      const [a,b,c,d]=k>0?[v0,y0,v1,y1]:[-v1,y1,-v0,y0]
      g.quad(p(west+.12,b,a),p(west+.12,d,c),p(east-.12,d,c),p(east-.12,b,a),membrane,MEMBRANE,52,1)
    }
    strip(attic.v-.02,back,flatV,y)
    strip(flatV,y,inner,y)
    const e=s.turn(k>0?west:east,k*south,k>0?0:Math.PI),w=east-west
    e.block(-.07,w+.07,lip-.13,lip,-.16,.07,dark,ALUMINUM)
    e.block(0,w,y-.02,lip-.12,-.15,-.01,plaster,SANDED)
    for(const u of [west,east]){
      const m=Math.sign(u),v0=k*(attic.end+.02),v1=k*(south-.14)
      const l=Math.min(v0,v1),r=Math.max(v0,v1)
      s.block(Math.min(u-m*.15,u+m*.07),Math.max(u-m*.15,u+m*.07),lip-.13,lip,l,r,dark,ALUMINUM)
      s.block(Math.min(u-m*.14,u-m*.01),Math.max(u-m*.14,u-m*.01),y-.02,lip-.12,l,r,plaster,SANDED)
    }
    if(!detail)continue
    for(const u of drains){
      s.post(u,y+.004,k*9.05,.16,.02,'#6a6357',14)
      s.post(u,y+.02,k*9.05,.1,.05,'#46433d',12,.07)
    }
  }
}

// Continuous strip windows between the shoulder roof and the eaves.
function clerestory(s:Section,film:Section|undefined,detail:boolean){
  const {v,y,top,light}=attic,end=4*step,soffit=roofY(tileEdge)-.28
  for(const k of [-1,1]){
    const t=s.turn(k>0?west:east,k*v,k>0?0:Math.PI),w=east-west,a=w/2-end,b=w/2+end,n=Math.round((b-a)/light)
    t.face(0,w,shoulder.y,y,0,plaster,SANDED,w,.4)
    t.face(0,w,top,soffit+.02,0,plaster,SANDED,w,.1)
    t.face(0,a,y,top,0,plaster,SANDED,a,top-y)
    t.face(b,w,y,top,0,plaster,SANDED,w-b,top-y)
    if(film)film.turn(k>0?west:east,k*v,k>0?0:Math.PI).face(a,b,y,top,-.05,'#8c9a9a',SMOKED_GLASS,n,2)
    else t.face(a,b,y,top,-.01,tint,GLASS,n,2)
    under(t,0,w,0,tileEdge-v,soffit,shade(plaster,.86).getStyle())
    // Box gutter along the eaves. Its lip is the highest return at 8.45 m.
    t.block(-rake,w+rake,soffit,roofY(tileEdge)+.07,tileEdge-v-.012,gutter-v,metal,ALUMINUM)
    if(!detail)continue
    lining(t,0,w,shoulder.y,22.16,[{a,b,y,top,stops:[],rails:[]}],.03)
    t.block(-rake+.03,w+rake-.03,roofY(tileEdge)+.071,roofY(tileEdge)+.074,tileEdge-v+.05,gutter-v-.03,'#77736b')
    for(let i=0;i<=n;i++)t.box(a+i*light,(y+top)/2,.0,i%4?.05:.075,top-y,.1,metal,ALUMINUM)
    for(const q of [y+.03,y+(top-y)*.36,top-.03])t.box(w/2,q,.005,b-a,.05,.09,metal,ALUMINUM)
  }
}
function ridgeCap(s:Section,detail:boolean){
  const a=west-rake,b=hall.u+rake,y=ridge-.09
  if(!detail){s.pipe([a,y,0],[b,y,0],.1,'#965b4b',6);return}
  const n=Math.round((b-a)/.42),w=(b-a)/n
  for(let i=0;i<n;i++)s.pipe([a+i*w-.02,y+.004,0],[a+(i+1)*w,y-.006,0],.104,i%3?'#9d6050':'#8f5748',9,.092)
}

function roofHatches(s:Section,detail:boolean){
  for(const [u,v,w,d] of hatches){
    // The lid slopes less than the tiles, from flush uphill to 40 cm proud.
    const p=s.at,g=s.g,l=u-w/2,r=u+w/2,n=v-d/2,f=v+d/2
    const hi=roofY(n)+.12,lo=roofY(f)+.42
    g.quad(p(l,hi,n),p(l,lo,f),p(r,lo,f),p(r,hi,n),'#e9ebe8',ALUMINUM)
    s.face(l,r,roofY(f)-.05,lo,f,'#c9cac5',ALUMINUM)
    g.quad(p(l,roofY(n)-.05,n),p(l,hi,n),p(r,hi,n),p(r,roofY(n)-.05,n),'#c9cac5',ALUMINUM)
    g.quad(p(l,roofY(n)-.05,n),p(l,roofY(f)-.05,f),p(l,lo,f),p(l,hi,n),'#c3c4bf',ALUMINUM)
    g.quad(p(r,hi,n),p(r,lo,f),p(r,roofY(f)-.05,f),p(r,roofY(n)-.05,n),'#c3c4bf',ALUMINUM)
    if(detail)s.box(u,roofY(f)+.02,f+.09,w+.24,.03,.2,'#8b8982',ALUMINUM)
  }
  if(!detail)return
  for(const [u,v] of [[-19.7,2.93],[18.7,3.19]] as P[])s.post(u,roofY(v)-.05,v,.075,.38,'#8f8a82',12)
}

export function merageTwoRoof(s:Section,film:Section|undefined,detail:boolean){
  const lip=hall.gable+.15
  for(const k of [-1,1]){
    tiles(s,k,west-rake,east+rake,tileEdge,detail)
    tiles(s,k,east+rake,hall.u+rake,lip,detail)
    // The eaves of the stair hall carry a narrow fascia of their own.
    const t=s.turn(k>0?east:hall.u,k*hall.gable,k>0?0:Math.PI)
    t.block(k>0?rake:-rake,hall.u-east+(k>0?rake:-rake),roofY(lip)-.2,roofY(lip)-.02,-.01,.17,metal,ALUMINUM)
  }
  verge(s,west,-rake,0,tileEdge)
  verge(s,east,rake,lip,tileEdge)
  verge(s,hall.u,rake,0,lip)
  ridgeCap(s,detail)
  shoulders(s,detail)
  clerestory(s,film,detail)
  roofHatches(s,detail)
}
