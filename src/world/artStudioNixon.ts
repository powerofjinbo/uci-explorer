import type {Inscriptions} from './craft'
import {Section} from './construction'
import {ALUMINUM,CONCRETE,FORMED,MEMBRANE,SANDED,type Batch} from './mesh'
import {artStudioGrid,type XY} from './surveySites'
import {beam,east,fascia,frame,joint,lowRoof,louvres,putty,steel,stone,waffle,west} from './artStudioConcrete'
import {leaf,lights} from './artStudioOpenings'
import {eastEnd,floor,landing,nixonFloor,overpass,terraceLip,terraceWall,theatreEdge,
  theatreMembrane,theatreSlab,throat} from './artStudioPlan'
import {muralEnd,theatre} from './artStudioTheatre'
import {northAnnex,sculptureSheds} from './artStudioYard'

function roof(s:Section,detail:boolean){
  const z=-11.741,v=20.247
  const outline:XY[]=[[throat,z],[eastEnd,z],[eastEnd,v],[throat,v]]
  s.lid(throat,eastEnd,z,v,theatreMembrane,'#d6d2c4',MEMBRANE)
  fascia(s,outline,theatreSlab,theatreMembrane,theatreEdge,detail)
  waffle(s,terraceWall,eastEnd,z,muralEnd,detail,theatreSlab)
  waffle(s,throat,terraceWall,z,muralEnd,false,theatreSlab)
  waffle(s,throat,eastEnd,muralEnd,v,false,theatreSlab)
  for(const [x,w,r] of [[26.227,-10.113,.371],[21.102,2.167,.148],[24.713,3.171,.144],[26.634,3.16,.173]]){
    s.post(x,theatreMembrane,w,r,.072,'#898578',10)
    s.post(x,theatreMembrane+.066,w,r*.774,.243,steel,10,r*.697,ALUMINUM)
    if(detail)s.post(x,theatreMembrane+.299,w,r*.858,.053,'#cbc8be',10,r*.81,ALUMINUM)
  }
  if(detail)s.pipe([24.714,8.893,3.171],[26.638,8.893,3.171],.084,'#a39d90')
}

// The shadow line along the courtyard belongs to a full-height wall.
// Its entrance is on the return underneath the high south projection.
function workshops(s:Section,detail:boolean){
  s.block(throat,28.014,-1.821,2.261,-11.231,17.125,stone,CONCRETE)
  s.block(throat,19.45,-1.821,2.316,-11.704,-11.23,stone,CONCRETE)
  s.block(throat,28.133,2.181,landing,-11.224,20.014,beam,CONCRETE)
  s.block(throat,19.45,2.315,theatreSlab,-11.704,-11.215,'#bdb7ae',CONCRETE)
  s.block(throat,terraceWall,landing,theatreSlab,-11.231,muralEnd,'#bdb7ae',CONCRETE)
  s.block(throat,28.137,landing,theatreSlab,muralEnd,17.122,'#bdb7ae',CONCRETE)
  s.block(throat,23.998,landing,theatreSlab,17.122,20.014,putty,CONCRETE)
  s.block(23.998,28.139,landing,theatreSlab,17.122,18.619,stone,CONCRETE)
  s.block(27.352,28.142,landing,theatreSlab,18.618,20.015,stone,CONCRETE)
  const flat=s.turn(throat,0,west)
  flat.face(-11.684,overpass[0],floor,8.009,.005,'#baaea1',SANDED)
  const end=s.turn(0,17.125)
  leaf(end,19.371,1.953,floor,2.318,detail,frame,true,true)
  leaf(end,23.964,1.035,floor,2.312,detail)
  lights(end,15.242,27.677,1.249,2.131,12,detail,'#546771')
  for(const x of [16.584,25.718])s.box(x,.462,18.32,.728,3.537,.728,putty,CONCRETE)
  // Lower terrace and service core next to the path towards 712.
  s.block(23.069,30.836,-1.948,5.082,20.728,24.738,'#cabfae',CONCRETE)
  lowRoof(s,22.974,30.912,20.643,24.828,5.239,'#ac7065',.14)
  s.block(24.017,27.356,2.25,landing,20.013,20.738,stone,CONCRETE)
  for(const x of [24.027,27.269])s.box(x,3.039,20.122,.162,1.069,1.288,stone,FORMED)
  leaf(s.turn(0,18.619),25.612,1.093,landing,2.24,detail)
  louvres(s.turn(23.069,0,west),23.406,1.327,1.128,2.72,detail)
  leaf(s.turn(23.069,0,west),21.543,.984,floor,2.194,detail)
  const side=s.turn(0,20.014)
  if(detail){
    for(let i=0;i<4;i++)side.face(16.496+i*1.827,16.51+i*1.827,landing,8.019,.005,joint)
    for(const y of [3.701,6.602])side.face(14.668,23.995,y,y+.015,.005,joint)
    for(let i=0;i<=5;i++){
      const v=-10.339+i*3.06
      flat.face(v-.006,v+.006,floor,8.019,.009,'#9b9185')
    }
    for(const y of [1.161,4.357,7.515])flat.face(-11.636,5.91,y,y+.009,.009,'#a59b91')
    s.post(26.763,5.222,22.573,.213,.331,steel,10,.187,ALUMINUM)
    for(const v of [8.576,13.306])leaf(flat,v,1.557,floor,2.381,true,frame,true)
    louvres(s.turn(0,24.738),27.303,2.323,3.766,.78,true)
  }
}

