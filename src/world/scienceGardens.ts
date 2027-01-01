import type {BankPlant} from './flowerBanks'
import {croulGrid,pslhGrid,highBayGrid,parkviewGrid,plan,type Axis,type XY} from './surveySites'
import {beds} from './pslhSite'
import {forkLevel} from './croulFork'
import {parkviewField,parkviewHedges} from './parkviewSite'
import {naturalGrid,naturalOneGrid} from './surveySites'
import {delivery,dock,hedgeA,hedgeB} from './naturalServiceSite'
import {dropField,dropGrid,vergeBed} from './naturalDropSite'
import {fillBed} from './gardenBeds'
import {highBayField} from './highBaySite'

type Random=()=>number
type Ground=(u:number,v:number)=>number|undefined
export type HedgeLine={line:XY[],width:number,h:number}

// Keep each hedge segment on its measured centre line, including the
// bends. The small overlaps hide the joins but leave real gaps for stems.
export function clippedHedge(list:BankPlant[],rand:Random,grid:Axis,level:Ground,
    hedge:HedgeLine,skip:(u:number,v:number)=>boolean=()=>false){
  const {line,width,h}=hedge
  for(let k=1;k<line.length;k++){
    const [a,b]=line[k-1],[c,d]=line[k]
    const yaw=grid.angle+Math.atan2(d-b,c-a)
    const length=Math.hypot(c-a,d-b),n=Math.ceil(length/1.145)
    for(let j=0;j<n;j++){
      const t=(j+.5)/n
      const u=a+(c-a)*t,v=b+(d-b)*t
      if(skip(u,v))continue
      const [x,z]=plan(grid,u,v),base=level(u,v)
      list.push({x,z,base,low:true,flower:0,trained:true,hedge:true,yaw,
        top:h*(.976+.048*rand()),light:.54+.17*rand(),w:length/n*1.035,d:width*(.942+.058*rand())})
    }
  }
}
function ivy(list:BankPlant[],rand:Random){
  const trunks=[[27.31,-13.99],[28.5,-1.37],[28.92,10.93]]
  for(const [i,p]of beds.entries()){
    const [a,b]=trunks[i]
    const m=Math.round((p.b-p.a)/.976),n=Math.round((p.d-p.v)/.88)
    for(let j=0;j<n;j++)for(let k=0;k<m;k++){
      const u=p.a+.826+(p.b-p.a-1.652)*(k+.145*(rand()-.5))/(m-1)
      const v=p.v+.829+(p.d-p.v-1.658)*(j+.154*(rand()-.5))/(n-1)
      // The south bed is densely carpeted. More of the mulch is visible
      // by the recessed uplight and on the north walk.
      const dist=Math.hypot(u-a,v-b)
      if(dist<(i===2?.76:1.13))continue
      if(i===1&&(Math.hypot(u-26.07,v+1.88)<.865||rand()<.376))continue
      if(i===0&&rand()<.163)continue
      const [x,z]=plan(pslhGrid,u,v),w=1.109+.117*rand()
      const h=(i===2?.194:.122)+.113*rand()
      list.push({x,z,base:p.soil,w,d:w*.917,top:h,low:true,ivy:true,flower:0,
        light:.812+.31*rand(),yaw:rand()*6.283})
    }
  }
}
function forkPlanting(list:BankPlant[],rand:Random){
  // Repeated 0.6–0.8 m high returns at both ends of the island.
  // The middle is mostly lower ground cover under five separate crowns.
  for(const v of [-18.61,-17.66,-16.71,-15.76,-14.81,-13.86,9.819,10.853]){
    const left=v<0?41.63-.144*(v+15):38.154
    const w=v<0?6.821:5.896
    for(let j=0;j<6;j++){
      const u=left+w*(j+.5)/6,base=forkLevel(u,v)!
      const [x,z]=plan(croulGrid,u,v)
      list.push({x,z,base,top:.594+.217*rand(),low:true,flower:0,hedge:true,trained:true,
        w:w/5.69,d:1.045,yaw:croulGrid.angle-.143,light:.603+.175*rand()})
    }
  }
  for(let i=0;i<57;i++){
    const v=-12.671+21.488*rand()
    const u=39.496-.147*v+.727+5.202*rand()
    if(Math.abs(u-41.807+.167*v)<.71||Math.hypot(u-41.06,v-7.31)<.99)continue
    const [x,z]=plan(croulGrid,u,v)
    list.push({x,z,base:forkLevel(u,v),top:.149+.142*rand(),low:true,flower:0,ivy:true,
      w:1.023+.184*rand(),d:.91+.09*rand(),yaw:rand()*6.283,light:.703+.252*rand()})
  }
}
function parkviewPlanting(list:BankPlant[],rand:Random){
  const ground=(u:number,v:number)=>parkviewField.level(u,v)
  for(const edge of parkviewHedges)clippedHedge(list,rand,parkviewGrid,ground,edge)
  // The bank rises sharply over the short west stair. Sample the toe
  // of each plant too, so it grows into the bank on its uphill side.
  for(let j=0;j<15;j++)for(let i=0;i<8;i++){
    const u=-29.493+i*.899+.25*(j%2)+.141*(rand()-.5)
    const v=-1.237+j*.853+.227*(rand()-.5)
    if(v<.32&&Math.abs(u+24.51)<.722)continue
    const h=ground(u,v)
    if(h===undefined)continue
    const [x,z]=plan(parkviewGrid,u,v)
    const foot=Math.min(h,ground(u,v-.29)??h,ground(u-.25,v)??h,ground(u+.25,v)??h)
    const width=1.2+.28*rand(),height=.335+.217*rand()
    list.push({x,z,base:foot-.024,top:height+h-foot,low:true,flower:0,ivy:true,
      w:width,d:width*.893,light:.958+.361*rand(),yaw:rand()*6.283})
  }
}

