import type {Section} from './construction'
import {ALUMINUM,BOND,COATED_GLASS,GLASS,LIGHT,MEMBRANE,SANDED} from './mesh'
import {annex,balcony,block,exitStair as exit,four,gallery,garden,hung,mainEnd,plaza,roof,sidePath,soffit,three,tower,two,
  well} from './contemporaryPlan'
import {brick,chamber,cream,Elevation,glaze,leaves,pierce,plaster,reveal,silver,under,upstand,white,type Hole} from './contemporaryWall'

// Walls continue below both grades so the site can meet them anywhere.
const footing=plaza-.45,low=garden-.5,lamp=2.2
export const towerDoor:Hole={a:-20.16,b:-19.11,y:plaza,top:1.66}
export const serviceDoor:Hole={a:-17.2,b:-16,y:plaza,top:1.62}
export const terraceDoor:Hole={a:-15.4,b:-13.85,y:plaza,top:3.06}
export const roofDoor:Hole={a:-15.34,b:-14,y:four,top:14.9}
export const gardenDoors:Hole={a:-2,b:5.85,y:garden,top:-1.5}
export const ribbon:Hole={a:hung.window[0],b:hung.window[1],y:hung.sill,top:hung.head}
export const slit:Hole={a:9.5,b:10.8,y:-1.35,top:2.2}
export const casements:Hole[]=[[7.44,8.28],[9.01,9.85],[10.52,11.36]].map(([a,b])=>({a,b,y:9.31,top:10.66}))

function towerWalls(s:Section,film:Section|undefined){
  const {u,v,d,end,rim,roof:deck,wall}=tower,detail=!!film
  const out=new Elevation(s,'garden',d),side=new Elevation(s,'walk',v),nose=new Elevation(s,'entry',u)
  nose.face(v,d,footing,rim,brick,BOND)
  side.face(u,wall,footing,rim,brick,BOND)
  side.face(wall,balcony.back,footing,soffit,brick,BOND)
  pierce(out,u,gallery.u,footing,rim,[towerDoor,serviceDoor])
  leaves(out,towerDoor,.1,1,'#b9744a',detail)
  leaves(out,serviceDoor,.3,1,'#77736c',detail)
  if(detail)for(const q of [-21.05,-18.35]){
    out.block(q-.13,q+.13,lamp,lamp+.17,0,.2,'#4b4946',ALUMINUM)
    out.block(q-.1,q+.1,lamp-.012,lamp,.03,.18,'#ffe2b0',LIGHT)
  }
  pierce(out,gallery.u,end,four-gallery.deep,rim,[roofDoor])
  glaze(out,film,roofDoor,{back:1.1,room:1.4,n:1,wall:plaster})
  // Brick runs to the very top. The coping only shows from above.
  s.lid(u+.3,wall-.3,v+.3,d-.3,deck,'#e4e3de',MEMBRANE)
  upstand(s,[u,wall],[v,d],.3,deck,rim)
  s.lid(wall,end,8.15,d-.3,20.15,'#e4e3de',MEMBRANE)
  s.lid(wall,end,d-.3,d,rim,'#d8d7d1')
  new Elevation(s,'walk',d-.3).face(wall,end,20.15,rim,'#d8d7d1')
  new Elevation(s,'south',wall).face(v+.3,8.15,20.1,rim,brick,BOND)
  new Elevation(s,'south',wall).face(8.15,d-.3,20.15,rim,brick,BOND)
  new Elevation(s,'walk',8.15).face(wall,end,roof,20.15,brick,BOND)
}

function gardenWalls(s:Section,film:Section|undefined){
  const e=new Elevation(s,'garden',tower.d),{u,start}=gallery
  const doors:Hole[]=[two,three].map(y=>({a:-14.95,b:-13.95,y,top:y+2.3}))
  pierce(e,u,start,footing,four-gallery.deep,[terraceDoor,...doors],plaster,SANDED)
  for(const h of doors)glaze(e,film,h,{c:plaster,m:SANDED,room:2.4,bars:[h.y+2.1]})
  glaze(e,film,terraceDoor,{c:plaster,m:SANDED,room:2.4,cuts:[-14.6],bars:[1.62]})
  new Elevation(s,'entry',annex.u).face(tower.d,annex.d,low,two-gallery.deep,plaster,SANDED)
  e.face(start,hung.u,low,two-gallery.deep,plaster,SANDED)
  pierce(e,hung.u,annex.u,low,hung.low+.02,[gardenDoors],plaster,SANDED)
  e.face(hung.end,annex.u,hung.low,two-gallery.deep,plaster,SANDED)
  glaze(e,film,gardenDoors,{c:plaster,m:SANDED,cuts:[-.4,.92,2.17,3.42,4.64],room:6,bars:[garden+1.05,garden+2.25]})
  if(!film)return
  // The last pair of garden lights opens from the lawn.
  for(const q of [4.52,4.76])e.block(q-.018,q+.018,garden+.75,garden+1.75,-.05,-.014,silver,ALUMINUM)
}

