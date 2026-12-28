// Humanities Instructional Building in metres, elevations on the terrain
// datum. Every curved wall was set out from a single centre. A joint fit to
// 1,263 wall returns recovers it with less than 0.1 m of bow in any arc.
// The straight wings stand 80 degrees apart and meet the arcs at corners.
export type P=[number,number]

const rad=Math.PI/180
export const centre:P=[-16.278,48.496]
export const eastTurn=-21.293*rad,westTurn=58.707*rad

// A wing coordinate is (along,out). Both turns are pure rotations of the grid.
export const wing=(turn:number,s:number,v:number):P=>[
  s*Math.cos(turn)-v*Math.sin(turn),s*Math.sin(turn)+v*Math.cos(turn)]
export const along=(turn:number,[u,v]:P):P=>[
  u*Math.cos(turn)+v*Math.sin(turn),v*Math.cos(turn)-u*Math.sin(turn)]
// Bearings are measured from +u towards +v in degrees, as in the survey.
export const polar=(r:number,t:number):P=>[centre[0]+r*Math.cos(t*rad),centre[1]+r*Math.sin(t*rad)]
export const bearing=([u,v]:P)=>Math.atan2(v-centre[1],u-centre[0])/rad
export const radius=([u,v]:P)=>Math.hypot(u-centre[0],v-centre[1])
// Where a wall parallel to a wing meets an arc.
export function meet(turn:number,v:number,r:number,side:1|-1):number {
  const [c,d]=along(turn,centre)
  return c+side*Math.sqrt(r*r-(v-d)**2)
}
export const sweep=(r:number,a:number,b:number,step=1.6):P[]=>{
  const n=Math.max(1,Math.ceil(Math.abs(b-a)*rad*r/step))
  return Array.from({length:n+1},(_,i)=>polar(r,a+(b-a)*i/n))
}

// Finished wall planes of the upper floors. The striped base stands out .1 m.
export const west={outer:30.86,inner:19.344,end:-35.021}
export const east={outer:21.056,inner:9.612,end:33.957}
export const arc={park:52.948,plaza:34.496,screenPark:47.38,screenPlaza:37.4,
  westTip:73.68,eastTip:74.13,hall:76.865,north:96.49}
export const proud=.1
// Third-floor loggias. The west one keeps to the park side, the east one
// to the ring-road side.
export const westLoggia=26.95,eastLoggia=13.42

export const plaza=-.16,eastGrade=-1.04,park=-3.8,hallGrade=-4.45,northGrade=-4.75

// Shared by the outdoor grade, the enclosed arcades and the gallery.
// Keep these levels independent of meshes and their materials.
export const streetFloor=-1.06
// Arcade paving follows the pavement along the ring road.
export const arcadeLevel=(s:number)=>s<9.5?-.13:s>16?streetFloor:-.13+(streetFloor+.13)*(s-9.5)/6.5
export const porchFloor=plaza+.03
export const passageStair={foot:-3.8,top:porchFloor,n:21,from:50.6,to:44.05}
// The free stair in front of the galleries, set out on the curve.
export const stair={foot:-60.1,head:-71.4,inner:33.02,outer:34.42,n:24}
export const base=4.18,deck=15.3,coping=15.64,loggiaRoof=14.88,loggiaFloor=11.46
export const screenDeck=15.3,screenTop=18.42,penthouse=18.14,canopyTop=12.36
export const hallRoof=4.11,hallCoping=4.27,northRoof=3.8,northCoping=4.17

const {outer:wo,inner:wi,end:we}=west,{outer:eo,inner:ei,end:ee}=east
const corner=(turn:number,v:number,r:number,side:1|-1)=>wing(turn,meet(turn,v,r,side),v)
export const corners={
  plazaWest:corner(westTurn,wo,arc.plaza,-1),
  parkWest:corner(westTurn,wi,arc.park,-1),
  plazaEast:corner(eastTurn,eo,arc.plaza,1),
  parkEast:corner(eastTurn,ei,arc.park,1),
  westEnd:[wing(westTurn,we,wo),wing(westTurn,we,wi)] as [P,P],
  eastEnd:[wing(eastTurn,ee,eo),wing(eastTurn,ee,ei)] as [P,P],
  westTip:[corner(westTurn,westLoggia,arc.westTip,-1),corner(westTurn,wi,arc.westTip,-1)] as [P,P],
  eastTip:[corner(eastTurn,eastLoggia,arc.eastTip,1),corner(eastTurn,eo,arc.eastTip,1)] as [P,P],
}
export const parkArc=[bearing(corners.parkWest),bearing(corners.parkEast)]
export const plazaArc=[bearing(corners.plazaWest),bearing(corners.plazaEast)]
const tip=(r:number,[a,b]:[P,P])=>sweep(r,bearing(a),bearing(b))

