import type {Path,Tree} from './campus'
import {registerTrees} from './registeredTrees'
import {CourtGrade,courtSurface,profile} from './highBayGrade'
import {healthTwoGrid as grid,outlineAt,plan,type XY} from './surveySites'
import {back,east,north,porch,recess,tip,west} from './healthTwoPlan'

// The two longitudinal walks do not share a datum. On the north end
// the parking apron stands more than a metre above the arcade.
export const pavement=new CourtGrade()
const us=[tip,north,-28.5,-25,-20,-15,-10,-7,-4,porch,-1,2,3.817,5.773,8,12,16,20,21.436]
export const arcade=profile([[tip,4.229],[north,4.307],[-28.5,4.458],[-25,4.536],[-20,4.798],[-15,5.148],
  [-10,5.532],[-7,5.775],[-4,6.045],[-1,6.252],[2,6.405],[3.817,6.539],[5.773,6.561],
  [8,6.63],[12,6.729],[16,6.897],[21.436,7.043]])
const rear=profile([[north,5.532],[-28.5,5.641],[-25,5.743],[-20,5.891],[-15,6.064],[-10,6.25],
  [-7,6.328],[-4,6.486],[-1,6.53],[3.817,6.6],[8,6.654],[12,6.815],[16,6.944],[21.436,7.098]])
const reach=(u:number,v:number)=>arcade(u)-.021*(v-west)
pavement.pad(us.slice(0,10),[recess,west],u=>arcade(u),'walk',.905)
pavement.pad(us,[west,5.847],reach,'walk',.811)
pavement.pad([-34.763,tip,north],[east,recess],(u,v)=>4.223+.052*(u-tip)-.011*v,'walk',.597)
pavement.pad([-34.763,tip],[recess,west,5.847],u=>4.229+.052*(u-tip),'walk',.649)
pavement.pad(us.slice(1),[-9.462,east],(u,v)=>rear(u)+.018*(v-east),'walk',.815)
// Parking stalls terminate at the service walk. Register the return
// below the hood independently of the street surface to the east.
const carPark=profile([[-28.5,5.498],[-25,5.559],[-20,5.835],[-15,6.004],[-10,6.162],
  [-4,6.416],[-1,6.466],[3.817,6.486],[8,6.521],[12,6.69],[16,6.883],[21.436,7.119]])
pavement.pad(us.slice(2),[-21.673,-16.323,-14.333,-9.462],
  (u,v)=>v> -9.48?rear(u)-.042:carPark(u)-.01*Math.abs(v+16),'stall',.817)
pavement.pad([1.036,2.693],[east,back],rear,'walk',.713)
// The tree canopy hides the cross-walk in the 2026 orthophoto. Its
// 2022 footprint is clear between the two central pairs of columns.
const toe=profile([[5.847,5.286],[8.11,5.193],[10.22,5.103],[12.44,4.994],[14.831,4.821]])
pavement.pad([-13.228,-11.688],[5.847,8.11,10.22,12.44,14.831],(u,v)=>
  toe(v)+(u+12.458)*.044,'walk',.483)
pavement.slab([[-1.925,5.847],[2.753,5.847],[2.35,7.861],[1.834,8.967],
  [.768,9.288],[-.948,8.372],[-1.817,7.131]],reach,'walk',.448)
// The planted verge drops from the high walk towards the boulevard.
const verge=profile([[2.753,6.139],[5.773,6.081],[8,6.247],[12,6.412],[16,6.552],[20,6.784]])
pavement.pad([2.753,3.817,5.773,8,12,16,20],[5.847,9.691],
  (u,v)=>v<6?reach(u,v):verge(u),'earth',.563)
const surface=courtSurface(pavement,grid,39)
export const healthTwoLevel=surface.level,underHealthTwo=surface.under
export const healthTwoArrival=plan(grid,3.557,5.264)
export function healthTwoPaths(paths:Path[],trees:Tree[]){
  // These apparent stems on the parking walk belong to the facade
  // and the 9.04 m entry hood. No crowns appear in either orthophoto.
  registerTrees(trees,grid,[],[[733,16],[733,24],[733,34]])
  const add=(id:number,w:number,...p:XY[])=>{
    if(!paths.some(t=>t.id===id))paths.push({id,k:'walk',w,p:outlineAt(grid,p)})
  }
  add(-6091,1.507,[-12.458,14.945],[-12.458,4.731],[4.784,4.73],[4.784,3.938])
  add(-6092,1.764,[-34.718,4.689],[-29.017,4.689],[4.784,4.73],[20.045,4.737])
  add(-6093,1.574,[1.861,-18.251],[1.861,-6.743])
}
