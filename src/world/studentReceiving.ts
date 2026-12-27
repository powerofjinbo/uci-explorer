import type {Section} from './construction'
import type {Inscriptions} from './craft'
import {ALUMINUM,BUFF_BLOCK,CONCRETE,EXPOSED,FORMED,GLASS,LIGHT,LOUVER} from './mesh'
import {canopies,storeSet,returnZ,eastZ,receiving,washBay,serviceFloor,lowApron,
  lowX,lowZ,dockEast,numberBays,rearFloor} from './studentDockGrade'
import {graphite,ink,capstone,baseboard,seal,pale,cream,reveal} from './studentDetails'

const grey='#818582',warn='#dcae42',rubber='#302e2d',quartz='#bcb09c'
const concrete='#bbb3a7',dark='#675845',oxide='#935c43',sheet='#98a19f'
const soffit=-.984,wall=-7.573

// A wall module is measured in its own face plane. The second axis
// points out into the yard, so a negative depth is behind the masonry.
type Bay=[x:number,width:number,roll?:boolean]
function door(f:Section,x:number,z:number,y:number,w:number,h:number,roll:boolean,detail:boolean){
  const d=roll?.267:.158
  const tint=roll?sheet:'#526067',a=x-w/2,b=x+w/2,head=y+h
  reveal(f,a,b,y,head,d,capstone)
  f.block(a,b,y,head,z-d-.091,z-d,tint,roll?LOUVER:ALUMINUM)
  for(const u of [a+.061,b-.061]){
    f.box(u,y+.5*h,z-d+.058,.124,h,.136,graphite,ALUMINUM)
    if(roll)f.box(u,y+.329,z-.052,.176,.663,.181,warn)
  }
  f.box(x,head-.058,z-d+.057,w,.119,.144,graphite)
  if(roll){
    f.box(x,y+.051,z-d+.071,w,.102,.145,rubber)
    for(let i=1;i<7;i++)f.box(x,y+h*i/7,z-d+.02,w-.27,.029,.043,grey)
  }else{
    f.box(x,y+.108,z-d+.025,w-.244,.212,.052,'#999894',ALUMINUM)
    if(w>1.55)f.box(x,y+h*.5,z-d+.011,.038,h,.063,ink)
  }
  if(!detail)return
  if(roll)for(const u of [x-w*.161,x+w*.161]){
    f.box(u,y+h*.655,z-d+.044,.192*w,.298,.033,ink)
    f.face(u-.091*w,u+.091*w,y+h*.655-.116,y+h*.655+.116,z-d+.065,'#3c4b4d',GLASS)
  }
  else {
    const shift=w>1.55?.094:w*.5-.217
    f.box(x-shift,y+1.033,z-d+.043,.071,.214,.076,grey)
    f.box(x-shift-.051,y+1.046,z-d+.104,.167,.027,.077,pale)
    f.box(x+.094,y+1.652,z-d+.062,.248,.558,.064,graphite)
    f.face(x-.002,x+.189,y+1.399,y+1.899,z-d+.106,'#35434a',GLASS)
  }
}

function bays(f:Section,a:number,b:number,y:number,head:number,holes:Bay[],detail:boolean){
  let p=a
  const pier=(u:number,end:number)=>{
    if(end<=u)return
    f.block(u,end,-6.237,y+.382,-.37,0,baseboard,EXPOSED)
    f.block(u,end,y+.382,head,-.346,0,capstone,BUFF_BLOCK)
  }
  for(const [x,w,shutter] of holes){
    const v=x-.5*w,d=x+.5*w,h=shutter?Math.min(head-y-.236,3.175):2.267
    pier(p,v)
    f.block(v,d,-6.271,y-.016,-.382,0,baseboard,CONCRETE)
    f.block(v,d,y+h,head,-.342,0,capstone,BUFF_BLOCK)
    door(f,x,0,y,w,h,!!shutter,detail)
    p=d
    if(!detail)continue
    f.box(x,y+h+.197,.087,.726,.061,.219,grey)
    f.box(x,y+h+.147,.121,.617,.043,.167,'#d8d4bd',LIGHT)
  }
  pier(p,b)
}

