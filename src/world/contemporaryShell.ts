import type {Section} from './construction'
import {ALUMINUM,BOND,COATED_GLASS,LIGHT,MEMBRANE,SANDED} from './mesh'
import {annex,block,exitStair as exit,four,gallery,garden,hung,mainEnd,plaza,roof,sidePath,soffit,three,tower,two,
  well} from './contemporaryPlan'
import {brick,cream,Elevation,glaze,leaves,pierce,plaster,silver,under,white,type Hole} from './contemporaryWall'

// Walls continue below both grades so the site can meet them anywhere.
const footing=plaza-.45,low=garden-.5
export const towerDoor:Hole={a:-20.16,b:-19.11,y:plaza,top:1.66}
export const terraceDoor:Hole={a:-15.4,b:-13.8,y:plaza,top:2.55}
export const roofDoor:Hole={a:-15.34,b:-14,y:four,top:14.9}
export const gardenDoors:Hole={a:-2,b:5.85,y:garden,top:-1.5}
export const ribbon:Hole={a:hung.window[0],b:hung.window[1],y:hung.sill,top:hung.head}
export const slit:Hole={a:9.5,b:10.8,y:-1.35,top:2.2}
export const awnings:Hole[]=[[7.44,8.28],[9.01,9.85],[10.52,11.36]].map(([a,b])=>({a,b,y:9.31,top:10.66}))

function towerWalls(s:Section,film:Section|undefined){
  const {u,v,d,end,rim,roof:deck,wall}=tower,detail=!!film
  const out=new Elevation(s,'garden',d),side=new Elevation(s,'walk',v),nose=new Elevation(s,'entry',u)
  nose.face(v,d,footing,rim,brick,BOND)
  side.face(u,wall,footing,rim,brick,BOND)
  pierce(out,u,gallery.u,footing,rim,[towerDoor])
  leaves(out,towerDoor,.14,1,'#a0553c',detail)
  pierce(out,gallery.u,end,four-gallery.deep,rim-.02,[roofDoor])
  glaze(out,film,roofDoor,{back:1.1,room:1.4,n:1,wall:plaster})
  // The parapet is a thin upstand over a broad brick-backed wall.
  s.lid(u,wall,v,d,deck,'#d9d8d2',MEMBRANE)
  s.block(u,wall,deck,rim+.02,d-.3,d+.02,silver,ALUMINUM)
  s.block(u,wall,deck,rim+.02,v-.02,v+.3,silver,ALUMINUM)
  s.block(u-.02,u+.3,deck,rim+.02,v+.3,d-.3,silver,ALUMINUM)
  s.lid(wall,end,8.15,d-.3,20.15,'#d9d8d2',MEMBRANE)
  s.block(wall,end+.02,20.15,rim,d-.3,d+.02,silver,ALUMINUM)
  new Elevation(s,'south',wall).face(v,8.15,roof,deck,brick,BOND)
  new Elevation(s,'south',wall).face(d-.3,d,20.1,rim,brick,BOND)
  new Elevation(s,'walk',8.15).face(wall,end,roof,20.15,brick,BOND)
}

function gardenWalls(s:Section,film:Section|undefined){
  const e=new Elevation(s,'garden',tower.d),{u,start}=gallery
  const doors:Hole[]=[two,three].map(y=>({a:-14.95,b:-13.95,y,top:y+2.3}))
  pierce(e,u,start,footing,four-gallery.deep,[terraceDoor,...doors],plaster,SANDED)
  for(const h of [terraceDoor,...doors])glaze(e,film,h,{c:plaster,m:SANDED,room:2.4,bars:[h.y+2.1]})
  e.face(start,hung.u,low,two-gallery.deep,plaster,SANDED)
  pierce(e,hung.u,annex.u,low,hung.low+.02,[gardenDoors],plaster,SANDED)
  e.face(hung.end,annex.u,hung.low,two-gallery.deep,plaster,SANDED)
  glaze(e,film,gardenDoors,{c:plaster,m:SANDED,n:7,room:6,bars:[garden+2.35]})
  if(!film)return
  // The last pair of garden lights opens from the lawn.
  const w=(gardenDoors.b-gardenDoors.a)/7
  for(const k of [5,6]){
    const q=gardenDoors.a+w*(k===5?5.9:6.1)
    e.block(q-.018,q+.018,garden+.75,garden+1.75,.0,.036,silver,ALUMINUM)
  }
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
  glaze(face,film,ribbon,{n:12,room:0,back:.16})
  if(!film)return
  const [a,b]=[u+.15,end-.15]
  s.lid(a,b,back+.2,v-.18,y+.3,'#8a8175',SANDED)
  under(s,a,b,back+.2,v-.18,top-.25,'#ece8dd')
  new Elevation(s,'garden',back+.2).face(a,b,y+.3,top-.25,white)
  pierce(new Elevation(s,'south',a),back+.2,v-.18,y+.3,top-.25,[{...slit,y:y+.3}],white,0)
  for(const q of [-.6,4.9])new Elevation(s,'south',q).face(back+.2,v-.18,y+.3,top-.25,white)
  for(const q of [-.72,4.78,10.6])new Elevation(s,'entry',q).face(back+.2,v-.18,y+.3,top-.25,white)
  for(let q=-3.8;q<10;q+=2.2)s.box(q,top-.262,12.2,1.2,.02,.22,'#fff6de',LIGHT)
}

