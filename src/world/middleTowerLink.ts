import {ALUMINUM,COATED_GLASS,GLASS,LIGHT,MEMBRANE,SANDED,STANDING_SEAM,shade,type Tint,type XYZ} from './mesh'
import {bands,deck,fascia,linkBeam,linkBeams,linkFaces,linkKinds,linkRing,linkRoof,stairRoof,stairs,storeys,
  terrace,towerColumns,towerPlan,towerUnder,towerWing,type Column,type Span,type Stair} from './middleTowerPlan'
import {curtain,farGlass,filmTint,floorTop,frameDark,pane,paleRoof,panelDark,precast,roomWall,soffitDark,TowerFace,finDark} from './middleTowerSkin'
import {towerPlate,type Films,type Wings} from './middleTowerShell'

export const seamGreen='#89928a',sheetGrey='#8f9290'

function bridge(s:Wings,f:Films){
  const g=s.b
  for(const l of linkFaces){
    const e=new TowerFace(s[l.grid],f?.[l.grid],l.side,l.plane)
    const columns:Column[]=l.cuts.slice(1).map((b,i)=>({kind:'f',a:l.cuts[i]+.03,b:b-.03}))
    curtain(e,{name:'link-'+l.side,a:l.ends[0],b:l.ends[1],columns,kinds:i=>linkKinds(l,i),
      open:l.side==='w'?[[0,1],[0,6],[1,7],[2,3],[4,1]]:undefined,ajar:.12})
  }
  // The floor carries on concrete beams set back over the columns.
  for(const {grid,a,b} of linkBeams)s[grid].block(a[0],a[1],linkBeam,towerUnder,b[0],b[1],precast,SANDED)
  // The floor plate stops at both glass planes and at the two stair bays.
  const to=(q:number,b:number)=>towerWing('b',...towerPlan('a',q,b)),east=linkFaces[1]
  const inside:Span[]=linkRing.map(([g,a,b])=>g==='b'?[a+.16,b]:to(a-.16,b))
  const [n0,far,,s0]=inside,bay=stairs[0].span[0]+.11,edge=stairs[1].span[0]+.11
  const n1:Span=[bay,n0[1]+(far[1]-n0[1])*(bay-n0[0])/(far[0]-n0[0])],n3=to(east.plane-.16,east.ends[0]),n2:Span=[bay,n3[1]]
  const s1=to(edge,linkRing[2][2]),parts=[[s0,n0,n1,n2,n3,to(east.plane-.16,east.ends[1])],[s0,to(edge,east.ends[1]),s1]]
  const level=(y:number,c:Tint,m:number,up:boolean)=>{for(const p of parts)towerPlate(g,p,y,c,m,up)}
  level(towerUnder+.002,shade(precast,.92),SANDED,false)
  towerPlate(g,[[inside[0][0],inside[0][1]-2],[inside[1][0],inside[1][1]-2],[inside[2][0],inside[2][1]+4],[inside[3][0],inside[3][1]+.3]],linkRoof,paleRoof,MEMBRANE,true)
  if(!f)return
  // Lounges fill the link from glass to glass, so daylight crosses it.
  for(let i=0;i<storeys;i++){
    const y=bands[i]+.12,top=i<storeys-1?floorTop(i)+.03:fascia+.06
    level(y,'#8f8472',SANDED,true)
    level(top,'#ece8df',0,false)
    const wall=(a:Span,b:Span)=>{
      const p=g.at
      g.g.quad(p(a[0],y,a[1]),p(a[0],top,a[1]),p(b[0],top,b[1]),p(b[0],y,b[1]),roomWall)
    }
    wall(n1,n0)
    wall(s0,s1)
    // Solid returns close the lounge beside its west front. The stair bays
    // do the same in the east.
    const west=linkFaces[0],r=new TowerFace(g,undefined,'e',n0[0])
    r.face(n0[1],west.ends[0]+.02,y,top,roomWall)
    r.face(west.ends[1]-.02,s0[1],y,top,roomWall)
    for(const [u,v] of [[11.4,-5.8],[11.6,-1.2],[14.6,-3.6],[17.4,.6]])
      g.block(u-.6,u+.6,top-.05,top-.012,v-.12,v+.12,'#fff0d2',LIGHT)
    // Long tables stand well inside, below the window rails.
    for(const [u,v] of [[12.2,-3.4],[15.4,-.6]]){
      g.block(u-.45,u+.45,y+.7,y+.74,v-1.1,v+1.1,'#b79a70')
      for(const d of [-.95,.95])g.block(u-.35,u+.35,y,y+.7,v+d-.03,v+d+.03,frameDark,ALUMINUM)
    }
  }
}
function columns(s:Wings,detail:boolean,list:readonly number[]){
  for(const c of list.map(i=>towerColumns[i])){
    const [a,b]=towerWing('b',c.u,c.v)
    s.b.post(a,c.base,b,c.r,c.top-c.base,precast,detail?28:12,c.r,SANDED)
  }
}

