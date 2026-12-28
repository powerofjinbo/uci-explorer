import {Section} from './construction'
import type {Inscriptions} from './craft'
import {ALUMINUM,CONCRETE,FORMED,LOUVER,SANDSTONE,type Batch} from './mesh'
import {labGrid} from './surveySites'
import {labCrown} from './socialRoofs'
import {downlight,lowerDoor,roomDoor,upperFoyer} from './socialLabDoors'
import {chalk,cream,floor,fog,grey,grout,labBase,labCheek,labEnd,labFloors,labJamb,
  labEntryEdge,labLowerDoor,labRoof,labSide,labU,labV,labWalkEdge,labWall,labZ,ninety,pavement,plusMinus,shade,white} from './socialPlan'

const deckSoffit=floor-.362,coreBottom=pavement-2.12
const panel='#dedbcc',joint='#aba594',cast='#d4cdbc'

// The slab stops short of the rail. A continuous dark channel under the
// parapet separates each projecting white band from the light soffit.
function gallery(s:Section,h:number,detail:boolean){
  const w=12.217,d=labSide,low=h-.542
  s.block(-w,w,low,h,labWall-.107,d-.068,cast,FORMED)
  s.block(-w,w,h-.219,h+.863,d-.234,d,white,SANDSTONE)
  s.block(-w,w,h-.321,h-.219,d-.139,d-.036,grout)
  s.block(-w,w,low,h-.321,d-.149,d-.012,panel,SANDSTONE)
  s.box(0,h+1.031,d-.087,w*2,.124,.19,chalk,ALUMINUM)
  for(let j=-8;j<=8;j++){
    const x=1.524*j
    if(detail||j%2===0)s.box(x,h+.924,d-.101,.181,.152,.134,chalk)
    if(!detail||Math.abs(j)===8)continue
    if(j%2===0)s.face(x-.007,x+.007,h-.219,h+.857,d+.003,'#c6beaf')
    if(j%4===0)s.face(x-.066,x+.066,h+.558,h+.609,d+.005,'#877f6f')
  }
  if(!detail)return
  for(let k=-3;k<=3;k++)downlight(s,k*3.048,13.619,low,k%2!==0)
  for(const k of plusMinus)downlight(s,k*11.594,13.611,low,false)
}

// The arcades are open at their ends. Upper rooms have individual
// flush access doors. The first floor extends under the promenade.
function side(s:Section,east:boolean,text?:Inscriptions){
  const w=12.217
  s.block(-w,w,deckSoffit-.035,labFloors[3]-.371,11.673,labWall,panel,SANDSTONE)
  s.block(-w,w,labFloors[3]-.376,24.712,11.649,14.314,cast,SANDSTONE)
  for(let k=0;k<3;k++){
    const y=labFloors[k],h=labFloors[k+1]
    gallery(s,h,!!text)
    if(!text)continue
    const positions=east?[2.028,-7.153]:[-2.028,7.472]
    const numbers=east?['248','270']:['228','206']
    for(const [i,x] of positions.entries()){
      const door=k===0?x:k===1?[-6.328,4.36][i]:[-5.628,9.161][i]
      roomDoor(s,door,y,labWall,false,text,k===0?numbers[i]:'')
    }
    s.box(0,y+.089,labWall+.012,2*w,.162,.028,'#c1b8a8')
    for(const j of [-3,-2,-1,0,1,2,3]){
      const x=3.048*j
      if(k===2&&j===3)continue
      s.face(x-.006,x+.006,y+.188,h-.584,labWall+.005,'#c6bfaf')
    }
    const x=k===1?-.684:1.064
    s.box(x,h-.972,labWall+.051,.136,.157,.104,'#974433')
    s.box(x,h-.966,labWall+.109,.096,.062,.031,'#c98c6e')
  }
  s.block(-w,w,coreBottom,deckSoffit,11.648,labBase,cast,SANDSTONE)
  if(!text)return
  // At park level the pillars hide a narrow vertical casting joint.
  for(let k=-3;k<=3;k++){
    const x=k*3.048
    s.face(x-.012,x+.012,pavement+.064,deckSoffit-.015,labBase+.006,joint)
  }
  s.box(0,pavement+.093,labBase+.019,2*w,.201,.046,shade)
}