export function scienceGardens(list:BankPlant[],rand:Random){
  ivy(list,rand)
  forkPlanting(list,rand)
  parkviewPlanting(list,rand)
  const soil=(u:number,v:number)=>highBayField.level(u,v)
  clippedHedge(list,rand,highBayGrid,soil,{line:[[-17.419,12.139],[9.74,12.139]],width:1.04,h:1.018},
    u=>[-12.13,-4.45,3.5].some(x=>Math.abs(x-u)<.517))
  clippedHedge(list,rand,highBayGrid,soil,{line:[[-22.516,-10.75],[-22.516,10.5]],width:.728,h:1.05})
  // Keep the lower planting below the stone cap at the corners. The
  // larger clipped shrubs sit well to the rear of the two signposts.
  const drop=(u:number,v:number)=>dropField.level(u,v)
  for(const [line,width,h] of [
    [[[24.965,-2.75],[30.737,-2.75],[30.737,-3.612]],.824,.225],
    [[[25.391,-3.72],[25.891,-6.337],[29.839,-4.102]],1.043,.422],
    [[[25.085,5.227],[30.94,5.227],[32.455,7.949]],.889,.271],
    [[[25.684,6.272],[27.74,9.448],[29.76,9.448],[31.213,7.192]],1.461,.829],
    [[[20.664,10.871],[23.782,15.785],[22.791,17.27],[19.042,17.053]],1.147,.606],
  ] as [XY[],number,number][])clippedHedge(list,rand,dropGrid,drop,{line,width,h})
  fillBed(list,rand,dropGrid,vergeBed,drop,{h:.389,spacing:1.068,avoid:[[18.189,-10.322]]})
  fillBed(list,rand,naturalGrid,[[-48.881,-19.39],[-47.138,-19.31],[-47.17,10.312],[-48.714,10.094]],
    (u,v)=>delivery.level(u,v),{h:.523,spacing:.893,skip:.096,
      avoid:[[-47.993,-16.577],[-48.148,-6.163],[-47.732,1.41],[-47.708,9.066]]})
  for(const line of [hedgeA,hedgeB])
    clippedHedge(list,rand,naturalGrid,(u,v)=>delivery.level(u,v),{line,width:.921,h:.767})
  for(const line of [[[-52.86,-8.135],[-52.892,3.43]],[[-52.46,6.91],[-52.578,15.48]]] as XY[][])
    clippedHedge(list,rand,naturalOneGrid,(u,v)=>dock.level(u,v),{line,width:1.07,h:.701})
}
