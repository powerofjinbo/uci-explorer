import { kriegerGrid, metric } from './surveySites'
import { bridge, landing, length, lower, span, upper } from './kriegerPlan'
import { grades, kriegerTreeWell, type Triangle } from './kriegerGrades'
export { kriegerBeds, kriegerTreeWell } from './kriegerGrades'

// Group the grade triangles into 3 m cells. The extra reach reserves
// neighbouring vertices of the 1 m world mesh for the excavation.
type Patch=Triangle & {
  left:number,right:number,back:number,front:number,du:number,dv:number,
  ab:number,bc:number,ca:number
}
const radius=1.23
const cells=new Map<number,Patch[]>()
const bin=(d:number)=>Math.floor(d/3)
for(const t of grades){
  const {a,b,c}=t
  const m=b[0]-a[0],n=b[1]-a[1],p=c[0]-a[0],q=c[1]-a[1]
  const det=m*q-p*n
  const left=Math.min(a[0],b[0],c[0]),right=Math.max(a[0],b[0],c[0])
  const back=Math.min(a[1],b[1],c[1]),front=Math.max(a[1],b[1],c[1])
  const h=b[2]-a[2],k=c[2]-a[2]
  const patch={...t,left,right,back,front,du:(h*q-k*n)/det,dv:(m*k-p*h)/det,
    ab:Math.hypot(m,n),bc:Math.hypot(p-m,q-n),ca:Math.hypot(p,q)}
  for(let j=bin(back-radius);j<=bin(front+radius);j++)
    for(let i=bin(left-radius);i<=bin(right+radius);i++){
      const key=i+64*j
      let list=cells.get(key)
      if(!list)cells.set(key,list=[])
      list.push(patch)
    }
}
const field=(u:number,v:number)=>cells.get(bin(u)+64*bin(v))
function covers(f:Patch,u:number,v:number,pad:number){
  if(u<f.left-pad||u>f.right+pad||v<f.back-pad||v>f.front+pad)return false
  const {a,b,c}=f
  return (b[0]-a[0])*(v-a[1])-(b[1]-a[1])*(u-a[0])>=-pad*f.ab&&
    (c[0]-b[0])*(v-b[1])-(c[1]-b[1])*(u-b[0])>=-pad*f.bc&&
    (a[0]-c[0])*(v-c[1])-(a[1]-c[1])*(u-c[0])>=-pad*f.ca
}
const height=(t:Patch,u:number,v:number)=>t.a[2]+(u-t.a[0])*t.du+(v-t.a[1])*t.dv
const well=kriegerTreeWell
export function kriegerSoil(u:number,v:number){
  if(Math.hypot(well.u-u,well.v-v)<=well.inside)return well.soil
  const list=field(u,v)
  if(list)for(const t of list)
    if(t.finish==='soil'&&covers(t,u,v,1e-7))return height(t,u,v)
}
export function plazaHeight(u:number,v:number){
  const list=field(u,v)
  if(!list)return
  const d=Math.hypot(well.u-u,well.v-v)
  if(d<well.r)return d<well.inside?well.soil:well.top
  for(const t of list)if(covers(t,u,v,1e-7))return height(t,u,v)
}

const near=(x:number,z:number)=>x>=-125&&x<=-32&&z>=-243&&z<=-130
// The bridge and the landing outside the double doors have pedestrian
// routes beneath them. From the plaza, continue underneath by default.
// The park gallery has only a narrow planting strip below its deck.
export function kriegerLevel(x:number,z:number,previous?:number,ceiling=Infinity){
  if(!near(x,z))return
  const [u,v]=metric(kriegerGrid,x,z)
  const {left,right}=bridge
  const inBridge=u>=left&&u<=right&&v>=landing.z&&v<=bridge.v
  const fromDeck=previous!==undefined&&previous>upper-.64
  if(inBridge&&fromDeck&&bridge.y<=ceiling)return bridge.y
  const side=Math.abs(v)
  if(side<=landing.z&&u>=-(side<landing.entry?landing.entryTop:landing.x)&&u<=landing.x&&
    (side>=span-.076||Math.abs(u)>=length)){
    if(u>=landing.cut&&lower<=ceiling)return lower
    if(upper<=ceiling&&(fromDeck||u< -23.25))return upper
  }
  const h=plazaHeight(u,v)
  if(h!==undefined&&h<=ceiling)return h
}

export function underKrieger(x:number,z:number,raw:number){
  if(!near(x,z))return raw
  const [u,v]=metric(kriegerGrid,x,z),list=field(u,v)
  if(!list)return raw
  let y=raw
  for(const t of list){
    if(!covers(t,u,v,radius))continue
    // Evaluate the graded approach only as far as its bounding box.
    // In particular, keep the low side of the four retaining walls
    // clear of the uncut terrain beneath the adjoining high planter.
    const h=height(t,Math.max(t.left,Math.min(u,t.right)),Math.max(t.back,Math.min(v,t.front)))
    y=Math.min(y,h-.085)
  }
  return y
}
