import {ALUMINUM,BUFF_BLOCK,CONCRETE,GLASS,LIGHT,LOUVER,PLINTH_BLOCK,ROOF,SANDED,SMOKED_GLASS,type Batch} from './mesh'
import {arc,arcade,axes,base,bay,bearing,corners,east,eastPier,eastTurn,gallery,hallCoping,hallEast,hallPlan,hallRoof,
  hall,meet,parkArc,parkPortal,plaza,plazaArc,pod,polar,porch,portico,proud,rows,stairCore,streetHead,
  streetOpenings,westPier,west,westTurn,wing,type P} from './instructionalPlan'
import {Wall,block,buff,cast,clay,frame,groove,lights,metal,mitre,opening,pale,site,stripes,taupe,
  tube,type Hole} from './instructionalWall'
import {door,floor,soffit} from './instructionalUpper'

export const streetFloor=-1.06
// Arcade paving follows the pavement along the ring road.
export const arcadeLevel=(s:number)=>s<9.5?-.13:s>16?streetFloor:-.13+(streetFloor+.13)*(s-9.5)/6.5
const e=(s:number,v:number)=>wing(eastTurn,s,v),w0=(s:number,v:number)=>wing(westTurn,s,v)
const depth=.9,ceiling=3.32

function cap(w:Wall,holes:Hole[]=[],a=0,b=w.length){
  // A sanded precast cap covers the set-back above the striped base.
  w.course(3.9,base,.05,taupe,holes,SANDED,a,b,-proud-.02)
}

function pilasters(w:Wall,us:number[],lo:number,lip:number){
  for(const u of us){
    const s=w.turn(u),hi=3.5
    s.box(0,(lo+hi)/2,.13,.75,hi-lo,.26,clay,BUFF_BLOCK)
    s.box(0,hi-.04,.145,.79,.09,.31,cast,SANDED)
    if(!w.detail){
      for(let y=3.2;y>lip+.1;y-=.732)s.face(-.375,.375,y-.05,y+.15,.262,pale,BUFF_BLOCK)
      continue
    }
    s.box(0,(lo+lip)/2,.15,.8,lip-lo,.32,block,PLINTH_BLOCK)
    for(let y=3.2;y>lip+.1;y-=.732)for(const q of [y,y-.2]){
      if(q-.05<lip)continue
      s.box(0,q,.142,.79,.1,.284,pale,BUFF_BLOCK)
      s.box(0,q-.061,.132,.752,.022,.262,groove)
    }
  }
}

// Fourteen real openings, .9 m deep, lead into the ring-road arcade. The
// same wall runs past the building as the free end of the east portico.
function street(g:Batch,detail:boolean){
  const s=site(g),v=east.outer+proud,r=arc.plaza-proud
  const start=e(meet(eastTurn,v,r,1),v),end=e(portico.end,v)
  const front=Wall.flat(s,start,end,detail)
  const holes=streetOpenings.map(k=>{
    const u=front.on(e(k,v))
    return {a:u-.775,b:u+.775,y:-2.2,top:streetHead}
  })
  const arcs=Wall.bow(s,arc.hall,portico.to,portico.from,detail)
  const pierAt=Array.from({length:4},(_,i)=>arcs.bearing(arcade.first-arcade.tip*(i+.5)))
  const gaps=pierAt.map(u=>({a:u-.775,b:u+.775,y:-3.2,top:streetHead}))
  mitre([front,arcs])
  for(const [w,h,lo,lip] of [[front,holes,-1.7,.5],[arcs,gaps,-2.9,-.23]] as const){
    w.masonry(0,w.length,lo,3.95,h,clay)
    w.course(lo,lip,.035,block,h,PLINTH_BLOCK)
    stripes(w,lip,3.9,h)
    cap(w,h)
    for(const q of h)w.reveals({...q,y:lo},-depth,clay,false)
  }
  const at=(k:number)=>front.on(e(eastPier+bay*k,v))
  pilasters(front,Array.from({length:13},(_,k)=>at(k)),-1.7,.5)
  pilasters(arcs,Array.from({length:5},(_,k)=>arcs.bearing(arcade.first-arcade.tip*k)),-2.9,-.23)
  // Inside face of the piers and the back of the open portico.
  const free=front.on(e(39.05,v))
  front.masonry(.6,front.length,-1.7,ceiling,holes,clay,-depth,BUFF_BLOCK,true)
  front.sheet(free,front.length,ceiling,base,-depth,clay,BUFF_BLOCK,true)
  front.shelf(free,front.length,-depth,-proud-.02,base,taupe,SANDED)
  arcs.masonry(0,arcs.length,-2.9,base,gaps,clay,-depth,BUFF_BLOCK,true)
  arcs.shelf(0,arcs.length,-depth,-proud-.02,base,taupe,SANDED)

  const inner=polar(portico.inner,portico.from)
  const paved:P[]=[e(17,20.3),e(17,18.7),e(17,16.9),e(18.8,16.9),e(18.8,11.7),e(33.1,10.2),e(33.13,9.62),[32.95,-5.9],
    [33.3,-8.1],inner,...Array.from({length:7},(_,i)=>polar(portico.inner,portico.from+(bearing(e(41,20.3))-portico.from)*(i+1)/7)),e(41,20.3)]
  floor(g,paved.reverse(),streetFloor,'#a59e92',CONCRETE)
  const strip=[-2.9,2,9.5,12,14,16,17]
  for(let i=1;i<strip.length;i++){
    const p=(k:number,q:number)=>{const [u,w]=e(k,q);return s.at(u,arcadeLevel(k),w)}
    const [a,b]=[strip[i-1],strip[i]]
    g.quad(p(a,18.7),p(a,21),p(b,21),p(b,18.7),'#a59e92',CONCRETE)
  }
  soffit(g,[e(-2.6,20.3),e(39.1,20.3),corners.eastTip[0],e(33.96,13.42),e(33.96,9.7),e(18.4,11.2),
    e(18.4,16.6),e(17,18.7),e(-.5,18.7),polar(gallery.back,-54.3),polar(34.6,-53.4)],ceiling,'#b9b0a0',SANDED)
  arcadeRooms(g,detail)
}

