import {ALUMINUM,COATED_GLASS,GLASS,LIGHT,MEMBRANE,MULCH,SANDED} from './mesh'
import {besideDoors,boxRoomHead,boxRooms,doorways,pavilionEave,pavilionRim,pavilions,pavilionTop,shops,starSign,terrace,terraceDoor,
  threshold,towerUnder,wall,type BoxRoom,type Pavilion,type Shop,type Span} from './middleTowerPlan'
import {farGlass,filmTint,frameDark,paleRoof,panelDark,precast,soffitDark,TowerFace,towerReveal,towerRoom,finDark} from './middleTowerSkin'
import {faceOf,towerPlate,type Films,type Wings} from './middleTowerShell'
import {towerWord} from './middleTowerLetters'
import {Section} from './construction'
import {pivot} from './surveySites'

type Front={a:number,b:number,y:number,top:number,back:number,n:number,doors?:number[],rail?:number,room?:number,foot?:number}
// Tall framed glazing with a head transom. Pairs of doors reach the paving.
export function shopfront(e:TowerFace,o:Front){
  const {a,b,y,top,back,n,doors=[],room=0}=o,w=(b-a)/n,near=!!e.film,d=-back
  const foot=o.foot??.09,transom=Math.min(top-.32,y+2.3)
  e.block(a,b,top-.08,top,d-.07,d+.06,frameDark)
  for(const [p,q] of besideDoors([a,b],n,doors))e.block(p,q,y,y+foot,d-.07,d+.06,frameDark)
  for(let i=0;i<=n;i++){
    const q=Math.min(b-.03,Math.max(a+.03,a+w*i)),low=doors.includes(i)||doors.includes(i-1)?threshold:y+foot
    if(near)e.block(q-.03,q+.03,low,top-.08,d-.06,d+.045,frameDark)
    else e.face(q-.03,q+.03,low,top-.08,frameDark,ALUMINUM,d+.045)
  }
  if(near)e.block(a+.03,b-.03,transom-.03,transom+.03,d-.055,d+.038,frameDark)
  else e.face(a+.03,b-.03,transom-.03,transom+.03,frameDark,ALUMINUM,d+.038)
  if(o.rail)for(const [p,q] of besideDoors([a,b],n,doors))e.block(p+.03,q-.03,y+o.rail-.025,y+o.rail+.025,d-.05,d+.034,frameDark)
  if(near)e.film!.face(a,b,y+foot,top-.08,filmTint,COATED_GLASS,d)
  else e.face(a,b,y+foot,top-.08,farGlass,GLASS,d,n)
  for(const [p,s] of doorways([a,b],n,doors)){
    const l=p+.03,r=s-.03,m=(l+r)/2,leaf=threshold+.008
    e.block(p,s,terrace,threshold,d-.07,d+.12,'#85867f')
    for(const q of [l+.045,m-.045,m+.045,r-.045])e.block(q-.04,q+.04,leaf,transom-.034,d-.045,d+.052,frameDark)
    for(const [u,v] of [[l+.085,m-.085],[m+.085,r-.085]])e.block(u,v,leaf,leaf+.1,d-.04,d+.048,frameDark)
    if(near)e.film!.face(l,r,leaf+.1,y+foot,filmTint,COATED_GLASS,d)
    else e.face(l,r,leaf+.1,y+foot,farGlass,GLASS,d,2)
    if(near)for(const q of [m-.13,m+.13])e.block(q-.014,q+.014,y+.85,y+1.45,d+.07,d+.098,'#b4b7b5')
  }
  if(near&&room)towerRoom(e,a,b,doors.length?threshold:y+.02,top-.02,d-.07,room,{},'#cfc6b2')
}
function shop(s:Wings,f:Films,o:Shop){
  const e=faceOf(s,f,wall(o.wall)),[a,b]=o.span,back=o.back??.14
  towerReveal(e,{a,b,y:o.y,top:o.top},back+.06,precast,SANDED,false)
  for(const [p,q] of besideDoors(o.span,o.n,o.doors))e.lid(p,q,-back-.06,0,o.y,precast,SANDED)
  if(o.y>terrace)for(const [p,q] of doorways(o.span,o.n,o.doors))for(const [u,side] of [[p,'e'],[q,'w']] as const){
    // The cut sill returns beside each doorway.
    const w=wall(o.wall),s0=w.side==='s'||w.side==='e'?-1:1,k=w.plane,t=back+.06
    new TowerFace(s[w.grid],undefined,side,u).face(Math.min(k,k+s0*t),Math.max(k,k+s0*t),terrace,o.y,precast,SANDED)
  }
  shopfront(e,{a,b,y:o.y,top:o.top,back,n:o.n,doors:o.doors,room:back>.5?2.6:4.2,foot:.12})
  if(!f||back<.5)return
  for(let i=1;i<o.n;i+=2)e.block(a+(b-a)*i/o.n-.09,a+(b-a)*i/o.n+.09,o.top-.014,o.top-.004,-.6,-.42,'#fff0d2',LIGHT)
}
function serviceDoor(s:Wings,f:Films){
  const e=faceOf(s,f,wall(terraceDoor.wall)),{a,b,y,top}=terraceDoor
  towerReveal(e,{a,b,y,top},.12)
  e.block(a,b,y+.01,top,-.16,-.1,'#66615a')
  if(!f)return
  for(const [l,r,lo,hi] of [[a,a+.05,y,top],[b-.05,b,y,top],[a+.05,b-.05,top-.05,top]])e.block(l,r,lo,hi,-.12,-.07,'#4f4b45')
  e.block(a+.1,a+.22,y+1,y+1.03,-.1,-.05,'#b4b7b5')
}

