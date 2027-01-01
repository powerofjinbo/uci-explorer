import {CourtGrade,courtSurface,profile} from './highBayGrade'
import {deckEnd,tableLine,towerTables} from './engineeringSite'
import {engineeringGrid,metric} from './surveySites'
import {east,elbow,entry,north,sill,tail,west} from './vehiclePlan'
import {bankEdge,bend,lowEdge,vehicleWalk} from './vehicleWalk'

export const vehicleField=new CourtGrade()
const f=vehicleField

// The loading platform sits partly below the podium. A short flight
// occupies the gap between its return and the lab wall. Riser count
// is inferred from the two measured levels and the length of that gap.
export const dock={left:22.736,right:25.77,end:-19.52,turn:1.552,high:2.791,low:1.899}
export const stairs={start:23.556,n:5,run:.294}
export const toe=dock.turn+stairs.n*stairs.run
export function stairTop(i:number){
  return dock.high-(dock.high-dock.low)*(i+1)/(stairs.n+1)
}
const apron=profile([[dock.right,dock.low],[27.7,1.862],[entry.x-entry.half,sill],
  [entry.x+entry.half,sill],[34,1.665],[39.5,1.536],[41.55,1.498],[45.81,1.432],
  [50.277,1.416],[53.21,1.401],[57.82,1.393],[65.21,1.424],[69.4,1.473],[71.496,1.511]])
const crossfall=profile([[-9.34,-.089],[-8.41,-.133],[-4,-.063],[-1,0],[4.526,.011]])
export const asphaltY=(u:number,v:number)=>apron(u)+
  Math.max(0,v-1.76)*.008*Math.min(1,Math.max(0,(u-31.38)/7))+
  crossfall(v)*Math.min(1,Math.max(0,(u-44)/10))

function service(){
  f.pad([dock.left,dock.right],[dock.end,dock.turn],()=>dock.high,'walk',1.63)
  for(let i=0;i<stairs.n;i++){
    const v=dock.turn+i*stairs.run,y=stairTop(i)
    f.pad([stairs.start,dock.right],[v,v+stairs.run],()=>y,'walk',0)
    f.side([stairs.start,y,v+stairs.run],[dock.right,y,v+stairs.run],.174)
    f.side([dock.right,y,v],[dock.right,y,v+stairs.run],y-1.822)
  }
  f.pad([dock.left,stairs.start],[dock.turn,north],()=>dock.low,'walk')
  f.pad([stairs.start,dock.right],[toe,north],()=>dock.low,'walk')
  // Both skins of the entrance and the threshold sit on this level.
  // Its speckled epoxy is in the lab mesh.
  f.pad([west,elbow],[north,tail],()=>sill,'step',0)
  const us=[dock.right,27.7,entry.x-entry.half,entry.x+entry.half,34,39.5,
    east,41.55,45.81,50.277,53.21,57.82,65.21,69.4,71.496]
  f.pad(us,[-9.34,-8.41,-4,-1,1.76,north],asphaltY,'stall',.864)
  const margin=profile([[39.5,-14.64],[east,-14.339],[41.55,-14.085],[45.81,-11.87],
    [49.605,-9.425],[50.277,-9.34]])
  const turn=[...us.slice(0,9),49.605,50.277]
  f.run(turn,margin,()=>-9.34,asphaltY,'stall',false,.731)
  f.run(turn.slice(5),u=>margin(u)-.197,margin,(u,v)=>asphaltY(u,v)+.128,'curb',false,.361)
  f.pad(us.slice(9),[-9.536,-9.34],(u,v)=>asphaltY(u,v)+.128,'curb',.361)
  f.pad(us.slice(0,6),[dock.end,-14.64],asphaltY,'walk',.997)
  f.pad([42.836,50.277],[north,9.65],()=>1.511,'walk',.588)
}

service()
vehicleWalk(f)
const surface=courtSurface(f,engineeringGrid,87)
export const underVehicle=surface.under
export const vehicleLevel=surface.level
// The upper court is the default surface on the deck. Entering from
// the service road, preserve the lower level under its jutting beams.
export function loadingLevel(x:number,z:number,previous?:number,ceiling?:number){
  if((previous??10)>5.82&&(ceiling??12)>=7.225)return
  if(x<150||x>177||z<101||z>129)return
  const [u,v]=metric(engineeringGrid,x,z)
  if(u>=dock.left&&u<=deckEnd&&v>=dock.end&&v<=north)return f.level(u,v)
}

export function vehicleObstacle(x:number,z:number,y:number,r:number){
  if(x<134||x>225||z<92||z>163)return false
  const [u,v]=metric(engineeringGrid,x,z)
  const hit=(a:number,b:number,c:number,d:number)=>u+r>a&&u-r<b&&v+r>c&&v-r<d
  if(y>6.38){
    if(hit(deckEnd-.56,deckEnd+.052,-23.33,23.33)||hit(22.073,deckEnd,23.19,23.416))return true
    if(Math.abs(u-tableLine)<1.43&&towerTables.some(z=>(u-tableLine)**2+(v-z)**2<(r+.988)**2))return true
    if(hit(-9,15.31,23.19,23.416))return true
    if(u>=bend[2][0]&&u<=54.17&&v>=bankEdge(u)-r&&v<=lowEdge(u)+r)return true
  }
  if(y>=5.38)return false
  if(hit(dock.left-.2,dock.left,dock.end,north))return true
  if(hit(dock.left,dock.left+1.012,-7.884,-5.921))return true
  if(hit(dock.right-.066,dock.right+.036,dock.end,toe+.142))return true
  if(hit(stairs.start-.042,stairs.start+.064,dock.turn-.31,toe+.142))return true
  if(hit(42.81,50.32,4.772,9.734)||hit(east-.09,east+.09,8.967,12.36))return true
  if(hit(41.731,48.226,1.991,4.438))return true
  return false
}
