import {portalPaving} from './undergradSite'
import {courtPaving} from './highBayPaving'
import type {Inscriptions} from './craft'
import {Section} from './construction'
import {ALUMINUM,LIGHT,LOUVER,SANDED,type Batch} from './mesh'
import {undergradGrid,type XY} from './surveySites'
import {attic,cap,dark,doorway,fascia,flashing,hip,ivory,pitch,rake,shell,stucco,
  windowBay,type Pitch} from './undergradArchitecture'
import {bEntryNorth,bEntrySouth,bFloor,bPass,bTower,crossU,groundB,rectangle,
  upperFloor,westAngle,westCentre} from './undergradPlan'

const eastNorth:Pitch=[0,.316,16.198],eastSouth:Pitch=[0,-.332,17.978]
const barRidge=2.747
const wing:Pitch[]=[[.327,0,19.394],[-.321,0,19.328],[0,-.324,21.41]]
const turret:Pitch[]=[[.344,0,21.276],[-.331,0,21.208],[0,.313,23.518],[0,-.337,18.713]]

function pitchedBar(s:Section,near:boolean){
  // The last 2.4 metres at the short end shed into a lower, transverse
  // gutter. The main ridge terminates at a vertical gable above it.
  const left=-2.625,right=7.923,step=17.646
  pitch(s,[[crossU(2.92,left),left],[step,left],[step,barRidge],[crossU(2.92,barRidge),barRidge]],eastNorth)
  pitch(s,[[crossU(-3.61,barRidge),barRidge],[step,barRidge],[step,right],
    [crossU(-3.61,right),right]],eastSouth)
  pitch(s,rectangle(step,20.112,left,right),[-.332,0,22.01])
  rake(s,[step,barRidge],[step,left],15.324,17.038,15.365)
  rake(s,[step,right],[step,barRidge],15.279,15.354,17.038)
  cap(s,[crossU(3.24,barRidge),barRidge],[step,barRidge],17.049,17.049)
  shell(s,groundB,bFloor,15.274,near)
  const north=-2.205,south=7.468,end=19.716
  rake(s,[step,north],[crossU(3.128,north),north],15.257,15.452,15.452)
  rake(s,[crossU(-3.346,south),south],[step,south],15.257,15.441,15.441)
  rake(s,[end,north],[step,north],15.257,15.405,16.079)
  rake(s,[step,south],[end,south],15.257,16.079,15.405)
  rake(s,[end,south],[end,north],15.257,15.405,15.405)
  // One has to turn around the east end to see the short return.
  const short=s.turn(end,0,-Math.PI/2)
  for(const x of [-6.388,-4.762,-.425,.906])windowBay(short,x,.756,bFloor,near)
  doorway(short,-2.69,bFloor,near,true)
  const rear=s.turn(0,south),side=s.turn(0,north,Math.PI)
  for(let j=0;j<10;j++)windowBay(rear,-.547+1.943*j,.804,bFloor,near,.437,2.037)
  for(let j=0;j<9;j++)windowBay(side,-16.817+1.956*j,.845,bFloor,near,.437,2.037)
  if(!near)return
  for(const x of [-6.0,-3.849,-2.1]){
    const y=17.978-6.241*.332
    s.post(x,y-.12,6.241,.084,.316,fascia,8)
    s.post(x,y+.189,6.241,.108,.054,'#c6baa4',8,.141,ALUMINUM)
  }
  s.box(7.65,15.354,-2.612,20.03,.111,.109,flashing,ALUMINUM)
  s.box(4.724,15.269,7.924,25.817,.094,.105,flashing,ALUMINUM)
}

