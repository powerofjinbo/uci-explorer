import type { Section } from './construction'
import {ALUMINUM,BRICK,GLASS,COATED_GLASS,LIGHT,WOOD,SANDSTONE,POLISHED,LOUVER,MEMBRANE} from './mesh'
import {atriumB,calHall,entryPlane,outlineAt,lobbyFront,lobbyBack} from './surveySites'
import {alloy,brick,ink,glass,stone} from './calitFacade'
import {arcBand} from './arcs'

const base=15.172,silver='#cccfcf',trap='#585d5f',tile='#766862'
const width=-5.914-atriumB[1],height=35.667
const shift=-Math.PI*.5

function entrance(s:Section,film:Section) {
  // From left to right the central two doors are flanked by a slim pair
  // of side lights and four piers of inset running-bond brick.
  const {box}=s
  const bays=[0,2.326,4.701,9.23,11.597,width]
  const y=19.033
  for(let j=0;j<bays.length;j++){
    const u=bays[j],th=j===0||j===bays.length-1?.306:.617
    box(u,(base+y)*.5,-.042,th,y-base,.641,brick,BRICK)
    if(j===bays.length-1)continue
    const a=u+th*.44,b=bays[j+1]-.274
    const mid=(a+b)*.5
    const w=b-a,n=j===2?4:j===1||j===3?2:1
    film.face(a,b,base+.038,y,-.137,'#727d84',GLASS,n,2)
    for(const h of [base+.066,base+2.999,y-.056])
      box(mid,h,-.093,w,.096,.164,silver,ALUMINUM)
    for(let k=0;k<=n;k++){
      box(a+k*w/n,base+1.501,-.092,.092,2.994,.153,alloy,ALUMINUM)
      if(k!==2)box(a+k*w/n,base+3.487,-.097,.047,.778,.133,alloy)
    }
    if(j===2){
      for(const sign of [-1,1]){
        const x=mid+sign*w*.126
        box(x,base+.135,-.046,w*.244,.265,.183,alloy,ALUMINUM)
        box(x,base+2.917,-.03,w*.246,.108,.166,silver,ALUMINUM)
        box(mid+sign*.089,base+1.208,.095,.037,.546,.044,ink)
        for(const h of [.986,1.432])box(mid+sign*.089,base+h,.011,.033,.039,.189,silver)
        box(x,base+1.58,-.061,.186,.225,.013,'#365a80')
        box(x,base+1.634,-.05,.138,.037,.012,'#e1e7df')
      }
    }
  }
  box(width*.5,y+.055,.398,width+.314,.268,1.136,alloy,ALUMINUM)
  box(width*.5,y-.041,.975,width+.387,.154,.103,silver,ALUMINUM)
  for(let j=0;j<7;j++){
    const u=(j+.5)*width/7
    box(u,y-.096,.446,.297,.046,.186,ink)
    box(u,y-.127,.446,.238,.012,.156,'#fff4dc',LIGHT)
  }
}

function curtainWall(s:Section,film:Section){
  const {box}=s
  const stories=[19.134,21.346,25.359,29.367,33.367,height]
  film.face(0,width,19.167,height,-.138,glass,COATED_GLASS,10,6)
  for(let k=0;k<=10;k++){
    const x=width*k*.1
    const y=(height+19.086)*.5
    box(x,y,-.184,.064,height-19.078,.166,trap,ALUMINUM)
    box(x,y,-.077,.026,height-19.055,.054,alloy,ALUMINUM)
    if(k%2===0){
      box(x,(height+base)*.5,-.437,.178,height-base+.188,.217,silver,ALUMINUM)
      box(x,(height+base)*.5,-.561,.311,height-base+.188,.053,silver,ALUMINUM)
      for(const y of [21.75,25.76,29.766,33.757]){
        box(x,y,-.201,.107,.137,.274,alloy,ALUMINUM)
        box(x,y,-.053,.077,.107,.071,silver,ALUMINUM)
      }
    }
  }
  for(const h of stories.slice(1)){
    box(width/2,h,-.094,width,.088,.131,alloy,ALUMINUM)
    if(h>34||h<22)continue
    box(width/2,h+.496,-.071,width,.081,.093,silver,ALUMINUM)
    for(let j=0;j<5;j++)box((j+.5)*width*.2,h+.245,-.127,2.617,.431,.018,'#535e62',GLASS,2)
  }
  box(width*.5,36.055,.496,width+.337,.611,1.893,'#c5c1b7',ALUMINUM)
  box(width*.5,36.823,.314,width+.914,.253,2.571,silver,ALUMINUM)
  for(let j=0;j<=6;j++){
    box(j*width/6,36.442,.263,.157,.406,2.086,alloy,ALUMINUM)
  }
  // A triangular truss follows the skew upper chord across the glazing.
  for(let j=0;j<10;j++){
    const y=j%2?34.31:35.728,h=j%2?35.728:34.31
    s.pipe([width*j*.1,y,-.527],[width*(j+1)*.1,h,-.527],.076,silver,4)
  }
}