// Clockwise on the plan, as in the source footprints.
export const highRoof:P[]=[
  corners.westEnd[0],corners.westEnd[1],...sweep(arc.park,parkArc[0],parkArc[1]),
  corners.eastEnd[1],corners.eastEnd[0],...sweep(arc.plaza,plazaArc[1],plazaArc[0]),
]
export const westLoggiaPlan:P[]=[wing(westTurn,we,westLoggia),...tip(arc.westTip,corners.westTip),corners.westEnd[1]]
export const eastLoggiaPlan:P[]=[wing(eastTurn,ee,eastLoggia),...tip(arc.eastTip,corners.eastTip),corners.eastEnd[0]]

// Roof enclosure: two arcs closed by walls parallel to the wings.
export const screenEnds={west:24.55,east:14.72}
const sw=(r:number)=>corner(westTurn,screenEnds.west,r,-1),se=(r:number)=>corner(eastTurn,screenEnds.east,r,1)
export const screenPlan:P[]=[
  ...sweep(arc.screenPark,bearing(sw(arc.screenPark)),bearing(se(arc.screenPark))),
  ...sweep(arc.screenPlaza,bearing(se(arc.screenPlaza)),bearing(sw(arc.screenPlaza))),
]

// The auditorium fills the angle on the park side. Its west wall is radial.
export const hall={west:-67.62,notch:-65.46,shoulder:59.8,east:-49.15,outer:arc.hall}
// A concave wall closes the auditorium behind the open east portico.
export const hallEast:P[]=[[33.45,-8.2],[33.05,-7.1],[32.95,-5.9],[33.25,-4.6],wing(eastTurn,33.13,ei)]
const hallBack=sweep(arc.park,parkArc[1],hall.notch).slice(0,-1)
export const hallPlan:P[]=[
  polar(arc.park,hall.notch),polar(hall.shoulder-.9,hall.notch),polar(hall.shoulder,hall.west),
  ...sweep(arc.hall,hall.west,hall.east),...hallEast,...hallBack,
]
// Garden wall and striped portico which continue the auditorium arc.
export const portico={inner:75.75,outer:arc.hall,from:hall.east,
  to:bearing(corner(eastTurn,eo+proud,arc.hall,1)),end:meet(eastTurn,eo+proud,arc.hall,1)}

export const north={outer:wo+proud,inner:10.785,end:-43.179}
export const northPlan:P[]=[
  wing(westTurn,north.end,north.outer),
  ...sweep(arc.north,bearing(corner(westTurn,north.outer,arc.north,-1)),bearing(corner(westTurn,north.inner,arc.north,-1))),
  wing(westTurn,north.end,north.inner),
]

export const instructionalOutline:P[]=[
  corners.westEnd[0],wing(westTurn,we,westLoggia),...tip(arc.westTip,corners.westTip),
  ...sweep(arc.park,parkArc[0],hall.notch),...hallPlan.slice(1,-hallBack.length),
  corners.eastEnd[1],wing(eastTurn,ee,eastLoggia),...tip(arc.eastTip,corners.eastTip),
  ...sweep(arc.plaza,plazaArc[1],plazaArc[0]),
]

// Ground floor. The official floor map was registered to ten of the corners
// above (0.25 m residual). It fixes the piers, columns, partitions and stairs.
export const bay=3.05
export const westPier=-4.1,eastPier=.03,northPier=-46.5
export const canopy={from:-102.6,to:-57.6,bays:6,inner:arc.plaza,lip:30.05,piers:32.6,columns:35.04}
export const canopyBearing=(i:number)=>canopy.from+7.5*(i+.5)
export const porch={back:37.6,passage:[-83.1,-76.7],inner:43.2}
export const arcade={back:18.96,lobby:17.35,tip:2.3,first:-37.82}
export const loggiaPitch=1.8
export const parkStair={from:-40.77,to:-37.33,top:24.39,landing:[21.83,20.34],foot:14.28,level:-1.5}

