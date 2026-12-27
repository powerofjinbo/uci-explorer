import {turnIn,turnV} from './studentCafeReturn'
import {cafeBed} from './studentCafeGarden'
import {pearWells} from './studentSite'
import type {Section} from './construction'
import type {Campus} from './campus'
import {type XYZ,EXPOSED,BUFF_BLOCK,ALUMINUM,MULCH,SANDED} from './mesh'
import {hillFlight,hillLanding,hillFloor,cafeBound} from './studentMainPlan'
import {graphite,capstone,ink,baseboard} from './studentDetails'

const color='#bfad9b',paving='#d0c3ae',expansion='#927f6b'
const {left,right,start,end,count}=hillFlight
const step=(end-start)/count,rise=(hillLanding-hillFloor)/count

function rails(t:Section){
  for(const x of [43.372,47.865,51.469]){
    const a=start-.317,b=end+.318
    const y=hillFloor+.957,h=hillLanding+.957
    const bars=[
      [a,y,start+.066,y],[start+.066,y,end+.067,h],[end+.067,h,b,h],
      [a,y,a,hillFloor+.613],[b,h,b,hillLanding+.608],
      [a+.174,hillFloor,a+.174,y],[b-.101,hillLanding,b-.101,h],
      [a,hillFloor+.613,a+.176,hillFloor+.613],
      [b,hillLanding+.608,b-.103,hillLanding+.608],
    ]
    for(const [v,low,z,high] of bars)t.pipe([x,low,v],[x,high,z],.025,ink,9)
    for(const v of [a+.174,b-.101]){
      t.post(x,v<start?hillFloor:hillLanding,v,.072,.043,graphite,10,.052)
    }
  }
}

export const hillPots=[[42.056,61.548,.391],[46.906,61.588,.409]] as const

function pots(t:Section,world:Campus){
  for(const [u,v,r] of hillPots){
    const [x,,z]=t.at(u,0,v)
    const y=world.surface(x,z)
    const p=t.turn(u,v)
    p.post(0,y-.043,0,r*.718,.096,'#765546',19,r*.756,SANDED)
    p.post(0,y+.052,0,r*.736,.581,'#785647',21,r*.996,SANDED)
    p.post(0,y+.633,0,r*.995,.114,'#885e50',21,r,SANDED)
    p.post(0,y+.735,0,r*.974,.022,'#9d7461',21,r*.978,SANDED)
    p.post(0,y+.747,0,r*.887,.022,'#6c5340',18,r*.888,MULCH)
    for(let j=0;j<5;j++){
      const e=p.turn(0,0,2.391*j)
      const h=2.684+.468*Math.sin(v*13.425+j)
      e.pipe([.062,y+.738,-.088],[.269,y+1.771,.113],.033,'#4b3a27',7,.017)
      e.pipe([.269,y+1.771,.113],[.344,y+h,-.031],.019,'#533829',5,.011)
      e.pipe([.269,y+1.69,.113],[.563,y+1.942,.027],.011,'#593d2b',5,.005)
    }
  }
}

// Follow the slope in each of the four pear wells. The grate remains
// seated even where a paving joint crosses the rim diagonally.
function wells(t:Section,world:Campus){
  for(const [x,z] of pearWells){
    const e=t.turn(x,z)
    const n=24,metal='#554f45'
    const p=(j:number,r:number,dy:number):XYZ=>{
      const a=j*Math.PI*2/n
      const [u,,v]=e.at(r*Math.cos(a),0,r*Math.sin(a))
      return [u,world.surface(u,v)+dy,v]
    }
    for(let i=0;i<n;i++){
      const annulus=(r:number,R:number,y:number,col:string,m:number)=>{
        e.g.quad(p(i,r,y),p(i+1,r,y),p(i+1,R,y),p(i,R,y),col,m)
      }
      annulus(.426,.503,.021,'#938575',EXPOSED)
      annulus(.001,.433,.016,'#493728',MULCH)
      for(const r of [.168,.279,.411])annulus(r-.019,r,.036,metal,ALUMINUM)
      const edge=p(i,.427,.032)
      e.g.rod(p(i,.149,.032),edge,.018,metal,5)
      e.g.rod(edge,p(i+1,.427,.032),.017,metal,5)
    }
  }
}

// The low landing passes under the trellis on the east. The four risers
// face the doors, with a broad level approach below the overhead sign.
export function bookCourt(t:Section,world:Campus){
  const cut=left-.38
  t.block(cut,right,hillFloor-.239,hillFloor,51.187,start,color,EXPOSED)
  t.block(right,turnIn,hillFloor-.239,hillFloor,48.851,57.177,color,EXPOSED)
  t.block(turnIn,cafeBound,hillFloor-.239,hillFloor,48.851,turnV,color,EXPOSED)
  for(let j=0;j<4;j++){
    const x=42.84+j*3.041
    t.lid(x-.009,x+.009,52.034,start,hillFloor+.007,expansion,EXPOSED)
  }
  for(let j=0;j<2;j++){
    const z=52.183+j*3.045
    t.lid(cut,z>turnV?turnIn:cafeBound,z-.009,z+.009,hillFloor+.006,expansion,EXPOSED)
  }
  for(let j=0;j<count;j++){
    const y=hillFloor+rise*(j+1),z=start+step*j
    const exit=j===count-1?59.526:z+step
    t.block(cut,right,hillFloor-.195,y,z,exit,paving,EXPOSED)
    t.block(cut,right,y-.048,y,z-.012,z+.026,'#d5caba',EXPOSED)
    t.lid(cut,right,z+.052,z+.084,y+.008,graphite,ALUMINUM)
  }
  // Return from the edge of the raised slab down to the surveyed apron.
  for(let i=0;i<19;i++){
    const a=cut+(right-cut)*i/19,b=cut+(right-cut)*(i+1)/19
    const corner=(u:number,z:number)=>{
      const [x,,v]=t.at(u,0,z)
      return t.at(u,z===59.526?hillLanding:world.surface(x,v)-.009,z)
    }
    t.g.quad(corner(a,59.526),corner(a,60.421),corner(b,60.421),corner(b,59.526),paving,EXPOSED)
  }
  for(const x of [42.577,right]){
    const w=x===right?.212:.176
    t.box(x,(hillFloor+.292)/2,58.023,w,.292-hillFloor,2.387,baseboard,BUFF_BLOCK)
    t.box(x,.319,58.023,w+.043,.064,2.428,capstone,EXPOSED)
  }
  const e=turnIn+.073
  t.block(right,e,hillFloor-.144,.106,57.151,57.524,baseboard,BUFF_BLOCK)
  t.block(right,e,.106,.21,57.123,57.554,capstone,EXPOSED)
  rails(t)
  pots(t,world)
  wells(t,world)
  cafeBed(t,world)
}
