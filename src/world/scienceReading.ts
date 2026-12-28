import { type Section } from './construction'
import {
  GLASS, COATED_GLASS, SANDSTONE, ALUMINUM, WOOD, LIGHT, GRANITE, LOUVER, shade,
} from './mesh'
import { slate, cap, ink, curtain, heights, zinc, lime, ivory } from './sciencePlan'
import { fold, ledge, parapet } from './scienceLibraryPlan'

// The stacks stop well short of the folded windows. There is open space in
// front of the floor edges. The slope of each light changes the reflected
// sky and the depth of the shadow below the lintel.
const metal='#637178', pewter='#a6abad', varnish='#ab8261'
const bindings=['#613a33','#b79c71','#52686e','#666b58','#a45339','#827054','#c2b99b']
const head=27.526,sill=ledge.top-.01,deep=-1.92
function stacks(s:Section,x:number,y:number,v:number,n:number){
  const w=2.269,h=2.134
  s.box(x,y+h*.5,v,w,h,.369,'#776c59',WOOD)
  for(let k=0;k<6;k++){
    const z=v+.328
    s.box(x,y+.071+k*.39,z-.076,w,.045,.392,varnish,WOOD)
    if(k===5)continue
    for(let j=0;j<6;j++){
      const random=(k*712+j*97+n*613)%89
      const d=.219+.117*random/89
      const u=x-w*.5+.217+j*.368
      s.box(u,y+.093+k*.39+d*.5,z,.351,d,.154,bindings[random%7])
    }
  }
  for(const q of [x-w*.5,x+w*.5])s.box(q,y+h*.5,v+.08,.068,h,.60,varnish,WOOD)
}
function table(s:Section,x:number,y:number,v:number,shift:number){
  s.box(x,y+.746,v,2.605,.062,.84,'#cab496',WOOD)
  for(const sign of [-1,1]){
    s.box(x+sign*1.09,y+.369,v,.081,.74,.697,'#79756b')
    const k=x+sign*.642,z=v-.56-shift
    s.box(k,y+.427,z,.483,.077,.534,'#4e6065')
    s.box(k,y+.746,z-.201,.491,.514,.072,'#6e786d')
    s.post(k,y,z,.063,.417,ink,6)
  }
  s.box(x+.431,y+1.034,v,.621,.381,.071,ink)
  s.box(x+.431,y+.885,v-.081,.062,.221,.215,slate)
}

// The eastern towers have one gallery floor below a double-height room.
// The plan does not show this for the west bays, which keep three floors.
function readingFloors(s:Section,w:number,tall:boolean){
  s.face(-w,w,sill,head,-6.931,'#a29684')
  s.box(0,sill-.12,-4.4,2*w,.22,4.98,'#a89a85')
  const floors=tall?[3,4]:[3,4,5]
  for(const i of floors){
    const y=i===3?sill-.01:heights[i],last=i===floors[floors.length-1]
    const ceiling=last?head-.06:heights[i+1]-.293
    if(i>3){
      s.box(0,y-.143,-4.492,2*w,.327,4.983,'#a89a85')
      s.box(0,y-.062,-1.981,2*w,.215,.119,zinc,ALUMINUM)
    }
    // The highest ceiling laps under the lintel; the others stop at the rail.
    const front=last?-1.86:-1.98
    s.box(0,ceiling-.042,(front-7.037)/2,2*w,.096,front+7.037,'#d6cebd')
    const count=Math.floor(w/1.323)
    for(let j=0;j<count;j++){
      const x=(j-(count-1)/2)*(1.86*w/count)
      if(!last||j!==1)stacks(s,x,y,-6.114,j+3*i)
      else s.box(x,y+1.563,-6.677,1.811,2.982,.361,'#7e857d',LOUVER)
      const light=ceiling-.347
      s.box(x,light,-4.335,.19,.103,2.374,slate,ALUMINUM)
      s.box(x,light-.051,-4.335,.153,.052,2.316,'#ffeccc',LIGHT)
      for(const v of [-5.32,-3.348])s.post(x,light,v,.011,.323,slate,5)
      if(i===3||j!==(i-3)%3)table(s,x,y,-3.413,.048*((i*17+j*27)%7))
    }
    if(!last||tall&&i===4){
      for(let j=0;j<=6;j++)s.post(-w+2*w*j/6,y,-2.121,.034,1.083,metal,6)
      for(const h of [.237,.708,1.049])s.box(0,y+h,-2.121,2*w,.056,.051,pewter,ALUMINUM)
    }
  }
  for(const sign of [-1,1]){
    s.box(sign*(w-.169),(sill+head)/2,-3.93,.354,head-sill,5.7,'#a99a83',SANDSTONE)
    s.box(sign*(w-.179),(sill+head)/2,-2.2,.498,head-sill,.433,'#b4a995')
  }
}

