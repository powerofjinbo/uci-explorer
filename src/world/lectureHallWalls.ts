import {ALUMINUM,LIGHT,SANDED,TILE_BASE,shade,type XYZ} from './mesh'
import type {Section} from './construction'
import {hallGrade} from './engineeringSite'
import {back,belt,board,boards,centres,cope,dado,doorHead,edge,exitDoor,front,jog,lamps,longWall,
  low,lowerJoint,lowSoffit,module,offsets,opening,pair,plinth,rear,rearSoffit,recess,soffit,span,splay,stripes,
  upper,upperJoint,west,east,type Pair} from './lectureHallPlan'

export const stucco='#e3c39a',ceiling='#cf9b62',pale='#d8d4c8'
const orange='#d59b5b',mauve='#a19597',trim='#e8e4d9',stripe='#d6d1c5',granite='#6d5f5c',
  joint='#bd9a72',door='#e5decf',metal='#b5bbb8',dark='#4c4644'
const foot=6.02,tile=.045

export type Facades=Record<'mall'|'west'|'east'|'rear',Section>
export function facades(s:Section):Facades{
  const q=Math.PI/2
  return {mall:s,west:s.turn(0,0,q),east:s.turn(0,0,-q),rear:s.turn(0,0,2*q)}
}
// Level surface seen from below, fanned from the first corner.
export function underside(s:Section,points:[number,number][],y:number,colour:string,m=SANDED){
  const area=points.reduce((sum,[x,z],i)=>{const [a,b]=points[(i+1)%points.length];return sum+x*b-z*a},0)
  const p=(area>0?points:[...points].reverse()).map(([u,v])=>s.at(u,y,v))
  for(let i=1;i<p.length-1;i++)s.g.tri(p[0],p[i],p[i+1],colour,m)
}

// Stucco shell. The two tall corners are cut through its full height.
export function shell(s:Section,detail:boolean){
  const f=facades(s),c=stucco,m=SANDED
  s.face(recess.u,east,8.4,cope,front,c,m)
  s.face(west,recess.u,soffit,cope,front,c,m)
  f.west.face(rear,recess.v,foot,cope,-west,c,m)
  f.west.face(recess.v,front,soffit,cope,-west,c,m)
  f.east.face(-front,-jog.v,foot,cope,east,c,m)
  s.face(east,jog.east,foot,cope,jog.v,c,m)
  f.east.face(-jog.v,-back.v,foot,cope,jog.east,c,m)
  f.east.face(-back.v,-jog.rear,rearSoffit,cope,jog.east,c,m)
  f.rear.face(-jog.east,-back.u,rearSoffit,cope,-jog.rear,c,m)
  f.rear.face(-back.u,-jog.u,foot,cope,-jog.rear,c,m)
  f.west.face(jog.rear,rear,foot,cope,-jog.u,c,m)
  f.rear.face(-jog.u,-west,foot,cope,-rear,c,m)
  // Front corner pier on its concrete plinth.
  const w=edge,x=west+w/2,z=front-w/2
  s.box(x,(9.7+soffit)/2,z,w,soffit-9.7,w,c,m)
  s.box(x,(9.7+plinth)/2,z,w+.13,plinth-9.7,w+.13,pale,m)
  underside(s,[[west,recess.v],[west,front],[recess.u,front],[recess.u,recess.b],[recess.a,recess.v]],soffit,ceiling)
  // Rear corner, open from the lower service court.
  const a=jog.east-w/2,b=jog.rear+w/2
  s.box(a,(foot+rearSoffit)/2,b,w,rearSoffit-foot,w,c,m)
  s.box(a,7.05,b,w+.13,.9,w+.13,pale,m)
  underside(s,[[jog.east,jog.rear],[jog.east,back.v],[back.a,back.v],[back.u,back.b],[back.u,jog.rear]],rearSoffit,ceiling)
  for(const [r,length,opens]of rearWalls(s)){
    r.face(0,length,foot,rearSoffit,0,c,m)
    if(opens)flush(r,opens,7.6,9.8,true,detail)
  }
  // The smaller room, below the common lower roof.
  f.west.face(low.rear,recess.v,7.9,lowSoffit+.1,-low.west,c,m)
  f.rear.face(-west,-low.west,7.6,lowSoffit+.1,-low.rear,c,m)
  // White concrete curb at the foot of the Ring Mall wall.
  s.block(recess.u-.055,east,9.7,plinth,front-.3,front+.055,pale,m)
}
export function rearWalls(s:Section):[Section,number,Pair?][]{
  const q=Math.PI,x=jog.east-back.a
  return [
    [s.turn(jog.east,back.v,q),x,exitDoor],
    [s.turn(back.a,back.v,-.75*q),Math.hypot(back.a-back.u,back.v-back.b),undefined],
    [s.turn(back.u,back.b,-q/2),back.b-jog.rear,[x-exitDoor[1],x-exitDoor[0]]],
  ]
}

