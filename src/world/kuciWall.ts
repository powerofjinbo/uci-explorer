import type {Section} from './construction'
import type {XY} from './surveySites'
import {ALUMINUM,CLAD,GLASS,LOUVER,SANDED,SMOKED_GLASS,WALL,type Tint,type XYZ} from './mesh'

export const groove=.2032
export type KuciPaint={wall:string,trim:string,skirt:string,joint:string,door:string}
export const kuciGray:KuciPaint={wall:'#bdbbb0',trim:'#6b7074',skirt:'#c1c0b6',joint:'#817f76',door:'#dfdfdb'}
export const annexWhite:KuciPaint={wall:'#dcdee0',trim:'#717a83',skirt:'#d5d6d3',joint:'#a3a7aa',door:'#d5dce2'}

// A level or inclined member with vertical ends. Points mark the centre of
// the top edge. The six faces have consistent outward winding.
export function kuciBar(s:Section,a:XYZ,b:XYZ,w:number,h:number,c:Tint,m=WALL){
  const dx=b[0]-a[0],dz=b[2]-a[2],l=Math.hypot(dx,dz)
  if(l<1e-6||w<=0||h<=0)throw RangeError('Invalid member')
  const x=-dz/l*w/2,z=dx/l*w/2
  const p=([u,y,v]:XYZ,side:number,drop:number)=>s.at(u+side*x,y-drop,v+side*z)
  const face=(q:XYZ[])=>s.g.quad(q[0],q[1],q[2],q[3],c,m,-1,-1)
  face([p(b,1,h),p(b,1,0),p(a,1,0),p(a,1,h)])
  face([p(a,-1,h),p(a,-1,0),p(b,-1,0),p(b,-1,h)])
  face([p(a,-1,0),p(a,1,0),p(b,1,0),p(b,-1,0)])
  face([p(a,-1,h),p(b,-1,h),p(b,1,h),p(a,1,h)])
  face([p(a,1,h),p(a,1,0),p(a,-1,0),p(a,-1,h)])
  face([p(b,-1,h),p(b,-1,0),p(b,1,0),p(b,1,h)])
}

export type KuciOpening={
  kind:'window'|'door'|'vent',x:number,w:number,low:number,high:number
  // Doors carry the hinge side as seen from outside. Blinds vary by room.
  hinge?:1|-1,blind?:number,plain?:boolean
}

// The wall around a row of openings. Every rough opening remains a hole.
export function kuciHoles(t:Section,a:number,b:number,low:number,top:number,cuts:KuciOpening[],c:Tint,finish=WALL){
  const holes=[...cuts].sort((x,y)=>x.x-y.x)
  let last=a
  for(const o of holes){
    const l=o.x-o.w/2,r=o.x+o.w/2
    if(l<last-1e-6||r>b+1e-6||o.low<low-1e-6||o.high>top+1e-6)throw RangeError('Opening outside its wall at '+o.x)
    if(l>last)t.face(last,l,low,top,0,c,finish)
    if(o.low>low)t.face(l,r,low,o.low,0,c,finish)
    if(top>o.high)t.face(l,r,o.high,top,0,c,finish)
    last=r
  }
  if(b>last)t.face(last,b,low,top,0,c,finish)
  return holes
}
// Painted plywood with vertical grooves on an eight-inch module. A groove
// stops at the trim above and below each opening and follows a raked head.
export function kuciSiding(t:Section,a:number,b:number,low:number,top:number,cuts:KuciOpening[],p:KuciPaint,
                           detail:boolean,reach:(x:number)=>number=()=>top){
  const holes=kuciHoles(t,a,b,low,top,cuts,p.wall)
  if(!detail)return
  const n=Math.round((b-a)/groove),step=(b-a)/n
  for(let i=1;i<n;i++){
    const x=a+i*step
    let y=low
    for(const o of holes)if(Math.abs(x-o.x)<o.w/2+.008){
      if(o.low>y)t.face(x-.0045,x+.0045,y,o.low,.0045,p.joint)
      y=o.high
    }
    if(reach(x)>y)t.face(x-.0045,x+.0045,y,reach(x),.0045,p.joint)
  }
}
// A vertical strip between two sloping lines, facing outwards.
export function kuciStrip(t:Section,a:number,b:number,low:XY,top:XY,v:number,c:Tint,finish=WALL){
  const p=t.at,l=p(a,low[0],v),r=p(b,low[1],v)
  // A wedge that closes to a point needs one triangle, not a flat quad.
  if(top[1]-low[1]<1e-5)t.g.tri(r,p(a,top[0],v),l,c,finish)
  else if(top[0]-low[0]<1e-5)t.g.tri(r,p(b,top[1],v),l,c,finish)
  else t.g.quad(r,p(b,top[1],v),p(a,top[0],v),l,c,finish)
}

