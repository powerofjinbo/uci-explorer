import type {XY} from './surveySites'
import {deck,east,north,rightGap,south} from './humanitiesHallPlan'
import {blend,profile,roadGrade,roadProfile} from './humanitiesHallLandscape'
import {bed,field,ordered,paving,platform,soil,strip} from './humanitiesHallPaving'

// The east colonnade continues at classroom level past the rising
// garden stair. Its retaining wall starts at the foot of that flight.
function colonnade(floor:number){
  const start=profile([[east,floor],[34.699,-1.867]])
  const side=(x:number,z:number)=>blend(start(x),blend(floor,-1.896,(x-east)/(34.699-east)),(z-north)/(39-north))
  field([east,34.699],[north,39,50,58.974,south],side)
  // Measured transverse sections capture the little ridge between
  // the lower garden and the path climbing out of the plaza.
  const xs=[34.699,36.5,37.9,39.5,41.5,43,45]
  const zs=[32.954,35,north,39,41,43,45,47,49,50]
  const contours=[
    [-2.998,-3.044,-3.081,-3.109,-3.111,-3.112,-3.114],
    [-2.274,-2.677,-2.929,-3.039,-3.026,-2.977,-3.01],
    [-2.049,-2.345,-2.722,-2.99,-2.949,-2.94,-2.908],
    [-1.896,-1.959,-2.241,-2.88,-2.899,-2.89,-2.754],
    [-1.896,-1.91,-1.844,-2.588,-2.832,-2.83,-2.79],
    [-1.896,-1.92,-1.684,-2.213,-2.685,-2.74,-2.74],
    [-1.896,-1.93,-1.883,-2.117,-2.436,-2.641,-2.67],
    [-1.896,-1.92,-1.902,-1.938,-2.201,-2.375,-2.57],
    [-1.896,-1.823,-1.567,-1.674,-1.947,-2.06,-2.114],
    [-1.896,-1.847,-1.561,-1.603,-1.58,-1.835,-2.033],
  ]
  const lines=contours.map(row=>profile(xs.map((x,i)=>[x,row[i]])))
  const slope=(x:number,z:number)=>z===32.954?
    profile([[34.699,-2.998],[39,-3.109],[45,-3.114]])(x):
    profile(zs.map((v,i)=>[v,lines[i](x)]))(z)
  field(ordered(...xs,39),zs,slope,(x,z)=>x<36.5&&z>39?'walk':'earth')
  soil('east bank',[36.5,32.954,45,50],slope)
  soil('east return',[34.699,32.954,36.5,39],slope)
  paving.skirt([[34.699,32.954],[34.699,north],[34.699,39]],
    (_x,z)=>blend(-1.895,-1.867,(z-32.954)/(north-32.954)),1.38)
  paving.skirt(zs.map(z=>[45,z]),slope,.81)

  const diagonal:XY[]=[[36.5,56.69],[45,50.846],[45,53.832],[40.88,56.69]]
  const verge:XY[]=[...ordered(...xs.slice(1),39).map((x):XY=>[x,50]),diagonal[1],diagonal[0]]
  const lower:XY[]=[diagonal[3],diagonal[2],[45,56.69]]
  const path=(x:number,z:number)=>blend(slope(x,50),-1.896,(z-50)/6.69)+
    .389*Math.max(0,1-Math.abs(z-53.832)/2.858)*Math.max(0,Math.min(1,(x-38)/7))
  const edge=(x:number,z:number)=>blend(path(x,z),-1.89,(z-53.832)/2.858)
  platform([34.699,50,36.5,56.69],path)
  paving.polygon(verge,path,'earth')
  paving.polygon(diagonal,path,'walk')
  paving.polygon(lower,(x,z)=>x>44.9?edge(x,z):path(x,z),'earth')
  bed('east path north',verge,path)
  bed('east path south',lower,edge)
  paving.skirt([[45,50],[45,50.846],[45,53.832],[45,56.69]],edge,.81)
}

