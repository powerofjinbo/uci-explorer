import type {BankPlant} from './flowerBanks'
import {random,TAU} from './campus'
import {musicMediaGrid as grid,plan} from './surveySites'
import {court} from './musicMediaSite'
import {musicMediaLights} from './musicMediaLights'

// The municipal surface returns pick out a low carpet beneath the
// trees, interrupted by taller clipped groups between the two doors.
export function musicMediaPlants(list:BankPlant[]){
  const lamps=musicMediaLights()
  const rand=random(726021)
  function grow(u:number,v:number,w:number,h:number,brightness:number,clipped:boolean){
    const base=court.level(u,v)
    if(base===undefined)return
    const [x,z]=plan(grid,u,v)
    if(lamps.some(light=>Math.hypot(light.x-x,light.z-z)<.234+w*.447))return
    list.push({x,z,base,w,d:w*(.851+.172*rand()),low:true,top:h,
      yaw:grid.angle+TAU*rand(),flower:0,hedge:clipped,light:brightness*(.921+.168*rand())})
  }
  function band(u:number,v:number,b:number,f:number,width:number,h:number,tone:number,clipped=false){
    const n=Math.max(1,Math.round(Math.hypot(b-u,f-v)/(width*.849)))
    const jitter=clipped?.063:.143
    for(let i=0;i<=n;i++){
      const x=u+(b-u)*i/n+(rand()-.5)*jitter
      const z=v+(f-v)*i/n+(rand()-.5)*jitter
      grow(x,z,width*(.899+.173*rand()),h*(.917+.176*rand()),tone,clipped)
    }
  }

  // The two transverse entrance paths are the light strips in the
  // orthophoto. Keep the hedge ends clear of the bins and doorways.
  for(const [u,b] of [[-21.914,-5.801],[-1.894,.903],[2.841,9.61]]){
    band(u,21.182,b,21.19,1.083,.361,.736)
    band(u+.137,22.118,b-.122,22.147,1.174,.334,.615)
    band(u,23.071,b,23.018,1.076,.393,.699)
  }
  for(const u of [-21.58,-17.21,-12.81,-6.554,-1.319,2.903,8.653])
    band(u,21.33,u+.033,22.967,1.241,.821,.617,true)
  for(const u of [3.046,4.489,5.988,7.411,8.971])
    band(u,24.237,u+.052,25.368,1.277,.738,.716,true)

  // West room and the bicycle hoops. The narrow return has a few
  // substantially higher shrubs in the shade of the blank wall.
  for(const v of [21.414,22.902,24.505,25.842,27.19])
    band(-47.203,v,-31.16,v+.011,1.658,v<24?.288:.218,.727)
  for(const x of [-47.227,-45.694])
    band(x,28.053,x-.124,35.948,1.526,.379,.693)
  band(-42.909,24.408,-42.949,26.428,1.262,1.164,.574,true)
  band(-45.318,30.697,-45.366,34.931,1.564,1.467,.631,true)
  band(-47.082,26.968,-46.096,26.97,1.412,1.019,.746,true)

  // Facing the lawn, the bright shoulder at the retaining wall sits
  // below a second, taller bank beside the concrete arcade.
  band(12.693,26.236,12.71,32.243,.813,.771,.662,true)
  band(31.316,21.112,31.332,33.257,.772,.322,.689)
  band(32.612,21.246,32.727,33.002,1.127,1.011,.834,true)
  band(32.172,21.341,32.153,32.893,1.073,.887,.744)
  band(39.543,16.462,45.767,16.604,1.309,.621,.681,true)
  band(39.553,17.699,45.815,17.756,1.263,.535,.737)
  band(35.16,49.547,35.324,52.37,1.237,.743,.598,true)
  for(const v of [51.288,52.423,53.496])
    band(v<53?10.56:10.952,v,12.559,v,1.079,.266,.842)
}
