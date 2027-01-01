import type {Section} from './construction'
import {ALUMINUM,CONCRETE,LIGHT,LOUVER,PERFORATED_STEEL,SANDED} from './mesh'
import {deckEnd} from './engineeringSite'
import {dock} from './vehicleSite'
import {north} from './vehiclePlan'

const plaster='#e5dfce',beams='#b38a73',gray='#8a8883',dark='#3c3b39',yellow='#e0b647'

function metalDoor(s:Section,left:number,right:number,top:number,louver=false){
  const y=dock.high,m=(left+right)*.5
  s.face(left,right,y,top,.027,'#554f49',louver?LOUVER:PERFORATED_STEEL)
  for(const x of [left,m,right])s.box(x,(y+top)*.5,.04,.062,top-y,.082,'#85837e',ALUMINUM)
  s.box(m,top+.09,.095,right-left+.095,.183,.19,gray,ALUMINUM)
  s.box(m,top+.317,.09,.365,.192,.203,dark)
  s.box(m,top+.221,.119,.294,.014,.125,'#f6f1df',LIGHT)
}

function exhaust(s:Section){
  s.face(3.705,7.902,4.944,6.056,.012,'#a79d8b',LOUVER)
  for(const x of [4.261,7.352]){
    s.box(x,5.505,.042,1.074,1.057,.067,'#d7d4c6')
    for(const [r,z,tint] of [[.325,.099,dark],[.283,.149,gray],[.222,.182,'#605c55'],
      [.185,.224,'#a6a398']] as const)s.pipe([x,5.504,z-.048],[x,5.504,z+.011],r,tint,12)
  }
  for(const h of [4.939,6.078])s.box(5.794,h,.049,4.212,.043,.08,dark)
  for(const x of [3.691,7.919])s.box(x,5.51,.051,.042,1.153,.084,dark)
  // The yellow mesh cabinet under the paired outlets is visible in
  // the university's rear view of the dock.
  s.block(5.936,7.859,dock.high,4.804,.103,.964,'#827052',PERFORATED_STEEL)
  for(const x of [5.96,6.896,7.824])s.box(x,3.799,.986,.072,1.992,.056,yellow)
  for(const y of [2.849,4.744])s.box(6.901,y,.986,1.965,.121,.068,yellow)
}

export function vehicleDock(s:Section){
  const {end,turn,left,right,high,low}=dock
  const face=s.turn(left,0,-Math.PI/2)
  face.face(-north,-end,1.114,6.752,0,plaster,SANDED)
  // Close both returns at the ends of the cut under the tower deck.
  s.block(left-.083,deckEnd-.035,1.157,6.756,end-.234,end,plaster,CONCRETE)
  s.block(deckEnd-.352,deckEnd+.016,1.178,6.741,13.582,23.279,'#c7b6a3',CONCRETE)
  s.block(deckEnd-.377,deckEnd-.011,1.114,6.742,-23.164,end-.227,'#c6b19a',CONCRETE)
  // The photo shows white joists crossing deeper ochre beams. Carry
  // these into the deck slab over the vent wall and the dock doors.
  for(let j=0;j<6;j++){
    const z=3.754-4.517*j
    s.box(24.395,6.472,z,3.469,.54,.198,beams)
    if(j===5)continue
    for(let i=1;i<7;i++)s.box(24.363,6.617,z-i*4.517/7,3.312,.199,.085,plaster)
  }
  metalDoor(face,-3.597,-2.52,5.054)
  metalDoor(face,-.81,1.947,5.741,true)
  metalDoor(face,8.698,11.739,5.813)
  exhaust(face)
  face.box(-2.951,5.533,.047,.563,.544,.104,gray,LOUVER)
  face.pipe([-3.621,6.014,.118],[-3.621,6.014,.434],.184,'#bcbaad',10)
  for(const z of [-4.13,-.553,3.12,8.306]){
    face.pipe([z,high,.029],[z,6.339,.029],.022,'#b3aea2')
    face.box(z,3.904,.083,.177,.282,.16,gray,ALUMINUM)
  }
  s.box(right-.036,(high+low)/2,(turn+end)/2,.078,high-low,turn-end,'#a89e93',CONCRETE)
  s.lid(right-.146,right,end,turn,high+.004,'#cfbe93')
  for(const z of [1.32,-1.707,-8.661,-11.784,-15.448]){
    s.box(right+.038,high-.248,z,.121,.448,.192,'#353331')
    for(const k of [-1,1])s.box(right+.098,high-.245,z+k*.049,.046,.335,.043,'#484546')
  }
  for(const z of [.419,1.09,turn-.147])s.post(right-.097,high,z,.026,.987,gray,6)
  for(const h of [.434,.987])s.pipe([right-.097,high+h,.419],[right-.097,high+h,turn-.142],.026,gray)
}
