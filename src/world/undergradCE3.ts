import {pereiraApproach} from './undergradRails'
import {Section} from './construction'
import type {Inscriptions} from './craft'
import {ALUMINUM,GLASS,LIGHT,LOUVER,SANDED,type Batch} from './mesh'
import {ce3Grid,smallEducationGrid} from './surveySites'
import {attic,cap,dark,doorway,fascia,flashing,hip,ivory,level,pitch,shell,
  stucco,windowBay,type Pitch} from './undergradArchitecture'
import {ce3Body,ce3Piers,ceFloor,rectangle,smallBody} from './undergradPlan'

const main:Pitch[]=[[0,.319,16.546],[0,-.331,19.878]]
const west:Pitch[]=[[.338,0,24.666],[-.33,0,11.94]]
const east:Pitch[]=[[.29,0,14.553],[-.297,0,25.268]]
const gable:Pitch[]=[[.283,0,16.57],[-.274,0,26.71]]

function roof(s:Section,near:boolean){
  // The longitudinal ridge stops against a higher, asymmetrical gable.
  // Nested pitches intersect in true valleys over the inside corners.
  hip(s,rectangle(-22.821,29.736,-1.959,12.168),main)
  hip(s,rectangle(-26.041,-11.947,-16.196,1.404),west)
  hip(s,rectangle(-22.821,-11.947,1.404,5.124),west)
  hip(s,rectangle(13.661,22.862,-13.473,8.331),east)
  pitch(s,rectangle(22.862,29.736,-7.802,5.125),east[1])
  cap(s,[-19.051,-16.196],[-19.051,5.126],18.226,18.226)
  cap(s,[-22.821,5.126],[13.488,5.126],18.182,18.182)
  cap(s,[18.254,-13.473],[18.254,8.331],19.846,19.846)
  cap(s,[24.019,5.126],[29.736,5.126],18.182,18.182)

  // A narrow, almost level monitor runs along the back slope. Its
  // opposite jambs finish at different elevations above the sloping sheet.
  const flat:Pitch=[0,.045,18.947]
  const frame=rectangle(-19.563,15.719,5.53,7.869)
  pitch(s,rectangle(-19.762,15.916,5.413,8.02),flat,'#9c6d59',.128,ivory)
  attic(s,frame,17.193,[flat],'#bc9380')
  const upper=s.turn(0,5.53,Math.PI)
  upper.face(-15.683,19.525,18.152,18.969,.015,'#35454a',GLASS,22)
  if(near)for(let i=0;i<=22;i++)
    upper.box(-15.683+i*1.6,18.573,.043,.054,.858,.084,fascia,ALUMINUM)

  // Side returns at the high gable are visible above the lower slopes.
  attic(s,rectangle(13.742,22.556,-13.447,8.155),17.004,east)
  s.block(13.732,14.785,16.914,17.036,-13.612,-1.435,ivory)
  s.block(22.425,22.571,16.914,17.036,-13.612,-7.389,ivory)
  const high=rectangle(13.741,22.574,-16.043,-13.574)
  hip(s,rectangle(13.488,22.862,-16.24,-13.473),gable)
  attic(s,high,17.917,gable)
  cap(s,[18.205,-16.24],[18.205,-13.473],21.724,21.724)
  s.block(13.722,22.602,17.667,17.929,-16.056,-13.541,ivory)
  if(!near)return
  for(const [x,z] of [[14.292,6.318],[-.568,9.448]]){
    const y=level(z>8?main[1]:flat,x,z)
    s.post(x,y-.215,z,.113,.42,fascia,8)
    s.post(x,y+.169,z,.153,.064,ivory,8,.14,ALUMINUM)
  }
  s.box(3.457,15.789,12.152,52.542,.129,.119,flashing,ALUMINUM)
}