// Painted steel doors, set back between projecting frames.
function flush(s:Section,[a,b]:Pair,y:number,top:number,double:boolean,detail:boolean,v=.004){
  s.face(a,b,y,top,v,door)
  if(!detail)return
  const mid=(a+b)/2,t=.052
  for(const x of [a-t/2,b+t/2])s.box(x,(y+top+t)/2,v+.032,t,top+t-y,.075,trim)
  s.box(mid,top+t/2,v+.032,b-a,t,.075,trim)
  s.box(mid,y+.012,v+.045,b-a,.024,.11,'#8f8c86',ALUMINUM)
  if(double)s.box(mid,(y+top)/2,v+.006,.011,top-y-.03,.013,'#6f6a62')
  for(const side of double?[-1,1]:[1]){
    const x=double?mid+side*.13:a+.1
    s.box(x,y+1.06,v+.062,.021,.28,.021,metal,ALUMINUM)
    for(const h of [-.12,.12])s.box(x,y+1.06+h,v+.032,.02,.02,.055,metal,ALUMINUM)
    for(const h of [.24,1.05,1.86])s.box(double?(side<0?a+.012:b-.012):b-.012,y+h,v+.017,.024,.1,.026,'#8d8a83',ALUMINUM)
  }
}

type Wall={s:Section,a:number,b:number,left:boolean,right:boolean,grade:(x:number)=>number,
  fields:{x:Pair,door?:Pair,pair?:boolean,boards?:Pair[]}[],stripes:number[],tall?:Pair[]}

