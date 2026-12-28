import {ShapeUtils,Vector2} from 'three'
import type {Section} from './construction'
import {ALUMINUM,CONCRETE,GLASS,INLAY,LIGHT,SANDED,TERRAZZO,WOOD,type Batch} from './mesh'
import {outlineAt,type XY} from './surveySites'
import {arc,drumWest,ground,hub,interiorPoint,joint,levels,lobbyColumns,lobbyFloors,
  lobbyReturn,overlook,polar,second,storey,terrace} from './naturalPlan'
import {run,steel} from './naturalFacade'
import {railingLite} from './naturalTwoGlass'

// The floor plan and two reflected ceiling plans show a 6.28 m radius
// cut-out above the doors. From the mall both concrete columns, the wall
// of the lift bank and the curved ceiling are visible behind the glass.
const plaster='#e1d9c6',wall='#cfc9bd',blue='#394854',maple='#bd9166',oak='#806048'
const upstand='#898682'

// A recessed fixture needs a downward-facing lens. The general vertical
// cylinder has only a top cap, which would be invisible from below.
export function downlight(s:Section,u:number,v:number,y:number,r=.094) {
  const p=s.at,o=p(u,y,v),n=10
  s.post(u,y-.004,v,r+.021,.048,'#54504b',n,r+.03,ALUMINUM)
  const pt=(i:number)=>p(u+r*Math.cos(2*Math.PI*i/n),y,v+r*Math.sin(2*Math.PI*i/n))
  for(let i=0;i<n;i++)s.g.tri(o,pt(i),pt(i+1),'#ffe9ba',LIGHT)
}

function landing(s:Section,footprint:XY[],y:number,index:number){
  const bottom=y-(index===1?.812:.382)
  s.g.cap(outlineAt(s.grid,footprint),[],y,index===0?'#c2ad94':'#aa9b86',TERRAZZO)
  const points=footprint.map(([u,v])=>s.at(u,bottom,v))
  const boundary=footprint.map(p=>new Vector2(...p))
  for(const [a,b,c] of ShapeUtils.triangulateShape(boundary,[]))
    s.g.tri(points[a],points[b],points[c],plaster,SANDED)
  s.edges(footprint,(t,_i,d)=>{
    t.face(0,d,bottom,y,0,plaster,SANDED)
    t.face(0,d,y-.069,y,.005,upstand,ALUMINUM)
  })
}

// Recessed returns close the ends of the two short passages. The timber
// leaves have a narrow light and a stainless kick plate on the room side.
function innerDoor(t:Section,d:number,y:number){
  const w=Math.min(1.02,d-.16),a=(d-w)/2,b=a+w
  t.block(a-.046,b+.046,y,y+2.326,0,.08,oak,WOOD)
  t.block(a,b,y+.016,y+2.273,.074,.101,maple,WOOD)
  t.face(a,b,y+.016,y+.193,.106,steel,ALUMINUM)
  t.face(a+.161,a+.38,y+.82,y+2.068,.109,'#4e6162',GLASS)
  t.box(b-.11,y+1.042,.164,.045,.37,.058,steel,ALUMINUM)
}

const inside=[drumWest,...lobbyReturn,joint]
function lining(s:Section,y:number,h:number){
  for(let i=1;i<inside.length;i++)run(s,inside[i],inside[i-1],(t,d)=>{
    const radius=i>=9&&i<=16
    t.face(0,d,y,h,0,radius?blue:wall,radius?0:SANDED)
    t.face(0,d,y,y+.117,.005,upstand,ALUMINUM)
    if(i===7||i===20||i===24)innerDoor(t,d,y)
    if(i===5){
      // A pair of centre-opening lift leaves in a light stone reveal.
      t.box(d/2,y+1.19,.045,1.636,2.379,.087,'#756e62',ALUMINUM)
      for(const m of [-1,1])
        t.box(d/2+.34*m,y+1.098,.09,.672,2.193,.029,'#aca798',ALUMINUM)
      t.box(d-.362,y+1.04,.06,.142,.342,.102,'#5d5952',ALUMINUM)
      t.box(d/2,y+2.512,.044,.189,.071,.057,'#fedc89',LIGHT)
    }
  })
}

function circular(s:Section,points:XY[],draw:(t:Section,d:number,i:number)=>void){
  for(let i=1;i<points.length;i++)run(s,points[i-1],points[i],(t,d)=>draw(t,d,i))
}

