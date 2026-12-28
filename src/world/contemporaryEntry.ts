import type {Inscriptions} from './craft'
import type {Section} from './construction'
import {ALUMINUM,BOND,COATED_GLASS,GLASS,LIGHT,SANDED,WOOD} from './mesh'
import {balcony,box,canopy,four,front,lobbyStart,plaza,posts,postU,sidePath,sideWall,soffit,three,title,tower,
  two} from './contemporaryPlan'
import {black,brick,chamber,cream,Elevation,glaze,guard,pierce,red,silver,steel,under,type Hole} from './contemporaryWall'
import {standingLetters} from './contemporaryLetters'

export const sill=plaza+.04
export const lobby={a:-11.6,b:-1.65,back:-18.7,ceiling:3.02}
export const passage={a:-.98,b:tower.v,end:-8.4,ceiling:2.55}
// Two pairs of glass doors, in building v, seen from the plaza.
export const doors:[number,number][]=[[-8.25,-6.35],[-5.4,-3.5]]
export const sideWindows:Hole[]=[0,1,2,3,4].map(k=>({a:-19.975+1.66*k,b:-19.025+1.66*k,y:.5,top:2.3}))

const fall=(u:number)=>canopy.lip-(u-canopy.u)*(canopy.lip-canopy.back)/(front-canopy.u)

function redCanopy(s:Section,detail:boolean){
  const {u,v,end,lip,top,crown,back}=canopy,p=s.at,g=s.g,paint=red,lower='#8f2528'
  new Elevation(s,'entry',u).face(v,end,lip,top,paint)
  new Elevation(s,'walk',v).face(u,box.back,lip,top,paint)
  new Elevation(s,'south',box.back).face(v,sideWall,lip,top,paint)
  // The upper sheet rises to the glass and the lower one falls to the doors.
  g.quad(p(u,top,v),p(u,top,end),p(box.u,crown,end),p(box.u,crown,box.v),paint)
  g.quad(p(u,top,v),p(box.u,crown,box.v),p(box.back,crown,box.v),p(box.back,top,v),paint)
  g.quad(p(u,lip,sideWall),p(front,back,sideWall),p(front,back,end),p(u,lip,end),lower)
  under(s,u,box.back,v,sideWall,lip,lower)
  g.tri(p(u,lip,sideWall),p(front,lip,sideWall),p(front,back,sideWall),lower)
  // Tapered end beside the tower, and the short return behind it.
  g.quad(p(box.u,fall(box.u),end),p(box.u,crown,end),p(u,top,end),p(u,lip,end),paint)
  g.quad(p(front,back,end),p(front,crown,end),p(box.u,crown,end),p(box.u,fall(box.u),end),paint)
  s.lid(box.u,front,box.end,end,crown,paint)
  for(const q of posts)s.post(postU,plaza-.1,q,.07,fall(postU)-plaza+.12,black,detail?14:8)
  s.block(title.u-.03,title.u+.03,top,title.y,title.a-.32,title.b+.24,black,ALUMINUM)
  if(!detail)return
  for(const q of posts)s.post(postU,plaza-.05,q,.12,.07,black,14)
  for(let q=-19;q<-1;q+=2.4)for(const r of [-25,-23.3])s.box(r,fall(r)-.006,q,.16,.02,.16,'#fff0d2',LIGHT)
  // Folded joints between the painted sheets.
  for(let q=-18.35;q<-1;q+=2.4)new Elevation(s,'entry',u).face(q-.006,q+.006,lip,top,'#6d1c20',0,.003)
  for(let q=-24;q<3.4;q+=2.4)new Elevation(s,'walk',v).face(q-.006,q+.006,lip,top,'#6d1c20',0,.003)
  standingLetters(s.turn(title.u,0,Math.PI/2),title.words,title.y,title.h)
}

