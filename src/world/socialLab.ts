import {Section} from './construction'
import {ALUMINUM, FORMED, GLASS, LIGHT, LOUVER, SANDSTONE,type Batch} from './mesh'
import type {Inscriptions} from './craft'
import {labGrid} from './surveySites'
import {labCrown} from './socialRoofs'
import {bronze,chalk,cream,floor,fog,glass,grey,grout,labEnd,labFloors,labRoof,labSide,
  light,ninety,pavement,plusMinus,shade,white,zinc} from './socialPlan'

// The east and west arcades are recessed nearly three metres. Repeated
// circular downlights run below each balcony. Above the third band the
// outer wall continues up to the mechanical level.
function balcony(s:Section,detail:boolean){
  const w=12.206,d=labSide,wall=12.187
  s.block(-w,w,pavement-2.183,labRoof-.014,10.176,wall,cream,SANDSTONE)
  s.block(-w,w,labFloors[3]-.141,labRoof,wall-.007,d-.224,white,SANDSTONE)
  for(let level=0;level<3;level++){
    const y=labFloors[level],h=labFloors[level+1]
    const outer=d+.051
    s.block(-w,w,h-.527,h,wall-.072,outer-.029,'#cfc7b7',FORMED)
    s.block(-w,w,h-.041,h+.864,outer-.255,outer,white,SANDSTONE)
    s.box(0,h-.142,outer-.008,w*2,.308,.137,cream,SANDSTONE)
    s.box(0,h-.297,outer+.014,w*2,.062,.043,grout)
    s.box(0,h+1.094,outer-.077,2*w,.149,.214,chalk,ALUMINUM)
    if(!detail)continue
    for(let j=-8;j<=8;j++){
      const x=1.524*j
      s.box(x,h+.949,outer-.081,.169,.179,.151,chalk)
      if(j%2===0)s.box(x,h+.277,outer+.007,.015,1.046,.011,'#b2ab9e')
      if(j===8)continue
      const a=x+.762,trim=j%2===0
      s.post(a,h-.565,13.67,trim?.178:.093,.054,trim?grey:fog,10)
      s.post(a,h-.583,13.67,trim?.137:.063,.026,light,10,trim?.137:.063,LIGHT)
    }
    for(const side of plusMinus){
      const x=9.958*side
      s.ribbon(x-1.856,x+1.856,y+.044,h-.551,wall+.049,4,glass,bronze,.061,y+2.392)
      s.box(x,y+1.182,wall+.178,.133,2.197,.039,bronze)
      s.box(x-1.361*side,y+1.526,wall+.142,.224,.341,.083,shade)
    }
    // Relief joints on the smooth infill and small weep holes under the rail.
    for(const k of [-2,-1,0,1,2]){
      s.face(3.048*k-.008,3.048*k+.008,y,h-.645,wall+.007,'#bdb4a4')
      s.face(3.048*k-.043,3.048*k+.043,h+.034,h+.086,outer+.011,grey)
    }
  }
  if(detail){
    s.ribbon(-10.891,10.891,pavement+.336,floor-.644,wall+.028,19,glass,grey,.051,9.372)
    for(let j=-4;j<=4;j++)s.box(j*2.443,8.178,wall+.249,.284,3.922,.473,white,SANDSTONE)
  }
}

// The broad end walls are almost blind. Only a single ribbon in the deep
// porch between cores opens onto the elevated deck at each end.
function laboratoryDoor(s:Section,text?:Inscriptions){
  const v=labEnd,d=v-2.746,w=12.247
  s.block(-w,w,pavement-1.868,labRoof,10.091,d-.101,cream,SANDSTONE)
  s.block(-w,w,14.692,labRoof,d-.143,v,white,SANDSTONE)
  s.box(0,14.626,v-.179,2*w,.146,.347,'#ccbfab')
  s.box(0,14.538,v-.299,2*w,.047,.163,shade)
  s.box(0,14.448,v-1.502,2*w,.216,2.334,'#d3c8b6',FORMED)
  for(const side of plusMinus){
    s.box(side*11.044,10.36,v-1.381,2.565,8.5,2.764,white,SANDSTONE)
    s.box(side*9.809,12.586,v-.156,.223,3.723,.375,cream)
  }
  s.face(-10,10,pavement-.194,14.588,d-.038,glass,GLASS,16,2)
  if(!text)return
  for(const y of [pavement,floor]){
    const top=y>8?14.415:10.187
    s.ribbon(-9.872,9.872,y+.052,top,d,16,'#374346',bronze,.078,y+2.518)
    for(let j=-4;j<=4;j++){
      const u=2.466*j
      s.box(u,(y+top)*.5,d+.163,.121,top-y,.249,grey,ALUMINUM)
      if(j===-4||j===4)continue
      s.post(u,top-.106,v-1.361,.153,.12,grey,12)
      s.post(u,top-.127,v-1.361,.121,.024,light,12,.121,LIGHT)
    }
    for(const side of plusMinus){
      s.box(side*.14,y+1.115,d+.232,.035,.551,.044,zinc,ALUMINUM)
      s.box(side*1.229,y+1.242,d+.176,.088,2.478,.062,grey)
    }
  }
  for(const side of plusMinus){
    s.box(10.937*side,12.381,v+.041,.357,.475,.061,grey)
    text.put(s.at(10.937*side,12.392,v+.081),s.grid.angle,'202',.268,.157,'#f0eee5')
  }
}

export function socialLab(g:Batch,text?:Inscriptions){
  const s=new Section(g,labGrid)
  s.block(-10.568,10.568,pavement-1.841,labRoof-.153,-10.551,10.551,shade,LOUVER)
  for(const sign of plusMinus){
    laboratoryDoor(s.turn(0,0,sign>0?0:Math.PI),text)
    balcony(s.turn(0,0,-sign*ninety),!!text)
    for(const end of plusMinus){
      const t=s.turn(sign*15.282,end*15.277)
      const top=sign===1&&end===-1?27.663:labRoof+.043
      t.block(-3.067,3.067,pavement-2.143,top,-3.06,3.06,white,SANDSTONE)
      if(!text)continue
      for(const r of [t.turn(0,0,-sign*ninety),t.turn(0,0,end>0?0:Math.PI)]){
        for(const y of [floor,15.043,19.313,23.586]){
          r.face(-3.056,3.056,y-.009,y+.009,3.071,'#bbb6a7')
        }
        for(const q of plusMinus){
          r.box(q*2.944,16.843,3.069,.137,20.633,.078,cream,SANDSTONE)
          r.box(q*2.852,16.829,3.065,.022,20.605,.016,'#9c9688')
        }
      }
    }
  }
  labCrown(s,!!text)
}
