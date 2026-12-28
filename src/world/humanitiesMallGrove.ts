import type {Section} from './construction'
import {ALUMINUM,EXPOSED,LIGHT,SANDED} from './mesh'
import type {Luminaire} from './siteField'
import {plan,type XY} from './surveySites'
import {knot,line,mallGrid,polarPoint,type Station} from './humanitiesMallPlan'
import {bikeAngle,bikePoint,bikeRows,bikeStands,groveArcs,groveCentre,groveLamps,groveRadius,
  gravelA,gravelB} from './humanitiesMallGrovePlan'
import {course} from './humanitiesMallWalls'
import {mallGrade} from './humanitiesMallSite'
import {bin} from './humanitiesMallFurniture'

const pole='#51534f',top='#bbb9ac',steel='#5d615e'
export function gardenLights():Luminaire[]{
  return groveLamps.map(([u,v])=>{
    const [x,z]=plan(mallGrid,u,v)
    return {x,z,y:mallGrade.level(u,v)!+3.029,reach:6.079,intensity:.532}
  })
}
function disc(s:Section,y:number){
  s.post(0,y-.137,0,.203,.212,'#aba698',10,.186,EXPOSED)
  s.post(0,y+.071,0,.094,.116,pole,8,.085,ALUMINUM)
  s.post(0,y+.183,0,.062,3.168,pole,8,.052,ALUMINUM)
  s.box(0,y+3.277,.189,.088,.071,.416,pole,ALUMINUM)
  s.post(0,y+3.124,.47,.253,.207,pole,14,.263,ALUMINUM)
  s.post(0,y+3.11,.47,.211,.027,'#f6ecda',12,.211,LIGHT)
  s.post(0,y+3.085,.47,.179,.027,'#c9cac4',12,.179,ALUMINUM)
}
function rack(s:Section,y:number){
  s.post(0,y-.036,0,.084,.079,steel,8,.082,ALUMINUM)
  s.post(0,y+.036,0,.034,.918,pole,8,.036,ALUMINUM)
  s.post(0,y+.951,0,.036,.027,top,7,.03)
  // Post-and-ring stands. Each loop is rigidly fixed at two heights.
  for(let j=0;j<10;j++){
    const p=(i:number):[number,number,number]=>[.304*Math.sin(i*Math.PI/5),y+.516+.304*Math.cos(i*Math.PI/5),0]
    s.pipe(p(j),p(j+1),.023,steel,5)
  }
}
function groveFurniture(s:Section){
  for(const u of bikeRows)for(const v of bikeStands){
    const p=bikePoint(u,v)
    rack(s.turn(...p,bikeAngle),mallGrade.level(...p)!)
  }
  for(const p of [[-94.104,45.912],[-93.935,46.681]] as XY[])bin(s.turn(...p),mallGrade.level(...p)!)
  for(const x of [-72.31,-71.48,-70.65,-69.82])rack(s.turn(x,15.97,Math.PI/2),mallGrade.level(x,15.97)!)
  for(const [i,[u,v]] of groveLamps.entries())disc(s.turn(u,v,[2.79,-1.24,2.296][i]),mallGrade.level(u,v)!)
}
export function groveCourt(s:Section){
  groveFurniture(s)
  const end=(p:Station[],shift:number,r:number)=>p.map(([x,z]):Station=>[x,z,r]).slice(1).map(([x,z,y]):Station=>[x+shift,z+1.53*shift,y])
  course(s,end(gravelA,-.247,.479),.57,-.606,0,top,EXPOSED)
  course(s,end(gravelB,.824,.493),.575,-.585,0,top,EXPOSED)
  for(const [a,b,h] of groveArcs){
    const stations=line(a,b,9)
    const wall=stations.map(t=>knot(polarPoint(groveCentre,groveRadius,t),h))
    course(s,wall,.631,-.576,-.029,top,EXPOSED)
    course(s,wall,.641,-.029,.004,'#d2ccbd',SANDED)
  }
}
