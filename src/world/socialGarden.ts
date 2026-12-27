import type {BankPlant} from './flowerBanks'
import type {Section} from './construction'
import type {Inscriptions} from './craft'
import {plan,socialGrid} from './surveySites'
import {ALUMINUM,MULCH} from './mesh'
import {back,bedEdge,foot,crossing,orchard,pygmySites,walk,east,west,north,edge,front,across,inner} from './socialSite'
import {chalk,cream,grey,iron,navy,ninety,pavement,zinc} from './socialPlan'

const signs=[[42.311,19.816],[42.311,35.098]]
export const socialLamps=[
  [45.66,17.044],[44.232,36.162],[48.481,58.28],
  [44.76,77.469],[-43.425,12.314],[-44.175,42.819],
]
export function socialBeds(plants:BankPlant[],random:()=>number){
  function place(u:number,v:number,size:number,top:number,base?:number){
    const [x,z]=plan(socialGrid,u,v)
    plants.push({x,z,w:size,d:size*(.788+.221*random()),yaw:random()*6.283,
      top,base,light:.597+.311*random(),flower:0,low:true,hedge:true})
  }
  for(const [,,x,z]of pygmySites){
    for(let i=0;i<9;i++){
      const u=x+(random()-.5)*1.18,v=z+(random()-.5)*2.787
      place(u,v,.433+.319*random(),.24+.281*random(),pavement+.05)
    }
  }
  // The planted bank changes level between the east approach and the
  // sunken walk. Each root takes its own height from the actual terrain.
  for(let i=0;i<28;i++){
    const v=19.37+i*.593
    if(v>20.713&&v<34.027)continue
    const u=41.554+random()*.37
    place(u,v,.972+random()*.454,.579+.382*random())
    if(i<5||i>21)place(u-.964,v,.964+random()*.638,.509+random()*.537)
  }
  for(const z of [11.235,43.847]){
    for(let j=0;j<18;j++)place(34.792+.434*j,z+.407*random(),.971+.31*random(),.41+.122*random())
  }
  for(let j=0;j<13;j++){
    place(38.879+random()*.759,46.491+.682*j,1.176+random()*.482,.421+random()*.424)
  }
  for(let j=0;j<9;j++)for(const v of [20.362,34.597])place(32.193+j*1.043,v+random()*.37,1.433,.582+random()*.521)
}

// The dark chips surrounding the small pines are continuous across the
// slope. The green channel is the bare-soil mask used by the turf shader.
const banks=[
  [35.64,42.449,18.488,21.29],[35.64,42.449,33.492,36.59],[33.744,42.399,42.82,78.747],
  [33.318,42.473,-6.169,12.166],[bedEdge,35.627,18.549,21.26],[bedEdge,35.627,33.513,36.517],
]
export function socialMulch(c:CanvasRenderingContext2D){
  c.save()
  c.translate(socialGrid.x,socialGrid.z)
  c.rotate(socialGrid.angle)
  c.globalAlpha=.742
  c.fillStyle='#00ea27'
  for(const [u,x,z,v] of banks)c.fillRect(u,z,x-u,v-z)
  c.restore()
}
export function drawSocial(c:CanvasRenderingContext2D,chart:boolean){
  c.save()
  c.translate(socialGrid.x,socialGrid.z)
  c.rotate(socialGrid.angle)
  c.fillStyle=chart?'#fbf6ee':'#cfc3ac'
  c.fillRect(-52.68,14.174,84.04,26.56)
  c.fillRect(-39.458,9,71.03,37.25)
  c.fillRect(42.434,crossing[2],crossing[1]-42.434,crossing[3]-crossing[2])
  c.fillStyle=chart?'#b4cf89':'#869652'
  for(const [u,x,z,v] of banks)c.fillRect(u,z,x-u,v-z)
  if(chart){
    const [a,b,z,v]=orchard
    c.fillStyle='#eac7a6'
    c.fillRect(a,z,b-a,v-z)
    c.fillStyle='#fffaf4'
    c.fillRect(west,north,east-west,edge-north)
    c.fillRect(walk,edge,inner-walk,front-edge)
    c.fillRect(across,edge,east-across,front-edge)
    c.fillRect(walk,front,east-walk,back-front)
  }
  c.restore()
}

export function socialGarden(s:Section){
  for(const [,,x,z]of pygmySites){
    const q=s.turn(x,z)
    q.block(-1.006,1.047,pavement-.121,pavement+.067,-1.745,1.745,'#604328',MULCH)
    for(const k of [-1,1]){
      q.box(k*1.037,pavement+.051,0,.095,.143,3.568,cream)
      q.box(0,pavement+.059,k*1.748,2.017,.127,.094,cream)
    }
  }
  for(const [u,v] of signs){
    const q=s.turn(u,v,-ninety)
    q.post(0,foot-.649,0,.133,1.302,zinc,9,.115)
    q.box(0,foot+1.536,0,.715,1.965,.149,navy,ALUMINUM)
    q.box(0,foot+2.546,0,.742,.076,.175,chalk)
    q.box(0,foot+2.394,.084,.704,.036,.021,'#eac64d')
    q.box(0,foot+.565,0,.726,.051,.158,grey)
    for(const y of [.824,1.409,1.93])q.face(-.297,.297,foot+y,foot+y+.008,.082,'#7896a3')
  }
  for(const [u,v] of socialLamps.slice(0,2)){
    const q=s.turn(u,v,-ninety)
    q.box(0,foot+3.222,0,.472,1.266,.157,navy)
    q.box(0,foot+2.675,.089,.472,.056,.03,'#f0c639')
    for(const x of [-.207,.207])q.box(x,foot+3.221,0,.032,1.269,.178,iron)
  }
}
export function socialSigns(text:Inscriptions){
  const mark=(u:number,v:number,y:number,label:string,width:number,h:number)=>{
    const [x,z]=plan(socialGrid,u,v)
    text.put([x,foot+y,z],socialGrid.angle-ninety,label,width,h,'#eae9dc')
  }
  const post=plan(socialGrid,44.388,11.958)
  text.put([post[0],foot+1.996,post[1]],socialGrid.angle-ninety,'EMERGENCY',.891,.138,'#f4f4eb',0,-ninety)
  for(const [u,v]of signs){
    mark(u+.093,v,2.195,'Social Sciences',.562,.114)
    for(const [j,label]of ['Tower  201','Hall  200','Lab  202'].entries())
      mark(u+.092,v,1.732-.548*j,label,.487,.096)
  }
  for(const [u,v]of socialLamps.slice(0,2)){
    mark(u+.1,v,3.469,'UC',.327,.273)
    mark(u+.1,v,3.111,'IRVINE',.367,.131)
  }
}