// Brick box hung beneath the second-floor gallery, with one long window.
function hungBox(s:Section,film:Section|undefined){
  const {u,end,v,low:y}=hung,top=two-gallery.deep,back=tower.d
  const face=new Elevation(s,'garden',v),west=new Elevation(s,'entry',u)
  pierce(face,u,end,y,top,[ribbon])
  pierce(west,back,v,y,top,[slit])
  new Elevation(s,'south',end).face(back,v,y,top,brick,BOND)
  under(s,u,end,back,v,y,'#cfc6b5',SANDED)
  glaze(west,film,slit,{room:0,bars:[.2]})
  glaze(face,film,ribbon,{cuts:[-2.6,-1.2,.7,2,3.9,5.2,7.1,8.4],room:0,back:.16})
  if(!film)return
  const [a,b]=[u+.15,end-.15]
  s.lid(a,b,back+.2,v-.18,y+.3,'#8a8175',SANDED)
  under(s,a,b,back+.2,v-.18,top-.25,'#ece8dd')
  new Elevation(s,'garden',back+.2).face(a,b,y+.3,top-.25,white)
  pierce(new Elevation(s,'south',a),back+.2,v-.18,y+.3,top-.25,[{...slit,y:y+.3}],white,0)
  for(const q of [.7,5.2])s.block(q-.06,q+.06,y+.3,top-.25,back+.2,v-.2,white)
  new Elevation(s,'entry',b).face(back+.2,v-.18,y+.3,top-.25,white)
  for(let q=-3.8;q<10;q+=2.2)s.box(q,top-.262,12.2,1.2,.02,.22,'#fff6de',LIGHT)
}

// Three white casements on the block hang at the garden end of each opening
// and stand about fifty degrees open.
function casement(e:Elevation,film:Section|undefined,h:Hole){
  const angle=-.87,c='#eceae3',w=h.b-h.a-.05,t=e.s.turn(h.b-.03,.05,angle)
  reveal(e,h,0,-.18)
  e.block(h.a-.03,h.b+.02,h.y-.05,h.y,0,.08,c)
  if(!film){
    e.face(h.a,h.b,h.y,h.top,'#46545b',GLASS,-.18)
    t.block(-w,0,h.y+.02,h.top,-.02,.02,'#8fa2a6')
    return
  }
  for(const q of [-w+.03,-.03])t.box(q,(h.y+h.top)/2,0,.06,h.top-h.y,.05,c)
  for(const y of [h.y+.03,h.top-.03])t.box(-w/2,y,0,w-.12,.06,.05,c)
  new Elevation(film,'garden',e.plane).s.turn(h.b-.03,.05,angle).face(-w+.06,-.06,h.y+.06,h.top-.06,0,'#9db4b8',COATED_GLASS)
  e.s.pipe([h.b-.3,h.y+.06,-.02],[h.b-.42,h.y+.06,.36],.012,silver,4)
}