function foot(){
  const land=(x:number,z:number)=>blend(-1.896,blend(-1.89,-1.711,(z-56.69)/3.112),(x-40.88)/4.12)
  field([34.699,35.674,39.105,40.88,45],[56.69,59.802],land,
    x=>x<40.88?'walk':'earth')
  const shoulder=(x:number,z:number)=>{
    const rim=profile([[39.105,.367],[41.5,.543],[43,.544],[45,.481]])
    const rise=profile([[39.105,0],[41.5,.453],[43,.152],[45,.276]])
    return blend(land(x,59.802),rim(x),(z-59.802)/5.285)+
      rise(x)*Math.max(0,1-Math.abs(z-62.445)/2.642)
  }
  field([34.699,35.674,39.105,40.88,41.5,43,45],[59.802,62.445,65.087],shoulder,
    x=>x<35.674||x>39.105?'earth':undefined)
  soil('stair verge',[34.699,59.802,35.674,65.087],shoulder)
  soil('east hillside',[39.105,59.802,45,65.087],shoulder)
  const garden=(x:number,z:number)=>blend(shoulder(x,65.087),blend(.322,.41,(x-40)/5),(z-71.316)/3.741)
  field([34.699,35.674,39.105,39.632,40,41.5,43,45],[65.087,71.316,rightGap[0]],garden,
    (x,z)=>x>39.105&&z<71.316||x>40?'earth':'walk')
  soil('east oak',[40,65.087,45,rightGap[0]],garden)
  paving.skirt([[34.699,59.802],[34.699,65.087]],shoulder,2.699)
  paving.skirt([[34.699,65.087],[34.699,rightGap[0]]],garden,2.699)
  paving.skirt([[45,56.69],[45,59.802]],land,.86)
  paving.skirt([[45,59.802],[45,65.087]],shoulder,.93)
  paving.skirt([[45,65.087],[45,71.316],[45,rightGap[0]]],garden,.75)
  const apron=(x:number,z:number)=>blend(garden(x,rightGap[0]),roadGrade(x),(z-rightGap[1])/(78.514-rightGap[1]))
  platform([34.699,rightGap[0],deck.right,south],apron)
  field([deck.right,39.632,40,45],[rightGap[0],rightGap[1],78.514],apron,
    (x,z)=>x>39.632||z>rightGap[1]?'walk':undefined)
  paving.skirt([[45,rightGap[0]],[45,rightGap[1]],[45,78.514]],apron,.79)
}

// The bicycle path skirts the raised rear of the hall. Stop before
// the pavilion foundations and carry the western grade out to the Mall.
function rear(){
  const shoulder=(x:number,z:number)=>{
    if(x>=deck.right)return blend(.322,roadGrade(x),(z-rightGap[1])/(78.514-rightGap[1]))
    const edge=profile([[deck.left,.639],[-4,.731],[17,.883],[34,.612],[deck.right,.322]])
    return blend(edge(x),roadGrade(x),(z-78.017)/.497)
  }
  const stations=ordered(deck.left,-4,17,34,deck.right,...roadProfile.map(([x])=>x).filter(x=>x>deck.left&&x<deck.right))
  field(stations,[south,rightGap[1],78.017,78.514],shoulder,'earth')
  paving.skirt(stations.map(x=>[x,south]),shoulder,2.968)
  paving.skirt([[34.699,rightGap[0]],[34.699,south]],()=>.322,2.69)
  const zs=[78.514,78.899,79.295,79.536,79.708,83.294,83.461,84.32]
  const shoulderLine=profile([[-36,.38],[-29,.52],[-23,.415],[-16,.412],[-4,.696],[4,.774],
    [11,.746],[17,.864],[26,.678],[34,.623],[40,.314],[45,.296]])
  const road=(x:number,z:number)=>{
    if(x<=-40.973)return blend(.119,.113,(z-78.514)/5.806)
    const y=roadGrade(x)
    if(z<=79.536)return blend(y,shoulderLine(x),(z-78.514)/.385)
    if(z<=79.708)return blend(shoulderLine(x),y,(z-79.536)/.172)
    return y-.029*Math.min(1,(z-79.708)/3.586)
  }
  const line:XY[]=zs.map(z=>[blend(-42.42,-40.974,(z-78.514)/5.806),z])
  const near:XY[]=zs.map(z=>[-36,z])
  const surface=(z:number)=>z>79.708&&z<83.294?'stall' as const:
    z>79.536&&z<83.461?'curb' as const:'earth' as const
  for(let i=1;i<zs.length;i++)
    strip(line.slice(i-1,i+1),near.slice(i-1,i+1),road,surface((zs[i-1]+zs[i])/2))
  const xs=roadProfile.map(([x])=>x).slice(1)
  field(xs,zs,road,(_x,z)=>surface(z))
  paving.skirt([...line,...xs.map((x):XY=>[x,84.32]),[45,78.514]],road,.81)
  soil('rear slope',[deck.left,78.514,34.348,79.506],road)
  soil('rear verge',[-35.87,83.471,45,84.32],road)
}
export function eastCourt(floor:number){
  colonnade(floor)
  foot()
  rear()
}
