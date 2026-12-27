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
  const slope=(x:number,z:number)=>{
    if(z<=32.954)return profile([[34.699,-2.998],[39,-3.109],[45,-3.114]])(x)
    const inner=profile([[32.954,-2.998],[35,-2.163],[north,-2.05],[39,-1.896],[50,-1.896],[56.69,-1.896]])
    const middle=profile([[32.954,-3.04],[35,-2.884],[north,-2.61],[39,-2.213],[44,-1.893],[50,-1.774],[56.69,-1.896]])
    const outer=profile([[32.954,-3.114],[35,-3.03],[39,-2.77],[44,-2.677],[50,-2.001],[54,-1.81],[56.69,-1.836]])
    return profile([[34.699,inner(z)],[36.5,middle(z)],[39,blend(middle(z),outer(z),.53)],[45,outer(z)]])(x)
  }
  const zs=[32.954,35,north,39,44,50]
  field([34.699,36.5,39,45],zs,slope,(x,z)=>x<36.5&&z>39?'walk':'earth')
  soil('east bank',[36.5,32.954,45,50],slope)
  soil('east return',[34.699,32.954,36.5,39],slope)
  paving.skirt([[34.699,32.954],[34.699,north],[34.699,39]],
    (_x,z)=>blend(-1.895,-1.867,(z-32.954)/(north-32.954)),1.38)
  paving.skirt(zs.map(z=>[45,z]),slope,.81)

  const diagonal:XY[]=[[36.5,56.69],[45,50.846],[45,53.832],[40.88,56.69]]
  const verge:XY[]=[[36.5,50],[39,50],[45,50],diagonal[1],diagonal[0]]
  const lower:XY[]=[diagonal[3],diagonal[2],[45,56.69]]
  const path=(x:number,z:number)=>blend(slope(x,50),-1.896,(z-50)/6.69)
  const edge=(x:number,z:number)=>blend(path(x,z),-1.629,(z-53.832)/2.858)
  platform([34.699,50,36.5,56.69],path)
  paving.polygon(verge,path,'earth')
  paving.polygon(diagonal,path,'walk')
  paving.polygon(lower,(x,z)=>x>44.9?edge(x,z):path(x,z),'earth')
  bed('east path north',verge,path)
  bed('east path south',lower,edge)
  paving.skirt([[45,50],[45,50.846],[45,53.832],[45,56.69]],edge,.81)
}

function foot(){
  const land=(x:number,z:number)=>blend(-1.896,blend(-1.629,-1.731,(z-56.69)/3.112),(x-40.88)/4.12)
  field([34.699,35.674,39.105,40.88,45],[56.69,59.802],land,
    x=>x<40.88?'walk':'earth')
  const shoulder=(x:number,z:number)=>blend(land(x,59.802),blend(.367,.514,(x-39.105)/5.895),(z-59.802)/5.285)
  field([34.699,35.674,39.105,40.88,45],[59.802,65.087],shoulder,
    x=>x<35.674||x>39.105?'earth':undefined)
  soil('stair verge',[34.699,59.802,35.674,65.087],shoulder)
  soil('east hillside',[39.105,59.802,45,65.087],shoulder)
  const garden=(x:number,z:number)=>blend(shoulder(x,65.087),blend(.322,.41,(x-40)/5),(z-65.087)/9.97)
  field([34.699,35.674,39.105,39.632,40,45],[65.087,71.316,rightGap[0]],garden,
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
  const zs=[78.514,79.536,79.708,83.294,83.461,84.32]
  const road=(x:number,z:number)=>x<=-40.973?blend(.119,.113,(z-78.514)/5.806):roadGrade(x)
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