// Rooms and the glazed lobby behind the arcade.
function arcadeRooms(g:Batch,detail:boolean){
  const s=site(g),room=(a:P,b:P)=>Wall.flat(s,a,b,detail)
  const back=room(e(.5,arcade.back),e(17.27,arcade.back))
  back.sheet(0,back.length,-1.4,ceiling+.02,0,buff)
  for(const [i,q] of [1.555,4.605,7.655,10.705,13.755].entries()){
    const u=q-.5,y=arcadeLevel(q)
    if(i%2===0)door(back,u,y+.01,1.02,2.13,0,detail)
    else back.window({u,w:1.5,panel:y+.9,glass:y+.9,rail:y+2.05,head:y+2.55},buff,.16)
  }
  const link=room(polar(porch.back,-54.1),e(.5,arcade.back))
  link.sheet(0,link.length,-.6,ceiling+.02,0,buff)
  for(const ring of [[[17.27,18.96],[18.85,16.9],[18.85,11.7],[33.1,10.2]],[[31.89,12.42],[27.58,15.57],[24.89,17.76],[22.48,18.87],[32.75,18.87],[32.75,13.55],[31.89,12.42]],
    [...stairCore].reverse().concat([stairCore[3]])] as P[][])
    for(let i=1;i<ring.length;i++){
      const w=room(e(...ring[i-1]),e(...ring[i]))
      w.sheet(0,w.length,-1.3,ceiling+.02,0,buff)
    }
  // Auditorium doors, an exit to the garden court and the stair door.
  const auditorium=room(e(18.85,11.7),e(33.1,10.2))
  for(const u of [2.3,5.2])door(auditorium,u,streetFloor+.01,1.85,2.13,0,detail)
  const west1=room(e(18.85,16.9),e(18.85,11.7))
  door(west1,2.6,streetFloor+.01,1.02,2.13,0,detail)
  const core=room(e(...stairCore[0]),e(...stairCore[3]))
  door(core,1.4,streetFloor+.01,1.02,2.13,0,detail)
  const shut=room(e(...pod[4]),e(33.13,east.inner+.6))
  shut.sheet(0,shut.length,-1.3,ceiling+.02,-.02,buff)
  door(shut,shut.length/2,streetFloor+.01,1.85,2.13,0,detail)
}

