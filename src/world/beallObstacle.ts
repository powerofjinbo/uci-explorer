import {beallGrid,metric} from './surveySites'
import {cycleStand,menuBoard,anchors,bins,curvedSeat,graniteSeats,lawnSeats,lights,outdoorTables,sail,table} from './beallFittings'
import {rampEdge,southRamp} from './beallGrade'
import {rampHead,rampStart,stairEnd,stairs,tread} from './beallEntry'
import {galleryRamp} from './beallTerraces'
import {patioPosts,shadeRow} from './beallPlan'
import {lawnSides} from './beallLawn'

// Capsule footprints in the same frame as the chairs, rails and walls.
// The ends of the alternating lawn walls remain clear for pedestrians.
type Guard=[number,number,number,number,number]
const lines:Guard[]=[]
function post(x:number,z:number,r:number){lines.push([x,z,x,z,r])}
for(const [u,a,b] of graniteSeats)lines.push([u,a+.211,u,b-.211,.216])
for(const x of lawnSeats)lines.push([x-.432,21.71,x+.432,21.71,.228])
for(const [x,z] of lights)post(x,z,.232)
for(const [x,z] of bins)post(x,z,.332)
for(const [x,z] of outdoorTables)post(x,z,.761)
for(const x of patioPosts)post(x,shadeRow(x),.09)
for(const [u,v] of anchors){
  post(sail.x+u*Math.cos(sail.a)-v*Math.sin(sail.a),sail.z+u*Math.sin(sail.a)+v*Math.cos(sail.a),.109)
}
post(...cycleStand,.113)
post(...menuBoard,.299)
for(let j=1;j<curvedSeat.length;j++)lines.push([...curvedSeat[j-1],...curvedSeat[j],.224])
const {start,end,outer}=galleryRamp
lines.push([start,outer-.09,end,outer-.09,.096])
for(const x of [-19.36,-16.944])lines.push([x,10.482,x,11.883,.035])
for(const [a,b] of lawnSides)lines.push([(a+b)/2,20.56,(a+b)/2,33.75,.095])
for(const [z,l,r] of [[22.951,19.64,30.69],[25.686,13.38,24.81],[28.364,19.64,30.69],[31.169,13.38,24.81]])
  lines.push([l,z,r,z,.102])
lines.push([rampStart,southRamp-.083,rampEdge,southRamp-.083,.083])
lines.push([rampEdge-.083,rampHead,rampEdge-.083,southRamp,.083])
for(const [i,f] of stairs.entries())for(const x of [rampEdge+.106,stairEnd-.057]){
  const k=i===0?1:-1
  lines.push([x,tread(f,x,0)-k*.373,x,tread(f,x,f.n-1)+k*.284,.046])
}
lines.push([30.287,4.747,31.474,4.747,.247])

export function beallObstacle(x:number,z:number,y:number,r=.24){
  if(Math.abs(x-beallGrid.x)>73||Math.abs(z-beallGrid.z)>64||y>4.57||y< -4.8)return false
  const [u,v]=metric(beallGrid,x,z)
  if(u>table.a-r&&u<table.b+r&&v>table.c-r&&v<table.d+r)return true
  for(const [a,b,c,d,radius] of lines){
    const d2=(a-c)**2+(b-d)**2
    const t=d2?Math.max(0,Math.min(1,((u-a)*(c-a)+(v-b)*(d-b))/d2)):0
    if((u-a-(c-a)*t)**2+(v-b-(d-b)*t)**2<(r+radius)**2)return true
  }
  return false
}