const reveal=.075
// Four returns, a dim room and the blinds are separate from the film. The
// pane therefore stays transparent when the camera can see through it.
function returns(t:Section,o:KuciOpening,front:number,back:number,c:Tint){
  const l=o.x-o.w/2,r=o.x+o.w/2,{at,g}=t
  g.quad(at(l,o.low,back),at(l,o.high,back),at(l,o.high,front),at(l,o.low,front),c)
  g.quad(at(r,o.low,front),at(r,o.high,front),at(r,o.high,back),at(r,o.low,back),c)
  g.quad(at(l,o.high,back),at(r,o.high,back),at(r,o.high,front),at(l,o.high,front),c)
  g.quad(at(l,o.low,back),at(l,o.low,front),at(r,o.low,front),at(r,o.low,back),c)
}

export function kuciWindow(t:Section,o:KuciOpening,p:KuciPaint,detail:boolean,film?:Section,trim=.1){
  const {x,w,low,high}=o,l=x-w/2,r=x+w/2,mid=(low+high)/2,h=high-low
  returns(t,o,0,-reveal,p.trim)
  for(const [u,y,q,k] of [[l-trim/2,mid,trim,h+2*trim],[r+trim/2,mid,trim,h+2*trim],[x,high+trim/2,w,trim],[x,low-trim/2,w,trim]])
    t.box(u,y,.013,q,k,.026,p.trim)
  const clear=detail&&film
  if(clear)film.face(l,r,low,high,-.045,'#6d7b80',SMOKED_GLASS)
  else t.face(l,r,low,high,-.045,'#59676c',GLASS)
  if(!detail)return
  const bronze='#4e4a45'
  for(const u of [l+.014,r-.014])t.box(u,mid,-.034,.028,h,.04,bronze,ALUMINUM)
  for(const y of [low+.014,high-.014])t.box(x,y,-.034,w-.056,.028,.04,bronze,ALUMINUM)
  if(!clear)return
  returns(t,o,-reveal,-.82,'#8e8a80')
  t.face(l,r,low,high,-.82,'#3b3833')
  const drop=o.blind??1,n=Math.max(2,Math.round((h-.06)*drop/.044))
  t.box(x,high-.047,-.098,w-.066,.038,.036,'#dcdcd6',ALUMINUM)
  for(let i=0;i<n;i++){
    const y=high-.075-i*.044,q=t.at,a=l+.036,b=r-.036
    // Closed slats overlap slightly, so no room shows between them.
    t.g.quad(q(b,y-.047,-.092),q(b,y,-.106),q(a,y,-.106),q(a,y-.047,-.092),i%4?'#e2e3df':'#d9dad5')
  }
}

export function kuciDoor(t:Section,o:KuciOpening,p:KuciPaint,detail:boolean,trim=.1){
  const {x,w,low,high}=o,l=x-w/2,r=x+w/2,mid=(low+high)/2,h=high-low,hinge=o.hinge??-1
  returns(t,o,0,-reveal,'#cdcdc8')
  for(const [u,y,q,k] of [[l-trim/2,mid+trim/2,trim,h+trim],[r+trim/2,mid+trim/2,trim,h+trim],[x,high+trim/2,w,trim]])
    t.box(u,y,.013,q,k,.026,p.trim)
  t.face(l,r,low,high,-.052,p.door)
  t.box(x,low+.012,-.012,w,.024,.13,'#87857e',ALUMINUM)
  if(!o.plain)t.face(x-.105,x+.105,low+1.4,low+1.82,-.047,'#35424a',GLASS)
  if(!detail)return
  for(const u of [l+.02,r-.02])t.box(u,mid,-.036,.04,h,.046,'#c9c9c4',ALUMINUM)
  t.box(x,high-.02,-.036,w-.08,.04,.046,'#c9c9c4',ALUMINUM)
  if(!o.plain){
    for(const u of [x-.112,x+.112])t.box(u,low+1.61,-.043,.017,.45,.018,'#a9aaa6',ALUMINUM)
    for(const y of [low+1.393,low+1.827])t.box(x,y,-.043,.24,.017,.018,'#a9aaa6',ALUMINUM)
  }
  // A wide opening has two leaves, with the lever beside the meeting line.
  const pair=w>1.3,hand=pair?x+.11:x-hinge*(w/2-.09)
  if(pair)for(const [u,q,c] of [[x,.012,'#4f5452'],[x-.035,.05,p.door]] as const)t.box(u,mid,-.044,q,h-.05,.022,c,ALUMINUM)
  t.post(hand,low+1.075,-.045,.024,.02,'#4e4b47',10)
  t.box(hand,low+.955,-.04,.05,.075,.024,'#55524d',ALUMINUM)
  t.box(hand+hinge*.05,low+.955,-.006,.13,.018,.018,'#55524d',ALUMINUM)
  for(const y of [.22,.98,1.78])t.box(l+(hinge<0?.043:w-.043),low+y,-.035,.022,.1,.03,'#6a675f',ALUMINUM)
  // The photographed heads have a small metal drip, not a canopy.
  t.box(x,high+.012,.035,w+.05,.024,.082,'#d9d9d3',ALUMINUM)
}