function groundWalls(s:Section,film:Section|undefined){
  const face=new Elevation(s,'entry',front),side=new Elevation(s,'walk',sideWall),low=plaza-.45
  face.face(sideWall,lobbyStart,low,canopy.back+.02,brick,BOND)
  s.block(front+.12,front+.2,low,canopy.back+.02,lobbyStart-.02,lobby.a,black,ALUMINUM)
  s.block(front,front+.121,low,canopy.back+.02,lobby.a-.06,lobby.a,black,ALUMINUM)
  new Elevation(s,'garden',lobbyStart).face(front,front+.12,low,canopy.back+.02,brick,BOND)
  s.block(front,front+.08,low,canopy.back+.02,lobby.b,passage.a,black,ALUMINUM)
  face.face(lobby.a,lobby.b,low,sill,'#8d877c',SANDED)
  face.face(passage.a,passage.b,low,sill,'#8d877c',SANDED)
  pierce(side,front,box.back,sidePath-.7,canopy.lip,sideWindows)
  for(const h of sideWindows)glaze(side,film,h,{room:0,back:.16,bars:[1.75]})
  if(film){
    chamber(side,-20.7,-12,.5,2.5,-.16,1.7,'#cfc7b6')
    return
  }
  face.face(lobby.a,lobby.b,sill,canopy.back+.02,'#7a3b38',GLASS,-.03,4)
  face.face(passage.a,passage.b,sill,canopy.back+.02,'#8e6a60',GLASS,-.03,2)
}

// Frameless storefront: butt-jointed panes, patch rails and long pulls.
function storefront(s:Section,film:Section,text?:Inscriptions){
  const face=new Elevation(s,'entry',front),glass=new Elevation(film,'entry',front),top=canopy.back+.02
  const cuts=[lobby.a,-9.95,...doors.flat(),lobby.b]
  for(let i=1;i<cuts.length;i++){
    const [a,b]=[cuts[i-1],cuts[i]]
    glass.face(a+.006,b-.006,sill+.01,top,'#b9c6c0',COATED_GLASS,-.03)
    face.block(a,b,sill,sill+.035,-.06,0,steel,ALUMINUM)
  }
  glass.face(passage.a+.01,passage.b-.01,sill+.01,top,'#b9c6c0',COATED_GLASS,-.03)
  face.block(passage.a,passage.b,sill,sill+.035,-.06,0,steel,ALUMINUM)
  s.block(front-.28,front+.04,plaza-.02,sill,lobby.a,lobby.b,'#8b8a85',ALUMINUM)
  for(const [a,b] of doors){
    const m=(a+b)/2
    for(const [l,r,q] of [[a,m-.006,m-.1],[m+.006,b,m+.1]]){
      face.block(l+.01,r-.01,top-.08,top,-.055,-.005,steel,ALUMINUM)
      face.block(l+.01,r-.01,sill+.035,sill+.12,-.055,-.005,steel,ALUMINUM)
      // Tall outside pulls with a panic rail across the inner face.
      s.pipe([front-.07,sill+.25,q],[front-.07,top-.16,q],.016,silver,8)
      for(const y of [sill+.55,top-.4])s.pipe([front-.07,y,q],[front+.03,y,q],.009,silver,5)
      s.pipe([front+.1,sill+1.02,l+.12],[front+.1,sill+1.02,r-.12],.016,silver,8)
    }
  }
  if(!text)return
  for(const q of [-10.8,-9.1,-7.3,-4.45,-2.6,.2]){
    text.put(face.at(q,1.22,-.02),face.s.grid.angle,'uciArts',.5,.16,'#f0ece4')
  }
}

