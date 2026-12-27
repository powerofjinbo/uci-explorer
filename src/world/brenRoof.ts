import { Section } from './construction'
import { GLASS, ALUMINUM, MEMBRANE, TERRAZZO, LOUVER } from './mesh'
import { outlineAt, rect, type XY } from './surveySites'
import { cableRail, sunRack } from './metalwork'
import { cafe } from './terraceFurniture'

const deck=32.418,main=36.546,plant=40.537
const cream='#e2dbce',light='#d6d2c7',frame='#545e5f',metal='#a8ada7',glass='#5a7b81'
const upper:XY[]=[[-24.108,-17.268],[5.871,-17.268],[5.871,-4.748],[10.858,-4.748],
  [10.858,.426],[37.916,.426],[37.916,19.35],[26.632,24.125],[-20.994,24.125],
  [-20.994,2.689],[-24.108,2.689]]
const enclosure:XY[]=[[-13.18,-4.806],[10.437,-4.806],[10.437,5.127],[18.494,5.127],
  [18.494,19.123],[-13.18,19.123]]

// Draw a perimeter in local clockwise order. The outside corner returns
// close the light gap at the end of the aluminium blades.
function fascia(s:Section,points:XY[],y:number,base:number,mechanical:boolean,detail:boolean){
  const n=points.length
  for(let i=0;i<n;i++){
    const [x,z]=points[i],[u,v]=points[(i+1)%n]
    const length=Math.hypot(u-x,v-z)
    const side=s.turn(x,z,Math.atan2(z-v,x-u))
    const angleAt=(i:number)=>{
      const [a,b]=points[(i+n-1)%n],[c,d]=points[i%n],[e,f]=points[(i+1)%n]
      return (c-a)*(f-d)-(d-b)*(e-c)
    }
    const atStart=angleAt(i)>0,atEnd=angleAt(i+1)>0
    if(!mechanical&&detail&&(i===2||i===3))continue
    side.face(-length,0,base,y-.061,0,mechanical?'#666f70':glass,
      mechanical?LOUVER:GLASS,Math.max(2,Math.round(length/1.54)))
    side.box(-length/2,y-.152,-.041,length,.297,.277,cream)
    if(!detail)continue
    const panes=Math.max(2,Math.round(length/1.524))
    if(!mechanical) {
      for(let j=0;j<=panes;j++)side.box(-j*length/panes,(base+y)/2,.017,.063,y-base,.105,frame,ALUMINUM)
      side.box(-length/2,y-.736,.019,length,.084,.086,frame,ALUMINUM)
    }
    if(!mechanical&&(i===0||i===2||i===3))continue
    // Some re-entrant corners have no room for a full-width return.
    const ext=mechanical?2.552:2.399
    const start=-length+(atEnd?-ext:ext),end=atStart?ext:-ext
    if(end<=start+.061)continue
    sunRack(side,start,end,y-.853,y-.467,.092,ext,mechanical?5.78:6.191,.208,atEnd,atStart,metal)
  }
}

function terrace(s:Section,detail:boolean){
  const {box}=s
  s.block(-24.1,5.87,31.936,deck-.018,-29.043,-17.201,'#bfb5a5')
  s.lid(-24.082,5.848,-29.052,-17.181,deck,'#c9b696',TERRAZZO)
  box(-9.112,deck+.455,-28.843,30.036,.91,.415,'#c39679')
  for(const u of [-23.904,5.657])box(u,deck+.458,-23.165,.403,.916,11.564,'#be9277')
  if(!detail)return
  for(const v of [-26.563,-17.958]){
    s.box(-9.111,deck+.005,v,29.366,.012,.181,'#a2947d')
  }
  const north=s.turn(0,0,Math.PI)
  cableRail(north,-5.768,23.914,deck+.863,28.844,.494)
  for(const k of [-1,1]){
    const side=s.turn(0,0,k*Math.PI*.5)
    const start=k===1?-28.863:17.279
    cableRail(side,start,start+11.564,deck+.863,k===1?23.904:5.677,.494)
  }
  // A freestanding, three-sided canopy shelters only the edge seats.
  sunRack(north,-8.34,26.609,deck+.991,36.113,26.183,31.607,5.96,28.843,true,true,'#c8ccc8')
  sunRack(s.turn(0,0,Math.PI/2),-31.607,-17.662,deck+.991,36.113,21.184,26.609,6.72,23.913,true,false)
  sunRack(s.turn(0,0,-Math.PI/2),17.662,31.607,deck+.991,36.113,2.918,8.34,6.72,5.654,false,true)
  const deckDoor=s.turn(0,-17.32,Math.PI)
  deckDoor.ribbon(14.457,19.507,deck,35.172,.087,5,glass,frame,.081,34.741)
  for(const [u,v,r]of [[-14.551,-22.03,.236],[-10.864,-24.968,.651],[-6.228,-21.398,1.28],[-2.762,-24.015,.696]])cafe(s,u,deck,v,r)
  // Stacks of perforated panels screen the west end of the terrace.
  for(const x of [-20.826,-17.076]){
    box(x,33.371,-21.918,.119,1.929,8.956,frame)
    box(x,34.334,-21.918,.163,.038,8.994,'#c5c5b9')
  }
  for(const z of [-26.378,-21.922,-17.469])box(-18.949,33.581,z,3.822,2.321,.109,frame)
}

export function brenRoof(s:Section,detail:boolean){
  terrace(s,detail)
  fascia(s,upper,main,32.364,false,detail)
  s.g.cap(outlineAt(s.grid,upper),[],main,light,MEMBRANE)
  // High service enclosure steps in two directions. The dark shaft in
  // its centre remains open to the lower roof.
  const shaft=rect(-1.047,1.599,4.126,7.632).reverse()
  s.g.cap(outlineAt(s.grid,enclosure),[outlineAt(s.grid,shaft)],plant,'#dbd9d1',MEMBRANE)
  fascia(s,enclosure,plant,main,true,detail)
  for(let j=0;j<shaft.length;j++){
    const [x,z]=shaft[j],[a,b]=shaft[(j+1)%shaft.length]
    s.turn(x,z,Math.atan2(z-b,x-a)).face(-Math.hypot(a-x,b-z),0,main,plant,0,'#7e807b',LOUVER)
  }
  s.box(6.497,40.747,5.757,3.754,.598,3.648,light)
  if(!detail)return
  s.box(6.496,41.093,5.752,3.897,.104,3.847,cream)
  s.box(2.534,39.691,5.579,2.716,1.061,2.769,metal,LOUVER)
  for(const [x,z] of [[-20.93,-14.866],[-11.748,-14.601],[-3.087,-14.753],[3.882,-14.819],
    [22.186,4.938],[33.219,5.51],[31.401,15.672],[-9.317,16.241],[11.765,15.752],[-9.288,-1.756]]) {
    const y=(x> -13&&x<17&&z> -4.711)?plant:main
    s.post(x,y,z,.142,.178,'#646765',7)
    s.post(x,y+.143,z,.23,.119,'#b3b3aa',7)
    s.box(x+.536,y+.031,z,.254,.061,.252,'#8a897f')
  }
}

