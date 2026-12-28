// 500, B.C.'s Cavern on the Green. The east elevation faces the inner
// park road. The stone piers continue independently past each end of
// the covered food court. The deck above is paved by bioStairTerrace.
import type {Section} from './construction'
import type {CourtGrade} from './highBayGrade'
import {ALUMINUM,BUFF_BLOCK,EXPOSED,FORMED,GLASS,LOUVER,SANDED,SMOKED_GLASS} from './mesh'
import {ducts,park,parkPiers,roofBack,roofEast,roofLine,vents} from './bioStairNorth'

const metal='#7d7d76',trim='#c9c2b1',dark='#414646'
const steel='#959995'
function parapet(s:Section,a:number,b:number,v:number,y:number,h:number){
  const w=b-a,n=Math.ceil(w/1.568)
  const level=(x:number)=>y+(h-y)*(x-a)/w
  s.run(a,v,b,v,Math.min(y,h)-.206,.137,.394,'#b6ab9a',FORMED)
  const [u,t]=[level(a),level(b)]
  s.pipe([a,u+1.068,v],[b,t+1.068,v],.042,steel,8)
  s.pipe([a,u+.512,v],[b,t+.512,v],.031,steel,7)
  for(const d of [.166,.334,.687,.872]){
    s.pipe([a,u+d,v],[b,t+d,v],.008,'#87857c',5)
  }
  for(let i=0;i<=n;i++){
    const x=a+w*i/n,Y=level(x)
    s.post(x,Y-.047,v,.034,1.124,metal,7,.034,ALUMINUM)
    s.post(x,Y-.026,v,.064,.063,'#636260',7,.064,SANDED)
  }
}

function windows(s:Section,a:number,b:number,v:number,gate:boolean,film?:Section){
  const sill=gate?5.842:6.072,head=8.989
  s.block(a,b,5.111,sill-.002,v-.13,v+.036,'#aa9d88',EXPOSED)
  if(film){
    // Shallow shadow boxes behind the tinted panes keep the jambs and
    // moving reflections distinct. Recess the opaque return behind each
    // transom. There is no publicly surveyed interior behind this wall.
    const back=v-.482
    s.face(a,b,sill,head,back,'#3e4040',SANDED)
    s.block(a,b,sill-.024,sill+.018,back-.01,v-.014,'#736957',SANDED)
    s.block(a,b,head-.069,head+.073,back-.01,v-.028,'#77756c',SANDED)
    for(const x of [a,b])s.block(x-.022,x+.022,sill,head,back-.03,v-.015,dark,ALUMINUM)
    s.box((a+b)*.5,8.078,v-.097,b-a,.065,.197,'#555857',ALUMINUM)
    s.box((a+b)*.5,(head+sill)*.5,v-.054,.059,head-sill,.102,dark,ALUMINUM)
    if(gate)s.face(a,b,sill,sill+.221,v-.035,dark,ALUMINUM)
    film.face(a,b,sill,head,v,'#617273',SMOKED_GLASS,2,3)
  }else s.face(a,b,sill,head,v,'#374443',GLASS,2,3)
  for(const level of [sill,head,8.08])s.box((a+b)/2,level,v+.028,b-a,.063,.058,metal,ALUMINUM)
  if(!gate)s.box((a+b)/2,6.969,v+.028,b-a,.053,.073,metal,ALUMINUM)
  for(const x of [a,(a+b)/2,b])s.box(x,(sill+head)/2,v+.031,.058,head-sill,.067,metal,ALUMINUM)
  if(gate)for(const k of [-1,1]){
    const center=(a+b)*.5,x=center+k*.13
    s.box(center+k*(b-a)*.25,sill+.111,v+.064,(b-a)*.5-.037,.196,.037,dark,ALUMINUM)
    s.box(x,sill+1.127,v+.153,.027,.587,.036,'#b6b7b1',ALUMINUM)
    for(const q of [.853,1.401])s.box(x,sill+q,v+.096,.022,.026,.125,metal,ALUMINUM)
  }
}