// Awning sashes on the block hang out at the bottom in every photograph.
function awning(e:Elevation,film:Section|undefined,h:Hole){
  glaze(e,film,h,{room:1.6,back:.18,wall:'#8d8a80'})
  const [l,r]=e.span(h.a,h.b),t=e.s,p=t.at,g=t.g,reach=.52
  const c='#eceae3',high=h.top-.02,down=h.y+.1
  const q=(x:number,k:number,d=0)=>p(x,high+(down-high)*k,.03+reach*k+d)
  if(!film){
    g.quad(q(r,1),q(r,0),q(l,0),q(l,1),'#7e959b')
    g.quad(q(l,1),q(l,0),q(r,0),q(r,1),'#7e959b')
    return
  }
  const pipe=(x:number,k:number,x2:number,k2:number)=>g.rod(q(x,k),q(x2,k2),.034,c,4)
  pipe(l+.03,0,l+.03,1);pipe(r-.03,0,r-.03,1);pipe(l,.02,r,.02);pipe(l,.98,r,.98)
  const pane=film.turn(0,e.plane)
  const at=(x:number,k:number)=>pane.at(x,high+(down-high)*k,.03+reach*k)
  film.g.quad(at(r-.05,.97),at(r-.05,.03),at(l+.05,.03),at(l+.05,.97),'#9db4b8',COATED_GLASS)
  for(const x of [l+.05,r-.05])g.rod(p(x,h.y+.12,-.05),q(x,.8),.012,silver,4)
}

export const ledges={garden:[14.35,block.d-.3],end:[24.3,block.end-.3],near:[block.u+.3,6.9],walk:[-2.7,-1.7]}
function southBlock(s:Section,film:Section|undefined){
  const {u,end,v,d,low:y,rim}=block,t=.3,{floor,ledge}=well
  const face=new Elevation(s,'garden',d)
  pierce(face,u,end,y,rim,awnings)
  for(const h of awnings)awning(face,film,h)
  new Elevation(s,'south',end).face(v,d,y,rim,brick,BOND)
  new Elevation(s,'entry',u).face(tower.d,d,y,rim,brick,BOND)
  new Elevation(s,'walk',v).face(mainEnd,end,sidePath-.7,rim,brick,BOND)
  under(s,u,end,gallery.room,d,y,cream,SANDED)
  // White coping, then the inside of the parapet and its raised ledges.
  s.block(u-.02,end+.02,rim-.06,rim+.02,d-t,d+.02,silver,ALUMINUM)
  s.block(u-.02,end+.02,rim-.06,rim+.02,v-.02,v+t,silver,ALUMINUM)
  s.block(end-t,end+.02,rim-.06,rim+.02,v+t,d-t,silver,ALUMINUM)
  s.block(u-.02,u+t,rim-.06,rim+.02,v+t,d-t,silver,ALUMINUM)
  const c='#dedcd4',{garden:g,end:e,near:n,walk:w}=ledges
  s.lid(n[1],e[0],w[1],g[0],floor,'#c9c6bd',MEMBRANE)
  s.lid(u+t,e[1],g[0],g[1],ledge,c,MEMBRANE)
  s.lid(e[0],e[1],well.v,g[0],ledge,c,MEMBRANE)
  s.lid(u+t,n[1],v+t,g[0],ledge,c,MEMBRANE)
  s.lid(n[1],well.u,v+t,w[1],ledge+.05,c,MEMBRANE)
  new Elevation(s,'walk',g[0]).face(n[1],e[0],floor,ledge,c)
  new Elevation(s,'entry',e[0]).face(well.v,g[0],floor,ledge,c)
  new Elevation(s,'south',n[1]).face(w[1],g[0],floor,ledge,c)
  new Elevation(s,'garden',w[1]).face(n[1],well.u,floor,ledge+.05,c)
  new Elevation(s,'walk',g[1]).face(u+t,e[1],ledge,rim-.06,c)
  new Elevation(s,'south',u+t).face(v+t,g[1],ledge,rim-.06,c)
  new Elevation(s,'entry',e[1]).face(v+t,g[1],ledge,rim-.06,c)
  new Elevation(s,'garden',v+t).face(u+t,e[1],ledge,rim-.06,c)
  // The main membrane drains towards the garden.
  const slope=(q:number)=>16.34-(q+3.3)*.4/10.8,p=s.at
  s.g.quad(p(well.u,slope(v+t),v+t),p(well.u,slope(well.v),well.v),p(e[1],slope(well.v),well.v),p(e[1],slope(v+t),v+t),
    '#e4e3de',MEMBRANE,e[1]-well.u,well.v-v)
  new Elevation(s,'garden',well.v).face(well.u,e[1],floor,slope(well.v),c)
  const near=new Elevation(s,'entry',well.u),q=near.at
  near.s.g.quad(q(well.v,floor,0),q(well.v,slope(well.v),0),q(v+t,slope(v+t),0),q(v+t,floor,0),c)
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
  s.block(3.62,exit.u+.03,13.45,13.5,-21.28,-17.47,silver,ALUMINUM)
  const {u,end:out,v,d,top}=annex
  new Elevation(s,'walk',v).face(u,out,low2,top,brick,BOND)
  new Elevation(s,'south',out).face(v,d,low,top,brick,BOND)
  new Elevation(s,'garden',d).face(u,out,low,top,brick,BOND)
  s.lid(u,out-.2,v+.2,d-.2,top-.12,'#dcdad3',MEMBRANE)
  s.block(u,out+.02,top-.14,top,v-.02,v+.2,silver,ALUMINUM)
  s.block(u,out+.02,top-.14,top,d-.2,d+.02,silver,ALUMINUM)
  s.block(out-.2,out+.02,top-.14,top,v+.2,d-.2,silver,ALUMINUM)
}

export function contemporaryShell(s:Section,film?:Section){
  towerWalls(s,film)
  gardenWalls(s,film)
  hungBox(s,film)
  southBlock(s,film)
  walkSide(s,film)
}