// Each pair of lights meets at a front ridge. The outer lights begin at the
// jambs, leaving three recessed valleys under the straight lintel and over
// the stone sill.
export function folds(s:Section,film:Section|undefined,half:number,tall=false,teeth=3){
  const w=half-.693, n=teeth*2, dx=2*w/n
  for(const sign of [-1,1]){
    const [a,b]=sign<0?[-half,-w]:[w,half]
    s.block(a,b,ledge.lip-.3,parapet,deep,0,lime,SANDSTONE)
  }
  s.block(-w,w,head,parapet,deep,0,ivory,SANDSTONE)
  s.lid(-w,w,deep,.01,sill,'#926154',GRANITE)
  if(film){
    readingFloors(s,w,tall)
    for(const y of [heights[4],heights[5]])for(const sign of [-1,1]){
      const [a,b]=sign<0?[-half,-w]:[w,half]
      s.face(a,b,y-.01,y+.01,.005,'#a29a8e')
    }
  }
  const at=(i:number)=>i%2?fold.valley:fold.front
  for(let i=0;i<n;i++){
    const x=-w+i*dx,v=at(i),dz=at(i+1)-v
    const angle=Math.atan2(dz,dx),l=Math.hypot(dx,dz)
    const a=s.turn(x,v,angle)
    if(film)film.turn(x,v,angle).face(0,l,sill,head,-.021,'#4a687a',COATED_GLASS)
    else a.face(0,l,sill,head,0,curtain,GLASS,1,3)
    // A dark spandrel hides the gallery floor along the line of the glass.
    if(tall)a.box(l/2,heights[4]-.235,-.11,l-.04,.46,.09,ink)
    if(!film)continue
    for(let j=0;j<=6;j++){
      const y=sill+.03+j*(head-sill-.06)/6
      a.box(l/2,y,-.043,l+.02,.061,.13,metal,ALUMINUM)
      a.box(l/2,y-.008,.028,l,.029,.022,pewter,ALUMINUM)
    }
  }
  for(let i=0;i<=n;i++){
    const x=-w+i*dx,v=at(i),edge=i===0||i===n
    const size=edge?.083:i%2?.12:.157
    s.box(edge?x-Math.sign(x)*.041:x,(head+sill)*.5,v-.05,size,head-sill,.23,metal,ALUMINUM)
    if(!film)continue
    if(!edge)s.box(x,(head+sill)*.5,v+.076,size*.68,head-sill,.031,shade(pewter,.87),ALUMINUM)
    // Short brackets restrain the valley posts at the edges of the floors.
    if(i%2)for(const y of tall?[heights[4]]:[heights[4],heights[5]]){
      s.box(x,y-.06,(fold.valley-1.99)/2,.13,.168,1.99+fold.valley,metal)
    }
  }
  if(film)for(const x of [-w,0,w])s.box(x,parapet+.02,-.537,.096,.052,1.137,cap,ALUMINUM)
}
