import type {Inscriptions} from './craft'
import {Section} from './construction'
import {ALUMINUM,LIGHT,type Batch} from './mesh'
import {athleticsGrid} from './surveySites'
import {
  bar,block,cellar,court,footing,lodge,lower,northBays,northDeckY,pair,pane,rise,sign,southBays,tower,undercroft,
  upper,wing,wingTop,
} from './athleticsPlan'
import {apertures,facade,frame,masonrySkin as stone,parapet,plasterSkin as stucco,recess,rim,surface,type Aperture,type Skin} from './athleticsWall'
import {athleticsLetters} from './athleticsLetters'
import {athleticsLinks} from './athleticsLinks'
import {athleticsRoof} from './athleticsRoof'

const quarter=Math.PI/2,half=Math.PI,h=parapet.h
const both=(c:number,w=pane.w,lights=1):Aperture[]=>[pane.low,pane.high].map(y=>({a:c-w/2,b:c+w/2,y,top:y+pane.h,lights}))

// Thresholds of doors that can be reached on foot, in building metres.
export const athleticsDoors=[
  {name:'west',u:wing.a,v:1.15,y:upper,head:2.32,nx:-1,nz:0},
  {name:'garden',u:block.a,v:-12.4,y:northDeckY,head:2.3,nx:-1,nz:0},
  {name:'court',u:12.55,v:block.d,y:.04,head:2.5,nx:0,nz:1},
  {name:'gallery',u:wing.b,v:1.55,y:.04,head:0,nx:1,nz:0},
  {name:'east',u:block.b,v:-9.7,y:lower,head:-1.62,nx:1,nz:0},
  {name:'passage',u:undercroft,v:4.65,y:-3.44,head:-1.25,nx:1,nz:0},
] as const