function span(s:Section,text:Inscriptions|undefined,near:boolean){
  const l=-3.346,r=3.128,front=9.59
  const upper=rectangle(l,r,-4.143,front),soffit=15.091
  const end=s.turn(0,front)
  s.block(l,r,soffit,upperFloor,-4.143,front,'#d1b7a0',SANDED)
  if(near){
    for(const x of [l+.272,r-.272]){
      s.box(x,15.026,0,.328,.23,7.36,stucco,SANDED)
      s.box(x,14.888,0,.37,.066,7.36,ivory)
    }
    for(const z of [-2.917,2.971]){
      s.box(-.107,14.976,z,6.303,.24,.26,stucco,SANDED)
      for(const x of [-1.68,1.416])s.post(x,14.817,z,.146,.046,'#ffe1bd',8,.146,LIGHT)
    }
  }
  shell(s,upper,upperFloor,17.937,near,upperFloor)
  attic(s,upper,17.937,wing)
  for(const side of [-1,1]){
    const e=s.turn(side===1?l:r,0,side*Math.PI/2)
    for(const x of [-2.815,-1.176,.46,2.096,4.527,6.166,7.796])
      windowBay(e,x*side,.774,upperFloor,near,.368,2.114)
  }
  for(const x of [-1.941,-.112,1.717])windowBay(end,x,.785,upperFloor,near,.37,2.092)
  hip(s,rectangle(-4.247,4.058,-4.119,7.75),wing)
  hip(s,rectangle(-3.512,3.362,7.75,9.893),wing)
  cap(s,[-.101,-4.115],[-.101,6.325],19.364,19.364)
  cap(s,[-.101,6.325],[-3.512,9.785],19.364,18.246)
  cap(s,[-.101,6.325],[3.362,9.775],19.364,18.246)
  const entry=s.turn(0,bEntryNorth)
  doorway(entry,.113,bPass,near)
  for(const x of [-2.132,2.21])windowBay(entry,x,.648,bPass,near)
  const opposite=s.turn(0,bEntrySouth,Math.PI)
  for(const x of [-2.127,.114,2.341])windowBay(opposite,x,.732,bFloor,near,.521,1.973)
  if(!near)return
  entry.box(.113,14.651,.079,3.035,.305,.113,'#883327')
  text?.put(entry.at(.113,14.658,.15),entry.grid.angle,'Undergraduate Education B',2.727,.183,ivory)
  entry.box(1.622,13.558,.06,.411,.247,.091,dark)
  text?.put(entry.at(1.622,13.553,.118),entry.grid.angle,'230',.319,.15,ivory)
}

// The northern tower is on the same skew grid as the bridge, with a
// second hipped roof nearly two metres above the lower ridge.
function tower(s:Section,near:boolean){
  shell(s,bTower,bPass,15.716,near)
  shell(s,bTower,upperFloor,19.94,near,15.714)
  attic(s,bTower,19.94,turret)
  hip(s,rectangle(-3.49,3.323,-10.77,-4.117),turret)
  const crown:XY=[-.101,-7.392]
  for(const p of rectangle(-3.49,3.323,-10.77,-4.117))
    cap(s,crown,p,21.215,Math.min(...turret.map(([a,b,c])=>a*p[0]+b*p[1]+c)))
  const right=s.turn(2.938,0,-Math.PI/2),left=s.turn(-3.094,0,Math.PI/2)
  const north=s.turn(0,-10.441,Math.PI)
  for(const x of [4.981,6.523,8.066,9.601]){
    windowBay(left,-x,.636,bPass,near,.471,2.181)
    windowBay(left,-x,.636,upperFloor,near,.474,2.54)
    windowBay(right,x,.636,upperFloor,near,.474,2.54)
  }
  for(const x of [-1.66,.117,1.893])windowBay(north,x,.813,upperFloor,near,.703,2.841)
  doorway(right,5.977,bPass,near)
  windowBay(right,8.421,.794,bPass,near)
}

function plant(s:Section,near:boolean){
  const shell='#d7c5ae',cap='#ece3d3'
  for(const x of [-8.226,-1.569]){
    s.box(x,13.46,8.736,.174,1.928,2.632,shell)
    s.box(x,14.444,8.736,.206,.087,2.682,cap)
  }
  s.box(-4.898,13.462,9.927,6.641,1.93,.157,shell)
  s.box(-4.898,14.448,9.927,6.699,.095,.206,cap)
  s.lid(-8.141,-1.639,7.474,9.964,12.809,'#a79e89')
  for(const x of [-7.327,-5.817,-4.307,-2.795]){
    s.box(x,13.55,8.591,1.118,1.43,1.274,'#a9aaa4',LOUVER)
    s.post(x,14.268,8.591,.434,.036,dark,near?10:6)
    if(near){
      s.post(x,14.306,8.591,.106,.029,'#97968c',8)
      for(const a of [0,Math.PI/3,2*Math.PI/3])s.box(x,14.315,8.591,.926,.024,.024,'#bcb9af',ALUMINUM,1,1,a)
    }
  }
}

export function educationB(g:Batch,text?:Inscriptions,film?:Batch){
  const s=new Section(g,undergradGrid),near=!!(text||film)
  const w=s.turn(...westCentre,westAngle)
  pitchedBar(s,near)
  span(w,text,near)
  tower(w,near)
  plant(s,near)
  const joint=courtPaving(w,portalPaving)
  if(near)for(const x of [-5.96,-3.366,-.72,1.886,4.562])joint([x,-3.602],[x,3.598])

}
