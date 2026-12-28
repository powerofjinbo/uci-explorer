import type {BankPlant} from './flowerBanks'
import {random,TAU} from './campus'
import {cohenTheatreGrid,contemporaryGrid,plan,type Axis,type XY} from './surveySites'
import {bars,plantingBeds} from './cohenTheatreSite'
import {includes} from './plazaSite'
import {grid,type Bed} from './trevorCourtPlan'
import {gardenGrade,studioGrade,theatreField} from './trevorCourtSite'
import {productionGrid,streetV} from './trevorCourtStudio'
import {backBeds} from './trevorCourtLane'
import {southBeds} from './trevorCourtSouth'
import {alleyWells} from './trevorCourtEast'
import {driveBeds} from './trevorCourtDock'
import {ivyBed} from './trevorCourtMesa'
import {forecourtBeds,forecourtLamps,lightBoxes} from './trevorCourtEntry'
import {lawnBeds} from './trevorCourtLawn'

type Matrix=(u:number,v:number,w:number)=>void
type Style=Partial<Pick<BankPlant,'low'|'flower'|'gold'|'ivy'|'hedge'|'trained'|'climber'|'light'|'yaw'>>
type Soil=(u:number,v:number)=>number|undefined

function clearance(path:XY[],x:number,z:number){
  let best=Infinity
  for(let i=0;i<path.length;i++){
    const [u,v]=path[i],[a,b]=path[(i+1)%path.length]
    const dx=a-u,dz=b-v
    const t=Math.max(0,Math.min(1,((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz)))
    best=Math.min(best,Math.hypot(x-u-dx*t,z-v-dz*t))
  }
  return best
}

// Use a staggered grid in each individual bed. Vary the spread in plan
// as well as the height and leave the paving and stair rails uncovered.
function sow(path:XY[],pitch:number,rnd:()=>number,accept:Matrix){
  const xs=path.map(p=>p[0]),zs=path.map(p=>p[1])
  const a=Math.min(...xs),b=Math.max(...xs),c=Math.min(...zs),d=Math.max(...zs)
  const m=Math.max(1,Math.round((b-a)/pitch)),n=Math.max(1,Math.round((d-c)/(.89*pitch)))
  for(let i=0;i<m;i++)for(let j=0;j<n;j++){
    const x=a+(i+.32+.34*(j%2)+.30*(rnd()-.5))*(b-a)/m,z=c+(j+.36+.28*rnd())*(d-c)/n
    if(!includes(path,x,z))continue
    const rim=clearance(path,x,z)
    if(rim<.174*pitch)continue
    accept(x,z,Math.min(rim*2.9,pitch*(1.15+.44*rnd())))
  }
}

export interface Tuft {u:number;v:number;base:number;w:number;h:number;bronze:boolean}
export function cohenTufts(){
  const rnd=random(713151)
  const tufts:Tuft[]=[]
  for(const b of plantingBeds){
    if(b.id==='hedge bed')continue
    const planter=b.id==='annex planter'
    sow(b.path,planter?.63:.656,rnd,(u,v,w)=>{
      if(planter&&clearance(b.path,u,v)<.25)return
      if(bars.some(r=>u>r.a-.16&&u<r.b+.16&&v>r.v-.145&&v<r.d+.145))return
      const h=(planter?.483:.332)+.215*rnd()
      tufts.push({u,v,base:b.level(u,v),w,h,bronze:rnd()<.715})
    })
  }
  return tufts
}

export function trevorCourtPlants(list:BankPlant[]){
  const rnd=random(721711),toss=()=>rnd()-.5
  function put(frame:Axis,base:number|undefined,u:number,v:number,w:number,d:number,h:number,s:Style={}){
    if(base===undefined)throw new RangeError('Missing planting grade at '+[u,v])
    const [x,z]=plan(frame,u,v)
    const {yaw,...rest}=s
    list.push({x,z,base,w,d,top:h,relative:true,yaw:frame.angle+(yaw??rnd()*TAU),
      low:false,flower:0,light:.665+.267*rnd(),...rest})
  }
  const scatter=(b:Bed,pitch:number,fn:Matrix)=>sow(b.ring,pitch,rnd,fn)
  function plant(frame:Axis,ground:Soil){
    return (u:number,v:number,w:number,h:number,s:Style={})=>
      put(frame,ground(u,v),u,v,w,w*(.843+.21*rnd()),h,s)
  }
  const theatre=plant(grid,(u,v)=>theatreField.level(u,v))
  const gallery=plant(contemporaryGrid,(u,v)=>gardenGrade.level(u,v))
  const studio=plant(productionGrid,(u,v)=>studioGrade.level(u,v))

  // Deep evergreen pocket below the open stringers. Low clustered
  // returns near the western cheek are shrubs, despite one catalogue
  // entry there having been classified as a small tree.
  for(const [i,b] of backBeds.entries()){
    scatter(b,i===3?.817:1.02,(u,v,w)=>{
      if(i===1&&u< -5.47&&(v< -20.9||v> -17.77))return
      const h=i===3?.397+.235*rnd():i===1?.48+.35*rnd():.42+.346*rnd()
      theatre(u,v,w,h,{low:i!==1&&rnd()<.24,hedge:i!==3,light:.62+.25*rnd()})
    })
  }
  for(const z of [-16.89,-21.85])for(const [u,v,w,h] of [
    [-6.56,z,1.63,1.492],[-5.826,z-.354,1.32,1.179],[-6.86,z+.549,1.136,1.052],
  ])theatre(u,v,w,h,{hedge:true,light:.717+.075*toss()})
  for(const [x,z] of alleyWells)for(let i=0;i<5;i++){
    const a=i*TAU/5+.133
    theatre(x+.513*Math.cos(a),z+.513*Math.sin(a),.29,.163+.082*rnd(),{low:i%3===0})
  }

  for(const [i,b] of southBeds.entries()){
    if(b.grass)continue
    scatter(b,i===0?.927:1.13,(u,v,w)=>{
      if(Math.hypot(u-16.42,v-30.85)<.712||Math.hypot(u-9,v-24.7)<.885)return
      if(i===0&&v<26.482&&u> -1.42&&u<8.96)return
      const tall=i===3&&v<28
      theatre(u,v,w,tall?.58+.543*rnd():.345+.254*rnd(),
        {ivy:i===3,hedge:i===0,low:i===1,light:.609+.205*rnd()})
    })
  }

  // Soft divisions between hard running-bond bands at the entrance.
  // The glowing seat bases abut the beds on three different sides.
  for(const b of forecourtBeds)scatter(b,.765,(u,v,w)=>{
    if(lightBoxes.some(([x,z])=>Math.abs(u-x)<1.023&&Math.abs(v-z)<1.023))return
    if(forecourtLamps.some(([x,z])=>Math.hypot(u-x,v-z)<.435))return
    const tall=u< -39
    gallery(u,v,w,(tall?.27:.172)+rnd()*(tall?.21:.167),{
      hedge:!tall,low:tall&&rnd()<.53,light:.627+.206*rnd(),
    })
  })
  for(const [i,b] of lawnBeds.entries()){
    if(b.grass)continue
    scatter(b,i===0?.812:1.28,(u,v,w)=>{
      const high=i===0||u< -18.14
      gallery(u,v,w,high?.521+.437*rnd():.181+.23*rnd(),{
        ivy:high,low:i===1&&rnd()<.217,light:.608+.226*rnd(),
      })
    })
  }
  for(const [i,b] of driveBeds.entries())scatter(b,i===3?.885:.942,(u,v,w)=>{
    if(i===3&&(Math.hypot(u+30.49,v-3.49)<.535||Math.hypot(u+28.84,v-3.76)<.529))return
    studio(u,v,w,(i===3?.53:.323)+.305*rnd(),{hedge:i===3,low:i===0,light:.564+.247*rnd()})
  })
  scatter(ivyBed,.791,(u,v,w)=>{
    if(Math.hypot(u+14.98,v-10.44)<.612||Math.hypot(u-7.3,v-13.05)<.381)return
    studio(u,v,w,.312+.21*rnd(),{low:rnd()<.17,ivy:true,light:.629+.183*rnd()})
  })

  // Ivy climbs the end of the street wall and returns towards the
  // painted projection. Its top is a world elevation below the beam.
  const climb=(u:number,v:number,w:number,d:number,y:number,yaw:number)=>{
    const ground=studioGrade.level(u,v)
    put(productionGrid,ground,u,v,w,d,y-ground!,
      {trained:true,climber:true,ivy:true,yaw,light:.573+.226*rnd()})
  }
  for(let i=0;i<11;i++){
    const u=1.824+.651*i
    climb(u,streetV(u)+.213+.011*i,.937+.235*rnd(),.378+.052*i,
      1.42+.54*toss()-.19*Math.cos(2.45*i),Math.atan(.15362))
  }
  for(const v of [12.53,13.115,13.63])climb(8.989,v,.774,.595,.901+.403*rnd(),Math.PI/2)

  // Robert Cohen Theatre. The hedge has a flatter top than the
  // bronze grasses under the lettered beam.
  const hedge=plantingBeds.find(b=>b.id==='hedge bed')!
  for(let j=0;j<9;j++){
    const u=-20.033+1.002*j,v=6.207+.078*toss()
    put(cohenTheatreGrid,hedge.level(u,v),u,v,1.288,.941,1.57+.126*toss(),{
      hedge:true,trained:true,yaw:.02*toss(),light:.543+.223*rnd(),
    })
  }
  for(const t of cohenTufts())put(cohenTheatreGrid,t.base,t.u,t.v,t.w,t.w*.943,t.h,{
    low:!t.bronze,flower:t.bronze?.404:0,light:t.bronze?.527:.765,
  })
}