// Solid ground-floor blocks. The porch, the passage to the park, the ring
// road arcade, the east portico and the foot of the west loggia stay open.
const [pa,pb]=porch.passage
export const instructionalWalls:P[][]=[
  [corners.westEnd[0],wing(westTurn,we,wi),...sweep(arc.park,parkArc[0],pa),polar(porch.inner,pa),
    polar(porch.inner,-90.5),polar(38,-91.4),polar(37.5,-99.3),polar(35.15,-98.6),corners.plazaWest],
  [...sweep(arc.park,pb,hall.notch),...hallPlan.slice(1,-hallBack.length),
    wing(eastTurn,33.1,10.2),wing(eastTurn,18.85,11.7),wing(eastTurn,18.85,16.9),
    wing(eastTurn,17.27,arcade.back),wing(eastTurn,.5,arcade.back),
    ...sweep(porch.back,-54.1,-76.74),polar(porch.inner,pb)],
]
// Free-standing rooms in the open east ground floor, in wing coordinates:
// the curved wash-room pod, the stair core and the glazed lobby front.
export const pod:P[]=[[22.48,18.87],[24.89,17.76],[27.58,15.57],[31.89,12.42],[32.75,13.55],[32.75,18.87]]
export const stairCore:P[]=[[33.15,18.84],[33.12,13.57],[36.88,13.94],[37.76,18.57]]
export const lobbyFront:P[]=[[17.27,18.96],[22.48,18.87]]
for(const ring of [pod,stairCore,[...lobbyFront,[22.48,18.71],[17.27,18.8]] as P[]])
  instructionalWalls.push(ring.map(([s,v])=>wing(eastTurn,s,v)))
const pier=(turn:number,s:number,v:number,w=.93,d=.9):P[]=>
  [wing(turn,s-w/2,v-d),wing(turn,s+w/2,v-d),wing(turn,s+w/2,v),wing(turn,s-w/2,v)]
for(let i=0;i<13;i++)instructionalWalls.push(pier(eastTurn,eastPier+bay*i,eo+proud))
for(let i=0;i<5;i++){
  const p=polar(arc.hall,arcade.first-arcade.tip*i),t=(arcade.first-arcade.tip*i+90)*rad
  const [s,v]=along(t,p)
  instructionalWalls.push(pier(t,s,v))
}
for(let i=0;i<canopy.bays;i++){
  const t=canopyBearing(i),[s,v]=along((t+90)*rad,polar(canopy.piers,t))
  instructionalWalls.push(pier((t+90)*rad,s,v+.45,.9,.9))
}
// Two striped legs carry the street portal in front of the west passage.
// The east leg and its lantern were fixed by resecting photo 13.
export const portal={from:-42.4,to:-35.95,inner:31.4,outer:32.8,leg:1.27,soffit:5.1,top:6.4}
for(const s of [portal.from+portal.leg/2,portal.to-portal.leg/2])
  instructionalWalls.push(pier(westTurn,s,portal.outer,portal.leg,portal.outer-portal.inner))
export const northWalls:P[][]=[northPlan]

// Floor and half-landing levels read through the open stair towers. The
// 3.66 m storey also separates every window row and masonry joint.
export const storey=3.66,floors=[4.03,7.69,11.35],landings=[5.86,9.52]
const row=(panel:number,glass:number,rail:number,head:number)=>({panel,glass,rail,head})
export const rows={
  garden:row(-3.8,-3.18,-2.03,-1.41),ground:row(-.2,.49,1.61,2.21),street:row(.6,.6,2.2,2.85),
  second:row(4.2,4.74,5.81,6.47),third:row(7.68,8.34,9.48,10.12),fourth:row(11.76,12,13.03,13.81),
}
export const wide=1.09,narrow=.79
const span=(from:number,pitch:number,n:number)=>Array.from({length:n},(_,i)=>from+pitch*i)
const pairs=(axes:number[],d:number)=>axes.flatMap(s=>[s-d,s+d])
// Window axes along each wing (s) and bearings on the park arc.
const eo12=span(-1.495,bay,12),wo11=span(-2.575,-bay,11),ei7=span(32.15,-bay,7),wi6=span(-17.82,-bay,6)
export const axes={
  eastOuter:{wide:eo12,top:[eo12[0],eo12[11]],narrow:pairs(eo12.slice(1,11),bay/4)},
  westOuter:{wide:wo11,top:[wo11[0],wo11[10]],narrow:pairs(wo11.slice(1,10),bay/4)},
  eastInner:{wide:ei7,top:[ei7[0]],narrow:pairs(ei7.slice(1),bay/4)},
  // Only laser sills support this shaded elevation; the top row repeats the east wing.
  westInner:{wide:wi6,top:[wi6[5]],narrow:pairs(wi6.slice(0,5),bay/4)},
  park:{wide:span(-96.85,3.75,11),narrow:span(-97.79,1.875,23)},
}
export const parkPortal={from:-82.9,to:-76.9,head:6.53}
export const streetOpenings=span(-1.495,bay,14),streetHead=2.85
export const gallery={from:-101.9,to:-60.9,back:porch.back,head:13.85,columns:span(-91.35,7.5,4)}
export const lowCanopies=[[-98.85,-83.85],[-76.35,-62.2]],lowCanopy={inner:32.45,lip:30,top:3.42}
