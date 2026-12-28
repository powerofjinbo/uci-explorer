import {random} from './campus'
import type {BankPlant} from './flowerBanks'
import {fillBed} from './gardenBeds'
import {clippedHedge} from './scienceGardens'
import {artStudioGrid as grid,plan,type XY} from './surveySites'
import {studioField} from './artStudioSite'

const soil=(u:number,v:number)=>studioField.level(u,v)
const box=(x:number,z:number,u:number,v:number):XY[]=>[[x,z],[u,z],[u,v],[x,v]]
export function artStudioPlants(plant:BankPlant[],rand=random(722720)){
  const hedge=(line:XY[],width:number,h:number)=>clippedHedge(plant,rand,grid,soil,{line,width,h})
  const brush=(u:number,v:number,w:number,top:number,flower=0)=>{
    const base=soil(u,v)
    if(base===undefined)return
    const [x,z]=plan(grid,u,v)
    plant.push({x,z,base,top,w,d:w*(.78+.18*rand()),low:!flower,
      flower,light:.64+.294*rand(),yaw:rand()*6.283})
  }
  // The outer band turns the corner a few metres before the red
  // column. Leave room for the hydrant and the notices by the path.
  hedge([[-21.5,19.957],[-14.373,19.958],[-9.047,19.933]],.738,.414)
  hedge([[-12.376,19.216],[-9.249,19.216],[-9.249,17.976]],1.06,.977)
  fillBed(plant,rand,grid,box(-22.312,10.785,-19.181,19.825),soil,
    {h:.338,spacing:.947,ivy:true,light:.885,avoid:[[-21.987,19.071]]})
  fillBed(plant,rand,grid,box(-19.021,17.312,-11.131,19.683),soil,
    {h:.511,spacing:.81,ivy:true,light:.861})
  for(let i=0;i<8;i++){
    const x=-20.906+1.067*i
    brush(x,17.987+rand()*.502,1.671+.374*rand(),1.958+.663*rand())
    brush(x+.479,18.618+rand()*.262,1.153+.489*rand(),1.164+.701*rand(),i>2?.824:.067)
  }
  for(const [x,z,w,h] of [[-21.377,16.457,1.686,1.823],[-20.196,14.162,1.627,1.209],
    [-20.573,11.834,1.543,1.33],[-13.466,18.982,1.611,1.616],[-11.893,18.12,1.842,1.778]])
    brush(x,z,w,h,x< -19.864?0:.783)
  // Ground cover under the tall crowns is low and does not cross
  // the concrete lawn edging into the brick seating area.
  fillBed(plant,rand,grid,box(3.711,10.474,13.358,19.056),soil,
    {h:.293,spacing:1.17,skip:.168,ivy:true,light:.81,avoid:[[5.139,16.077],[9.37,13.75]]})
  hedge([[3.964,11.537],[3.964,10.616],[7.06,10.616]],.932,.905)
  hedge([[4.774,18.712],[10.979,18.712],[13.091,18.65],[13.081,16.338]],.798,.634)
  fillBed(plant,rand,grid,box(-22.367,2.011,-19.782,6.175),soil,
    {h:.409,spacing:.823,ivy:true,skip:.065})
  hedge([[-21.924,2.114],[-21.924,5.961],[-20.229,5.951]],.831,1.055)
  hedge([[-22.037,-16.908],[-22.037,-2.212]],.695,.458)
  fillBed(plant,rand,grid,box(35.983,14.729,39.262,19.387),soil,{h:.428,spacing:1.017,skip:.278})
  fillBed(plant,rand,grid,box(31.116,21.413,36.221,23.365),soil,{h:.365,spacing:.954,skip:.202,ivy:true})
}