export const ledges={garden:[14.35,block.d-.3],end:[24.3,block.end-.3],near:[block.u+.3,6.9],walk:[-2.4,-1.7]}
function southBlock(s:Section,film:Section|undefined){
  const {u,end,v,d,low:y,rim}=block,t=.3,{floor,ledge}=well
  const face=new Elevation(s,'garden',d)
  pierce(face,u,end,y,rim,casements)
  for(const h of casements)casement(face,film,h)
  if(film)chamber(face,6.9,12,9.31,10.95,-.18,1.6,'#a9a599')
  new Elevation(s,'south',end).face(v,d,y,rim,brick,BOND)
  new Elevation(s,'entry',u).face(tower.d,d,y,rim,brick,BOND)
  new Elevation(s,'walk',v).face(mainEnd,end,sidePath-.7,rim,brick,BOND)
  under(s,u,end,gallery.room,d,y,cream,SANDED)
  // Inside the parapet a raised ledge runs around the plant well.
  upstand(s,[u,end],[v,d],t,ledge,rim)
  const c='#dedcd4',{garden:g,end:e,near:n,walk:w}=ledges
  s.lid(n[1],e[0],w[1],g[0],floor,'#c9c6bd',MEMBRANE)
  s.lid(u+t,e[1],g[0],g[1],ledge,c,MEMBRANE)
  s.lid(e[0],e[1],well.v,g[0],ledge,c,MEMBRANE)
  s.lid(u+t,n[1],v+t,g[0],ledge,c,MEMBRANE)
  s.lid(n[1],well.u,v+t,w[0],16.28,c,MEMBRANE)
  s.lid(n[1],well.u,w[0],w[1],15.9,c,MEMBRANE)
  new Elevation(s,'garden',w[0]).face(n[1],well.u,15.9,16.28,c)
  new Elevation(s,'walk',g[0]).face(n[1],e[0],floor,ledge,c)
  new Elevation(s,'entry',e[0]).face(well.v,g[0],floor,ledge,c)
  new Elevation(s,'south',n[1]).face(w[1],g[0],floor,ledge,c)
  new Elevation(s,'garden',w[1]).face(n[1],well.u,floor,15.9,c)
  // The main membrane drains towards the garden.
  const slope=(q:number)=>16.34-(q+3.3)*.4/10.8,p=s.at
  const inner=well.u+.35,edge=well.v-.35,lip=.2,high=16.3
  s.g.quad(p(inner,slope(v+t),v+t),p(inner,slope(edge),edge),p(e[1],slope(edge),edge),p(e[1],slope(v+t),v+t),
    '#e4e3de',MEMBRANE,e[1]-inner,edge-v)
  // A low curb separates this roof from the two arms of the plant well.
  s.g.quad(p(well.u,slope(v+t)+lip,v+t),p(well.u,slope(well.v)+lip,well.v),p(inner,slope(well.v)+lip,well.v),p(inner,slope(v+t)+lip,v+t),c)
  s.lid(inner,e[1],edge,well.v,high,c)
  new Elevation(s,'garden',well.v).face(well.u,e[1],floor,high,c)
  new Elevation(s,'walk',edge).face(inner,e[1],slope(edge),high,c)
  for(const [side,q,down] of [['entry',well.u,floor],['south',inner,0]] as const){
    const at=new Elevation(s,side,q).at,lo=(v:number)=>down||slope(v)
    const m=[at(v+t,lo(v+t),0),at(v+t,slope(v+t)+lip,0),at(well.v,slope(well.v)+lip,0),at(well.v,lo(well.v),0)] as const
    if(side==='entry')s.g.quad(m[3],m[2],m[1],m[0],c)
    else s.g.quad(m[0],m[1],m[2],m[3],c)
  }
}

// Plain walls beside 722, the stair and the annex have no published view.
function walkSide(s:Section,film:Section|undefined){
  const end=new Elevation(s,'south',mainEnd),low2=sidePath-.7
  end.face(exit.back,block.v,low2,soffit,brick,BOND)
  const land=new Elevation(s,'walk',exit.back)
  const doors:Hole[]=[plaza,two,three,four].map(y=>({a:5.55,b:6.5,y,top:y+2.15}))
  pierce(land,exit.u,mainEnd,low2,soffit,doors)
  for(const h of doors)leaves(land,h,.1,1,'#7c8286',!!film)
  const wall=new Elevation(s,'south',exit.u)
  wall.face(-17.5,exit.back,low2,soffit,brick,BOND)
  // A free-standing brick end wall hides the first flights from the plaza.
  s.block(3.65,exit.u,low2,13.45,-21.25,-17.5,brick,BOND)
  const {u,end:out,v,d,top}=annex
  new Elevation(s,'walk',v).face(u,out,low2,top,brick,BOND)
  new Elevation(s,'south',out).face(v,d,low,top,brick,BOND)
  new Elevation(s,'garden',d).face(u,out,low,top,brick,BOND)
  s.lid(u+.2,out-.2,v+.2,d-.2,top-.12,'#dcdad3',MEMBRANE)
  upstand(s,[u,out],[v,d],.2,top-.12,top)
}

export function contemporaryShell(s:Section,film?:Section){
  towerWalls(s,film)
  gardenWalls(s,film)
  hungBox(s,film)
  southBlock(s,film)
  walkSide(s,film)
}