export const lobbyDoors=[1.75,3.45]
export function lobbyGlass(g:Batch,film:Batch|undefined){
  const detail=!!film,front=Wall.flat(site(g),e(17.27,18.96),e(22.48,18.87),detail),w=front.length
  const glass=film?Wall.flat(site(film),e(17.27,18.96),e(22.48,18.87),detail):front
  const lo=streetFloor,head=lo+2.2
  glass.sheet(.05,w-.05,lo+.05,ceiling,-.1,film?'#6d8082':'#33464c',film?SMOKED_GLASS:GLASS)
  if(!detail)return
  for(const u of [.04,.9,2.6,4.3,w-.04])front.bar(u-.035,u+.035,lo,ceiling,-.16,-.03,frame,ALUMINUM)
  for(const y of [lo+.02,head,ceiling-.08])front.bar(0,w,y,y+.075,-.16,-.02,frame,ALUMINUM)
  for(const u of lobbyDoors)for(const k of [-1,1]){
    front.bar(u+k*.42-.035,u+k*.42+.035,lo+.06,head,-.13,-.05,frame,ALUMINUM)
    front.s.box(u+k*.12,lo+1.02,0,.03,.4,.05,tube,ALUMINUM)
  }
  // The white panel above the entrance carries the room number.
  front.s.box(2.6,ceiling-.42,.01,1.5,.62,.05,frame,ALUMINUM)
  front.s.box(2.6,ceiling-.42,.035,1.4,.52,.03,'#e2e3df',ALUMINUM)
  for(const [a,b] of [[19.9,17],[21.5,16.2],[24.4,14.6],[27.6,12.5]]){
    const [u,v]=e(a,b)
    front.s.g.cylinder(...site(g).at(u,ceiling-.03,v),.1,.025,'#fff0d4',10,.1,LIGHT)
  }
  for(let k=0;k<9;k++){
    const [u,v]=e(1.555+bay*k*1.15,20.02)
    site(g).post(u,ceiling-.03,v,.085,.025,'#fff0d4',10,.085,LIGHT)
  }
}

// The low auditorium. Its striped walls have no windows and stay concentric
// with the arc of the main block.
function auditorium(g:Batch,detail:boolean){
  const s=site(g),chain=[...hallEast].reverse()
  const walls=chain.slice(1).map((p,i)=>Wall.flat(s,chain[i],p,detail))
  walls.push(Wall.flat(s,chain[chain.length-1],polar(arc.hall,hall.east),detail))
  const round=Wall.bow(s,arc.hall,hall.east,hall.west,detail)
  walls.push(round)
  const w1=polar(hall.shoulder,hall.west),w2=polar(hall.shoulder-.9,hall.notch),w3=polar(arc.park,hall.notch)
  walls.push(Wall.flat(s,polar(arc.hall,hall.west),w1,detail),Wall.flat(s,w1,w2,detail),Wall.flat(s,w2,w3,detail))
  mitre(walls)
  for(const w of walls){
    w.masonry(0,w.length,-6,4.08,[],clay)
    w.course(-6,w===round?-3.75:-3.3,.035,block,[],PLINTH_BLOCK)
    stripes(w,-3.7,3.85,[])
    w.course(3.92,4.05,.02,pale,[],SANDED)
    w.coping(4.07,hallCoping,hallRoof-.12,hallRoof)
  }
  floor(g,hallPlan,hallRoof,'#75605a',ROOF)
  // Three narrow grilles at the north corner are visible only in photo 17.
  for(const u of [1.3,2.1,2.9]){
    const p=round.turn(u)
    p.box(0,2.1,.01,.26,1.7,.05,'#4a4038',LOUVER,1,14)
  }
}

// Two lower garden rows and the tall mouth of the passage through the arc.
export const parkFoot=-4.4
function garden(g:Batch,detail:boolean){
  const s=site(g),r=arc.park+.03
  const park=Wall.bow(s,r,hall.notch,parkArc[0],detail)
  const inner=Wall.flat(s,polar(r,parkArc[0]),w0(west.end,west.inner-.03),detail)
  mitre([park,inner])
  const {from,to}=parkPortal,mouth:Hole={a:park.bearing(to),b:park.bearing(from),y:-5,top:7}
  const us=axes.park.wide.filter(t=>t<hall.west-1&&(t<from-1||t>to+1)).map(t=>park.bearing(t))
  const all=[...lights(us,1.09,rows.ground),...lights(us,1.09,rows.garden)],holes=[...all.map(opening),mouth]
  const low=axes.westInner.wide.map(k=>inner.on(w0(k,west.inner)))
  const wing2=[...lights(low,1.09,rows.ground),...lights(low,1.09,rows.garden)]
  for(const [w,list,h] of [[park,all,holes],[inner,wing2,wing2.map(opening)]] as const){
    w.masonry(0,w.length,parkFoot-.6,3.95,h,clay)
    w.course(parkFoot-.6,-3.95,.035,block,h,PLINTH_BLOCK)
    stripes(w,-3.95,3.9,h)
    w.course(3.9,base,.05,taupe,h,SANDED,0,w.length,-.05)
    for(const l of list)w.window(l,clay)
  }
}