// Under the exhibition wing the lower wall turns twice, leaving room
// for the drain, the cart wash and the stairs. Bay finishes and fitting
// sizes are inferred. Recesses follow the outline on the level-one plan.
function west(t:Section,detail:boolean){
  t.block(lowX-.318,lowX,-6.443,soffit,lowZ-.327,wall+.311,capstone,BUFF_BLOCK)
  t.block(lowX,-7.932,-6.088,soffit,lowZ-.338,lowZ,capstone,BUFF_BLOCK)
  t.block(lowX-.027,-7.974,soffit,-.575,lowZ-.021,wall+.089,concrete,FORMED)
  const f=t.turn(0,wall,Math.PI)
  bays(f,-washBay[0],-lowX,lowApron,soffit,[
    [-2.276,3.282,true],[1.961,3.244,true],[6.072,3.304,true],[10.037,1.976],
  ],detail)
  for(const x of numberBays){
    if(x>=washBay[0])break
    t.post(x,lowApron,wall-.414,.086,1.062,warn,8)
    t.post(x,lowApron+.776,wall-.414,.087,.128,graphite,8)
    t.post(x,lowApron,wall-.414,.119,.061,grey,8)
  }
  const [a,b,z]=washBay
  t.block(a-.245,a,-5.91,soffit,wall+.026,z,capstone,BUFF_BLOCK)
  t.block(b,b+.318,-5.81,soffit,wall+.026,z,capstone,BUFF_BLOCK)
  bays(t.turn(0,z,Math.PI),-b,-a,lowApron,soffit,[[-6.957,2.591,true]],detail)
  t.block(a,b,soffit,soffit+.441,wall+.034,z+.141,quartz,FORMED)
  if(detail){
    for(const x of [-11.795,-.102,4.258]){
      t.post(x,lowApron,wall-.118,.061,4.721,dark,8)
      for(const y of [-1.579,-4.317])t.box(x,y,wall-.111,.157,.101,.136,grey)
    }
    t.box(-10.045,soffit-.17,lowZ+1.416,1.571,.088,.41,grey)
    t.box(-10.045,soffit-.23,lowZ+1.416,1.51,.049,.356,'#cfcfba',LIGHT)
  }
}
function center(t:Section,detail:boolean,text?:Inscriptions){
  const floor=serviceFloor,fr=t.turn(0,wall,Math.PI)
  const [a,b,z]=receiving
  bays(fr,-a,-washBay[1],floor,soffit,[[-17.225,2.454,true],[-13.106,1.212]],detail)
  bays(fr,-29.323,-b,floor,soffit,[[-25.023,1.246]],detail)
  t.block(a-.283,a,floor-.24,soffit,wall+.031,z+.127,capstone,BUFF_BLOCK)
  t.block(b,b+.286,floor-.24,soffit,wall+.031,z+.127,capstone,BUFF_BLOCK)
  t.block(a,b,soffit,-.65,wall+.051,z+.181,concrete,FORMED)
  bays(t.turn(0,z,Math.PI),-b,-a,floor,soffit,[[-21.676,2.139]],detail)
  t.block(29.323,29.675,floor-.324,soffit,eastZ,wall+.282,capstone,BUFF_BLOCK)
  bays(t.turn(0,eastZ,Math.PI),-storeSet,-29.323,floor+.016,soffit,
    [[-39.887,2.603,true],[-36.641,2.637,true],[-33.404,2.603,true],[-30.524,1.179]],detail)
  if(!detail)return
  t.box(a-.349,floor+1.422,wall-.039,.361,.438,.081,'#2d3a58')
  text?.put(fr.at(-a+.347,floor+1.435,.087),fr.grid.angle,'113',.271,.155,cream)
  for(const x of [11.157,19.775,28.754]){
    const y=floor+2.924
    t.box(x,y,wall-.045,.449,.405,.098,graphite)
    t.box(x,y-.042,wall-.126,.396,.308,.104,'#ddd0b6',LIGHT)
    t.box(x,y+.122,wall-.165,.473,.114,.18,grey)
  }
}
function undercroft(t:Section,detail:boolean){
  bays(t.turn(storeSet,0,Math.PI*.5),returnZ,eastZ,rearFloor,soffit,
    [[-28.534,1.274],[-24.668,2.932,true],[-17.061,2.916,true]],detail)
  t.block(32.265,storeSet+.311,-6.147,soffit,returnZ-.379,returnZ,capstone,BUFF_BLOCK)
  // The upper store spans the entire covered court. The measured
  // soffit is uninterrupted behind the outer row of columns.
  t.block(32.315,storeSet+.067,soffit,-.537,returnZ,eastZ,quartz,FORMED)
  t.block(32.239,32.904,-1.251,-.941,returnZ,eastZ,concrete,FORMED)
  for(const v of canopies){
    const x=dockEast+.178
    t.box(x,-3.41,v,.537,4.922,.557,concrete,FORMED)
    t.box(x,-1.37,v,.912,.416,.956,concrete,FORMED)
    t.box(37.074,-1.156,v,9.421,.36,.532,quartz,FORMED)
    if(!detail)continue
    // Rubber corner guards with separate metal backplates.
    for(const z of [v-.283,v+.283]){
      t.box(x-.114,-4.907,z,.364,1.374,.058,rubber)
      for(const y of [-4.366,-4.746,-5.13])t.box(x-.114,y,z,.367,.136,.066,warn)
    }
  }
  if(!detail)return
  for(const z of [-26.575,-17.858]){
    for(const x of [34.776,39.257]){
      for(const v of [z-.67,z+.67])t.post(x,soffit-.261,v,.016,.282,grey,6)
      t.box(x,soffit-.298,z,.357,.103,1.812,grey,ALUMINUM)
      t.box(x,soffit-.358,z,.328,.048,1.747,'#dfdece',LIGHT)
    }
  }
  for(const z of [-21.041,-14.149]){
    t.box(41.726,-2.316,z,.174,1.073,1.648,ink)
    t.box(41.613,-2.316,z,.117,.978,1.531,grey,LOUVER)
  }
  for(const x of [33.515,33.738]){
    t.pipe([x,-1.546,returnZ],[x,-1.546,eastZ],.063,oxide,8)
    for(const z of canopies)t.post(x,-1.604,z,.023,.337,seal,6)
  }
}

export function loadingCourt(t:Section,detail:boolean,text?:Inscriptions){
  west(t,detail)
  center(t,detail,text)
  undercroft(t,detail)
}