// Six-inch tile: a stone base, orange legs between mauve door surrounds, and
// a continuous orange field with one white course above the doors.
function tiled(w:Wall,top:number,detail:boolean){
  const {s,a,b}=w,v=tile,o=v+.007
  const rail=(x:number,e:number,y:number)=>{if(detail&&e-x>.03)s.box((x+e)/2,y,o+.013,e-x,.052,.034,trim)}
  const stile=(x:number,y:number,h:number)=>{if(detail)s.box(x,(y+h)/2,o+.013,.052,h-y,.034,trim)}
  const patch=(x:number,e:number,y:number,h:number,c:string)=>{if(e>x&&h>y)s.face(x,e,y,h,o,c,TILE_BASE)}
  const plain=(x:number,e:number,y:number,h:number)=>{if(e>x&&h>y)s.face(x,e,y,h,v,mauve,TILE_BASE)}
  // Interrupt the backing at each door so its leaf stays in a real recess.
  let start=a
  for(const {door:d,pair}of w.fields)if(d){
    plain(start,d[0],dado.base,top);plain(d[0],d[1],doorHead,top);start=d[1]
    const y=w.grade((d[0]+d[1])/2)
    for(const [x,sign]of [[d[0],1],[d[1],-1]]){
      const p:XYZ[]=[s.at(x,y-.2,0),s.at(x,doorHead,0),s.at(x,doorHead,v),s.at(x,y-.2,v)]
      s.g.quad(...(sign>0?p:[...p].reverse()) as [XYZ,XYZ,XYZ,XYZ],shade(mauve,.8))
    }
    flush(s,d,y,doorHead-(detail?.052:0),!!pair,detail)
  }
  plain(start,b,dado.base,top)
  // Honed granite base, following the walk below.
  let at=a
  for(const d of [...w.fields.flatMap(f=>f.door?[f.door]:[]),[b,b] as Pair]){
    const e=d[0]-(d[0]<b?.052:0)
    if(e>at+.02){
      if(detail)s.block(at,e,w.grade((at+e)/2)-.45,dado.base,-.02,v+.028,granite,SANDED)
      else s.face(at,e,w.grade((at+e)/2)-.45,dado.base,v,granite,SANDED)
    }
    at=d[1]+.052
  }
  const legs:[number,number,boolean,boolean][]=[]
  let x=a,edgeLeft=w.left
  for(const f of w.fields){legs.push([x,f.x[0],edgeLeft,true]);x=f.x[1];edgeLeft=true}
  legs.push([x,b,edgeLeft,w.right])
  for(const [l,r,trimL,trimR]of legs){
    if(r-l<.05)continue
    const i=l+(trimL?.052:0),e=r-(trimR?.052:0)
    patch(i,e,dado.base,dado.low,orange);patch(i,e,dado.sill,dado.head,orange)
    rail(l,r,dado.low+.026);rail(l,r,dado.sill-.026)
    if(trimL){stile(l+.026,dado.base,dado.low);stile(l+.026,dado.sill,dado.head)}
    if(trimR){stile(r-.026,dado.base,dado.low);stile(r-.026,dado.sill,dado.head)}
  }
  const spans=w.tall??[[a,b] as Pair],limit=w.tall?upper.foot:top
  for(const [l,r]of spans){
    patch(l,r,dado.head,dado.course,orange)
    patch(l,r,dado.course,dado.courseTop,stripe)
    patch(l,r,dado.courseTop,limit,orange)
    if(!w.tall)continue
    const cornerL=l===a&&!w.left,cornerR=r===b&&!w.right
    patch(l,r,upper.sill,upper.head,orange)
    for(const y of [upper.foot,upper.sill,upper.head])rail(l,r,y)
    if(!cornerL){stile(l+.026,dado.head,upper.foot);stile(l+.026,upper.sill,upper.head)}
    if(!cornerR){stile(r-.026,dado.head,upper.foot);stile(r-.026,upper.sill,upper.head)}
    if(detail){
      // Half of the white corner stripe on each side of a turn.
      if(cornerL)s.face(l,l+.09,upper.sill,upper.head,o+.004,stripe,TILE_BASE)
      if(cornerR)s.face(r-.09,r,upper.sill,upper.head,o+.004,stripe,TILE_BASE)
    }
  }
  for(const f of w.fields)rail(f.x[0]-.052,f.x[1]+.052,dado.head)
  if(!detail)return
  for(const u of w.stripes)for(const [y,h]of [[dado.base,dado.low],[dado.sill,limit]])
    s.face(u-.076,u+.076,y,h,o+.004,stripe,TILE_BASE)
}

// Glazed cases on the splay, with deep aluminium surrounds.
function noticeBoards(s:Section,detail:boolean){
  const v=tile+.007,mid=(board.y+board.top)/2,h=board.top-board.y
  const l=boards[0][0],r=boards[boards.length-1][1]
  if(!detail){s.block(l,r,board.y,board.top,v,v+.08,'#c3b18c');return}
  s.block(l,r,board.y,board.top,v,v+.026,'#c9b590')
  for(const y of [board.y+.02,board.top-.02])s.box((l+r)/2,y,v+.045,r-l,.04,.09,metal,ALUMINUM)
  for(const x of [l,...boards.map(b=>b[1])])s.box(x,mid,v+.045,.045,h,.09,metal,ALUMINUM)
  for(const [i,[a,b]]of boards.entries()){
    const n=i===1?3:2,w=(b-a-.12)/n
    for(let j=0;j<n;j++)for(let k=0;k<2;k++){
      const x=a+.06+(j+.5)*w,y=board.top-.29-k*.47-(j%2)*.045
      s.face(x-w*.41,x+w*.41,y-.17,y+.17,v+.031,['#eeeae0','#b9cbd4','#e4d3a2','#d9dcd6'][(i+2*j+k)%4])
    }
  }
}