function westStreet(g:Batch,detail:boolean){
  const s=site(g),v=west.outer+proud
  const a=w0(west.end-proud,v),b=w0(meet(westTurn,v,arc.plaza-proud,-1),v)
  const front=Wall.flat(s,a,b,detail)
  const end=Wall.flat(s,w0(west.end-.02,west.inner),w0(west.end-.02,v),detail)
  const r=arc.plaza-proud,left=Wall.bow(s,r,bearing(b),gallery.from,detail)
  const right=Wall.bow(s,r,gallery.to,plazaArc[1]+.05,detail)
  mitre([front,left])
  const list=lights(axes.westOuter.wide.map(k=>front.on(w0(k,v))),1.5,rows.street),h=list.map(opening)
  front.masonry(0,front.length,-.75,3.95,h,clay)
  front.course(-.75,.5,.035,block,h,PLINTH_BLOCK)
  stripes(front,.5,3.9,h)
  cap(front,h)
  for(const l of list)front.window(l,clay)
  const at=Array.from({length:10},(_,k)=>front.on(w0(westPier-bay*k,v)))
  pilasters(front,[...at,front.on(w0(-34.42,v))],-.75,.5)
  // Ground openings of the solid ends beside the plaza galleries.
  const mouth:Hole={a:right.bearing(-57.7),b:right.bearing(-54.7),y:-1,top:2.86}
  for(const [w,holes] of [[left,[]],[right,[mouth]]] as [Wall,Hole[]][]){
    w.masonry(0,w.length,-.75,3.95,holes,clay)
    w.course(-.75,.5,.035,block,holes,PLINTH_BLOCK)
    stripes(w,.5,3.9,holes)
    cap(w,holes)
    for(const q of holes)w.reveals({...q,y:-.75},-depth,clay,false)
  }
  left.cheek(left.length,-.75,base,-3.05,0,clay,BUFF_BLOCK,true)
  right.cheek(0,-.75,base,-.9,0,clay,BUFF_BLOCK,false)
  right.masonry(0,right.length,-.75,ceiling+.2,[mouth],clay,-depth,BUFF_BLOCK,true)

  // Return wall under the west loggia, in plain brick with two sconces.
  end.sheet(0,end.length,parkFoot-.6,3.95,0,buff)
  end.course(3.9,base,.05,taupe,[],SANDED,0,end.length,-.05)
  for(const k of [27.35,28.75]){
    const p=end.turn(end.on(w0(west.end,k)))
    p.post(0,2.36,.02,.2,.14,'#38342f',14,.05,ALUMINUM)
    if(detail)p.post(0,2.34,.02,.16,.02,'#ffe7bd',12,.16,LIGHT)
  }
  door(end,end.on(w0(west.end,25.4)),plaza+.02,1.02,2.13,0,detail)
  // The tapered pale lantern on the corner pier.
  const lamp=front.turn(front.on(w0(-34.42,v))),q=lamp.at,n=(y:number,k:number,d:number)=>[
    q(-k,y,.28),q(k,y,.28),q(k,y,.28+d),q(-k,y,.28+d)]
  const lo=n(2.62,.2,.26),hi=n(3.42,.33,.42)
  for(let i=0;i<4;i++){const j=(i+1)%4;g.quad(lo[j],hi[j],hi[i],lo[i],'#dfe0d8',LIGHT)}
  g.quad(lo[0],lo[1],lo[2],lo[3],'#dfe0d8',LIGHT)
  lamp.box(0,3.45,.49,.72,.05,.46,metal,ALUMINUM)
  if(detail)for(const y of [2.82,3.02,3.22])lamp.box(0,y,.42+(y-2.62)*.1,.46+(y-2.62)*.32,.018,.33+(y-2.62)*.2,frame,ALUMINUM)
}

export function baseStorey(g:Batch,film:Batch|undefined,detail:boolean){
  street(g,detail)
  lobbyGlass(g,film)
  auditorium(g,detail)
  garden(g,detail)
  westStreet(g,detail)
}
