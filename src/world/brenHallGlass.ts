import type { Section } from './construction'
import { ALUMINUM, CONCRETE, FORMED, GLASS, LIGHT, TILES } from './mesh'
import type { Inscriptions } from './craft'
import { lobbyStair } from './brenHallStairs'
import { courtFace, doorHead, eastMullions, floors, narrowRails, northMullions, stairEast, stairNorth, stairTop, wideRails, wingFace } from './brenHallPlan'

const frame='#454d54',post='#3f464d',silver='#a3a8a8',inner='#b98d70',white='#e9ebe3'
const foot=11.6,grade=11.521

// Paving and a low kerb close the strip between the glass and the walks,
// which were laid out for the wider stair of the older survey.
function apron(s:Section){
  s.block(wingFace-.12,10.67,11.2,grade-.006,-4.725,courtFace+.05,'#ad7765',TILES)
  const [,left,right]=northMullions,kerb='#d5cbb9'
  s.block(wingFace-.02,right,grade-.02,foot-.03,stairNorth-.17,stairNorth+.1,kerb,CONCRETE)
  s.block(left,stairEast+.17,grade-.02,foot-.03,stairNorth-.17,stairNorth+.1,kerb,CONCRETE)
  s.block(stairEast-.1,stairEast+.17,grade-.02,foot-.03,stairNorth+.1,courtFace,kerb,CONCRETE)
  s.block(right,left,grade-.02,grade+.012,stairNorth-.12,stairNorth+.12,'#8f918d',ALUMINUM)
}

// Lobbies open off the stair at each floor, behind the wing wall.
function lobbies(s:Section){
  const wall=s.turn(wingFace-.06,courtFace,-Math.PI/2),w=courtFace-stairNorth
  for(let j=0;j<floors.length;j++){
    const y=floors[j],top=j<5?floors[j+1]:36.37
    wall.block(0,w,y+2.75,top-.24,-.2,0,inner,FORMED)
    wall.block(-.02,w,top-.24,top,-2.3,.02,'#a59f93',CONCRETE)
    wall.face(0,w,y,top-.2,-2.3,'#c8b9a2')
    wall.lid(0,w,-2.3,0,j?y+.004:grade,'#9b9184',CONCRETE)
    for(const [a,b] of [[-.06,0],[w,w+.06]])wall.block(a,b,y,top-.2,-2.3,-.01,'#b9a48c')
    for(const u of [1.1,3.3])wall.box(u,y+2.7,-1.15,.95,.05,.22,'#fff1d4',LIGHT)
  }
  wall.block(0,w,36.37,stairTop,-.2,.065,inner,FORMED)
  // The court wing returns behind the glass on the south side.
  s.turn(stairEast,courtFace+.02,Math.PI).face(0,stairEast-wingFace+.06,grade,stairTop,0,inner,FORMED)
}

function doors(s:Section,film:Section){
  const [,left,right]=northMullions
  // Leaves are drawn from the east jamb, seen from the entrance walk.
  const w=s.turn(left,stairNorth,Math.PI),clear=film.turn(left,stairNorth,Math.PI)
  const width=left-right,leaf=(width-.2)/2
  w.box(width/2,doorHead-.06,.02,width,.12,.17,frame,ALUMINUM)
  for(const u of [.06,width-.06])w.box(u,(grade+doorHead)/2,.02,.1,doorHead-grade,.17,silver,ALUMINUM)
  for(const [k,a] of [.11,.12+leaf-.01].entries()){
    const b=a+leaf-.02
    for(const u of [a+.045,b-.045])w.box(u,(grade+doorHead)/2-.05,.03,.09,doorHead-grade-.14,.055,'#596067',ALUMINUM)
    for(const [y,h] of [[grade+.13,.23],[12.55,.06],[doorHead-.19,.13]])w.box((a+b)/2,y,.03,b-a,h,.055,'#596067',ALUMINUM)
    clear.face(a+.09,b-.09,grade+.24,doorHead-.25,.03,'#698091',GLASS)
    const pull=k?a+.13:b-.13
    w.box(pull,12.56,.14,.032,.62,.032,'#c9ccc6',ALUMINUM)
    for(const y of [12.3,12.82])w.box(pull,y,.09,.028,.028,.12,'#c9ccc6',ALUMINUM)
  }
}