export function tileWalls(s:Section,detail:boolean){
  const flat=(v:number)=>(x:number)=>hallGrade(x,v)
  // One plane runs from the open west end into the tall corner. It changes
  // from the low eave to the high ceiling where the main roof begins.
  const split=longWall.findIndex(f=>f.x[0]>west)
  const base=s.turn(0,recess.v,0)
  const lowWall=longWall.slice(0,split)
  tiled({s:base,a:low.west,b:west,left:true,right:false,grade:flat(recess.v),
    fields:lowWall.map(f=>({...f,x:[f.x[0],Math.min(f.x[1],west)] as Pair})),stripes},lowSoffit,detail)
  const x0=west
  tiled({s:base,a:x0,b:recess.a,left:false,right:false,grade:flat(recess.v),fields:longWall.slice(split),stripes:[],
    tall:[[x0+.4,x0+1.79],[x0+1.97,recess.a]]},soffit,detail)
  const d=s.turn(recess.a,recess.v,Math.PI/4),H=Math.SQRT1_2
  tiled({s:d,a:0,b:splay,left:false,right:false,grade:x=>hallGrade(recess.a+x*H,recess.v+x*H),
    fields:[{x:[1.12,splay-1.12]}],stripes:[],tall:[[0,.94],[1.12,splay-1.12],[splay-.94,splay]]},soffit,detail)
  if(detail)for(const [y,h]of [[dado.base,board.y],[dado.head+.026,dado.course]])
    d.face(splay/2-.076,splay/2+.076,y,h,tile+.012,stripe,TILE_BASE)
  noticeBoards(d,detail)
  const r=s.turn(recess.u,recess.b,Math.PI/2),n=front-recess.b
  const mirror=longWall[longWall.length-1],m=(q:Pair):Pair=>[n-(q[1]-west),n-(q[0]-west)]
  tiled({s:r,a:0,b:n,left:false,right:false,grade:x=>hallGrade(recess.u,recess.b+x),
    fields:[{x:m(mirror.x),door:m(mirror.door!),pair:true}],stripes:[],
    tall:[[0,n-1.97],[n-1.79,n-.4]]},soffit,detail)
  // Stucco jambs return two feet from both facades, clear of the tile.
  s.block(west,west+.37,9.7,soffit,recess.v-.1,recess.v+.075,stucco,SANDED)
  r.block(n-.31,n,9.7,soffit,-.1,.075,stucco,SANDED)
  s.box(west+.18,(9.7+plinth)/2,recess.v+.03,.42,plinth-9.7,.15,pale,SANDED)
  r.box(n-.15,(9.7+plinth)/2,.03,.36,plinth-9.7,.15,pale,SANDED)
}