function end(s:Section,north:boolean,text?:Inscriptions,film?:Batch){
  const w=12.218,d=labEnd,h=14.402
  s.block(-w,w,h+.309,24.717,11.652,d,white,SANDSTONE)
  s.block(-w,w,h,h+.309,12.088,d-.233,cast,FORMED)
  s.block(-w,w,h+.204,h+.309,d-.245,d-.112,shade)
  s.box(0,h+.269,d-.087,2*w,.079,.026,'#a29a8d')
  for(const sign of plusMinus){
    const x=(w+labJamb)*.5*sign
    s.box(x,(h+deckSoffit)/2,15.258,w-labJamb,h-deckSoffit,6.215,panel,SANDSTONE)
    s.box(x,h+.146,d-.154,w-labJamb,.317,.332,white,SANDSTONE)
    s.box(sign*(labJamb-.082),12.676,d-.147,.164,3.82,.154,cream,SANDSTONE)
    if(!text)continue
    s.face(x-.008,x+.008,15.095,24.656,d+.003,'#c9c3b7')
    s.face(sign*labJamb-.011,sign*labJamb+.011,h+.283,15.066,d+.004,joint)
  }
  upperFoyer(s,north,text,film)
  if(!north){
    s.block(-w,w,coreBottom,deckSoffit,11.957,labZ,cast,SANDSTONE)
    return
  }
  s.block(-labCheek,labCheek,coreBottom,deckSoffit,11.961,labZ,panel,SANDSTONE)
  for(const sign of plusMinus){
    const x=(labCheek+w)*.5*sign
    const l=sign<0?-w:labCheek,r=sign<0?-labCheek:labU-labWalkEdge
    const edge=labV-labEntryEdge
    s.lid(l,r,labLowerDoor,edge,pavement,'#bdb4a2',CONCRETE)
    s.g.mapUV(labU-l,labV-labLowerDoor,labU-l,labEntryEdge,
      labU-r,labEntryEdge,labU-r,labV-labLowerDoor)
    lowerDoor(s.turn(x),pavement,labLowerDoor,(w-labCheek)*.5,text,film)
    if(!text)continue
    for(const a of [3.048,6.096])s.face(sign*a-.009,sign*a+.009,pavement,deckSoffit,labZ+.006,joint)
    s.box(x+sign*1.319,7.634,labLowerDoor+.021,.139,.237,.086,grey)
  }
}

// Each core continues through the setback between the two public
// levels. The short inner face carries a pair of doors to the gallery.
function shaft(s:Section,u:number,v:number,text?:Inscriptions){
  const x=15.282*u,z=15.277*v,t=s.turn(x,z)
  const high=u===1&&v===-1?27.653:labRoof-.026
  t.block(-3.064,3.064,coreBottom,high,-3.06,3.06,white,SANDSTONE)
  for(const y of labFloors.slice(0,3)){
    const entrance=s.turn(u*13.843,v*12.217,v<0?0:Math.PI)
    roomDoor(entrance,0,y,0,v<0||u<0,text)
    if(text){
      entrance.box(0,y+2.541,.08,2.854,.169,.219,cast,FORMED)
      entrance.box(0,y+2.432,.037,1.892,.042,.078,shade)
    }
  }
  if(!text)return
  for(const face of [t.turn(0,0,-u*ninety),t.turn(0,0,v>0?0:Math.PI)]){
    // The outer edges are boxed out. A second, narrow return makes
    // the recess in the corner leg visible against the long blind wall.
    for(const y of [floor,15.034,19.303,23.569])
      face.face(-2.956,2.956,y-.006,y+.006,3.067,'#ccc6bb')
    for(const sign of plusMinus){
      face.box(sign*2.979,16.934,3.092,.147,21.597,.089,panel,SANDSTONE)
      face.box(sign*2.888,16.97,3.072,.026,21.554,.018,'#a19c91')
    }
  }
  if(v===-1){
    const r=s.turn(18.346*u,-18.337,-u*Math.PI*.75)
    r.box(0,27.452,.051,.181,.201,.247,'#dbcfc0')
    r.box(0,27.408,.178,.137,.116,.085,'#776f64')
    r.post(0,27.303,.191,.073,.098,'#45433f')
  }
}

export function socialLab(g:Batch,text?:Inscriptions,film?:Batch){
  const s=new Section(g,labGrid)
  s.block(-11.724,11.724,coreBottom,24.703,-12.172,12.172,fog,LOUVER)
  for(const sign of plusMinus){
    end(s.turn(0,0,sign>0?0:Math.PI),sign<0,text,film)
    side(s.turn(0,0,-sign*ninety),sign>0,text)
    for(const v of plusMinus)shaft(s,sign,v,text)
  }
  labCrown(s,!!text)
}
