import type {Campus} from './campus'
import type {Section} from './construction'
import {metric} from './surveySites'
import {profile} from './highBayGrade'
import {ASPHALT,CYCLE_PATH,GROUND_COVER,MOWN,type XYZ} from './mesh'
import {jaoEdge,jaoGrid,pathAxis,pathHalf} from './jaoBridgePlan'
import {lower,upper} from './jaoBridgeSite'

// The campus raster has large pale areas on both steep banks where the
// orthophotos show trailing ground cover. Dress only the original terrain
// triangles outside the cut. Their diagonal and all four posts remain
// identical to Campus.ground so adjoining entrances keep their elevation.
type Distance=(u:number,v:number)=>number
function clip(path:XYZ[],d:Distance):XYZ[]{
  const result:XYZ[]=[]
  for(let i=0;i<path.length;i++){
    const a=path[i],b=path[(i+1)%path.length]
    const m=d(a[0],a[2]),n=d(b[0],b[2])
    if(m>=0)result.push(a)
    if(m*n<0){
      const t=m/(m-n)
      result.push([a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1]),a[2]+t*(b[2]-a[2])])
    }
  }
  return result
}

// The asphalt returns smoothly to the mapped bicycle path. Mask the
// old pale shoulder beside it while retaining the opposite lawn links.
const approach=profile([[-37,2.854],[-35,3.243],[-33,3.611],[-31,pathAxis(-31)]])
const shoulder=profile([[-37,1.877],[-31,pathHalf(-31)]])
const alignment=(v:number)=>v< -31?approach(v):pathAxis(v)
const width=(v:number)=>v< -31?shoulder(v):pathHalf(v)

// A continuous coordinate along the pavement shares its outside edge
// with the low planting, including over individual clipped triangles.
export const pathUV=([u,,v]:XYZ)=>[(u-alignment(v))/width(v),v]
const west=profile([[-37,-4.15],[-31,-11.226],[-26,-14.818],[-12,-18.424],[-4,-18.2],
  [4,-19.38],[10,-24.21],[16,-22.63],[27,-19.9],[36,-14.228],[47,-8.953]])
const east=profile([[-37,6.17],[-31,7.726],[-18,7.941],[-12,9.142],[-7,13.283],[-4,18.815],
  [4,24.178],[9,21.053],[14,18.832],[24,15.155],[36,12.273],[47,8.08]])
const left=-10,right=7.95
const within=(p:XYZ[])=>p.length>=3

export function verge(s:Section,world:Campus){
  const vertex=(x:number,z:number):XYZ=>{
    const [u,v]=metric(jaoGrid,x,z)
    return [u,world.ground(x,z)+.017,v]
  }
  const surface=(p:XYZ)=>{
    const [u,h,v]=p
    if(Math.abs(Math.abs(v)-31)<1e-5&&u>=left&&u<=right){
      const y=lower.level(u,v)??upper.level(u,v)
      if(y!==undefined)return s.at(u,y,v)
    }
    if(Math.abs(v)<=31.0001&&(Math.abs(u-left)<1e-5||Math.abs(u-right)<1e-5)){
      const y=upper.level(u,v)
      if(y!==undefined)return s.at(u,y,v)
    }
    // Return to the painted path gradually to avoid a raised lip
    // shadowing the full width of the bicycle lane at the cut line.
    const fade=Math.min(1,Math.max(0,(v+37)*.74))
    return s.at(u,h-.0158*(1-fade),v)
  }
  const render=(poly:XYZ[],color:string,finish=MOWN)=>{
    if(!within(poly))return
    const points=poly.map(surface)
    for(let j=2;j<points.length;j++){
      const a=points[0],b=points[j-1],c=points[j]
      if(Math.abs((b[0]-a[0])*(c[2]-a[2])-(c[0]-a[0])*(b[2]-a[2]))<1e-8)continue
      const local=poly[0][2]>0
      s.g.tri(a,b,c,color,local?(finish===ASPHALT?CYCLE_PATH:GROUND_COVER):finish)
      if(local)s.g.mapUV(...pathUV(poly[0]),...pathUV(poly[j-1]),...pathUV(poly[j]))
    }
  }
  const apron=(p:XYZ[],south:boolean)=>{
    if(!within(p))return
    const x:Distance=(u,v)=>u-alignment(v)+width(v)
    const y:Distance=(u,v)=>alignment(v)+width(v)-u
    render(clip(p,(u,v)=>-x(u,v)),south?'#76904a':'#6b8646')
    render(clip(p,(u,v)=>-y(u,v)),south?'#678134':'#76904a')
    render(clip(clip(p,x),y),south?'#5c5a5a':'#716e69',ASPHALT)
  }
  const triangle=(a:XYZ,b:XYZ,c:XYZ)=>{
    const u=(a[0]+b[0]+c[0])/3,v=(a[2]+b[2]+c[2])/3
    if(Math.abs(v)<2.9||v>48.5||v< -38.5||u<west(v)-2||u>east(v)+2)return
    if(Math.abs(v)<29.6&&u>left+1.4&&u<right-1.4)return
    const side=v>0?1:-1
    let p=clip([a,b,c],(u,v)=>side*(v-jaoEdge(u,side))+.061)
    p=clip(clip(p,(u,v)=>u-west(v)),(u,v)=>east(v)-u)
    p=clip(p,(_,v)=>side>0?47-v:v+37)
    if(!within(p))return
    if(Math.abs(v)>29.5)apron(clip(p,(_,v)=>side*v-31),side>0)
    if(Math.abs(v)>32.5)return
    p=clip(p,(_,v)=>31-side*v)
    render(clip(p,u=>left-u),side>0?'#607c38':'#5a7438')
    render(clip(p,u=>u-right),side>0?'#577334':'#5c7139')
  }
  for(let x=-48;x<6;x++){
    let a=vertex(x,-293),b=vertex(x+1,-293)
    for(let z=-292;z<=-205;z++){
      const c=vertex(x,z),d=vertex(x+1,z)
      triangle(a,c,b)
      triangle(c,d,b)
      a=c;b=d
    }
  }
}
