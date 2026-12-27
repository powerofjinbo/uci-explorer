import type {Section} from './construction'
import {LIGHT,PRECAST,SANDED,TILES,type XYZ} from './mesh'
import {bay,ceiling,columnCenters,deck,east,innerStair,lower,lowerStair,middle,north,
  south,stairBounds,terrace,u,upperStair,v,west,type Area} from './humanitiesHallPlan'

const cream='#eee5d4',stone='#b2a08c'
const apron=1.84,lintel=5.634

// Horizontal sections of a column, pier capital or handrail bracket.
// Sweep them in increasing height, keeping real edges at each break.
export function tapered(s:Section,x:number,z:number,shapes:number[][],color:string,material:number){
  let last:XYZ[]=[]
  for(const [y,w,d,o=0] of shapes){
    const quad=[s.at(x-w/2,y,z+o-d/2),s.at(x+w/2,y,z+o-d/2),
      s.at(x+w/2,y,z+o+d/2),s.at(x-w/2,y,z+o+d/2)]
    if(last.length)for(let i=0;i<4;i++){
      const j=(i+1)%4
      s.g.quad(last[j],last[i],quad[i],quad[j],color,material)
    }
    if(!last.length)s.g.quad(quad[0],quad[1],quad[2],quad[3],color,material)
    last=quad
  }
  s.g.quad(last[0],last[3],last[2],last[1],color,material)
}

// Subtract rectangular stair openings from flat plates and waffle ribs.
// The same cuts define the navigable landings on the upper two levels.
function remaining(area:Area,holes:Area[]){
  let parts=[area]
  for(const hole of holes){
    const pieces:Area[]=[]
    for(const [x,z,u,v] of parts){
      const l=Math.max(x,hole[0]),a=Math.max(z,hole[1])
      const r=Math.min(u,hole[2]),b=Math.min(v,hole[3])
      if(r<=l||b<=a){pieces.push([x,z,u,v]);continue}
      if(l>x)pieces.push([x,z,l,v])
      if(r<u)pieces.push([r,z,u,v])
      if(a>z)pieces.push([l,z,r,a])
      if(b<v)pieces.push([l,b,r,v])
    }
    parts=pieces
  }
  return parts
}

const voids=[stairBounds(upperStair),stairBounds(innerStair)]
function deckSlab(s:Section,outer:Area,holes:Area[],lo:number,hi:number,red:string){
  for(const [x,z,a,b] of remaining(outer,holes)){
    s.block(x,a,lo,hi-.003,z,b,cream,SANDED)
    s.lid(x,a,z,b,hi,red,TILES)
    s.g.mapUV(x,z,x,b,a,b,a,z)
  }
}

function coffers(s:Section){
  // The exposed waffle soffit is most visible above the tables, the
  // entrance to the bridge and the two open stair halls.
  const rib=(bounds:Area,along:boolean)=>{
    for(const [x,z,a,b] of remaining(bounds,voids)){
      const low=along?5.722:5.727
      s.block(x,a,low,5.967,z,b,'#e5dbc9',SANDED)
    }
  }
  for(let i=0;i<=60;i++){
    const x=west+i*bay/2
    if(i<=13)rib([x-.054,north,x+.054,south],true)
    else if(i<=51){
      rib([x-.054,64.812,x+.054,67.734],true)
      if(i>47)rib([x-.054,67.734,x+.054,south],true)
    }
  }
  for(let j=0;j<=50;j++){
    const z=north+j*bay/2
    rib([west,z-.056,u(1)+.762,z+.056],false)
    if(z>64.832&&z<67.734)rib([u(1)+.762,z-.056,25.682,z+.056],false)
    else if(z>=67.734)rib([22.756,z-.056,25.663,z+.056],false)
  }
  for(const [x,z] of [[-10.263,40.422],[-7.977,43.47],[-11.787,52.614],[-8.739,57.948],
    [-11.787,60.234],[-9.501,65.568],[1.167,66.33],[14.883,66.33],[23.265,69.378]]){
    s.post(x,5.922,z,.114,.059,'#564d40',8)
    s.post(x,5.883,z,.085,.049,'#ffefc8',8,.098,LIGHT)
  }
}

function cantilever(s:Section,len:number){
  // Exposed pebble aggregate girders flare over the ground-level walk.
  for(const sign of [-1,1]){
    const side=sign>0?.205:-.205
    const a=s.at(side,.897,.27),b=s.at(side,1.476,len-.018)
    const c=s.at(side,apron,len-.018),d=s.at(side,apron,.27)
    if(sign>0)s.g.quad(a,d,c,b,stone,PRECAST)
    else s.g.quad(b,c,d,a,stone,PRECAST)
  }
  s.g.quad(s.at(-.205,.897,.27),s.at(.205,.897,.27),
    s.at(.205,1.476,len-.018),s.at(-.205,1.476,len-.018),'#8e7b66',PRECAST)
  s.face(-.205,.205,1.476,apron,len-.018,stone,PRECAST)
}

export function humanitiesStructure(s:Section,near:boolean){
  deckSlab(s,[deck.left,deck.front,deck.right,deck.back],[stairBounds(lowerStair)],apron,middle,'#b9876e')
  deckSlab(s,[west-.067,north-.067,east+.067,south+.067],voids,5.947,terrace,'#bd8970')
  for(const [x,z] of columnCenters){
    const outside=x===west||x===east||z===north||z===south
    const tint=outside?stone:'#c7b8a0'
    if(near){
      tapered(s,x,z,[[lower-.56,.538,.544],[.732,.71,.71],[.873,.744,.744],
        [.976,.824,.824],[1.041,.985,.985],[1.071,1.223,1.223]],tint,PRECAST)
      tapered(s,x,z,[[middle-.023,.489,.489],[5.43,.489,.489],[5.535,.528,.528],
        [5.599,.603,.603],[5.646,.827,.827]],cream,SANDED)
      if(x===west)cantilever(s.turn(x,z,Math.PI/2),west-deck.left)
      if(x===east)cantilever(s.turn(x,z,-Math.PI/2),deck.right-east)
      if(z===north)cantilever(s.turn(x,z,Math.PI),north-deck.front)
      if(z===south)cantilever(s.turn(x,z),deck.back-south)
    }else{
      s.box(x,-.28,z,.658,4.263,.658,tint,PRECAST)
      s.box(x,3.914,z,.49,3.468,.49,cream,SANDED)
    }
    s.box(x,(ceiling+terrace)/2,z,.364,ceiling-terrace,.364,'#ded1bf',SANDED)
  }
  for(let j=0;j<=5;j++){
    const z=v(j)
    s.block(west-.354,east+.354,1.023,apron,z-.358,z+.358,stone,PRECAST)
    s.block(west-.246,east+.246,lintel,5.979,z-.245,z+.245,cream,SANDED)
  }
  for(let i=0;i<=5;i++){
    const x=u(i)
    s.block(x-.354,x+.354,1.025,apron,north-.356,south+.356,stone,PRECAST)
    s.block(x-.243,x+.243,lintel+.002,5.974,north-.243,south+.243,cream,SANDED)
  }
  if(near)coffers(s)
}
