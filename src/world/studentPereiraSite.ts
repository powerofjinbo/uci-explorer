import {metric,studentMainGrid as grid} from './surveySites'
import {conferenceFloor as floor} from './studentMainPlan'

// Coordinates use the diagonal building grid. Both street edges cross
// this grid at a small angle, and flatten out beside the parking gate.
export const nearCurb=(x:number)=>Math.max(-51.696,-48.818-.0543*(x+99))
export const farCurb=(x:number)=>-66.061-.0568*(x+99)
export const driveWidth=(x:number)=>nearCurb(x)-farCurb(x)
const grades=[-8.173,-8.307,-8.421,-8.488,-8.312,-8.074,-7.862,-7.521,
  -7.168,-6.817,-6.408,-6.008,-5.657,-5.316,-5.039]
export function gutter(x:number){
  const a=Math.max(0,Math.min(grades.length-1.0001,(x+109)/6)),i=Math.floor(a)
  return grades[i]+(a-i)*(grades[i+1]-grades[i])
}

export const stairFront=-39.726,stairTop=-37.018,stairFoot=-7.177
export const stairsA=-68.721,stairsB=-59.921,conferenceCount=9
export const mainA=-48.128,mainB=-38.254
export const sidewalk=3.246
const mix=(a:number,b:number,t:number)=>a+(b-a)*Math.max(0,Math.min(1,t))

export function driveStep(x:number){
  return Math.max(.016,Math.min(.145,
    .143*(Math.abs(x+65.248)-1.138),.129*(Math.abs(x+43.662)-1.384)))
}

export function pathY(x:number,v:number){
  const d=v-nearCurb(x),curb=gutter(x)+driveStep(x)
  return curb+.018*d
}
export function landingY(x:number,v:number){
  const z=nearCurb(x)+sidewalk
  if(v<z)return pathY(x,v)
  const walk=pathY(x,z)
  if(x<=-57){
    if(v<stairFront)return mix(walk,stairFoot,(v-z)/(stairFront-z))
    return mix(stairFoot,floor,(v-stairFront)/(stairTop-stairFront))
  }
  return mix(walk,floor,(v-z)/(-41.44-z))
}

export function entryLevel(x:number,v:number){
  const d=v-nearCurb(x)
  if(d<0||x< -98||x> -32.54||v> -32.768)return
  if(d<sidewalk)return pathY(x,v)
  if(x>stairsA-.451&&x<stairsB+.451)return landingY(x,v)
  if(x>=mainA&&x<=mainB&&v<=-35.062)return landingY(x,v)
}

export function underEntry(x:number,v:number,raw:number){
  if(x< -101.127||x> -30.894||v> -31.514)return raw
  const d=v-nearCurb(x)
  if(d<-.927)return raw
  if(d<sidewalk+.628)return Math.min(raw,gutter(x)-.071+.011*Math.max(d,0))
  if(x>stairsA-.793&&x<stairsB+.822||x>mainA-.553&&x<mainB+.535)
    return Math.min(raw,landingY(x,v)-.172)
  return raw
}

// Keep the road, cycle lanes, and sidewalk in the same signed
// distance atlas as the rest of the campus. The curb profile is also
// used by the traffic markings and garden paving in the geometry.
export function drawDriveDistances(field:Uint8Array,left:number,top:number,scale:number,n:number){
  const a=Math.max(0,Math.floor((-14-left)*scale)),b=Math.min(n,Math.ceil((85-left)*scale))
  const l=Math.max(0,Math.floor((-481-top)*scale)),r=Math.min(n,Math.ceil((-375-top)*scale))
  if(a>=b||l>=r)return
  const c=Math.cos(grid.angle),s=Math.sin(grid.angle)
  for(let row=l;row<r;row++)for(let i=a;i<b;i++){
    const u=left+(i+.5)/scale-grid.x,v=top+(row+.5)/scale-grid.z
    const x=c*u+s*v,z=c*v-s*u
    if(x< -119.5||x> -27.1||z< -76||z> -30)continue
    const j=(row*n+i)*4
    const near=z-nearCurb(x),far=farCurb(x)-z
    const road=Math.max(near,far,x+29.79+.157*Math.abs(z+60),-116.8-x)
    if(road<1.27)field[j+2]=Math.min(field[j+2],Math.max(0,Math.round(road*100+128)))
    const walk=Math.min(Math.max(-near-.033,near-sidewalk),Math.max(-far-.083,far-2.105))
    if(x<=-101.14||x>=-34.819)continue
    if(road<.14){
      field[j]=field[j+1]=field[j+3]=255
    }else if(near>=0&&near<5.461||far<4.114&&far>0){
      field[j+1]=Math.min(field[j+1],Math.min(255,Math.max(0,Math.round(walk*100+128))))
    }
  }
}

export function driveMap(c:CanvasRenderingContext2D,chart:boolean){
  c.save()
  c.translate(grid.x,grid.z)
  c.rotate(grid.angle)
  c.beginPath()
  c.moveTo(-116,nearCurb(-116))
  c.lineTo(-116,farCurb(-116))
  c.lineTo(-31.249,farCurb(-31.249))
  c.lineTo(-29.997,-60)
  c.lineTo(-31.249,nearCurb(-31.249))
  c.lineTo(-46.006,nearCurb(-46.006))
  c.closePath()
  c.fillStyle=chart?'#e5e5e4':'#56595a'
  c.fill()
  c.fillStyle=chart?'#fbf6ed':'#afa394'
  c.beginPath()
  c.moveTo(-98,nearCurb(-98))
  c.lineTo(-46,nearCurb(-46))
  c.lineTo(-32,nearCurb(-32))
  c.lineTo(-32,nearCurb(-32)+sidewalk)
  c.lineTo(-46,nearCurb(-46)+sidewalk)
  c.lineTo(-98,nearCurb(-98)+sidewalk)
  c.fill()
  for(const [a,b] of [[stairsA,stairsB],[mainA,mainB]])
    c.fillRect(a,nearCurb(a)+2.519,b-a,-35.403-nearCurb(a)-2.519)
  c.restore()
}

export const inDrive=(x:number,z:number)=>x>=-26&&x<=91&&z>=-483&&z<=-372
export function studentEntry(x:number,z:number){
  if(inDrive(x,z))return entryLevel(...metric(grid,x,z))
}
export function entryTerrain(x:number,z:number,raw:number){
  return inDrive(x,z)?underEntry(...metric(grid,x,z),raw):raw
}