function stairBay(s:Wings,f:Films,p:Stair){
  const g=s[p.grid],film=f?.[p.grid],north=p.face==='s',[lo,hi]=p.span
  const a=lo+.12,b=hi-.12,out=north?p.outer-.12:p.outer+.12,sign=north?1:-1
  const e=new TowerFace(g,film,p.face,out),inner=p.inner
  const y=(q:number)=>stairRoof(p,q)-.13
  // The outer side is glazed through every floor and up to the roof edge.
  const n=5,w=(b-a-.3)/n
  const cols:Column[]=Array.from({length:n},(_,i)=>({kind:'f',a:a+.15+w*i+.03,b:a+.15+w*(i+1)-.03}))
  curtain(e,{name:p.name,a,b,columns:cols,kinds:()=>cols.map((_,i)=>i%2?'r':'f')})
  const top=y(out)-.02
  for(const h of [38,top-.05])e.block(a+.15,b-.15,h-.05,h+.05,-.15,-.02,frameDark)
  for(const q of [a+.075,b-.075])e.block(q-.075,q+.075,36.5,top,-.16,-.004,frameDark)
  for(let i=1;i<n;i++)e.block(a+.15+w*i-.035,a+.15+w*i+.035,36.5,top,-.15,-.012,frameDark)
  if(e.film)e.film.face(a+.15,b-.15,36.5,top,filmTint,COATED_GLASS,pane)
  else e.face(a+.15,b-.15,36.5,top,farGlass,GLASS,pane,n,2)
  // Folded sheet covers both ends and the wall over the main roof.
  const end=(q:number,side:'w'|'e')=>{
    const r=new TowerFace(g,film,side,q),l=Math.min(inner,out-sign*.15),h=Math.max(inner,out-sign*.15)
    const pts=(d:number):XYZ[]=>[r.at(l,towerUnder,d),r.at(l,y(l),d),r.at(h,y(h),d),r.at(h,towerUnder,d)]
    const front=pts(0),back=pts(-.12),k=r.sign>0
    const draw=(q:XYZ[],flip:boolean,c:string,m:number)=>flip?g.g.quad(q[3],q[2],q[1],q[0],c,m):g.g.quad(q[0],q[1],q[2],q[3],c,m)
    draw(front,k,sheetGrey,ALUMINUM)
    draw(back,!k,'#aeb0ab',0)
    if(f)for(let v=Math.ceil(l/.5)*.5;v<h-.1;v+=.5)r.block(v-.008,v+.008,36.4,y(v)-.03,0,.018,shade(sheetGrey,.8),ALUMINUM)
    return r
  }
  const west=end(a-.006,'w')
  end(b+.006,'e')
  const back=new TowerFace(g,film,north?'n':'s',inner)
  back.face(a,b,deck-.05,y(inner),sheetGrey,ALUMINUM)
  back.back(a,b,deck-.1,y(inner),'#aeb0ab',0,-.05)
  // The roof door opens onto the link side of each deck.
  const v=(inner+out)/2-sign*.55
  west.block(v-.5,v+.5,deck+.04,deck+2.16,.002,.05,panelDark)
  west.block(v-.44,v+.44,deck+.06,deck+2.1,.05,.066,'#6f7371')
  if(f)west.block(v+.3,v+.38,deck+1,deck+1.03,.066,.13,'#a9acaa')
  // One seamed slope oversails the walls.
  const at=g.at,near=p.outer,far=inner,rise=(q:number,d=0)=>stairRoof(p,q)+d
  const sheet=(q:number[],d:number,flip:boolean,c:string,m:number)=>{
    const r=[at(lo,rise(q[0],d),q[0]),at(lo,rise(q[1],d),q[1]),at(hi,rise(q[1],d),q[1]),at(hi,rise(q[0],d),q[0])]
    if(flip)g.g.quad(r[3],r[2],r[1],r[0],c,m)
    else g.g.quad(r[0],r[1],r[2],r[3],c,m)
    // Seams run down the slope, so u follows the eave.
    const w=hi-lo,l=Math.abs(q[1]-q[0])
    if(m===STANDING_SEAM)g.g.mapUV(...(flip?[w,0,w,l,0,l,0,0]:[0,0,0,l,w,l,w,0]))
  }
  sheet([far,near],0,!north,seamGreen,STANDING_SEAM)
  sheet([far,near],-.15,north,soffitDark,0)
  for(const [q,side] of [[near,north?'s':'n'],[far,north?'n':'s']] as const){
    const r=new TowerFace(g,film,side,q)
    r.face(lo,hi,rise(q,-.15),rise(q),seamGreen,ALUMINUM)
  }
  for(const [q,side] of [[lo,'w'],[hi,'e']] as const){
    const r=new TowerFace(g,film,side,q),l=Math.min(near,far),h=Math.max(near,far)
    const m=[r.at(l,rise(l,-.15),0),r.at(l,rise(l),0),r.at(h,rise(h),0),r.at(h,rise(h,-.15),0)] as const
    if(r.sign>0)g.g.quad(m[3],m[2],m[1],m[0],seamGreen,ALUMINUM)
    else g.g.quad(m[0],m[1],m[2],m[3],seamGreen,ALUMINUM)
  }
  // The bay ends above the terrace, where returns reach the paving below.
  const shell=north?-5.916:2.44
  towerPlate(g,[[a,shell],[b,shell],[b,out-sign*.16],[a,out-sign*.16]],towerUnder+.002,soffitDark,0,false)
  if(!f)return
  g.lid(a+.12,b-.12,Math.min(inner,out-sign*.16),Math.max(inner,out-sign*.16),towerUnder+.03,'#a7a49b',SANDED)
  // Dog-leg flights and landings, seen through the glazed side.
  const l=Math.min(inner,out-sign*.17)+.03,h=Math.max(inner,out-sign*.17)-.03,mid=(l+h)/2
  const flight=(u:number,to:number,y0:number,y1:number,v0:number,v1:number)=>{
    const q=(x:number,h:number,z:number)=>g.at(x,h,z),t=.2
    const [x0,x1,h0,h1]=u<to?[u,to,y0,y1]:[to,u,y1,y0]
    g.g.quad(q(x0,h0,v0),q(x0,h0,v1),q(x1,h1,v1),q(x1,h1,v0),'#9b9a94',SANDED)
    g.g.quad(q(x0,h0-t,v0),q(x1,h1-t,v0),q(x1,h1-t,v1),q(x0,h0-t,v1),'#c6c3ba')
    g.g.quad(q(x1,h1-t,v1),q(x1,h1,v1),q(x0,h0,v1),q(x0,h0-t,v1),'#aeb0ab')
    g.g.quad(q(x0,h0-t,v0),q(x0,h0,v0),q(x1,h1,v0),q(x1,h1-t,v0),'#aeb0ab')
  }
  for(let i=0;i<=storeys;i++){
    const y0=i<storeys?bands[i]+.12:deck+.02,x0=a+1.5,x1=b-1.5
    g.block(a+.13,x0,y0-.14,y0,l,h,'#a7a49b',SANDED)
    if(i===storeys)break
    const y1=i<storeys-1?bands[i+1]+.12:deck,m=(y0+y1)/2
    g.block(x1,b-.13,m-.2,m,l,h,'#a7a49b',SANDED)
    flight(x0,x1,y0,m,mid+.05,h-.08)
    flight(x1,x0,m,y1,l+.08,mid-.05)
    for(const z of [mid-.04,mid+.04])g.pipe([z<mid?x1:x0,(z<mid?m:y0)+.95,z],[z<mid?x0:x1,(z<mid?y1:m)+.95,z],.02,finDark,6)
  }
  back.back(a+.12,b-.12,towerUnder,deck+.02,'#cfcac0',0,-.02)
}
// A dark steel screen with one door shelters the foot of the north stair.
// A steel-lined recess leads back from it to the pier of the north wing.
export const screen={u:21.2,near:-3.06,far:-7.15,pier:16.76}
function stairScreen(s:Wings,f:Films){
  const {near,far,u,pier}=screen,e=new TowerFace(s.b,f?.b,'w',u),r=new TowerFace(s.b,f?.b,'s',far)
  e.block(far,near,terrace,towerUnder,-.2,0,panelDark)
  r.block(pier-.3,u+.2,terrace,towerUnder,-.2,0,panelDark)
  towerPlate(s.b,[[pier-.3,far],[u+.2,far],[u+.2,far+1.1]],towerUnder+.004,shade(precast,.92),SANDED,false)
  e.block(-6.8,-5.86,terrace+.02,terrace+2.18,0,.02,frameDark)
  if(!f)return
  for(const q of [-5.42,-4.24])e.block(q-.008,q+.008,terrace+.05,towerUnder-.05,0,.008,finDark)
  for(const q of [pier+1.1,pier+2.6])r.block(q-.008,q+.008,terrace+.05,towerUnder-.05,0,.008,finDark)
  e.block(-6,-5.96,terrace+.92,terrace+1.22,.02,.07,'#b9bab6')
}

export function middleTowerLink(s:Wings,f:Films,list:readonly number[]){
  bridge(s,f)
  columns(s,!!f,list)
  for(const p of stairs)stairBay(s,f,p)
  stairScreen(s,f)
}
