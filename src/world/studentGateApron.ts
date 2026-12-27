import type {XY} from './surveySites'
import type {GradeField,Ground,Finish} from './studentGradeField'
import {divisions,atGrade} from './studentGradeField'
import {closer,eastEnd} from './studentPereiraEast'
import {through} from './studentDockGrade'

export const gateX=81.091,stallX=85.671
export const gateIsland:XY[]=[]
const radius=6.61,knee=gateX+radius,turn=closer(knee)+radius
for(let j=0;j<=18;j++){
  const a=Math.PI*j/36
  gateIsland.push([knee-radius*Math.sin(a),turn-radius*Math.cos(a)])
}
// The parking surface has its own drainage line beneath the front axles.
// Keep both sides continuous at that line and at the street edge.
const levels=[
  [-30.176,-1.212,-1.137],[-26.69,-1.291,-1.183],[-22.85,-1.321,-1.193],
  [-19,-1.328,-1.196],[-14,-1.308,-1.195],[-8,-1.268,-1.17],
  [-3,-1.201,-1.152],[1.066,-1.167,-1.194],
]
const pivot=82.955
const middle:XY[]=levels.map(([z,y])=>[z,y]),rear:XY[]=levels.map(([z,,y])=>[z,y])
const north:XY[]=[[1,.027],[5,.046],[9,.052],[13,.016],[18,.018],[23,.006],
  [25,-.012],[31,-.018],[35,-.057],[36.441,-.047]]
const rows=[-30.176,-26.69,1.066,4.239,8.656,11.21,22.975,24.686,36.441]
const near=(x:number,z:number)=>-1.217+.041*(x-gateX)-.016*(z+33)
export function gateParking(g:GradeField,lane:Ground){
  const p=atGrade(lane)
  for(let i=1;i<gateIsland.length;i++){
    const a=gateIsland[i-1],b=gateIsland[i]
    g.patch(p([gateX,a[1]]),p([gateX,b[1]]),p(b),p(a),'road')
  }
  const edge=(x:number,z:number)=>Math.max(near(x,z),lane(x,z)+.132)
  g.polygon([...gateIsland,[gateX,-37.113],[eastEnd,-37.113],[eastEnd,closer(knee)]],edge,'walk')
  g.skirt(gateIsland,edge,.346)
  g.run([-37.113,-34.021,-32.106],()=>gateX,()=>82.086,edge,'walk',true,.241)
  g.run([-37.113,-34.021,-32.106],()=>82.086,()=>eastEnd,
    (x,z)=>edge(x,z)+.049,'earth',true,.32)
  g.run([-32.106,-31.213,rows[0]],()=>gateX,()=>eastEnd,edge,'walk',true,.505)
  for(let i=1;i<rows.length;i++){
    const a=rows[i-1],b=rows[i]
    const material:Finish=i===3||i===5||i===7?'earth':i===4?'red':'stall'
    const ground=(x:number,z:number)=>{
      const left=lane(gateX,z)
      if(i<=2){
        const m=through(middle,z)
        return x<pivot?left+(m-left)*(x-gateX)/(pivot-gateX):
          m+(through(rear,z)-m)*(x-pivot)/(stallX-.287-pivot)
      }
      return left+through(north,z)*(x-gateX)+(material==='stall'?0:material==='red'?.069:.134)
    }
    const stations=divisions(a,b,1.591,[...north.map(([z])=>z),-27,-22.85,-19,-14,-8,-3,1,5,10,15,20,23,26,29,32,35])
    const end=a>=24?eastEnd:stallX
    const wheelStop=material==='stall'&&a<24
    if(i<=2)g.run(stations,()=>gateX,()=>pivot,ground,material,true,.231)
    g.run(stations,()=>i<=2?pivot:gateX,()=>wheelStop?end-.287:end,ground,material,true,.414)
    if(wheelStop){
      g.run(stations,()=>end-.287,()=>end,
        (x,z)=>ground(x,z)+.131,'curb',true,.237)
    }
  }
}