function ceiling(s:Section,y:number){
  const cap=y+2.999
  s.post(hub[0],cap,hub[1],3.257,.085,'#dad4c3',42,3.257,SANDED)
  s.post(hub[0],cap+.081,hub[1],3.443,.192,'#beb9ad',42,3.443,SANDED)
  circular(s,arc(3.369,160,-104,31),(t,d)=>{
    t.box(d/2,cap+.067,0,d+.009,.074,.081,'#ffda96',LIGHT)
  })
  for(const angle of [-92,-54,-16,22,61,100]){
    const t=s.turn(...hub,angle*Math.PI/180)
    t.box(1.853,cap-.032,0,1.31,.064,.102,'#837a6c',ALUMINUM)
    t.box(1.853,cap-.067,0,1.237,.016,.074,'#ffedbf',LIGHT)
  }
  // Outer downlights are visible from Ring Road on either side of the
  // vertical mullions. The gap in the second floor stays open.
  const outer=y===ground?5.162:8.232,up=y+storey-(y===ground?.812:.382)
  for(const a of [-75,-59,-43,-27,-11,4]){
    const [u,v]=polar(outer,a)
    downlight(s,u,v,up-.05,.084)
  }
}
function balustrade(s:Section,film:Batch|undefined){
  circular(s,overlook,(t,d,i)=>{
    railingLite(t,film,d,second)
    t.box(d/2,second+.107,0,d+.006,.108,.091,steel,ALUMINUM)
    t.pipe([-.003,second+1.049,0],[d+.003,second+1.049,0],.034,steel,7)
    if(i%2===1)t.box(.021,second+.55,0,.039,1.006,.046,steel,ALUMINUM)
  })
  const q=overlook.at(-1)!
  run(s,q,polar(9.748,-36.622),(t,d)=>{
    for(let i=0;i<3;i++){
      const a=t.turn(i*d/3)
      railingLite(a,film,d/3,second)
      a.box(0,second+.55,0,.046,1.048,.054,steel,ALUMINUM)
    }
    t.pipe([0,second+1.049,0],[d,second+1.049,0],.034,steel)
  })
}
function border(s:Section,y:number,high:boolean){
  const radius=high?5.639:8.735
  circular(s,arc(radius,5,-78,21),(t,d)=>t.lid(-.004,d+.004,-.019,.019,y+.002,'#766453',INLAY))
  for(const angle of [-74,-47,-21,1]){
    const a=s.turn(...hub,angle*Math.PI/180)
    a.lid(3.528,radius,-.013,.013,y+.002,'#897867',INLAY)
  }
}

export function naturalLobby(s:Section,film:Batch|undefined){
  for(const [i,plan] of lobbyFloors.entries()){
    const y=levels[i]
    landing(s,plan,y,i)
    lining(s,y,y+storey)
    ceiling(s,y)
    border(s,y,i===1)
  }
  // Fifth-floor terrace above the lobby. A separate last ceiling closes
  // the view of the bright sky through the fourth-floor curtain.
  const last=lobbyFloors[0]
  const points=last.map(([u,v])=>s.at(u,terrace-.382,v))
  for(const [a,b,c] of ShapeUtils.triangulateShape(last.map(p=>new Vector2(...p)),[]))
    s.g.tri(points[a],points[b],points[c],plaster,SANDED)
  for(const [u,v] of lobbyColumns){
    s.post(u,ground,v,.255,terrace-ground,'#b0a898',18,.255,CONCRETE)
    s.post(u,ground,v,.271,.153,'#7e8079',18,.271,ALUMINUM)
  }
  // The directory beside the two piers has a narrow maple return.
  const plaque=s.turn(...interiorPoint(6.084,-4.782),-.666)
  for(const x of [-.814,.814])plaque.box(x,ground+.978,0,.073,1.956,.139,oak,WOOD)
  plaque.box(0,ground+1.38,0,1.616,1.097,.125,oak,WOOD)
  plaque.face(-.767,.767,ground+.878,ground+1.883,.066,'#d4cfc0')
  for(let i=0;i<6;i++)plaque.face(-.651,.563-(i%3)*.177,ground+1.044+i*.127,
    ground+1.064+i*.127,.069,'#615e56')
  balustrade(s,film)
}