function entrances(s:Section,near:boolean,text?:Inscriptions){
  // The high gabled opening is visible from the top of the steps near
  // Student Health. The office entry itself is in the enclosed court.
  const end=s.turn(0,-13.664,Math.PI)
  for(const [u,v] of ce3Piers){
    s.box(u,15.514,v,.304,4.54,.304,stucco,SANDED)
    if(!near)continue
    s.box(u,14.011,v,.349,.616,.349,'#af8064',SANDED)
    s.box(u,14.347,v,.359,.082,.359,ivory)
    s.box(u,17.559,v,.419,.227,.419,ivory)
  }
  doorway(end,-18.206,ceFloor,near)
  for(const x of [-20.848,-19.858,-16.554,-15.562])windowBay(end,x,.708,ceFloor,near)
  const westSide=s.turn(-12.756,0,-Math.PI/2)
  doorway(westSide,7.659,ceFloor,near)
  const back=s.turn(14.762,0,Math.PI/2)
  doorway(back,-8.846,ceFloor,near)
  for(const x of [-12.28,-10.782,-6.762,-5.256,-3.75])windowBay(back,x,.832,ceFloor,near,.3,2.283)
  for(const x of [3.16,4.809,6.014,12.154,13.799])windowBay(westSide,x,.733,ceFloor,near)
  if(!near)return
  for(const x of [16.42,19.987])s.post(x,17.627,-14.937,.142,.046,'#ffe2b6',8,.142,LIGHT)
  const sign=s.turn(0,-16.043,Math.PI)
  text?.put(sign.at(-18.201,19.612,.026),sign.grid.angle,'CE 3',2.15,.839,'#522e27')
  text?.put(sign.at(-18.201,18.68,.026),sign.grid.angle,'234',1.11,.453,'#522e27')
  westSide.box(10.004,15.321,.103,2.559,.348,.091,'#814237')
  text?.put(westSide.at(10.004,15.324,.16),westSide.grid.angle,'Disability Services Center',2.386,.168,ivory)
  for(const x of [-21.373,-15.045])end.box(x,15.237,.091,.162,.324,.118,dark)
}

function outerFaces(s:Section,near:boolean){
  const height=15.87
  shell(s,ce3Body,ceFloor,height,near)
  attic(s,ce3Body,height,i=>i<2||i>=11?west:i>=3&&i<=7?east:main)
  const front=s.turn(0,-1.513,Math.PI),rear=s.turn(0,11.548)
  for(let j=0;j<15;j++)windowBay(front,-12.47+j*1.707,.795,ceFloor,near,.43,1.98)
  for(let j=0;j<23;j++)windowBay(rear,-20.715+j*2.178,.818,ceFloor,near,.676,2.102)
  const left=s.turn(-25.694,0,Math.PI/2),right=s.turn(29.316,0,-Math.PI/2)
  for(let j=0;j<8;j++){
    windowBay(left,-14.396+j*1.942,.823,ceFloor,near,.61,2.044)
    windowBay(right,-9.798+j*2.196,.823,ceFloor,near,.61,2.044)
  }
  const westEnd=s.turn(0,-15.838,Math.PI)
  for(const u of [14.555,16.104,17.653,20.547,22.096,23.645])windowBay(westEnd,u,.784,ceFloor,near)
  doorway(westEnd,19.099,ceFloor,near,false)
  const step=s.turn(0,-7.419,Math.PI),returnWall=s.turn(22.437,0,-Math.PI/2)
  for(const x of [-27.855,-25.924,-23.993])windowBay(step,x,.796,ceFloor,near,.56,2.17)
  for(const x of [8.884,10.51,12.136])windowBay(returnWall,x,.801,ceFloor,near,.56,2.17)
}

export function educationThree(g:Batch,text?:Inscriptions,film?:Batch){
  const s=new Section(g,ce3Grid),near=!!(text||film)
  roof(s,near)
  outerFaces(s,near)
  entrances(s,near,text)
}

// A small, unnumbered gable beside the Pereira stair. Keep its short
// footprint distinct from both the path and the large gables behind it.
export function educationOutbuilding(g:Batch,text?:Inscriptions,film?:Batch){
  const s=new Section(g,smallEducationGrid),near=!!(text||film)
  const slopes:Pitch[]=[[0,.439,16.876],[0,-.411,16.746]]
  shell(s,smallBody,13.123,15.64,near)
  attic(s,smallBody,15.64,slopes)
  hip(s,rectangle(-1.831,3.674,-2.591,3.226),slopes)
  cap(s,[-1.831,-.153],[3.674,-.153],16.809,16.809)
  const side=s.turn(0,2.245)
  side.face(.055,2.072,13.126,15.313,.061,ivory)
  side.face(.147,1.98,13.14,15.221,.072,'#75675a',LOUVER)
  if(near)side.box(1.063,14.162,.09,.058,2.114,.051,fascia,ALUMINUM)
  pereiraApproach(s,near)
}
