import {Section} from './construction'
import {ALUMINUM,EXPOSED,PERFORATED_STEEL,SANDED,WOOD} from './mesh'
import {merageOneGrid,type XY} from './surveySites'
import {deckLevel} from './merageOnePlan'
import {umbrella} from './terraceFurniture'
import {floor} from './merageCampusPaving'

const graphite='#353837',iron='#555451',weave='#433a35'
const canvas=['#a33940','#a9363f','#b33b43','#a6313d']
// Four disks at 18.32–18.83 m. The terrace fixtures are part of 222.
// The chairs and shade rotation follow the terrace photograph.
export const deckTables:XY[]=[[-12.61,-26.32],[-8.79,-25.614],[-5.686,-25.603],[-1.98,-25.442]]
export const lowerTables:XY[]=[
  [13.336,-19.104],[13.183,-15.956],[13.441,-12.498],
  [18.057,-21.109],[17.934,-17.778],[17.977,-14.448],
  [23.025,-19.663],[23.104,-16.619],[23.084,-13.495],
]
export const shopTables:XY[]=[[-31.245,-28.979],[-31.49,-25.645]]
export const ringTables:XY[]=[[-19.354,11.564],[-14.632,11.548],[-.776,11.408],[2.657,11.937],[9.514,11.517],[12.978,11.874]]
function chair(s:Section,y:number,patio:boolean){
  const c=patio?graphite:weave
  s.box(0,y+.448,0,.477,.039,.446,c,PERFORATED_STEEL)
  // Reclined mesh back and continuous arm tubes. Keep the woven panel
  // inset so the frame still reads from the side in reflected light.
  const {at,g}=s
  const a=at(-.231,y+.506,.193),b=at(.231,y+.506,.193)
  const d=at(-.231,y+.868,.276),e=at(.231,y+.868,.276)
  g.quad(a,b,e,d,c,PERFORATED_STEEL)
  g.quad(b,a,d,e,c,PERFORATED_STEEL)
  for(const k of [-1,1]){
    const x=k*.236
    s.pipe([x,y-.016,-.199],[x,y+.445,-.167],.017,iron,4)
    s.pipe([x,y-.016,.194],[x,y+.445,.175],.017,iron,4)
    s.pipe([x,y+.432,.173],[x,y+.889,.276],.017,iron,5)
    s.pipe([x,y+.438,-.137],[x,y+.634,-.198],.014,iron,4)
    s.pipe([x,y+.631,-.201],[x,y+.652,.218],.014,iron,5)
  }
  s.pipe([-.244,y+.88,.275],[.244,y+.88,.275],.017,iron,5)
}
function table(s:Section,x:number,z:number,yaw:number,raised=false,west=false){
  const height=raised?()=>deckLevel:floor
  const y=height(x,z),t=s.turn(x,z,yaw)
  t.post(0,y-.015,0,.221,.056,graphite,10,.17,ALUMINUM)
  t.post(0,y+.039,0,.062,.664,graphite,8)
  t.post(0,y+.701,0,.097,.035,iron,8,.179)
  if(raised||west){
    t.post(0,y+.723,0,.533,.042,graphite,16,.54,ALUMINUM)
    const {at,g}=t
    for(let n=0;n<16;n++){
      const p=(k:number)=>at(.491*Math.sin(k*Math.PI/8),y+.769,.491*Math.cos(k*Math.PI/8))
      g.tri(at(0,y+.769,0),p(n),p(n+1),iron,PERFORATED_STEEL)
    }
  }else{
    t.box(0,y+.72,0,.848,.062,.856,graphite)
    for(let i=-3;i<=3;i++)t.box(i*.123,y+.749,0,.114,.039,.881,i%2?'#94735b':'#82634f',WOOD)
  }
  const n=west?3:4
  for(let i=0;i<n;i++){
    const phi=i*2*Math.PI/n+.079*Math.sin(21*i+x),angle=yaw+phi
    const d=.882+.059*Math.cos(13.7*i+x*3.68),u=x-d*Math.sin(angle),v=z+d*Math.cos(angle)
    chair(s.turn(u,v,angle-.061*Math.sin(x*i+z)),height(u,v),raised)
  }
}

function terrace(s:Section){
  const y=deckLevel,t=new Section(s.g,merageOneGrid)
  for(const [i,[x,z]] of deckTables.entries()){
    table(s,x,z,.21+i*.431,true)
    umbrella(s,x,y,z,1.483,i*.281,canvas[i],0,false,2.414)
  }
  // Two groups of red-cushioned woven seats flank the glazed vestibule.
  for(const u of [-12.674,1.14]){
    const q=t.turn(u,5.34)
    q.box(0,y+.176,0,2.143,.333,.864,weave,WOOD)
    q.box(0,y+.579,-.371,2.143,.55,.164,weave,WOOD)
    for(const k of [-1,1]){
      q.box(k*.977,y+.503,.011,.181,.314,.823,weave,WOOD)
      q.box(k*.435,y+.388,.076,.847,.116,.691,'#88343e',SANDED)
      q.box(k*.435,y+.654,-.237,.852,.473,.177,'#953943',SANDED)
      q.box(k*.946,y+.177,1.46,.532,.315,.717,weave,WOOD)
      q.box(k*.946,y+.38,1.46,.563,.132,.744,'#963946',SANDED)
    }
    q.box(0,y+.195,1.27,1.148,.318,.648,weave,WOOD)
    q.box(0,y+.379,1.27,1.172,.057,.675,'#665951',ALUMINUM)
  }
}

function picnic(s:Section,x:number,v:number){
  const y=floor(x,v),q=s.turn(x,v,Math.PI/2)
  const steel='#3a6090'
  q.box(0,y+.757,0,1.832,.068,.802,steel,PERFORATED_STEEL)
  for(const k of [-1,1]){
    q.box(0,y+.44,.725*k,1.832,.071,.31,steel,PERFORATED_STEEL)
    const x=k*.663
    q.pipe([x,y+.045,-.586],[x,y+.045,.586],.038,graphite,6)
    for(const d of [-1,1]){
      q.pipe([x,y+.043,d*.558],[x,y+.406,d*.745],.034,graphite,6)
      q.pipe([x,y+.057,d*.447],[x,y+.735,d*.193],.034,graphite,6)
    }
    q.box(x,y+.386,0,.064,.055,1.608,iron,ALUMINUM)
  }
}

export function merageFurniture(s:Section){
  terrace(s)
  for(const [i,[x,z]] of lowerTables.entries()){
    table(s,x,z,-.096+.132*Math.cos(i*4.736))
    umbrella(s,x,floor(x,z),z,1.433,i*.419,canvas[i%4],0,false,2.451)
  }
  for(const [i,[x,z]] of shopTables.entries()){
    table(s,x,z,i*.717,false,true)
    umbrella(s,x,floor(x,z),z,1.417,i*.548,'#305748',0,false,2.581)
  }
  for(const [x,v] of ringTables)picnic(s,x,v)
  // Flush access cover below the stairs in the south plaza.
  const x=4.388,v=15.179
  s.box(x,floor(x,v)+.002,v,1.58,.038,.883,'#756c60',EXPOSED)
}