function interiors(s:Section,text?:Inscriptions){
  const {a,b,back,ceiling}=lobby,edge=front+.04
  const wall=new Elevation(s,'entry',back),floor='#6e6b66'
  s.lid(edge,back,a,b,sill,floor,SANDED)
  under(s,edge,back,a,b,ceiling,'#1f2022')
  wall.face(a,b,sill,ceiling,'#b32a26')
  // Theatre doors stand at the shaded end of the red room.
  new Elevation(s,'garden',a).face(edge,back,sill,ceiling,'#6a3d2c',WOOD)
  const end=new Elevation(s,'garden',a)
  end.block(-20.9,-19.1,sill,sill+2.2,0,.03,'#2b2a2b',ALUMINUM)
  end.block(-20.005,-19.995,sill,sill+2.2,.03,.036,black)
  text?.put(end.at(-20,sill+2.45,.02),end.s.grid.angle,'THEATER',1.05,.2,'#f2eee3')
  new Elevation(s,'walk',b).face(edge,back,sill,ceiling,'#a92a27')
  for(let q=a+.75;q<b;q+=1.25){
    s.box(-19.9,ceiling-.03,q,.24,.05,.24,'#ffe3bd',LIGHT)
    s.box(back-.16,ceiling-.05,q,.1,.09,.1,'#ffc79a',LIGHT)
  }
  for(const q of [-9.9,-7.2,-4.3])s.block(-19.35,-18.85,sill+.02,sill+.45,q-1.05,q+1.05,'#252628',SANDED)
  s.block(-20.7,-20,sill,sill+1.02,-11.3,-9.7,'#303133',SANDED)

  // The gallery passage reads red first, then white, below a light ceiling.
  const {a:l,b:r,end:far,ceiling:top}=passage
  const near=new Elevation(s,'garden',l),brickSide=new Elevation(s,'walk',r)
  s.lid(edge,far,l,r,sill,'#aaa69d',SANDED)
  under(s,edge,far,l,r,top,'#fbf7ec',LIGHT)
  near.face(edge,-15.4,sill,top,'#b32a26');near.face(-15.4,far,sill,top,'#ebe9e2')
  brickSide.face(balcony.back,-16.6,sill,top,brick,BOND);brickSide.face(-16.6,far,sill,top,'#ebe9e2')
  new Elevation(s,'entry',far).face(l,r,sill,top,'#b7302a')
  text?.put(near.at(-17,1.45,.02),near.s.grid.angle,'GALLERY',1.4,.24,'#f5f1e7')
}

// Stacked balconies tie the glass box to the tower. Broad cream upstands
// hide the slabs, and each opening keeps its own guard and lit ceiling.
function balconies(s:Section,film:Section|undefined){
  const {u,back}=balcony,a=box.end,b=tower.v,detail=!!film,end=new Elevation(s,'entry',back)
  s.block(u+.18,back,passage.ceiling+.02,two,a,b,cream,SANDED)
  s.block(u,u+.18,2.25,two+.09,a,b,cream,SANDED)
  for(const y of [three,four]){
    s.block(u+.18,back,y-1.15,y,a,b,cream,SANDED)
    s.block(u,u+.18,y-1.17,y+.08,a,b,cream,SANDED)
  }
  for(const y of [two,three,four]){
    const top=y===four?soffit:y+(three-two)-1.15,h={a:-.28,b:.82,y:y+.01,top:y+2.2}
    pierce(end,a,b,y,top,[h],cream,SANDED)
    glaze(end,film,h,{c:cream,m:SANDED,back:.1,room:2.6,bars:[y+1.02]})
    if(y!==four)new Elevation(s,'garden',a).face(u,back,y,top,cream,SANDED)
    guard(s,[u+.09,a+.06],[u+.09,b-.05],y+.08,detail,y+.08,.99)
    if(detail)for(const q of [-21.2,-19])s.box(q,top-.012,.26,.17,.02,.17,'#fff2d4',LIGHT)
  }
}

export function contemporaryEntry(s:Section,film?:Section,text?:Inscriptions){
  redCanopy(s,!!film)
  groundWalls(s,film)
  balconies(s,film)
  if(!film)return
  interiors(s,text)
  storefront(s,film,text)
}