export function athletics(g:Batch,text?:Inscriptions,film?:Batch){
  const s=new Section(g,athleticsGrid),detail=!!text,f=film?new Section(film,athleticsGrid):undefined
  // Build one elevation in its own plane, with +v facing outwards.
  const face=(u:number,v:number,angle:number,w:number,foot:number,top:number,skin:Skin,holes:Aperture[]=[],start=0)=>{
    const t=s.turn(u,v,angle)
    facade(t,w,foot,top,holes,skin,start)
    apertures(t,f?.turn(u,v,angle),holes,skin,detail)
    return t
  }
  officeWing()
  officeBlock()
  masonryBar()
  lowerCourt()
  athleticsLinks(s,detail)
  athleticsRoof(s,detail)
  if(detail)fixtures()

  function officeWing(){
    const {a,b,v,d,top}=wing,w=b-a
    const south=face(a,d,0,bar.a-a,footing,top-h,stucco,southBays.flatMap(c=>both(c-a)))
    rim(south,0,bar.a-a,wing.roof,top,stucco)
    // Seen from the garden, the parapet begins to climb at mid length.
    const lowest=block.a
    const north=face(b,v,half,w,footing,top-h,stucco,northBays.flatMap(c=>both(b-c)),b-lowest)
    surface(north,0,b-lowest,3.2,top-h,stucco)
    const x=b-rise.from,p=north.at
    g.tri(p(x,top-h,0),p(0,rise.top-h,0),p(0,top-h,0),stucco.tint,stucco.finish)
    rim(north,0,x,wing.roof,rise.top,stucco,wing.top,[.03,0])
    rim(north,x,w,wing.roof,top,stucco)
    const west=face(a,v,quarter,d-v,footing,top-h,stucco,[
      {a:1.15-v-.98,b:1.15-v+.98,y:upper,top:2.32,kind:'store',leaf:[1.15-v-.98,1.15-v+.06],room:3.4},
      ...both(-2.4-v),
    ])
    rim(west,0,d-v,wing.roof,top,stucco)
    // A glazed gallery looks over the raised court below the red eave.
    const east=face(b,bar.v,-quarter,bar.v-block.d,-.12,rise.top-h,stucco,[
      {a:.55,b:7.65,y:.04,top:2.72,kind:'store',leaf:[bar.v-2.55,bar.v-.55],deep:.12,room:3.6},
    ])
    surface(east,bar.v-block.d,bar.v-v,3.2,rise.top-h,stucco)
    rim(east,0,bar.v-v,wing.roof,rise.top,stucco)
  }

  function officeBlock(){
    const {a,b,v,d,top}=block
    const north=face(b,v,half,b-a,footing,top-h,stucco,pair.at.flatMap(c=>both(b-c,pair.w,2)))
    rim(north,0,b-a,3.3,top,stucco)
    const west=face(a,v,quarter,wing.v-v,footing,top-h,stucco,[
      {a:-13.4-v,b:-11.4-v,y:northDeckY,top:2.3,kind:'store',leaf:[-13.4-v,-12.35-v],room:3.2},
      ...both(-7-v),...[-9.95,-13].map(c=>both(c-v)[0]),
    ])
    rim(west,0,wing.v-v,3.3,top,stucco)
    // Doors face the lower landing, sheltered by the inclined canopy.
    const east=face(b,d,-quarter,d-v,footing,top-h,stucco,[
      {a:d+12.7,b:d+7.3,y:lower,top:-1.62,kind:'store',leaf:[d+10.7,d+8.7],room:4},
      ...[-14.4,-11.35,-8.3,-5.25].map(c=>both(d-c)[1]),both(d+5.25)[0],
    ].map(q=>q.a<q.b?q:{...q,a:q.b,b:q.a,...('leaf' in q&&q.leaf?{leaf:[q.leaf[1],q.leaf[0]] as [number,number]}:{})}) as Aperture[])
    rim(east,0,d-v,3.3,top,stucco)
    const split=undercroft-wing.b
    face(wing.b,d,0,split,-.12,top-h,stucco,[
      {a:2.35,b:5.55,y:.04,top:2.5,kind:'store',leaf:[2.95,4.95],room:3},
    ])
    const south=face(wing.b,d,0,b-wing.b,footing,top-h,stucco,both(18.1-wing.b),split)
    rim(south,0,b-wing.b,3.3,top,stucco)
  }

  function masonryBar(){
    const {a,b,v,d,top}=bar,deep=d-v
    const south=face(a,d,0,b-a,footing,top-h,stone,[
      {a:.95-a-.415,b:.95-a+.415,y:-2.75,top:-1.7},{a:.95-a-.415,b:.95-a+.415,y:.75,top:2.05},
      {a:9.95-a,b:10.57-a,y:1.15,top:2.1},
    ])
    rim(south,0,b-a,4.35,top,stone)
    rim(face(a,v,quarter,deep,footing,top-h,stone),0,deep,4.35,top,stone)
    // A dark recessed joint separates the bar from the entrance tower.
    const slot=tower.a-b,t=s.turn(b,d)
    recess(t,0,slot,footing,top-h,0,-.28,{...stone,tint:'#8a7b6b'})
    surface(t,0,slot,footing,top-h,{...stone,tint:'#7d6f61'},-.28)
    rim(t.turn(0,-.28),0,slot,4.35,top,stone,top,[0,0])
    const name=face(tower.a,d,0,lodge.b-tower.a,footing,lodge.top-h,stone)
    surface(name,0,tower.b-tower.a,lodge.top-h,tower.top-h,stone)
    rim(name,0,tower.b-tower.a,6.6,tower.top,stone)
    rim(name,tower.b-tower.a,lodge.b-tower.a,2.9,lodge.top,stone,lodge.top,[0,.03])
    // Above and below the bridge deck the east face stays in one plane.
    const east=face(lodge.b,d,-quarter,deep,footing,lodge.top-h,stone)
    surface(east,deep,d-cellar.v,footing,-.1,stone)
    rim(east,0,deep,2.9,lodge.top,stone)
    face(cellar.b,cellar.v,half,cellar.b-cellar.a,footing,-.1,stone)
    face(cellar.a,cellar.v,quarter,cellar.d-cellar.v,footing,-.1,stone)
    rim(face(tower.b,d,-quarter,deep,2.85,tower.top-h,stone),0,deep,6.6,tower.top,stone)
    rim(face(tower.a,v,quarter,deep,4.3,tower.top-h,stone),0,deep,6.6,tower.top,stone)
    // North side, from the bridge landing to the roof of the wing.
    const at=(u:number)=>lodge.b-u,north=s.turn(lodge.b,v,half),fn=f?.turn(lodge.b,v,half)
    surface(north,0,at(tower.b),-.02,lodge.top-h,stone)
    rim(north,0,at(tower.b),2.9,lodge.top,stone,lodge.top,[.03,0])
    const doors:Aperture[]=[18.8,11.4].map(u=>({a:at(u)-.5,b:at(u)+.5,y:upper,top:upper+2.17,kind:'door'}))
    facade(north,at(tower.a),footing,tower.top-h,[],stone,at(tower.b))
    facade(north,at(undercroft),footing,top-h,doors.slice(0,1),stone,at(tower.a))
    facade(north,at(wing.b),-.05,top-h,doors.slice(1),stone,at(undercroft))
    surface(north,at(wing.b),at(a),3.2,top-h,stone)
    apertures(north,fn,doors,stone,detail)
    rim(north,at(tower.b),at(tower.a),6.6,tower.top,stone)
    rim(north,at(tower.a),at(a),4.35,top,stone)
  }

  // Enclosed lower storey below the raised court, facing the sunken trees.
  function lowerCourt(){
    face(undercroft,bar.v,-quarter,bar.v-court.v,footing,-.1,stucco,[
      {a:.45,b:1.5,y:-3.44,top:-1.25,kind:'door'},
      ...[1.9,-1.1].map(c=>both(bar.v-c)[0]),
    ])
  }

  function fixtures(){
    const {a,b,y,h:cap,text:name}=sign
    athleticsLetters(s.turn(a,bar.d),name,b-a,y,cap,.008)
    // Drum-shaped light, corner lamp and small boxes on the entrance wall.
    const east=s.turn(lodge.b,bar.d,-quarter),x=1.55
    east.pipe([x,-1.45,0],[x,-1.45,.24],.27,'#8f8c86',24)
    east.pipe([x,-1.45,.24],[x,-1.45,.262],.27,'#4a4a48',24,.235)
    east.pipe([x,-1.45,.258],[x,-1.45,.27],.215,'#c9cbc6',24,.2)
    disc(x,-1.45,.2705,.2,'#d3d5d0')
    disc(x,-1.45,.002,.29,'#6c675f')
    // The upper one is a drum-shaped flood lamp on a short arm.
    east.pipe([4.5,3.05,0],[4.5,3.05,.12],.05,'#5d5b56',8)
    east.pipe([4.5,3.1,.13],[4.5,2.99,.36],.13,'#8f8c86',16)
    east.pipe([4.5,2.992,.355],[4.5,2.985,.37],.115,'#d9d8cf',16,.1)
    east.pipe([5.95,-1.5,0],[5.95,-1.5,.09],.09,'#d6d2c3',14)
    disc(5.95,-1.5,.0905,.08,'#efe9d6')
    for(const [q,w,k,c] of [[5.87,.13,.3,'#35322e'],[6.18,.26,.2,'#66615a'],[6.52,.15,.26,'#35322e']] as const)
      east.box(q,-2.15,.045,w,k,.09,c,ALUMINUM)
    // Hose connection and paired vents on the long blank wall.
    const long=s.turn(bar.a,bar.d),hose=16.8-bar.a
    long.box(hose,-3.02,.04,.3,.2,.08,'#6f726c',ALUMINUM)
    long.pipe([hose-.14,-3,.1],[hose+.22,-3.06,.1],.035,'#47544f',8)
    for(const e of [-.21,-.46])long.box(10.15-bar.a,e,.02,.22,.16,.04,'#d8d2c4',ALUMINUM)
    for(const e of [6.1,11.6])long.face(e-.004,e+.004,-3.6,bar.top-h,.002,'#8c7d6c')
    // Shaded bulkhead lamps beside the reachable thresholds.
    // The gallery doors have none, since the eave is just above their head.
    for(const {u,v,head,nx,nz} of athleticsDoors)if(head){
      const t=s.turn(u,v,Math.atan2(-nx,nz))
      t.box(0,head+.21,.07,.3,.16,.14,frame,ALUMINUM)
      t.box(0,head+.125,.075,.24,.012,.1,'#fff0d0',LIGHT)
    }

    function disc(u:number,q:number,z:number,r:number,c:string){
      const p=east.at,n=24,m=p(u,q,z)
      for(let i=0;i<n;i++){
        const k=i*2*Math.PI/n,l=(i+1)*2*Math.PI/n
        g.tri(m,p(u+r*Math.cos(k),q+r*Math.sin(k),z),p(u+r*Math.cos(l),q+r*Math.sin(l),z),c)
      }
    }
  }
}
export const eastCorner=wingTop(wing.b)