function facade(s:Section,f:CourtGrade,film?:Section){
  const x=roofEast,z=roofBack,north=roofLine(x)
  const front=s.turn(x,z,-Math.PI/2)
  const depth=z-north,bay=depth/7
  // Solid backing meets the existing return at Steinhaus and the two
  // lower stairs. The strips of glass and their frames remain proud.
  const inset=film?.541:.111
  s.block(23.388,x-inset,5.176,9.167,north+inset,z-inset,'#b5aa95',BUFF_BLOCK)
  s.block(23.388,x+.127,9.111,9.369,north+.031,z-.051,'#b8ac96',FORMED)
  s.block(23.411,x+.163,9.348,9.42,north+.038,z-.013,trim,SANDED)
  front.block(0,depth,8.988,9.089,-.145,.115,dark,ALUMINUM)
  front.block(0,depth,9.077,9.334,.066,.246,'#c5b99f',FORMED)
  front.block(0,depth,9.32,9.461,.162,.263,trim,SANDED)
  front.block(0,depth,9.435,9.536,.111,.217,'#9b9081',EXPOSED)
  const clear=film?.turn(x,z,-Math.PI/2)
  for(let j=0;j<=7;j++){
    const u=j*bay
    if(j<7)windows(front,u+.23,u+bay-.23,.059,j===0||j===6,clear)
    front.block(u-.276,u+.276,5.304,10.724,-.184,.496,'#cebfa6',BUFF_BLOCK)
    front.block(u-.292,u+.292,10.706,10.775,-.203,.514,'#e0d5c1',SANDED)
    front.block(u-.257,u+.257,5.557,5.966,.48,.51,'#a99b88',EXPOSED)
  }
  for(const [u,v] of parkPiers){
    const y=f.level(u,v)!
    const pier=s.turn(u,v,-(v+72.24)/149.41)
    pier.block(-.294,.294,y-.36,10.701,-.276,.276,'#cebfa6',BUFF_BLOCK)
    pier.block(-.313,.313,10.685,10.756,-.292,.292,'#e0d5c1',SANDED)
    pier.block(-.305,.305,y-.038,y+.141,-.29,.29,'#aa9c86',EXPOSED)
  }
  parapet(front,.012,depth-.012,-.147,9.548,9.55)
  for(const k of [-1,1]){
    const side=k===1?s.turn(0,z):s.turn(0,north,Math.PI)
    const panes=k===1?film?.turn(0,z):film?.turn(0,north,Math.PI)
    const a=k===1?park[1].b:-x,b=k===1?x:-34.794
    const n=k===1?6:5
    for(let j=0;j<n;j++){
      const p=a+(b-a)*j/n,q=a+(b-a)*(j+1)/n
      if(j===(k===1?0:4)){
        side.block(p,q,5.405,8.987,-.104,.054,'#b9a98d',BUFF_BLOCK)
        side.face(p+.409,q-.409,6.215,8.313,.067,dark,LOUVER,2,14)
      }else windows(side,p+.142,q-.142,.067,j===(k===1?n-2:1),panes)
      side.block(p-.137,p+.137,5.345,9.134,-.109,.166,'#c4b799',BUFF_BLOCK)
    }
    side.block(a,b,8.966,9.117,-.084,.116,dark,ALUMINUM)
    side.block(a,b,9.108,9.408,-.108,.171,trim,FORMED)
    side.block(a,b,9.393,9.478,-.086,.169,'#b6a996',EXPOSED)
  }
  parapet(s,park[0].a,roofEast-.014,z-.108,9.518,9.566)
  const wall=s.turn(34.777915,roofLine(34.777915),Math.atan(.00163))
  parapet(wall,0,roofEast-34.815,.103,9.519,9.56)
  const rear=s.turn(0,z)
  rear.block(23.39,30.79,5.542,9.387,-.11,.015,'#ad9f8e',FORMED)
  rear.block(23.39,30.79,9.381,9.491,-.16,.019,trim,SANDED)
}

// Rectangular gridded opening near the centre of the roof. The upper
// frame casts the conspicuous checker shadow in both city orthophotos.
function screen(t:Section,y:number){
  const x=ducts.w*.5,z=ducts.d*.5,h=12.815
  t.block(-x,x,y-.064,y+.204,-z,z,'#9f998b',EXPOSED)
  t.block(-x+.112,x-.112,y+.199,h-.117,-z+.124,z-.124,'#858482',ALUMINUM)
  for(const k of [0,Math.PI]){
    const side=t.turn(0,0,k)
    side.face(-x+.14,x-.14,y+.389,h-.271,z-.116,'#535652',LOUVER,8,14)
    for(const u of [-x+.124,0,x-.124])side.box(u,(y+h)*.5,z-.111,.096,h-y-.184,.165,metal,ALUMINUM)
  }
  t.block(-x,x,h-.204,h-.134,-z,z,'#353b37',ALUMINUM)
  for(let i=0;i<=8;i++)t.box(-x+i*ducts.w/8,h-.072,0,.072,.146,ducts.d,'#c5c6be',ALUMINUM)
  for(let j=0;j<=3;j++)t.box(0,h-.064,-z+j*ducts.d/3,ducts.w+.098,.138,.071,'#b9b9b1',ALUMINUM)
}

export function cavern(s:Section,f:CourtGrade,film?:Section){
  facade(s,f,film)
  // Three circular stacks to the west of the gridded rooflight.
  for(const [u,v] of vents){
    const h=f.level(u,v)!
    s.post(u,h-.037,v,.585,.191,'#9f9789',18,.585,EXPOSED)
    s.post(u,h+.136,v,.481,13.271-h,'#b2b0a7',20,.481,ALUMINUM)
    s.post(u,13.349,v,.497,.068,'#70746e',20,.497,ALUMINUM)
    s.post(u,13.416,v,.508,.041,'#c9c3b1',20,.497,SANDED)
    s.post(u,13.456,v,.434,.017,'#727778',20,.434,ALUMINUM)
  }
  screen(s.turn(ducts.x,ducts.z),f.level(ducts.x,ducts.z)!)
}
