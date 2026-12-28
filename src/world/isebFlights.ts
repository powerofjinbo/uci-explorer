import type {Section} from './construction'
import {ALUMINUM,COATED_GLASS,FORMED,LIGHT,type Tint} from './mesh'
import {levels,cement,dark,steel,zinc,glass,light} from './isebPlan'
import {pane} from './isebPanes'

const halfRise=(levels[1]-levels[0])*.5

// A sloping plate with vertical cuts at the abutments. Used for the
// visible soffits, projecting fire-stair roof and folded concrete steps.
export function incline(s:Section,a:number,b:number,y:number,h:number,
                         rear:number,front:number,drop:number,c:Tint,steps=0){
  const {g,at}=s
  const p=at(a,y,front),q=at(b,h,front),r=at(b,h,rear),t=at(a,y,rear)
  const pp=at(a,y-drop,front),qq=at(b,h-drop,front),rr=at(b,h-drop,rear),tt=at(a,y-drop,rear)
  g.quad(pp,qq,q,p,c,FORMED)
  g.quad(rr,tt,t,r,c,FORMED)
  g.quad(pp,tt,rr,qq,c,FORMED)
  g.quad(tt,pp,p,t,c,FORMED)
  g.quad(qq,rr,r,q,c,FORMED)
  if(!steps){
    g.quad(t,p,q,r,c,FORMED)
    return
  }
  const run=(b-a)/steps,rise=(h-y)/steps
  for(let i=0;i<steps;i++){
    const x=a+i*run,k=y+i*rise
    const v=at(x,k,front),w=at(x,k+rise,front),end=at(x+run,k+rise,front)
    const v0=at(x,k,rear),w0=at(x,k+rise,rear),end0=at(x+run,k+rise,rear)
    g.tri(v,end,w,c,FORMED)
    g.tri(v0,w0,end0,c,FORMED)
    g.quad(v0,v,w,w0,c,FORMED)
    g.quad(w0,w,end,end0,'#b9b7ad',FORMED)
  }
}

function guard(s:Section,start:number,end:number,y:number,h:number,v:number,pickets:boolean){
  const n=pickets?Math.ceil((end-start)/.123):3
  for(let i=0;i<=n;i++){
    const d=i===0||i===n?.041:.019
    s.box(start+(end-start)*i/n,y+(h-y)*i/n+.519,v,d,1.137,d,steel,ALUMINUM)
  }
  for(const a of [1.094,pickets?.096:.585]){
    s.pipe([start,y+a,v],[end,h+a,v],a>1?.028:.02,zinc,5)
  }
}

// In the office wing the projecting end is half a floor above the
// inner landing. At the west end of the labs the *outer* flight rises
// to the half landing instead. Measured stair roofs differ by 2.03 m.
export function staircase(s:Section,f:Section|undefined,w:number,d:number,office:boolean,reversed=false){
  const lo=office?1.811:1.594,hi=w-(office?1.848:1.582)
  const roof0=office?37.158:40.064,roof1=office?39.191:40.064
  const roof=(x:number)=>roof0+(roof1-roof0)*Math.max(0,Math.min(1,(x-lo)/(hi-lo)))
  const top=(x:number)=>roof(x)-(office?.226:.51)
  const front=office?.122:.183,back=-d-.127
  if(office){
    const lip=.226
    s.block(-.089,lo,roof0-lip,roof0,back,front,cement,FORMED)
    incline(s,lo,hi,roof0,roof1,back,front,lip,cement)
    s.block(hi,w+.056,roof1-lip,roof1,back,front,cement,FORMED)
  }else s.block(-.068,w+.597,top(0),roof0,back,front,cement,FORMED)
  const landing=(left:boolean,y:number)=>{
    const a=left?0:hi,b=left?lo:w
    s.block(a,b,y-.246,y,-d,.022,cement,FORMED)
    if(!f)return
    const u=(a+b)/2
    s.box(u,y-.261,-d/2,.129,.068,d*.561,dark,ALUMINUM)
    s.box(u,y-.304,-d/2,.081,.034,d*.534,light,LIGHT)
    if(y<levels[2]){
      guard(s,a+.028,b-.028,y,y,-.035,true)
      const end=left?s.turn(0,-d,Math.PI/2):s.turn(w,0,-Math.PI/2)
      guard(end,.034,d-.033,y,y,-.043,true)
    }
  }
  const run=(out:boolean,y:number)=>{
    const offset=reversed?-d*.5:0
    const a=out?s.turn(0,offset):s.turn(w,-d-offset,Math.PI)
    const x=out?lo:w-hi,b=out?hi:w-lo
    incline(a,x,b,y,y+halfRise,-d/2+.052,-.012,.246,cement,f?13:0)
    if(!f)return
    guard(a,x,b,y,y+halfRise,-d/2+.109,true)
    if(y<levels[2]||!out)guard(a,x,b,y,y+halfRise,-.079,y<levels[2])
  }
  for(let j=office?1:0;j<=5;j++){
    const y=levels[j]
    landing(!office,y)
    if(office&&j===5)break
    landing(office,y+halfRise)
    run(!office,y)
    if(j<5)run(office,y+halfRise)
  }
  // Six sheets across the front, two broad end panels and four
  // narrower ones following the rake. The gaps are open to the air.
  const stops=[0,lo,lo+(hi-lo)/4,(lo+hi)/2,hi-(hi-lo)/4,hi,w]
  const colour=office?'#548191':'#437490'
  const screen=(v:number)=>reversed?-d-v:v
  const first=levels[2]+(office?halfRise:0)
  for(let k=0;k<6;k++){
    const a=stops[k],b=stops[k+1]
    const base=first+[0,.341,.834,1.322,1.81,halfRise][k]
    for(let y=base;y<top(a)-.21;y+=2*halfRise){
      const h=Math.min(top(a),y+(office?2.879:2.728))
      pane(s,f,a,b,y,h,screen(.047),colour,COATED_GLASS)
      if(!f)continue
      s.box((a+b)/2,y,screen(-.008),b-a,.082,.181,dark,ALUMINUM)
      s.box((a+b)/2,h,screen(.042),b-a,.064,.107,steel,ALUMINUM)
    }
    if(f)for(const x of k===5?[a,b]:[a]){
      const h=top(x)
      s.box(x,(h+base)/2,screen(.029),.079,h-base+.115,.143,dark,ALUMINUM)
      s.box(x,(h+base)/2,screen(.113),.036,h-base+.112,.026,zinc,ALUMINUM)
    }
  }
  const end=(a:Section)=>office?a.turn(0,-d,Math.PI/2):a.turn(w,0,-Math.PI/2)
  const side=end(s),clear=f&&end(f)
  for(let y=levels[2]+halfRise;y<top(0)-.243;y+=2*halfRise){
    const h=Math.min(top(0),y+(office?2.869:2.732))
    pane(side,clear,0,d,y,h,.046,office?glass:colour,COATED_GLASS,2)
    if(!f)continue
    for(const a of [0,d/2,d])side.box(a,(y+h)/2,.046,.058,h-y,.127,steel,ALUMINUM)
    for(const a of [y,h])side.box(d/2,a,.034,d,.074,.124,dark,ALUMINUM)
  }
  if(!f)return
  for(const x of [0,d/2,d])side.box(x,(top(0)+first)/2,.011,.054,top(0)-first,.12,dark,ALUMINUM)
  for(const u of [lo*.5,(w+hi)*.5]){
    s.box(u,top(u)-.059,-d/2,.115,.056,d*.53,light,LIGHT)
  }
}
