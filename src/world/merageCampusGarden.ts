import type {BankPlant} from './flowerBanks'
import {random} from './campus'
import {plan,type XY} from './surveySites'
import {includes} from './plazaSite'
import * as wing from './merageOnePlan'
import {campusGrid,fromOne,oneAngle,interpolate,westArc,type Bed} from './merageCampusPlan'
import {merageGrades} from './merageCampusSite'
import {courtBeds,grove,rows} from './merageCampusCentral'
import {arcBays,arcSeat} from './merageCampusArc'
import {stairBeds,sideBank,eastIsland,eastWalkBed} from './merageCampusSouth'
import {eastBeds} from './merageCampusEast'
import {northL,northR,northLo,northHi,curbZ,vergeSpans} from './merageCampusNorth'
import {wells} from './merageCampusWest'

type Box={at:XY,size:number,h:number}
type Options={yaw?:number,flower?:number,gold?:boolean,silver?:boolean,hedge?:boolean,light?:number,base?:number}
const terracePots:Box[]='terracePlanters' in wing?wing.terracePlanters as Box[]:[]

// Stems are local to the common paving batch. Their bases come from the
// same triangles as a pedestrian, except for the boxes on the upper deck.
export function merageCampusPlants(list:BankPlant[]){
  const rand=random(2015221),jitter=()=>rand()-.5
  function plant([u,v]:XY,w:number,d:number,h:number,o:Options={}){
    const [x,z]=plan(campusGrid,u,v),base=o.base??merageGrades.level(u,v)
    if(base===undefined)throw new RangeError('Missing soil at '+u+', '+v)
    list.push({x,z,w,d,base,top:h,relative:true,elevated:o.base!==undefined,
      yaw:campusGrid.angle+(o.yaw??rand()*Math.PI),low:o.silver??false,flower:o.flower??0,
      hedge:o.hedge??false,gold:o.gold??false,light:o.light??(.661+.276*rand())})
  }
  // Small pink flowers are visible between the smooth precast seats.
  // Leave the centre of each well to the existing tree inventory.
  for(const x of grove)for(const v of rows){
    for(const k of [-1,1])for(const j of [-1,1]){
      const outer=j>0
      plant([x+k*(.638+.139*jitter()),v+j*(.298+.081*jitter())],
        .754+.132*rand(),.613,.184+rand()*.143,
        {flower:outer?.68+.27*rand():.44+.38*rand(),yaw:.388*jitter(),light:.82+.18*rand()})
    }
  }
  for(const [i,b] of courtBeds.slice(8).entries()){
    const [[x,v],,[u,d]]=b.ring
    const n=i===0?7:12
    for(let j=0;j<n;j++){
      const t=(j+.47)/n
      const q:XY=i===0?[(x+u)/2+.572*jitter(),interpolate(v,d,t)]:[interpolate(x,u,t),(v+d)/2+.132*jitter()]
      plant(q,i===0?1.539:1.106,.914+.108*rand(),.344+.267*rand(),
        {silver:j%4===1,hedge:true,yaw:jitter()*.331,light:.593+.124*rand()})
    }
  }

  for(const {a,b,steps,seat} of arcBays){
    if(steps)continue
    const [p,q]=westArc(a,57.87),[u,v]=westArc(b,57.87)
    const yaw=Math.atan2(v-q,u-p)
    // Split the shrubs behind the seat backs from the taller masses on
    // each side, keeping the three sets of handrails clear.
    for(let i=0;i<(seat?3:6);i++){
      const r=i<2?56.792:i<4?58.363:60.225
      const t=seat&&i===2?.5:i%2?.714:.302
      const h=i<2?.565+.388*rand():.335+.287*rand()
      plant(westArc(interpolate(a,b,t+.076*jitter()),seat&&i===2?arcSeat-.844:r+.253*jitter()),
        seat&&i===2?1.822:1.268,1.505+.349*rand(),h,{hedge:true,silver:i===3,yaw:yaw+.161*jitter()})
    }
  }

  for(const [k,{x,z,r}] of wells.entries()){
    const n=[16,11,16][k]
    for(let i=0;i<n;i++){
      const a=i*2.39996,d=Math.sqrt((i+.64)/n)*(r-.621)
      plant([x+d*Math.cos(a),z+d*Math.sin(a)],1.169+.59*rand(),.985+.374*rand(),
        .315+.369*rand()+(i<4?.206:0),{hedge:true,silver:i%5===0,light:.548+.258*rand()})
    }
  }
  for(const [a,b] of [[northL,northLo],[northHi,northR]]){
    const n=Math.ceil((b-a)/1.721)
    for(let i=0;i<n;i++){
      const q=interpolate(a,b,(i+.54+.129*jitter())/n)
      plant(fromOne(q,-14.211+.358*jitter()),1.959+.422*rand(),1.905+.316*rand(),.336+.358*rand(),
        {yaw:oneAngle+.27*jitter(),silver:i%4===1,hedge:true,light:.665+.22*rand()})
      if(i%3===2)plant(fromOne(q-.644,-14.983),1.335,.718,.274+.145*rand(),{yaw:oneAngle,silver:true})
    }
  }
  // Narrow planted strips between the bike path and the kerb.
  for(const [a,b] of vergeSpans){
    const n=Math.ceil((b-a)/1.608)
    for(let i=0;i<n;i++){
      const u=interpolate(a,b,(i+.5)/n)
      plant(fromOne(u,curbZ(u)+.782),1.825,.856,.295+.174*rand(),{yaw:oneAngle-.04,hedge:true,light:.71})
    }
  }

  // Vary patch density across the two sloping banks. Test the perimeter
  // as well as the root, so large shrubs stay off adjacent treads.
  function drift(bed:Bed,pitch:number,height:number){
    const u=bed.ring.map(p=>p[0]),v=bed.ring.map(p=>p[1])
    const low=Math.min(...u),high=Math.max(...u),front=Math.min(...v),back=Math.max(...v)
    let row=0
    for(let z=front+pitch*.45;z<back;z+=pitch*.847,row++){
      for(let x=low+pitch*(row%2?.84:.361);x<high;x+=pitch){
        const a=x+.321*pitch*jitter(),b=z+.356*pitch*jitter(),r=pitch*.31
        if(!includes(bed.ring,a,b)||!includes(bed.ring,a+r,b)||!includes(bed.ring,a-r,b)||
          !includes(bed.ring,a,b-r)||!includes(bed.ring,a,b+r))continue
        const layer=rand(),silver=layer<.249
        plant([a,b],pitch*(.974+.387*rand()),pitch*(.826+.304*rand()),height*(.462+.659*layer),
          {hedge:!silver,silver,light:silver?.762+.151*rand():.538+.219*rand()})
      }
    }
  }
  for(const b of stairBeds)drift(b,1.131,.606)
  drift(eastIsland,1.144,.327)
  drift(eastWalkBed,1.331,.471)
  drift(sideBank,2.287,.622)
  drift(eastBeds[0],1.011,.495)
  drift(eastBeds[1],2.722,.858)

  // The support and soil lid are modelled with the façade. Respect their
  // actual datums even in views taken from the lower court.
  for(const [i,{at:[u,v],size,h}] of terracePots.entries()){
    const base=wing.deckLevel+h-.07
    plant(fromOne(u,v),size*.976,size*.801,1.168+.298*rand(),{base,light:.701+.187*rand()})
    for(const k of [-1,1])plant(fromOne(u+k*.226*size,v+.119*k),size*.537,size*.589,
      .426+.246*rand(),{base,silver:i%3===0&&k<0,hedge:true,light:.688+.17*rand()})
  }
}