export function kuciVent(t:Section,o:KuciOpening,p:KuciPaint){
  returns(t,o,0,-.05,p.trim)
  t.face(o.x-o.w/2,o.x+o.w/2,o.low,o.high,-.045,'#8d9192',LOUVER)
}

export function kuciOpenings(t:Section,list:KuciOpening[],p:KuciPaint,detail:boolean,film?:Section){
  for(const o of list){
    if(o.kind==='window')kuciWindow(t,o,p,detail,film)
    else if(o.kind==='door')kuciDoor(t,o,p,detail)
    else kuciVent(t,o,p)
  }
}

// A tall wall-hung heat pump. Condenser air enters both narrow sides and
// leaves through the lower front. The hood above it supplies fresh air.
export function kuciPump(t:Section,x:number,w:number,d:number,low:number,high:number,tint:string,detail:boolean,feed?:number){
  t.block(x-w/2,x+w/2,low,high,0,d,tint,WALL)
  t.face(x-w*.4,x+w*.4,low+.05,low+.62,d+.006,'#777a77',LOUVER)
  for(const side of [-1,1]){
    const f=t.turn(x+side*w/2,0,-side*Math.PI/2)
    const [a,b]=side>0?[-d+.075,-.05]:[.05,d-.075]
    f.face(a,b,low+.05,low+.6,.006,'#34373d',LOUVER)
    if(detail)f.face(side>0?-d+.02:d-.028,side>0?-d+.028:d-.02,low+.03,high-.03,.004,'#8f8e84')
  }
  if(!detail)return
  t.block(x-w*.38,x+w*.38,low+.98,low+1.24,d,d+.15,tint,WALL)
  t.box(x,low+1.0,d+.076,w*.7,.012,.12,'#4a4b48',LOUVER)
  t.face(x-w/2+.03,x+w/2-.03,low+.655,low+.666,d+.005,'#8f8e84')
  t.box(x,high+.012,d/2,w+.05,.024,d+.05,'#aaa99f',ALUMINUM)
  // Brackets carry the open underside, with a disconnect close to it.
  t.box(x,low-.02,d/2,w+.03,.04,d-.02,'#96958c',ALUMINUM)
  t.block(x-w*.36,x-w*.05,low-.55,low-.13,0,.13,'#aeada3',ALUMINUM)
  t.pipe([x-w*.2,low-.13,.07],[x-w*.2,low+.02,.07],.017,'#8f8f88')
  if(feed!==undefined)t.pipe([x-w*.2,feed,.06],[x-w*.2,low-.55,.06],.019,'#a3a299')
}

export function kuciWallLight(t:Section,x:number,y:number){
  t.block(x-.12,x+.12,y,y+.15,0,.15,'#33363a',ALUMINUM)
  t.block(x-.1,x+.1,y-.13,y,.012,.13,'#d9dbd4',CLAD)
}
export function kuciFoot(t:Section,a:number,b:number,foot:number,low:number,p:KuciPaint,detail:boolean,panel=1.22){
  t.face(a,b,foot,low,-.012,p.skirt,SANDED)
  if(!detail)return
  const n=Math.max(1,Math.round((b-a)/panel))
  for(let i=1;i<n;i++){
    const x=a+(b-a)*i/n
    t.face(x-.006,x+.006,foot,low,-.0075,p.joint)
  }
}
