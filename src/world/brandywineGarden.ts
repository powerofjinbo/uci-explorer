import type {Section} from './construction'
import {EXPOSED,FORMED,SANDED,WOOD,type XYZ} from './mesh'
import {gardenY,terrace} from './brandywinePlan'
import {gardenPavers,gardenSeats,gardenStair,riserB,treadY,walkSections} from './brandywineGardenPlan'
import {rail} from './brandywineStairs'
import {beacon,seat} from './brandywineTerrace'

function gardenSteps(s:Section) {
  const {left,right,start,last,steps}=gardenStair
  const width=right-left
  for(let i=0;i<steps;i++){
    const b=riserB(i),y=treadY(i+1)
    s.face(left,right,y,treadY(i),b,'#afa596',FORMED)
    if(i===steps-1)break
    const end=riserB(i+1)
    s.lid(left,right,b,end,y,'#cec5b5',SANDED)
    s.box((left+right)/2,y+.003,end-.052,width-.066,.005,.057,'#e2d5bc',SANDED)
    s.turn(left,b,Math.PI/2).face(0,end-b,gardenY(left)-.06,y,0,'#ab9d8c',FORMED)
    s.turn(right,end,-Math.PI/2).face(0,end-b,gardenY(right)-.06,y,0,'#ab9d8c',FORMED)
  }
  for(const x of [left+.086,right-.086]){
    const low=treadY(steps)
    rail(s,[[x,terrace,start-.317],[x,terrace,start],[x,(terrace+low)/2,(start+last)/2],
      [x,low,last],[x,low,last+.294]],[1,2,3])
  }
}
export function gardenWalk(s:Section) {
  gardenSteps(s)
  const p=([a,h,b]:XYZ,lift=0)=>s.at(a,h+lift,b)
  for(const {a,b,c,finish} of gardenPavers.faces) {
    if(finish==='step')continue
    if(finish==='red')s.g.tri(p(a),p(b),p(c),'#a56c45',WOOD)
    else s.g.tri(p(a),p(b),p(c),'#d5b889',EXPOSED)
  }
  for(const {a,b,drop} of gardenPavers.edges){
    s.g.quad(p(a),p(a,-drop),p(b,-drop),p(b),'#98836d')
    s.g.quad(p(b),p(b,-drop),p(a,-drop),p(a),'#98836d')
  }
  let cut=1.677
  for(const {distance,inner,outer} of walkSections) {
    if(distance<cut)continue
    cut+=1.83
    const da=(outer[2]-inner[2])*.005,dz=(inner[0]-outer[0])*.005
    const joint=([a,h,b]:XYZ,d:number)=>s.at(a+da*d,h+.003,b+dz*d)
    s.g.quad(joint(inner,-1),joint(outer,-1),joint(outer,1),joint(inner,1),'#8d7960')
  }
  for(const {x,z,w,yaw} of gardenSeats)seat(s,x,z,gardenY(x)+.037,w,yaw,.032+w*.033)
  for(const [x,z] of [[-13.678,31.417],[-6.48,27.316],[1.042,28.796],[5.495,25.599],
    [9.815,28.756],[12.946,23.312],[18.907,27.508],[23.706,28.841],[29.076,29.058]])
    beacon(s,x,z,gardenY(x)-.026)
}
