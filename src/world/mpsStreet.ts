import type {Campus} from './campus'
import {profile} from './highBayGrade'
import type {Batch,XYZ} from './mesh'
import {streetPaint} from './studentStreet'
import {metric,mpsGrid as grid,plan} from './surveySites'

// The west curb and east bike lane flare out under the bridge, then
// taper back into the campus centreline beyond the turning pockets.
const west=profile([[-38,64.39],[-32,62.113],[-26,60.974],[-19,60.319],[-7,59.969],
  [7.643,59.572],[25,57.212],[32.34,55.258],[43,54.041]])
const east=profile([[-38,73.931],[-31,75.899],[-24,74.666],[-15,73.671],[-6,73.523],
  [9,73.261],[15,72.787],[22,71.634],[29,69.668],[34,67.249],[43,62.587]])

// A generic post at half the old carriageway width sits in the bike lane.
export function mesaLamp(x:number,z:number){
  const [u,v]=metric(grid,x,z)
  if(u< -37.7||u>42.8||v<west(u)-.437||v>east(u)+.437)return
  return plan(grid,u,v<(west(u)+east(u))/2?west(u)-.571:east(u)+.547)
}

export function drawMesaDistances(field:Uint8Array,left:number,top:number,scale:number,n:number){
  const a=Math.max(0,Math.floor((-333-left)*scale)),b=Math.min(n,Math.ceil((-273-left)*scale))
  const l=Math.max(0,Math.floor((-536-top)*scale)),r=Math.min(n,Math.ceil((-448-top)*scale))
  if(a>=b||l>=r)return
  const c=Math.cos(grid.angle),s=Math.sin(grid.angle)
  for(let row=l;row<r;row++)for(let i=a;i<b;i++){
    const u=left+(i+.5)/scale-grid.x,v=top+(row+.5)/scale-grid.z
    const x=c*u+s*v,z=c*v-s*u
    if(x< -37.7||x>42.8||z<53.5||z>79)continue
    const near=west(x)-z,far=z-east(x),road=Math.max(near,far)
    const j=(row*n+i)*4
    if(road<1.27)field[j+2]=Math.min(field[j+2],Math.max(0,Math.round(road*100+128)))
    if(road<=0)field[j+1]=255
    else if(x> -32&&x<31.4&&far>0&&far<3.651){
      const walk=Math.max(.116-far,far-2.598)
      field[j+1]=Math.min(field[j+1],Math.max(0,Math.round(walk*100+128)))
    }
  }
}

export function mesaRoadPaint(world:Campus,g:Batch){
  const at=(x:number,z:number,y=.022):XYZ=>{
    const [u,v]=plan(grid,x,z)
    return [u,world.surface(u,v)+y,v]
  }
  const {stroke,word,local,direction}=streetPaint(g,at)
  const yellow='#dfaa4b',gold='#cd9d49'
  for(const d of [-.135,.135]){
    stroke([-32,68.04+d],[-26,66.328+d],.097,gold)
    stroke([-26,66.328+d],[-19.838,65.678+d],.097,gold)
    stroke([-19.838,65.678+d],[-8,65.373+d],.097,gold)
    stroke([-8,65.373+d],[5.36,65.1+d],.097,gold)
    stroke([29.02,61.49+d],[38.96,58.121+d],.097,gold)
  }
  stroke([-26.68,69.472],[-21.34,68.789])
  stroke([-21.34,68.789],[6.879,68.196])
  for(let i=0;i<11;i++){
    const x=-28.146+3.671*i
    stroke([x,west(x)+1.775],[x+1.48,west(x+1.48)+1.775])
    stroke([x,east(x)-1.617],[x+1.48,east(x+1.48)-1.617])
  }
  // The crossing leading into the driveway is skew to both curbs.
  const mark=local(8.825,66.332,-.105)
  for(const d of [-1.698,1.698])stroke(mark(d,-6.943),mark(d,6.863),.189,yellow)
  for(let i=0;i<8;i++){
    const t=-6.037+1.735*i
    stroke(mark(-1.62,t),mark(1.62,t),.48,yellow)
  }
  direction(local(-23.701,67.721,-.106),-1)
  direction(local(-2.622,67.095,-.021),-1)
  for(const z of [66.813,70.047])word(local(2.693,z,Math.PI/2-.012),'STOP',2.051,2.283)
  stroke([27.278,56.324],[28.782,61.619],.311)
  word(local(31.343,58.905,-Math.PI/2-.306),'STOP',2.073,2.237)
}