function lantern(s:Section,u:number,v:number){
  const x=s.turn(u,v)
  for(const y of [31.877,32.917]){
    for(let i=0;i<4;i++){
      const a=x.turn(0,0,i*Math.PI/2)
      a.box(.588,y,0,1.257,.065,.067,ink)
      a.post(1.216,y-.165,0,.076,.146,ink,8,.121)
      a.post(1.216,y-.231,0,.272,.083,'#ffebc7',12,.194,LIGHT)
    }
  }
  x.post(0,31.75,0,.046,4.441,trap,6)
}

export function calAtrium(s:Section,film?:Section) {
  const {g}=s
  const front=s.turn(entryPlane,-5.914,shift)
  const cap=outlineAt(s.grid,calHall)
  g.cap(cap,[],36.607,'#bbbcb2',MEMBRANE)
  if(!film){
    front.face(0,width,base,36.607,0,glass,GLASS,10,6)
    return
  }
  const clear=film.turn(entryPlane,-5.914,shift)
  entrance(front,clear)
  curtainWall(front,clear)
  s.edges(calHall,(wall,i,l)=>{
    if(i===1)return
    wall.block(.004,l,35.461,36.614,-.159,.086,silver,ALUMINUM)
    wall.box(l/2,36.819,-.009,l+.236,.316,.422,alloy,ALUMINUM)
    // Daylight strips between the higher central volume and the labs.
    wall.face(.0,l,34.636,35.489,.002,'#456072',GLASS,Math.ceil(l/1.64))
    wall.box(l*.5,34.681,0,l,.081,.389,ink)
    if(i===0){
      for(let j=0;j<8;j++)wall.box((j+.5)*l/8,35.145,.133,.108,1.373,.312,alloy)
    }
  })
  const at=(u:number,v:number,y:number)=>s.at(u,y,v)
  const [a,b,c,d]=calHall.map(([u,v])=>at(u,v,36.253))
  g.quad(a,b,c,d,'#a6aba7',ALUMINUM)
  for(let i=0;i<7;i++){
    const x=.381+i*2.713,h=lobbyFront(x)
    s.box(x,35.815,(h-5.914)/2,.182,.766,-5.914-h,'#d8d7d3',ALUMINUM)
    s.box(x,35.408,(h-5.914)/2,.333,.078,-5.894-h,alloy,ALUMINUM)
  }
  lantern(s,12.126,-12.037)
  lantern(s,4.372,-10.137)
  s.g.cap(cap,[],base,'#c9b7a2',POLISHED)
  for(let i=0;i<=7;i++){
    const x=.223+i*2.379
    s.lid(x-.134,x+.134,lobbyFront(x+.09),-5.871,base+.011,tile)
  }
  for(let j=0;j<5;j++){
    const z=-6.371-2.42*j
    const u=Math.max(lobbyBack(z),(z-lobbyFront(0))/(lobbyFront(1)-lobbyFront(0)))
    s.lid(u,entryPlane,z-.159,z+.152,base+.014,tile)
  }
  // Registration desk and pedestal tables behind the clear sheet.
  const desk=s.turn(13.344,-6.594,-.14)
  arcBand(desk,1.781,2.299,3.794,5.269,base,16.21,'#915e41',stone,WOOD)
  arcBand(desk,1.652,2.388,3.738,5.299,16.179,16.251,ink,alloy,POLISHED)
  desk.box(-.668,16.412,-1.923,.486,.31,.049,trap)
  for(let i=0;i<7;i++){
    const x=4.667+i%3*2.482,z=-8.38-Math.floor(i/3)*2.475
    s.post(x,base,z,.184,.093,ink,9)
    s.post(x,base+.077,z,.041,1.034,alloy,8)
    s.post(x,16.263,z,.552,.073,'#eee5d2',12)
    for(const sign of [-1,1]){
      s.post(x,base,z+.856*sign,.034,.688,alloy,6)
      s.post(x,15.815,z+.856*sign,.218,.053,'#d1cbb7',9)
    }
  }
  s.block(1.917,11.302,15.186,16.655,-14.196,-13.862,'#a08162',WOOD)
  s.box(6.72,16.682,-14.061,9.573,.083,.415,alloy)
  for(const x of [3,7,11])s.box(x,32.889,-6.104,2.744,.409,.133,ink,LOUVER)
  // Brick wall continues around the return to the lower lift lobby.
  s.box(1.097,17.275,-7.322,1.587,4.24,2.879,brick,BRICK)
  s.box(1.923,16.654,-7.375,.067,2.946,1.983,alloy,ALUMINUM)
  s.box(1.959,16.661,-7.364,.075,2.836,.026,ink)
  s.box(1.971,18.353,-7.392,.072,.122,.442,'#c4daca',LIGHT)
  s.box(1.128,19.608,-7.364,1.798,.354,3.171,stone,SANDSTONE)
}
