import type {Section} from './construction'
import type {XY} from './surveySites'
import {ALUMINUM,COATED_GLASS,FOYER,GLASS,LIGHT,MEMBRANE,TILE_BASE,type XYZ} from './mesh'
import {tip,towerX,towerZ,piers,radius,floor,levels,north,school,lobbyW,lobbyE,
  doorDepth,educationRim,lawRim} from './lawPlan'
import {flights,flightWidth,landings,rails,type Landing} from './lawTowerPlan'
import {metal,stucco} from './lawWindows'

const tile='#73727c',slab='#bab3a6',tread='#b3aa9b',rail='#e4e5dc'

export function lobby(model:Section,film:Section|undefined,detail:boolean,edu:boolean){
  const z=edu?school:north,angle=edu?0:Math.PI
  const s=model.turn(towerX,z,angle),glass=film?.turn(towerX,z,angle)
  const l=edu?lobbyW-towerX:towerX-lobbyE,r=edu?lobbyE-towerX:towerX-lobbyW
  const ceiling=edu?16.18:20.466,back=-doorDepth,p=s.at
  s.face(l,r,ceiling,edu?educationRim:lawRim,0,stucco)
  s.lid(r,l,back,0,ceiling,stucco)
  s.g.quad(p(l,floor,back),p(l,ceiling,back),p(l,ceiling,0),p(l,floor,0),stucco)
  s.g.quad(p(r,floor,0),p(r,ceiling,0),p(r,ceiling,back),p(r,floor,back),stucco)
  s.face(l,r,1.1,floor,back,slab)
  for(let k=0;k<(edu?3:4);k++){
    const y=levels[k],top=levels[k+1]?Math.min(ceiling,levels[k+1]-.302):ceiling
    const hi=y+(k?2.81:3.417),v=back+.056
    s.face(l,r,hi,top,back,stucco)
    if(glass){
      glass.face(l,r,y,hi,back,'#475563',GLASS,8)
      s.face(l,r,y,hi+.15,back-2.41,'#c2bdad',FOYER)
      s.g.quad(p(l,y,back-2.41),p(l,hi+.15,back-2.41),p(l,hi+.15,back),p(l,y,back),stucco,FOYER)
      s.g.quad(p(r,y,back),p(r,hi+.15,back),p(r,hi+.15,back-2.41),p(r,y,back-2.41),stucco,FOYER)
      s.lid(l,r,back-2.41,back,y,'#8b8477')
      s.lid(r,l,back-2.41,back,hi+.15,'#cbc4b5',FOYER)
      for(const x of [-2.42,.04,2.49])
        s.lid(x+.532,x-.532,back-2.065,back-.63,hi+.118,'#fff0d7',LIGHT)
    }else s.face(l,r,y,hi,back,'#446270',GLASS,8)
    for(let i=0;i<=8;i++){
      const x=l+(r-l)*i/8
      s.face(x-.029,x+.029,y,hi,v,metal,ALUMINUM)
    }
    if(!detail)continue
    for(const a of [y+.06,y+2.134,hi-.061])s.face(l,r,a-.039,a+.039,v+.007,metal,ALUMINUM)
    for(const x of [-.144,.144])s.box(x,y+1.063,v+.055,.045,.468,.1,metal,ALUMINUM)
    if(!k)for(const x of [-3.7,3.7]){
      s.face(x-.521,x+.521,y+.524,y+1.632,back-.583,'#a69377')
      s.face(x-.36,x+.036,y+.794,y+1.425,back-.57,'#d7d0ba')
    }
  }
}

function landing(s:Section,{p,h}:Landing,detail:boolean){
  const at=([x,z]:XY,y:number)=>s.at(x,y,z)
  const winding=p.reduce((a,[x,z],i)=>a+x*p[(i+1)%p.length][1]-z*p[(i+1)%p.length][0],0)
  const ring=winding>0?[...p].reverse():p
  const bottom=h-.302
  for(let i=1;i<ring.length-1;i++){
    s.g.tri(at(ring[0],h),at(ring[i],h),at(ring[i+1],h),tread)
    s.g.tri(at(ring[0],bottom),at(ring[i+1],bottom),at(ring[i],bottom),stucco)
  }
  s.edges(ring,(f,_,w)=>f.face(0,w,bottom,h,0,slab))
  if(!detail||ring.length!==5)return
  const d=Math.sign(ring[0][0])
  for(let j=-4;j<=4;j++){
    const a=2.36*d,b=(6.69-Math.abs(j)*.33)*d
    s.run(a,j*.33,b,j*.33,bottom-.029,.079,.065,metal,ALUMINUM)
  }
  s.post(d*5.21,bottom-.345,0,.122,.345,metal,8)
  s.post(d*5.21,bottom-.36,0,.095,.018,'#ffe8bc',8,.095,LIGHT)
  s.lid(d*5.21+.084,d*5.21-.084,-.084,.084,bottom-.361,'#fff3da',LIGHT)
}