// Set-back rooms below the glass boxes, with a deep metal head.
function underBox(s:Wings,f:Films,o:BoxRoom){
  const g=s[o.grid],film=f?.[o.grid],[a0,a1]=o.a,[b0,b1]=o.b,head=boxRoomHead
  const w=new TowerFace(g,film,'w',a0)
  // The north room ends against the wall of its wing.
  const sides=[new TowerFace(g,film,'n',b0),...b1===wall('nw-return').plane?[]:[new TowerFace(g,film,'s',b1)]]
  w.block(b0,b1,head,towerUnder,-.16,0,panelDark)
  for(const e of sides)e.block(a0+.16,a1,head,towerUnder,-.16,0,panelDark)
  shopfront(w,{a:b0+.02,b:b1-.02,y:terrace,top:head,back:.08,n:o.n[0]})
  for(const e of sides)shopfront(e,{a:a0+.12,b:a1,y:terrace,top:head,back:.08,n:o.n[1]})
  if(!f)return
  for(let i=1;i<o.n[0];i++){
    const q=b0+(b1-b0)*i/o.n[0]
    w.block(q-.008,q+.008,head+.04,towerUnder-.03,0,.01,finDark)
  }
  const p=g.at,end=sides.length>1?b1-.1:b1+.01
  g.lid(a0+.1,a1+2,b0+.1,end,terrace+.02,'#8f8472',SANDED)
  g.g.quad(p(a0+.1,head-.03,b0+.1),p(a1+2,head-.03,b0+.1),p(a1+2,head-.03,end),p(a0+.1,head-.03,end),'#e6e1d6')
}

// Lounges between a wing and the court. The ring runs clockwise on plan.
export function middleTowerPavilion(s:Wings,f:Films,p:Pavilion){
  const g=s[p.grid],film=f?.[p.grid],ring=p.ring
  const area=ring.reduce((sum,[a,b],i)=>{const [c,d]=ring[(i+1)%ring.length];return sum+a*d-c*b},0)
  for(const [i,[a,b]] of ring.entries()){
    if(!p.glass[i])continue
    const [c,d]=ring[(i+1)%ring.length],len=Math.hypot(c-a,d-b),angle=Math.atan2(d-b,c-a)
    // Start each edge at its left end as seen from the court.
    const [u,v,t]=area>0?[c,d,angle+Math.PI]:[a,b,angle]
    const make=(q:Section)=>new Section(q.g,pivot(q.grid,u,v,t))
    const e=new TowerFace(make(g),film&&make(film),'s',0),n=Math.max(1,Math.round(len/1.52))
    const keep=p.rim?.[i]??len,from=area>0?len-keep:0
    if(keep>0){
      e.block(from,from+keep,pavilionEave,pavilionRim,-.22,0,panelDark)
      e.block(from,from+keep,pavilionRim-.05,pavilionRim+.02,-.23,.02,frameDark)
    }
    if(keep<len)e.block(area>0?0:keep,area>0?from:len,pavilionEave,towerUnder-.015,-.22,0,panelDark)
    shopfront(e,{a:.02,b:len-.02,y:terrace,top:pavilionEave,back:.16,n,rail:1.02,
      doors:len>9?[Math.floor(n*.62)]:undefined})
    if(!f)continue
    for(let j=1;j<n;j+=2)e.block(len*j/n-.007,len*j/n+.007,pavilionEave+.03,len*j/n>from&&len*j/n<from+keep?pavilionRim-.06:towerUnder-.045,0,.008,finDark)
  }
  const mid=ring.reduce(([x,y],[a,b])=>[x+a/ring.length,y+b/ring.length],[0,0])
  const inset=ring.map(([a,b]):Span=>{const l=Math.hypot(a-mid[0],b-mid[1]);return [a+(mid[0]-a)*.2/l,b+(mid[1]-b)*.2/l]})
  towerPlate(g,inset,pavilionTop,p.planted?'#6f7149':paleRoof,p.planted?MULCH:MEMBRANE,true)
  towerPlate(g,inset,pavilionEave+.01,soffitDark,0,false)
  if(!f)return
  towerPlate(g,inset,terrace+.02,'#8b8172',SANDED,true)
  const at=(t:number,k:number):Span=>[inset[0][0]+(inset[1][0]-inset[0][0])*t+(mid[0]-inset[0][0])*k,mid[1]*.75+inset[0][1]*.25]
  for(const t of [.1,.3,.5]){
    const [a,b]=at(t,.1)
    g.block(a-.6,a+.6,pavilionEave-.012,pavilionEave-.002,b-.06,b+.06,'#fff0d2',LIGHT)
  }
}

function sign(s:Wings,f:Films){
  const {grid,a,b,y,top,w,t}=starSign,g=s[grid]
  g.block(a-t/2,a+t/2,y,top,b-w-.05,b-.05,'#1d1e22')
  for(const h of [y+.12,top-.16])g.block(a-.015,a+.015,h,h+.04,b-.05,b+.01,'#1d1e22')
  if(!f)return
  for(const [side,q] of [['w',a-t/2],['e',a+t/2]] as const)
    towerWord(new TowerFace(g,undefined,side,q),'DOME OF STARS',b-w/2-.05,y+.05,top-.05,.11)
}

export function middleTowerTerrace(s:Wings,f:Films){
  for(const o of shops)shop(s,f,o)
  serviceDoor(s,f)
  for(const o of boxRooms)underBox(s,f,o)
}
export function middleTowerPavilions(s:Wings,f:Films){
  for(const p of pavilions)middleTowerPavilion(s,f,p)
  sign(s,f)
}
