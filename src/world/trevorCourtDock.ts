import {type CourtGrade} from './highBayGrade'
import {add,cuts,flat,mix,prop,rect,ribbon,sections,vertex,type Bed} from './trevorCourtPlan'
import {curbY,dock723 as dock,gardenWest,house723 as hall,mesa,mesaV,rearLine,streetV} from './trevorCourtStudio'

const west=gardenWest[0],bay=-27.29,shelf=-25.13,returnV=-1.685
const corner=-32.24,bank=-31.61,mouth=streetV(hall.w)
export const driveBeds:Bed[]=[
  {name:'Studio north oak',ring:rect(-23.69,-12.89,-21.63,dock.n)},
  {name:'Studio terrace bed',ring:rect(west,hall.n,-27.22,-10.60)},
  {name:'Service apron bed',ring:rect(west,-8.93,bay,.78)},
  {name:'Loading bay pine',ring:rect(bank,.78,bay,4.85)},
]

const apron=sections([west,-28.4,bay,shelf,dock.w],[-10.6,-8.93,-7,-5.36,-3.4,returnV,-.8,.78],[
  [-360,-351,-354,-358,-358],[-362,-362,-362,-361,-362],[-385,-378,-355,-357,-355],
  [-390,-384,-375,-358,-354],[-389,-380,-368,-358,-357],[-394,-393,-375,-358,-357],
  [-394,-397,-434,-358,-357],[-387,-396,-443,-447,-447],
])

function platform(f:CourtGrade){
  // Two planted pockets face the lawn. The top of the large
  // loading platform itself is drawn by 723.
  const us=[west,-28.4,-27.22,-26,dock.w,-23.69,-21.63,-20,hall.w]
  const zs=[hall.n,-12.89,dock.n]
  const fore=(x:number,z:number)=>{
    const end=x<dock.w?apron(x,dock.n):dock.y
    return mix(rearLine(x),end,prop(z,hall.n,dock.n))
  }
  for(let i=1;i<us.length;i++){
    const xs=us.slice(i-1,i+1)
    add(f,xs,zs.slice(0,2),fore,i<3?'earth':'walk')
    add(f,xs,zs.slice(1),fore,i===6||i<3?'earth':'walk')
  }
  add(f,[dock.w,hall.w],[dock.n,dock.s],flat(dock.y),'step')
  add(f,[west,-28.4,bay,shelf,dock.w],[dock.n,-8.93],apron)
  const rows=[-8.93,-7,-5.36,-3.4,returnV]
  add(f,[bay,shelf,dock.w],rows,apron)
  add(f,[shelf,dock.w],[returnV,dock.s],apron)
  add(f,[west,-28.4,bay],[...rows,-.8,.78],apron,'earth')
}

const driveXs=[bay,-26,-24.6,-23,-21,-19,hall.w]
// The parked vehicle is present in both aerials. Only interpolate the
// inclined pavement between its wheels, ignoring the roof of the truck.
const pit=sections(driveXs,[-.8,0,1,2,3,4,5,5.98,mouth],[
  [-451,-462,-470,-474,-476,-473,-471],[-445,-469,-476,-477,-483,-479,-475],
  [-434,-452,-463,-471,-472,-470,-468],[-406,-418,-446,-457,-462,-459,-457],
  [-397,-406,-430,-443,-446,-446,-444],[-393,-393,-419,-429,-438,-440,-438],
  [-391,-389,-410,-418,-426,-428,-431],[-388,-392,-405,-408,-415,-418,-422],
  [-392,-394,-394,-395,-401,-408,-411],
])
export function bayHeight(x:number,z:number){
  if(z<=mouth)return pit(x,z)
  return mix(pit(x,mouth),curbY(x),prop(z,mouth,mesaV(x)))
}

function driveway(f:CourtGrade){
  add(f,[bay,-26,shelf],[returnV,dock.s],(x,z)=>
    mix(-4.55-.037*(x-bay),pit(x,dock.s),prop(z,returnV,dock.s)),'stall')
  add(f,driveXs,[dock.s,0,1,2,3,4,5,5.98,mouth],pit,'stall')
  const xk=mesa.map(([x])=>x)
  const ts=cuts(...driveXs,...xk.filter(x=>x>bay&&x<hall.w))
  ribbon(f,ts.map(x=>[
    vertex([x,mouth],pit(x,mouth)),vertex([x,mesaV(x)-.83],bayHeight(x,mesaV(x)-.83)),
  ]),'stall')
  f.run(ts,x=>mesaV(x)-.83,mesaV,bayHeight,'curb')
}

// The sloping bank under the pine is higher than the drive, even though
// the tree trunk and the loading door are nearly collinear in the photo.
function pine(f:CourtGrade){
  const sidewalk=(x:number,z:number)=>mix(-3.768,-3.73,prop(z,-5.36,4.85))-.026*(x-corner)
  add(f,[corner,bank,west],[-5.36,-3.4,-1,.78],sidewalk)
  add(f,[corner,bank],[.78,2.72,4.85],sidewalk)
  const xs=[bank,-30.15,-28.91,bay],zs=[.78,1.4,2.75,3.84,4.85]
  const bankY=sections(xs,zs,[[-353,-345,-359,-392],[-326,-311,-309,-351],[-328,-307,-309,-355],
    [-350,-331,-331,-373],[-369,-365,-370,-384]])
  add(f,xs,zs,bankY,'earth')
  const us=cuts(corner,...xs,...mesa.map(([u])=>u).filter(x=>x<bay))
  ribbon(f,us.map(x=>[
    vertex([x,4.85],x<=bank?sidewalk(x,4.85):bankY(x,4.85)),
    vertex([x,mesaV(x)],curbY(x)),
  ]),'walk')
}
export function productionDock(f:CourtGrade){
  platform(f)
  driveway(f)
  pine(f)
}