function cross(s:Section,u:number,v:number,detail:boolean){
  // From a distance the four tiles read as one pale square of equal area.
  if(!detail){s.face(u-.155,u+.155,belt-.155,belt+.155,v+.012,'#e9e7df');return}
  for(const x of [-1,1])for(const y of [-1,1]){
    s.box(u+x*.0985,belt+y*.0985,v+.006,.155,.155,.024,'#e9e7df')
  }
}
// Reveals between the stucco panels. They stop at the edges of the openings.
export function panels(s:Section,detail:boolean){
  const f=facades(s),t=.009,v=.003
  const across=(q:Section,a:number,b:number,y:number,at:number)=>q.face(a,b,y-t,y+t,at+v,joint)
  const upright=(q:Section,x:number,y:number,top:number,at:number)=>q.face(x-t,x+t,y,top,at+v,joint)
  // x is measured from the front corner; dir maps it to the facade section.
  const sides:[Section,number,number,number,boolean][]=[[f.mall,west,1,front,true],[f.west,front,-1,-west,true],[f.east,-front,1,east,false]]
  for(const [q,zero,dir,at,open]of sides){
    const length=q===f.east?front-jog.v:q===f.west?span:east-west
    const map=(x:number)=>zero+dir*x
    // The return wall takes the place of a fourth pair on the east side.
    const marks=offsets.filter(x=>x<length-(open?.2:.7))
    for(const x of marks)cross(q,map(x),at,detail)
    if(!detail)continue
    const range=(a:number,b:number):Pair=>[Math.min(map(a),map(b)),Math.max(map(a),map(b))]
    across(q,...range(0,length),belt,at)
    const from=open?opening:0
    // The smaller room hides the west wall as far back as its rear edge.
    const hidden=q===f.west?front-low.rear+.02:0
    across(q,...range(from,length),upperJoint,at)
    across(q,...range(Math.max(from,hidden),length),lowerJoint,at)
    for(const x of [...marks,...centres.filter(x=>x<length)]){
      const y=open&&x<opening-.01?soffit:q===f.mall?plinth:x<hidden?14.2:foot
      upright(q,map(x),y,cope-.02,at)
    }
    if(open)for(const y of [upperJoint,lowerJoint])across(q,...range(0,edge),y,at)
  }
  if(!detail)return
  // The upper line is seen turning onto the projecting corner. Its rear
  // faces repeat the same modules, without the unseen white tiles.
  across(s,east,jog.east,belt,jog.v)
  for(const [q,a,b,at,dir]of [[f.rear,-jog.east,-jog.u,-jog.rear,1],[f.east,-jog.v,-jog.rear,jog.east,-1]] as [Section,number,number,number,number][]){
    across(q,a,b,belt,at);across(q,a,b,upperJoint,at)
    for(const x of offsets){
      const u=dir>0?a+x:b-x
      if(u>a+.1&&u<b-.1)upright(q,u,x<opening-.01?rearSoffit:foot,cope-.02,at)
    }
  }
  across(f.rear,-jog.u,-west,belt,-rear);across(f.rear,-jog.u,-west,upperJoint,-rear)
  for(const k of [4,5,6])for(const x of [edge+k*module-pair,edge+k*module])
    if(x>jog.east-jog.u+.1&&jog.east-x>west+.2)upright(f.rear,x-jog.east,foot,cope-.02,-rear)
  // The two inner faces of the corner pier.
  const inner=s.turn(west+edge,front,-Math.PI/2)
  const behind=s.turn(west,front-edge,Math.PI)
  for(const y of [upperJoint,lowerJoint]){inner.face(0,edge,y-t,y+t,v,joint);behind.face(-edge,0,y-t,y+t,v,joint)}
}

export function fittings(s:Section){
  for(const [u,v]of lamps){
    s.post(u,soffit-.09,v,.022,.09,metal,7)
    s.post(u,soffit-.135,v,.172,.05,metal,14,.12,ALUMINUM)
    const ring=(r:number):[number,number][]=>Array.from({length:14},(_,i)=>[u+r*Math.cos(i*Math.PI/7),v+r*Math.sin(i*Math.PI/7)])
    underside(s,ring(.172),soffit-.135,metal,ALUMINUM)
    underside(s,ring(.147),soffit-.139,'#fff3da',LIGHT)
  }
  // Metering box and conduit beside the opening.
  s.box(13.52,12.13,front+.075,.25,.3,.15,dark,ALUMINUM)
  s.box(13.53,12.13,front+.153,.15,.2,.008,'#c9ccc6')
  s.box(13.78,12.13,front+.06,.26,.3,.12,'#c9a878',ALUMINUM)
  s.box(13.6,12.56,front+.017,.032,.56,.034,'#cbb794')
  // The east corner has a shielded floodlight and a red bell.
  const e=facades(s).east
  e.box(-54.9,13.86,east+.2,.42,.05,.4,dark,ALUMINUM)
  e.box(-54.9,13.77,east+.1,.34,.17,.19,dark,ALUMINUM)
  e.box(-54.9,13.7,east+.19,.27,.02,.13,'#fbeccb',LIGHT)
  e.box(-55.1,13,east+.05,.19,.2,.1,'#b8322c')
}