function steps(s:Section,detail:boolean){
  for(const t of landings)landing(s,t,detail)
  for(const [a,b,w,lo,hi,n] of flights){
    const f=s.turn(a,w+flightWidth/2,b>a?0:Math.PI),p=f.at
    const half=flightWidth/2,run=Math.abs(b-a),rise=(hi-lo)/n,d=run/n
    for(let i=0;i<n;i++){
      const x=i*d,y=lo+(i+1)*rise
      f.lid(x,x+d,-half,half,y,tread)
      f.turn(x,0,Math.PI/2).face(-half,half,y-rise,y,0,slab)
      if(detail){
        f.lid(x+.018,x+.051,-half,half,y+.004,'#7d7a70')
        // The soffit is corrugated. Leave the exposed step ends inside
        // the folded stringer and pick up the transverse ribs from below.
        const edge=x+.68*d,bottom=y-.355
        f.lid(edge+.065,edge,-half,half,bottom,metal,ALUMINUM)
        f.turn(edge,0,Math.PI/2).face(-half,half,bottom,bottom+.105,0,metal,ALUMINUM)
        f.turn(edge+.065,0,-Math.PI/2).face(-half,half,bottom,bottom+.134,0,metal,ALUMINUM)
      }
    }
    f.g.quad(p(0,lo-.231,-half),p(run,hi-.231,-half),p(run,hi-.231,half),p(0,lo-.231,half),metal)
    for(const j of [-1,1]){
      const z=j*(half-.038)
      const start=j>0?0:run,end=run-start
      const y=start?hi:lo,top=start?lo:hi
      f.g.quad(p(start,y-.244,j*half),p(end,top-.244,j*half),p(end,top+.17,j*half),p(start,y+.17,j*half),metal)
      if(!detail)continue
      f.g.quad(p(end,top-.244,z),p(start,y-.244,z),p(start,y+.17,z),p(end,top+.17,z),metal)
      f.g.quad(p(start,y+.17,j*half),p(end,top+.17,j*half),p(end,top+.17,z),p(start,y+.17,z),metal)
      f.pipe([0,lo+1.027,z],[run,hi+1.027,z],.032,rail,6)
      for(const t of [0,.5,1])f.post(run*t,lo+(hi-lo)*t,z,.027,1.025,rail,5)
      for(const h of [.248,.451,.656,.859])f.pipe([0,lo+h,z],[run,hi+h,z],.017,rail,4)
    }
  }
  for(const [a,b,c,d,h] of rails){
    const m=Math.ceil(Math.hypot(c-a,d-b)/1.528)
    s.pipe([a,h+1.059,b],[c,h+1.059,d],.034,rail,detail?6:4)
    if(!detail)continue
    for(let i=0;i<=m;i++)s.post(a+(c-a)*i/m,h,b+(d-b)*i/m,.03,1.059,rail,5)
    for(const y of [.142,.327,.511,.694,.876])s.pipe([a,h+y,b],[c,h+y,d],.015,rail,4)
  }
}

function lantern(s:Section,glass:Section|undefined,detail:boolean){
  const rim=19.961,under=19.316,peak=21.382,base=20.106,r=3.209
  const apex=s.at(0,peak,0)
  s.post(0,peak-.115,0,.115,.155,metal,8,.082,ALUMINUM)
  // Square roof opening, clipped ends and the visible crossed beams.
  for(const j of [-1,1])for(const k of [-1,1]){
    const a:XY=[0,tip*k],b:XY=[j*(radius-tip),k*tip],c:XY=[radius*j,0]
    const d:XY=[r*j,0],e:XY=[0,r*k]
    const at=([x,z]:XY,h:number)=>s.at(x,h,z)
    const face=(p:XY,q:XY,t:XY,y:number,color:string,top:boolean)=>{
      const invert=(j===k)!==top
      s.g.tri(at(p,y),at(invert?t:q,y),at(invert?q:t,y),color,top?MEMBRANE:0)
    }
    for(const top of [true,false]){
      const y=top?rim:under
      face(a,b,e,y,stucco,top)
      face(e,b,c,y,stucco,top)
      face(e,c,d,y,stucco,top)
    }
    s.run(...b,...c,(rim+under)*.5,.114,rim-under,tile,TILE_BASE)
    s.run(...a,...b,(rim+under)*.5,.114,rim-under,tile,TILE_BASE)
    s.run(...d,...e,(base+under)*.5,.163,base-under,metal,ALUMINUM)
    const outer=at(j===k?d:e,base),inner=at(j===k?e:d,base)
    const f=glass??s
    f.g.tri(inner,outer,apex,'#455f6d',glass?COATED_GLASS:GLASS)
    if(glass)f.g.tri(outer,inner,apex,'#526572',GLASS)
    if(!detail)continue
    const point=(u:number,v:number,h:number):XYZ=>[r*u*j,h,r*v*k]
    s.pipe(j===k?point(1,0,base):point(0,1,base),[0,peak,0],.065,metal,5)
    s.pipe(point(.5,.5,base),[0,peak,0],.045,metal,5)
    s.pipe(point(.667,0,base+(peak-base)/3),point(0,.667,base+(peak-base)/3),.036,metal,5)
    s.run(j*radius,0,j*(radius-tip),k*tip,under-.236,.605,.48,slab)
    s.run(j*(radius-3.472),k*3.472,j*1.28,k*1.28,under-.214,.436,.417,slab)
  }
}

export function tower(model:Section,film:Section|undefined,detail:boolean){
  for(const pier of piers){
    model.edges(pier,(f,i,w)=>{
      f.face(0,w,2.8,floor+.43,0,slab)
      f.face(0,w,floor+.43,19.839,0,i===2?stucco:tile,i===2?0:TILE_BASE)
    })
  }
  const s=model.turn(towerX,towerZ)
  steps(s,detail)
  lantern(s,film?.turn(towerX,towerZ),detail)
  for(const y of levels.slice(1)){
    for(const j of [-1,1]){
      if(j<0&&y===levels[3])continue
      s.run(0,j*4.97,0,j*6.183,y-.458,1.943,.334,slab)
    }
  }
}