function platform(s:Section,detail:boolean){
  const z=-11.859,v=1.475
  s.block(28.014,terraceLip-.15,-1.632,2.198,z,v,stone,CONCRETE)
  s.block(terraceWall,terraceLip,2.199,nixonFloor,z,v,stone,CONCRETE)
  s.lid(terraceWall,terraceLip,z,v,nixonFloor+.002,'#b4b5b2',CONCRETE)
  s.block(terraceLip-.214,terraceLip,nixonFloor,nixonFloor+.983,z,v,'#b3a993',FORMED,1,8)
  s.block(terraceLip-.217,terraceLip+.008,nixonFloor+1.099,nixonFloor+1.132,z,v,'#d1cabc',ALUMINUM)
  s.block(24.353,26.335,landing,7.263,-11.872,-11.23,stone,CONCRETE)
  s.block(26.335,27.296,landing,3.625,-11.832,-11.237,stone,CONCRETE)
  s.block(terraceWall,28.27,nixonFloor,5.161,muralEnd,muralEnd+.042,'#c7bfaf',SANDED)
  s.block(terraceWall,28.27,5.161,theatreSlab,muralEnd,muralEnd+.123,'#c7bfaf',SANDED)
  const face=s.turn(terraceLip-.15,0,east)
  leaf(face,5.959,2.165,-1.272,2.371,detail,frame,true)
  lights(face,-1.198,11.32,1.195,2.085,11,detail,'#637173')
  if(!detail)return
  for(let i=0;i<5;i++){
    const v=z+.498+i*2.73
    s.lid(25.427,33.528,v,v+.014,nixonFloor+.005,'#8f8e87')
  }
  for(const x of [27.607,30.258,32.517])s.lid(x,x+.014,z,v,nixonFloor+.004,'#908e87')
  for(const x of [26.332,27.267]){
    s.post(x,3.584,z+.57,.032,1.792,steel)
    s.pipe([x,5.34,z+.57],[x,5.34,z-.26],.029,steel)
  }
  s.pipe([26.325,5.34,z+.574],[27.273,5.34,z+.574],.029,steel)
}

export function artStudioNixon(g:Batch,text?:Inscriptions){
  const s=new Section(g,artStudioGrid),detail=!!text
  workshops(s,detail)
  platform(s,detail)
  theatre(s,text)
  northAnnex(s,detail)
  sculptureSheds(s,detail)
  roof(s,detail)
}
