import {advisingPaving} from './undergradSite'
import {courtPaving} from './highBayPaving'
import {educationStair} from './undergradStair'
import type {Inscriptions} from './craft'
import {Section} from './construction'
import {ALUMINUM,GLASS,SANDED,type Batch} from './mesh'
import {educationAGrid} from './surveySites'
import {attic,cap,dark,doorway,fascia,hip,ivory,pitch,shell,stucco,
  windowBay,type Pitch} from './undergradArchitecture'
import {aFloor,aUpper,aWalls,rectangle,upperFloor} from './undergradPlan'

const west:Pitch=[.325,0,17.891],rear:Pitch=[0,.319,17.439],east:Pitch=[-.313,0,19.032]
const lobby:Pitch=[0,-.32,15.797],front:Pitch=[0,-.328,20.743]
const high:Pitch[]=[[-.329,0,21.426],[.336,0,19.693],[0,.328,19.724],[0,-.327,23.001]]

function slopes(index:number):Pitch[]{
  if(index<6)return [west,rear,east]
  if(index===11)return [[0,0,15.664]]
  return index<11?[east,front]:[west,lobby]
}

function first(s:Section,near:boolean,text:Inscriptions|undefined){
  // The western, lower roof wraps round the uphill wall. The depth of
  // the north overhang changes twice before the return to the car park.
  shell(s,aWalls[0],aFloor,13.711,near)
  attic(s,aWalls[0],13.711,slopes)
  hip(s,rectangle(-11.298,-5.157,-10.043,-4.319),[west,rear])
  hip(s,rectangle(-12.804,-5.127,-4.319,2.764),[west,rear,lobby])
  pitch(s,rectangle(-5.157,7.862,-8.399,-1.012),rear)
  pitch(s,rectangle(-3.118,7.862,-1.012,-.171),rear)
  pitch(s,rectangle(-5.157,-3.118,-1.012,-.171),lobby)
  hip(s,rectangle(7.862,11.888,-6.542,-.171),[rear,east])
  hip(s,rectangle(-.98,11.888,-.171,11.721),[rear,east,front])
  hip(s,rectangle(-1.048,9.412,11.721,14.585),[front,east])
  // A shallow projection at the end of the first-floor entrance wing.
  pitch(s,rectangle(-14.406,-12.258,-.309,2.644),[.111,0,14.65],fascia,.106)
  const door=s.turn(0,2.484)
  doorway(door,-8.267,aFloor,near)
  for(const x of [-11.235,-9.917,-6.497])windowBay(door,x,.693,aFloor,near,.54,2.017)
  if(near){
    door.box(-8.263,13.733,.11,2.947,.293,.149,'#893428')
    text?.put(door.at(-8.263,13.74,.198),door.grid.angle,'Undergraduate Education A',2.728,.18,ivory)
    door.box(-7.114,12.711,.057,.321,.21,.094,dark)
    text?.put(door.at(-7.114,12.711,.117),door.grid.angle,'231',.247,.142,ivory)
  }
  const lowerEnd=s.turn(-12.287,0,Math.PI/2),back=s.turn(0,-8.135,Math.PI)
  for(const z of [-3.157,-1.612,.041,1.582])windowBay(lowerEnd,z,.734,aFloor,near,.48,z>0?1.832:2.044)
  for(let i=0;i<7;i++)windowBay(back,-6.637+1.832*i,.783,aFloor,near)
  const eastWall=s.turn(11.529,0,-Math.PI/2)
  for(let i=0;i<9;i++)windowBay(eastWall,5.037-1.836*i,.771,i>6?12.06:aFloor,near,.43,2.177)
  const southern=s.turn(0,13.842)
  for(const x of [.359,1.885,3.411,4.937,6.463,7.989])windowBay(southern,x,.692,12.048,near)
  for(let i=0;i<5;i++)windowBay(s.turn(-.994,0,Math.PI/2),.859+1.941*i,.763,aFloor,near)
}

function second(s:Section,near:boolean){
  // The re-entrant corners are cut back on different grid lines on the
  // two floors. Preserve the open corner over the pedestrian concourse.
  s.block(-3.143,-.993,15.267,upperFloor,-.242,3.772,stucco,SANDED)
  shell(s,aUpper,upperFloor,17.725,near,upperFloor-.038)
  attic(s,aUpper,17.725,high)
  for(const [l,r,b,f] of [[-5.763,9.714,-4.322,-.511],[-3.373,9.714,-.511,3.994],
    [-1.522,9.714,3.994,8.489],[-1.522,6.827,8.489,11.71],
    [.244,5.103,11.71,12.373]]){
    hip(s,rectangle(l,r,b,f),high)
  }
  cap(s,[2.606,2.483],[2.606,7.477],20.568,20.568)
  cap(s,[2.606,2.483],[9.421,-4.352],20.568,18.297)
  cap(s,[2.606,7.477],[6.684,11.576],20.568,19.237)
  cap(s,[2.606,7.477],[-1.522,11.702],20.568,19.182)
  const door=s.turn(-1.267,0,Math.PI/2)
  doorway(door,5.564,upperFloor,near)
  windowBay(door,8.286,.832,upperFloor,near)
  windowBay(door,10.297,.832,upperFloor,near)
  const south=s.turn(0,11.626)
  for(const x of [-.403,1.223,2.849,4.475])windowBay(south,x,.807,upperFloor,near,.463,2.115)
  const eastWall=s.turn(9.234,0,-Math.PI/2)
  for(let i=0;i<6;i++)windowBay(eastWall,2.947-i*2.041,.725,upperFloor,near,.957,2.192)
  for(const x of [-.495,.937,2.37])windowBay(s.turn(-3.143,0,Math.PI/2),x+.491,.75,upperFloor,near,.473,2.255)
  const rearWall=s.turn(0,-4.063,Math.PI)
  for(let i=0;i<8;i++)windowBay(rearWall,-8.215+i*1.761,.761,upperFloor,near,1.028,2.233)
}

function monitor(s:Section,near:boolean){
  const ring=rectangle(-1.134,1.141,-.843,2.05)
  const facets:Pitch[]=[[.236,0,21.19],[-.236,0,21.191],[0,.226,21.053],[0,-.217,21.334]]
  s.edges(ring,(e,_i,w)=>{
    e.face(0,w,18.732,20.849,0,stucco,SANDED)
    if(near){
      e.face(.145,w-.145,19.995,20.669,.019,'#32464b',GLASS,2)
      e.box(.5*w,20.322,.046,.067,.709,.075,fascia,ALUMINUM)
    }
  })
  hip(s,rectangle(-1.28,1.284,-.987,2.174),facets)
}

export function educationA(g:Batch,text?:Inscriptions,film?:Batch){
  const s=new Section(g,educationAGrid),near=!!(text||film)
  first(s,near,text)
  second(s,near)
  monitor(s,near)
  educationStair(s,near)
  const joint=courtPaving(s,advisingPaving)
  if(near)for(const x of [-11.208,-8.972,-6.736,-4.5,-2.264])joint([x,2.461],[x,6.742])
}
