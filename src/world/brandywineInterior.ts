import type {Section} from './construction'
import type {Inscriptions} from './craft'
import {ALUMINUM,CHECK_TILE,GLASS,GLAZED_TILE,LIGHT,POLISHED,WOOD} from './mesh'
import {cap,disc,faceOf,graphite} from './brandywineDetail'
import {diningFloor as floor,diningRoom,glassEnd,pierEnd,shopA,shopB,soffit,wells} from './brandywinePlan'

const maple='#cb985f',black='#393838'
function pendant(s:Section,x:number,z:number,y=soffit-.713,r=.358) {
  s.post(x,y,z,r,.078,'#f5e5c7',14,r,LIGHT)
  disc(s,x,y-.002,z,r*.983,'#fff5d6',LIGHT,14)
  s.post(x,y+.075,z,r,.025,'#9a9484',14,r,ALUMINUM)
  for(let i=0;i<3;i++) {
    const angle=i*2*Math.PI/3
    s.pipe([x+r*.67*Math.sin(angle),y+.1,z+r*.67*Math.cos(angle)],[x,soffit-.009,z],.006,black,4)
  }
}
function table(s:Section,x:number,z:number,w:number) {
  s.box(x,floor+.81,z,w,.092,.864,maple,WOOD)
  for(const d of [-1,1]) {
    s.box(x+d*(w/2-.048),floor+.391,z,.096,.781,.864,maple,WOOD)
    s.box(x,floor+.427,z+.658*d,w-.504,.084,.334,'#c79764',WOOD)
    for(const e of [-1,1])s.box(x+e*(w/2-.30),floor+.211,z+.658*d,.09,.418,.334,maple,WOOD)
  }
}
function counter(s:Section,x:number,z:number,width:number,name:string,text?:Inscriptions) {
  const h=floor+1.042
  s.box(x,floor+.48,z,width,.96,.841,maple,WOOD)
  s.box(x,h-.042,z,width+.066,.084,.923,black,POLISHED)
  const edge=z-.053
  s.box(x,h+.328,edge,width-.317,.704,.023,'#65817d',GLASS,5)
  s.box(x,h+.68,edge,width-.261,.049,.372,'#949287',ALUMINUM)
  for(let i=0;i<=4;i++)s.box(x+(i/4-.5)*(width-.344),h+.338,edge+.018,.043,.68,.054,black,ALUMINUM)
  s.box(x,h+.02,z-2.522,width,2.103,.28,'#e8dfc5',CHECK_TILE)
  s.box(x,soffit-.612,z-.408,width,1.214,.768,'#383733')
  s.box(x,soffit-1.043,z-.002,width-.022,.396,.161,'#d8ac75',WOOD)
  text?.put(s.at(x,soffit-1.037,z+.082),s.grid.angle,name,1.572,.253,'#3d352f')
  for(const d of [-1,1]) {
    s.box(x+d*width*.239,h+1.054,z-2.126,1.495,.891,.141,black,ALUMINUM)
    s.box(x+d*width*.239,h+1.054,z-2.053,1.421,.826,.022,'#cee3e6',LIGHT)
    s.box(x+d*width*.239,soffit-1.226,z-.318,width*.332,.06,.142,'#fff7db',LIGHT)
  }
  s.box(x+width*.374,h+.155,z+.22,.381,.291,.142,graphite,ALUMINUM)
}
function sideDoor(s:Section) {
  const market=faceOf(s,shopA,shopB)
  market.box(5.336,(floor+soffit)/2,-6.773,10.794,soffit-floor,.197,'#eadbb7',CHECK_TILE)
  market.box(10.727,(floor+soffit)/2,-3.43,.093,soffit-floor,6.96,'#d7c89f',CHECK_TILE)
  market.box(8.67,floor+.514,-4.317,.846,1.03,4.126,maple,WOOD)
  market.box(8.67,floor+1.071,-4.317,1.007,.082,4.223,black,POLISHED)
  market.box(8.67,floor+1.265,-2.752,.45,.359,.103,black,ALUMINUM)
  for(let i=0;i<4;i++) {
    const x=4.12+i*1.337
    market.box(x,floor+1.122,-6.18,1.31,2.245,.706,'#373936',ALUMINUM)
    market.face(x-.616,x+.616,floor+.119,floor+1.942,-5.823,'#557c7e',GLASS,2)
    market.box(x,floor+2.051,-5.809,1.248,.151,.029,'#d1ebdc',LIGHT)
    for(let k=0;k<4;k++)market.box(x,floor+.333+k*.417,-5.801,1.225,.018,.021,'#a6baba')
  }
  const stock=['#bd6931','#cdae56','#a23b34','#579687','#477d89']
  for(let k=0;k<4;k++)for(let j=0;j<4;j++) {
    const z=-5.788,x=3.694+1.337*k,h=floor+.378+j*.417
    for(let i=0;i<4;i++){
      const w=x+i*.273
      market.face(w,w+.175,h,h+.234,z,stock[(i+2*j+k)%stock.length])
      market.face(w+.012,w+.164,h+.064,h+.122,z+.004,'#d8ccb6')
    }
  }
  market.box(6.5,soffit-.05,-3.632,5.819,.045,.325,'#fff4d5',LIGHT)
  market.box(3.786,soffit-.045,-5.858,6.582,.072,.21,'#fff2c6',LIGHT)
  market.box(4.326,floor+2.683,-6.27,6.485,.407,.361,'#ab7747',WOOD)
  for(let i=0;i<3;i++){
    const x=2.171+i*2.153
    market.box(x,floor+2.67,-6.079,1.851,.321,.026,'#334b4f',ALUMINUM)
    for(let j=0;j<3;j++)market.face(x-.762,x+.583-.185*j,floor+2.571+j*.079,floor+2.594+j*.079,-6.057,'#e9dabc')
  }
  for(const x of [1.866,4.636,7.408])pendant(market,x,-3.487,soffit-.527,.214)
  for(let i=0;i<2;i++)table(market,2.246,-1.41-i*2.407,2.863)
}
export function interior(s:Section,text?:Inscriptions) {
  cap(s,diningRoom,floor,'#a8a39a',POLISHED)
  cap(s,diningRoom,soffit-.014,'#a57753',WOOD,true)
  // The wells align with the raised circular glass lenses in the courtyard.
  for(const [x,z] of wells) {
    disc(s,x,soffit-.025,z,1.087,'#e3ddcd',0,24)
    disc(s,x,soffit-.03,z,1.041,'#d9edf3',LIGHT,24)
  }
  for(const x of [-26.03,-19.351,-12.672,-5.993])for(const z of [5.012,12.713,20.414]) {
    s.post(x,floor,z,.296,soffit-floor,'#bdb5a3',16)
    s.post(x,floor,z,.307,.124,'#887b69',16)
  }
  for(const x of [-23.03,-16.351,-9.672]) {
    for(const z of [1.04,9.336,16.698])pendant(s,x,z)
  }
  for(const z of [8.219,12.41,16.35,20.442]) {
    table(s,-28.486,z,3.447)
    pendant(s,-28.486,z)
  }
  for(const x of [-18.292,-14.817,-11.74])pendant(s,x,24.996)
  for(const x of [-17.017,-13.303])pendant(s,x,28.751,soffit-.572,.31)
  s.box(-15.12,(soffit+floor)/2,-6.532,29.774,soffit-floor,.23,'#4d8c82',GLAZED_TILE)
  s.box(-6.207,(soffit+floor)/2,11.809,.29,soffit-floor,35.983,'#338278',GLAZED_TILE)
  counter(s,-16.31,17.695,6.359,'COMPASS',text)
  counter(s,-9.851,17.695,6.559,'EMBER',text)
  counter(s,-23.975,2.572,7.042,'BREAKFAST',text)
  for(const x of [-22.748,-16.507,-10.069])for(const z of [6.61,9.304,12.041])
    table(s,x,z,4.597)
  for(const z of [22.049,24.831,27.38])table(s,-9.357,z,3.394)
  // Entry cashier desk, leaving two routes into the dining hall.
  s.box(-14.607,floor+.497,24.91,1.283,.994,3.051,maple,WOOD)
  s.box(-14.607,floor+1.028,24.91,1.397,.068,3.164,black,POLISHED)
  s.box(-14.607,floor+1.291,25.58,.529,.434,.085,graphite,ALUMINUM)
  const lobby=faceOf(s,pierEnd,glassEnd)
  for(const x of [1.005,3.967,6.931,9.274])pendant(lobby,x,-1.168,soffit-.637,.284)
  for(const x of [3.967,6.931,9.274])pendant(lobby,x,-3.86,soffit-.601,.284)
  lobby.box(7.763,floor+.447,-2.088,3.798,.894,.872,maple,WOOD)
  lobby.box(7.763,floor+.941,-2.088,3.871,.093,.947,black,POLISHED)
  for(let i=0;i<26;i++)lobby.box(5.967+i*.143,floor+.478,-1.645,.015,.796,.02,'#8b5b3c',WOOD)
  for(const x of [6.283,9.16]){
    lobby.box(x,floor+1.171,-2.002,.254,.303,.163,graphite,ALUMINUM)
    lobby.box(x,floor+1.361,-2.002,.521,.341,.068,black,ALUMINUM)
    lobby.face(x-.229,x+.229,floor+1.223,floor+1.5,-1.964,'#86acad',LIGHT)
  }
  sideDoor(s)
}