export function lantern(s:Section,film:Section,text:Inscriptions){
  apron(s)
  lobbies(s)
  lobbyStair(s,true)
  const north=stairEast-wingFace,east=courtFace-stairNorth,h=stairTop-foot,m=(stairTop+foot)/2
  // Square corner post, with the white structural column just inside it.
  s.box(stairEast-.105,(grade+stairTop)/2,stairNorth+.105,.25,stairTop-grade,.25,post,ALUMINUM)
  s.box(stairEast-.105,(grade+stairTop)/2,stairNorth-.03,.075,stairTop-grade,.02,'#565e66',ALUMINUM)
  s.box(10.08,(grade+stairTop)/2,-3.62,.3,stairTop-grade,.3,white)
  for(const [x,z,angle,w,at,cut] of [
    [stairEast,stairNorth,Math.PI,north,northMullions.map(u=>stairEast-u),stairEast-northMullions[1]],
    [stairEast,courtFace,-Math.PI/2,east,eastMullions.map(v=>courtFace-v),courtFace-eastMullions[1]],
  ] as [number,number,number,number,number[],number][]){
    const wall=s.turn(x,z,angle),skin=film.turn(x,z,angle),front=angle===Math.PI
    // The entrance leaves open below their transom, clear of the film.
    const [a,b]=front?[at[1],at[2]]:[w,w]
    if(front)skin.face(a,b,doorHead,stairTop,0,'#698091',GLASS,1,17)
    skin.face(0,a,foot,stairTop,0,'#698091',GLASS,front?2:3,19)
    if(b<w)skin.face(b,w,foot,stairTop,0,'#698091',GLASS,1,19)
    for(const u of [...at,front?w-.035:.035])wall.box(u,m,.02,.065,h,.15,frame,ALUMINUM)
    wall.box(front?a/2:w/2,foot,.02,front?a:w,.09,.16,frame,ALUMINUM)
    if(front)wall.box((b+w)/2,foot,.02,w-b,.09,.16,frame,ALUMINUM)
    wall.box(w/2,stairTop-.05,.02,w,.1,.16,frame,ALUMINUM)
    // Narrow lights lie next to the corner post on both faces.
    const [n0,n1,w0,w1]=front?[0,cut,cut,w]:[cut,w,0,cut]
    for(const y of narrowRails)wall.box((n0+n1)/2,y,.015,n1-n0,.06,.13,frame,ALUMINUM)
    for(const y of wideRails)wall.box((w0+w1)/2,y,.015,w1-w0,.06,.13,frame,ALUMINUM)
    if(!front)wall.box((w0+w1)/2,12.55,.015,w1-w0,.06,.13,frame,ALUMINUM)
  }
  s.box((northMullions[2]+wingFace)/2,12.55,stairNorth-.015,northMullions[2]-wingFace,.06,.13,frame,ALUMINUM)
  doors(s,film)
  // White lettering on the pane above the entrance.
  const angle=s.grid.angle+Math.PI
  text.put(s.at(8.365,14.3,stairNorth-.03),angle,'UCI',.36,.22,'#fffdf3')
  text.put(s.at(7.66,14.36,stairNorth-.03),angle,'Donald Bren School of',.93,.1,'#fffdf3')
  text.put(s.at(7.45,14.245,stairNorth-.03),angle,'Information & Computer Sciences',1.35,.1,'#fffdf3')
}

// Distant version keeps the full-height corner, floor lines and the door.
export function distantLantern(s:Section){
  const m=(grade+stairTop)/2,h=stairTop-grade
  for(const [x,z,angle,w,cells] of [[stairEast,stairNorth,Math.PI,stairEast-wingFace,4],
    [stairEast,courtFace,-Math.PI/2,courtFace-stairNorth,3]] as const){
    const wall=s.turn(x,z,angle)
    wall.face(0,w,grade-.3,stairTop,0,'#4c6472',GLASS,cells,28)
    for(const y of [doorHead,...floors.slice(1),36.04])wall.box(w/2,y,.02,w,.12,.08,frame)
  }
  s.box(stairEast-.105,m,stairNorth+.105,.26,h,.26,post)
}
