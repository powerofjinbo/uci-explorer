import {random} from './campus'
import type {BankPlant} from './flowerBanks'
import {bedSpots} from './gardenBeds'
import {athleticsGrid as grid,plan,type XY} from './surveySites'
import {entryPoint} from './athleticsPlan'
import {lowerLevel,slabLevel,slabs} from './athleticsSite'
import {gardenGrade} from './athleticsGardenSite'
import {hydrant} from './athleticsGardenStreet'

// Roots on the old lamp verge, oak court and east bank follow those
// slabs. In particular, do not snap the oak understorey to the terrace
// four metres above it, or the toe of the bank to the bridge.
const existing=slabs.filter(s=>s.kind==='bed')
export function athleticsSoil(u:number,v:number){
  const g=gardenGrade.level(u,v)
  if(g!==undefined)return g
  for(const bed of existing){
    const y=slabLevel(bed,u,v)
    if(y!==undefined&&y===lowerLevel(u,v))return y
  }
}
type Point=[u:number,v:number,width:number,h:number]
type Form='low'|'ivy'|'hedge'|'brush'
const pine:XY=[29.18,-12.13],oak:XY=[18.5,1.15]
const islandTrees:XY[]=[[42.34,18.12],[43.15,18.4],[44.73,17.94]]

// In the 2024 overhead the individual new crowns are separate. By
// 2026 they join across the slope just above the hydrant. Keep the
// narrow tongue of bare mulch between the last two and the fire lane.
const island:Point[]=[
  [37.05,18.1,1.16,.201],[37.34,18.98,1.42,.232],[37.58,19.96,1.45,.334],
  [38.21,18.31,1.34,.137],[38.5,19.18,1.48,.148],[38.85,20.3,1.36,.257],
  [37.11,20.99,.88,.287],[37.38,21.82,.856,.174],[37.35,22.37,.634,.117],
  [38.13,21.27,1.205,.437],[38.34,22.12,.764,.311],[39.16,21.69,1.083,.485],
  [39.51,22.53,1.127,.502],[39.87,23.21,1.107,.356],[40.47,22.12,1.29,.538],
  [40.92,23.07,1.28,.451],[41.72,22.27,1.266,.488],[42.08,22.98,.966,.422],
  [42.83,22.47,1.25,.616],[43.74,22.03,1.163,.569],[44.68,21.76,1.225,.498],
  [45.47,21.06,1.44,.57],[45.86,20.1,1.58,.575],[46.6,18.94,1.78,.548],
]
export const bronze:Point[]=[[27.61,13.44,.948,.853],[28.54,12.44,.611,.515]]

