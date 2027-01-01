import {tube} from './cohenTheatreRoof'
import type {Section} from './construction'
import {ALUMINUM,WOOD,type XYZ} from './mesh'
import {furniture,inside,sill} from './vehiclePlan'

const red='#b53727',steel='#b5b3ac',rubber='#2d2d31',graphite='#484747'
function shock(s:Section,x:number,v:number){
  const y=sill+.926
  s.pipe([x,y,v],[x+.503,y,v],.021,graphite,7)
  s.pipe([x+.068,y,v],[x+.445,y,v],.037,steel,8)
  for(const u of [x,x+.502])s.pipe([u,y-.031,v],[u,y+.031,v],.039,rubber,6)
  for(const u of [x+.091,x+.375])s.pipe([u,y,v],[u+.028,y,v],.06,rubber,8)
  // The red coils are visible end-on from the door.
  const coil=(j:number):XYZ=>[x+.119+.255*j/30,y+.051*Math.cos(j*Math.PI/3),v+.051*Math.sin(j*Math.PI/3)]
  tube(s,Array.from({length:31},(_,j)=>coil(j)),.011,red,3)
}

function stool(s:Section){
  const {seatX:x,seatZ:z}=furniture
  const leg=(i:number,r:number,y:number):XYZ=>[x+r*Math.cos(i*Math.PI/6),sill+y,z+r*Math.sin(i*Math.PI/6)]
  for(let k=0;k<12;k++){
    if(k%3===0)s.pipe(leg(k,.205,0),leg(k,.133,.479),.015,steel,5)
    s.pipe(leg(k,.182,.172),leg(k+1,.182,.172),.011,steel,4)
  }
  s.post(x,sill+.445,z,.166,.063,steel,12)
  s.post(x,sill+.505,z,.16,.027,'#bc9766',12,.157,WOOD)
}

// The board and bench are on the right when viewed from outside.
// The two cylinders stand against the wall clear of the stool.
export function vehicleTools(s:Section){
  for(const z of [11.304,11.773,12.238])shock(s,25.796,z)
  stool(s)
  for(const [z,tone] of [[10.331,red],[10.096,'#dedbd4']] as const){
    const x=inside.l+.134
    s.post(x,sill,z,.094,.406,tone,8)
    s.post(x,sill+.404,z,.094,.047,tone,8,.053)
    s.post(x,sill+.237,z,.096,.131,'#e5dbc2',8)
    s.post(x,sill+.45,z,.026,.055,graphite,6)
    s.pipe([x,sill+.501,z-.084],[x,sill+.501,z+.07],.012,rubber,4)
    s.pipe([x,sill+.481,z+.052],[x+.119,sill+.397,z+.052],.01,rubber,4)
    s.pipe([x+.119,sill+.397,z+.052],[x+.11,sill+.176,z+.052],.011,rubber,4)
  }
  const q=s.turn(inside.r,0,Math.PI/2)
  const x=6.481
  q.block(x-.271,x+.271,sill+.85,sill+1.822,0,.186,'#ddd9d1',ALUMINUM)
  q.face(x-.24,x+.24,sill+.904,sill+1.772,.193,'#cdc9c1')
  q.box(x-.123,sill+1.384,.201,.063,.024,.022,rubber)
  for(const dx of [-.149,.119])q.pipe([x+dx,sill+1.813,.103],[x+dx,5.265,.103],.018,steel)
  for(const dx of [-.326,.093]){
    s.pipe([29.224+dx,5.271,9.3],[29.224+dx,3.991,9.3],.011,'#dfb843')
    s.pipe([29.224+dx,3.989,9.3],[29.224+dx,3.893,9.3],.021,steel)
  }
}
