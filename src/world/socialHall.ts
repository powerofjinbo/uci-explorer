import {Section} from './construction'
import {ALUMINUM, FORMED, GLASS, LOUVER, SANDSTONE,type Batch} from './mesh'
import {pier,type Inscriptions} from './craft'
import {socialHallGrid} from './surveySites'
import {hallCrown} from './socialRoofs'
import {bronze,capY,chalk,cream,dark,fog,glass,grey,grout,ninety,pavement,
  plusMinus,shade,white,zinc} from './socialPlan'

// The lower court falls to the two transverse doors. The battered soffit
// terminates on a pair of stepped piers at each corner of the lecture hall.
function frame(s:Section,detail:boolean){
  const {g,at}=s
  const back=7.951,front=9.097,inner=8.106
  s.block(-9.098,9.098,10.706,12.211,7.929,9.091,white,SANDSTONE)
  s.face(-9.08,9.08,10.674,10.733,front,grout)
  s.face(-9.08,9.08,12.203,capY,front,white,SANDSTONE)
  s.box(0,12.867,8.859,18.249,.06,.518,chalk)
  s.box(0,10.724,8.564,18.117,.147,1.024,shade)
  // The two mitred faces of each corner reach the same point in plan.
  g.quad(at(-inner,9.439,back),at(inner,9.439,back),at(front,10.681,front),at(-front,10.681,front),cream,SANDSTONE)
  s.box(0,9.378,7.938,inner*2,.161,.184,shade)
  for(const sign of plusMinus){
    const x=7.546*sign
    pier(g,at,x,[[4.233,.642,7.395,front],[10.751,.642,7.395,front]],white)
    s.box(x,9.467,front,.671,2.476,.041,white,SANDSTONE)
    s.box(x+sign*.263,7.34,front+.002,.013,5.531,.029,'#d1cbbf')
  }
  if(detail){
    s.box(0,11.586,front+.061,.273,.124,.116,zinc,ALUMINUM)
    s.box(0,11.558,front+.128,.233,.068,.028,dark)
    for(let j=-2;j<=2;j++)s.face(j*3.06-.005,j*3.06+.005,10.784,capY,9.106,'#c8c2b5')
  }
}

function hallEnd(s:Section,text?:Inscriptions){
  const y=5.044
  s.block(-7.31,7.31,4.26,8.997,6.93,7.838,cream,SANDSTONE)
  s.face(-7.193,7.193,8.71,9.39,7.922,white)
  s.block(-2.038,2.038,y-.337,8.891,7.721,8.493,white,SANDSTONE)
  if(!text){
    s.face(-6.939,6.939,y+.119,8.423,7.881,glass,GLASS,11)
    return
  }
  for(const i of plusMinus){
    const a=s.turn(4.526*i,7.906)
    a.ribbon(-2.452,2.452,y+.036,8.922,.03,5,'#3f4849',bronze,.064,y+2.44)
    a.box(0,9.012,.085,5.051,.113,.241,grey)
    for(const k of [-1.1,-.871,.871,1.1])a.box(k,6.185,.164,.043,.593,.032,zinc,ALUMINUM)
    a.box(0,4.953,.184,5.168,.196,.468,fog)
  }
  s.box(0,8.937,8.105,4.168,.107,.916,white)
}

function service(s:Section,text?:Inscriptions){
  s.block(-7.382,7.382,4.367,8.526,6.847,8.545,white,SANDSTONE)
  s.face(-7.359,7.359,8.472,8.777,8.561,chalk)
  s.g.quad(s.at(7.361,8.776,8.559),s.at(7.361,9.441,7.945),
           s.at(-7.361,9.441,7.945),s.at(-7.361,8.776,8.559),white,FORMED)
  if(!text)return
  s.box(4.553,7.553,8.571,1.145,2.291,.052,grout)
  s.box(4.553,7.54,8.613,1.092,2.214,.042,white)
  s.pipe([4.857,7.446,8.666],[5.036,7.446,8.666],.021,grey)
  s.box(-5.297,7.151,8.596,1.653,.461,.073,shade,LOUVER)
  text.put(s.at(.832,8.113,8.577),s.grid.angle,'SOCIAL SCIENCE HALL',3.583,.249,'#393737')
  text.put(s.at(4.53,8.877,8.493),s.grid.angle,'200',.501,.205,'#393737')
  s.box(1.223,pavement+.09,8.754,2.978,.218,.365,cream)
}

export function socialHall(g:Batch,text?:Inscriptions){
  const s=new Section(g,socialHallGrid)
  s.block(-7.957,7.957,4.041,12.153,-7.892,7.892,cream,SANDSTONE)
  for(let i=0;i<4;i++){
    const t=s.turn(0,0,i*ninety)
    frame(t,!!text)
    if(i%2===0)hallEnd(t,text)
    else service(t,text)
  }
  hallCrown(s,!!text)
}