export function athleticsGardenPlants(plant:BankPlant[],rand=random(6252026)){
  function shrub([u,v,w,top]:Point,form:Form,light:number){
    const base=athleticsSoil(u,v)
    if(base===undefined)return
    const [x,z]=plan(grid,u,v)
    plant.push({x,z,base,top,w,d:w*(.798+.181*rand()),low:form!=='brush',relative:true,
      ivy:form==='ivy',hedge:form==='hedge',light:light*(.868+.249*rand()),flower:0,yaw:rand()*Math.PI*2})
  }
  function bed(poly:XY[],spacing:number,h:number,skip:number,light:number,form:Form,avoid:XY[]=[]){
    for(const {u,v,gap} of bedSpots(rand,poly,athleticsSoil,spacing,skip,avoid)){
      const breadth=Math.min(spacing*(1.134+.33*rand()),gap*2.16+.249)
      const top=h*(.755+.425*rand())*Math.min(1,.648+gap*.61)
      // Low mats across the crown of the island leave a line of sight
      // from the lane to the stepped handrail beyond it.
      const mat=u>39.4&&u<41.7&&v>17&&v<21.7
      shrub([u,v,breadth,mat?Math.min(top,.126+.046*Math.max(v-19,0)):top],form,light)
    }
  }
  for(const [i,p] of island.entries())shrub(p,i<6?'hedge':i%4===2?'ivy':'low',i<6?.644:.712)
  bed([[39.42,17.49],[46.65,17.37],[46.52,19.61],[44.5,21.43],[42.3,21.77],[39.64,21.28]],
    1.027,.43,.096,.666,'ivy',islandTrees)
  for(const p of [[40,18.17,1.265,.183],[42.42,19.44,1.458,.461],[43.95,18.64,1.187,.677],
    [45.42,18.25,1.15,.457],[46.74,17.84,1.356,.753],[48.81,17.87,1.419,.615],
    [49.99,17.62,1.26,.58],[52.02,16.27,1.49,.734],[52.95,15.91,1.17,.632]] as Point[])
    shrub(p,'brush',.648)
  // The silvery fringe stops short of the outlet and its operating nut.
  for(const p of [[37.58,22.5,.526,.138],[39.01,22.48,.582,.233],[39.51,23.52,.433,.136]] as Point[])
    if(Math.hypot(p[0]-hydrant[0],p[1]-hydrant[1])>.81)shrub(p,'ivy',.84)

  // Low leaves at the bronze flax and light pole. The centre of the
  // cabinet pad and the broad bank below the building name are bare.
  for(const p of [[27.93,14.54,.842,.276],[28.64,14.57,.823,.304],[28.46,13.55,.871,.42],
    [27.45,12.42,.713,.223],[27.28,11.75,.66,.213],[27.96,11.28,.592,.193]] as Point[])
    shrub(p,'ivy',.764)

  // A narrow swale below the low windows is nearly free of planting.
  // Here the crowns in the two aerials are jacarandas above mulch. Give
  // them loose skirts rather than a solid hedge along the crest.
  for(const [x,z,w] of [[-25.11,17.48,2.64],[-21.29,13.37,1.86],[-17.55,15.95,1.9],[-13.34,15.33,1.65],
    [-9.37,16.74,1.79],[-1.42,15.93,1.83],[5.14,15.3,1.633],[12.38,15.79,1.843],[19.48,17.46,1.51]]){
    for(let i=0;i<7;i++){
      const a=i*2.4,r=w*(.365+.466*rand())
      const u=x+r*Math.cos(a),v=z+r*Math.sin(a)
      if(v>18.07||v<12.16||rand()<.31)continue
      shrub([u,v,.524+.733*rand(),.123+.151*rand()],'ivy',.743)
    }
  }
  bed([[-29.19,8.71],[-26.81,9.32],[-26.49,11.13],[-28.91,12.29]],1.053,.354,.172,.75,'low')
  bed([[-30.26,-5.52],[-29.54,-6.99],[-28.95,-6.92],[-28.99,5.91],[-30.29,5.69]],
    .985,.487,.249,.711,'hedge')

  // Both sides of the tree court. The tallest understorey is against the
  // back of the raised deck, with a low trailing edge along the seating.
  bed([[15.89,-2.24],[19.96,-2.17],[21.75,-2.34],[23.24,2.67],[15.92,2.7]],1.078,.302,.199,.726,'ivy',[oak])
  for(const p of [[16.36,-1.76,1.28,.85],[16.24,-.68,1.17,1.191],[16.33,.66,1.195,.887],
    [16.38,1.832,1.342,.972],[17.81,-1.687,1.63,.712],[19.61,-1.674,1.48,.878],
    [21.25,-1.836,1.47,.73],[21.98,-.541,1.334,.547],[22.34,1.356,1.272,.58]] as Point[])
    shrub(p,'brush',.636)

  // The steep east bank starts on the original ramp retaining wall.
  // Keep the reserved lower landing and the bridge flight entirely clear.
  bed([entryPoint(.36,-16.3),entryPoint(2.61,-16.3),entryPoint(2.61,-.63),entryPoint(.36,-.63)],
    .879,.397,.08,.742,'ivy',[pine])
  bed([[28.43,-16.77],[33.27,-16.55],[36.18,-10.79],[37.46,-3.84],[37.77,2.52],
    [35.16,3.59],[30.43,-10.83],[28.56,-11.94]],1.516,.597,.244,.659,'ivy',[pine,[35.19,-.99],[33.79,-3.82]])
  bed([[36.65,6.167],[38.45,5.15],[40.98,7.32],[46.77,8.14],[49.47,8.32],
    [48.93,11.052],[46.8,12.18],[38.047,12.519],[37.11,9.53]],1.389,.712,.107,.602,'ivy',
    [[40.86,7.64]])
  for(const p of [[37.739,10.8,1.151,.85],[38.28,9.4,1.355,1.062],[39.58,10.01,1.66,.742],
    [40.64,11.4,1.45,.662],[42.59,11.55,1.422,.502],[47.61,10.27,1.674,.831]] as Point[])
    shrub(p,'brush',.684)

  // The rear garden is dappled under pines. Denser groups follow the
  // northwest line of the terrace and the two rounded mounds under cover.
  bed([[-27.04,-13.63],[-22.48,-14.56],[-18.57,-12.48],[-14.1,-13.33],[-7.21,-14.67],
    [-6.02,-7.66],[-12.88,-6.63],[-21.16,-7.6],[-26.58,-6.4]],1.415,.486,.36,.73,'ivy',
    [[-11.82,-9.32],[-21.75,-9.08],[-6.71,-11.74]])
  bed([[-31.25,-12.92],[-28.81,-12.19],[-28.87,-9.36],[-31.18,-9.48]],1.172,.767,.11,.69,'hedge')
  bed([[5.946,-17.727],[7.47,-21.67],[10,-21.921],[16.94,-18.98],[19.31,-17.76],[15,-17.56]],
    1.36,.472,.29,.73,'ivy',[[7.54,-19.19],[15.02,-18.5]])
  for(const p of [[-16.04,-11.16,1.656,.843],[-15.35,-9.7,1.787,.942],[-14.14,-10.93,1.942,1.151],
    [-12.91,-11.31,1.419,.864],[-.612,-9.133,1.264,.743],[-1.05,-9.46,1.308,.536],
    [-9.76,-13.88,1.538,.495],[-13.39,-8.26,1.388,.668],[-24.3,-8.27,1.637,.741]] as Point[])
    shrub(p,'brush',.656)
}
