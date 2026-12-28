import type {Section} from './construction'
import {bearing} from './campus'
import type {Seat} from './streets'
import {ALUMINUM,EXPOSED,SANDED,type XYZ} from './mesh'
import {parkedBike} from './fixtures'
import {stands} from './plazaGarden'
import {plan} from './surveySites'
import {studioField,studioTables} from './artStudioSite'

const level=(x:number,z:number)=>studioField.level(x,z)!
const iron='#443937',rose='#d4a798',edge='#cb9689'

// Pink cast tops, three curved seats and free-standing bent steel
// cradles. Each seat has an independent position, facing the table.
function roundTable(s:Section,u:number,v:number,yaw:number,seats:Seat[]){
  const h=level(u,v),top=h+.753
  const [cx,cz]=plan(s.grid,u,v)
  s.post(u,top-.06,v,.478,.031,edge,24,.519,SANDED)
  s.post(u,top-.031,v,.519,.031,rose,24,.509,EXPOSED)
  for(let j=0;j<3;j++){
    const t=s.turn(u,v,yaw+j*2*Math.PI/3)
    const [x,z]=plan(t.grid,0,.857)
    seats.push({x,z,y:h-.014,yaw:bearing({x,z},{x:cx,z:cz})})
    const point=(i:number,a:number,b:number)=>{
      const q=(i-5)*.134
      return t.at(a*Math.sin(q),h+b,a*Math.cos(q))
    }
    for(let i=0;i<10;i++){
      const a=point(i,.689,.473),b=point(i,1.034,.473),c=point(i+1,1.034,.473),d=point(i+1,.689,.473)
      const A=point(i,.706,.427),B=point(i,1.013,.427),C=point(i+1,1.013,.427),D=point(i+1,.706,.427)
      s.g.quad(a,b,c,d,rose,EXPOSED)
      s.g.quad(A,D,C,B,edge,SANDED)
      s.g.quad(b,B,C,c,edge,SANDED)
      s.g.quad(d,D,A,a,edge,SANDED)
      if(!i)s.g.quad(a,A,B,b,edge,SANDED)
      if(i===9)s.g.quad(c,C,D,d,edge,SANDED)
    }
    for(const d of [-1,1])t.post(.344*d,h-.057,.798,.023,.492,iron,6)
    const knots:XYZ[]=[[0,h+.414,.884],[0,h+.386,.706],[0,h+.41,.59],
      [0,h+.465,.506],[0,h+.628,.403],[0,h+.699,.359],[0,h+.701,.137]]
    for(let i=1;i<knots.length;i++)t.pipe(knots[i-1],knots[i],.028,iron,6)
    t.box(0,h+.412,.845,.635,.038,.071,iron)
  }
}

function bikeParking(s:Section){
  const x=-22.674,z=-23.592
  const side=s.turn(x,z,Math.PI/2)
  stands(side,5,.718,u=>level(x,z+u))
  for(const d of [-1,1]){
    const v=z+.712*d+.174
    parkedBike(s.g,...s.at(x,level(x,v),v),s.grid.angle-.139*d,d>0?'#38576c':'#814338')
  }
}

// The short yellow hydrant and the paired blue / red restriction
// plates are small but distinct landmarks at the south turn.
function corner(s:Section){
  const x=-21.631,z=20.644,y=level(x,z),gold='#e4a531',dark='#ac651e'
  s.post(x,y-.036,z,.162,.179,dark,12)
  s.post(x,y+.092,z,.106,.614,gold,12)
  s.post(x,y+.138,z,.136,.054,gold,12)
  s.post(x,y+.631,z,.147,.058,dark,12)
  s.post(x,y+.687,z,.15,.093,'#efb546',12,.068)
  s.post(x,y+.778,z,.034,.051,dark,6)
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4
    s.post(x+.109*Math.cos(a),y+.684,z+.109*Math.sin(a),.012,.022,gold,6)
  }
  for(const [theta,r] of [[0,.086],[Math.PI/2,.059],[-Math.PI/2,.059]]){
    const t=s.turn(x,z,theta),h=y+.447
    t.pipe([0,h,.026],[0,h,.167],r,gold,10)
    t.pipe([0,h,.156],[0,h,.184],r+.013,dark,12)
    t.pipe([0,h,.177],[0,h,.229],r,gold,10,r*.72)
    t.pipe([0,h,.221],[0,h,.262],r*.442,gold,6)
  }
  const sx=-21.987,sz=19.071,base=level(sx,sz),t=s.turn(sx,sz,.851)
  t.post(0,base-.081,0,.029,2.018,'#656c6f',7)
  t.box(0,base+1.582,.028,.315,.519,.026,'#e5e0d1',ALUMINUM)
  t.box(0,base+1.995,.028,.303,.283,.027,'#285483',ALUMINUM)
  t.face(-.132,.132,base+1.714,base+1.819,.046,'#a73c3c')
  for(let i=0;i<6;i++)t.face(-.113,.113,base+1.398+i*.048,base+1.408+i*.048,.046,i%3?'#5e5e59':'#a85245')
  const ring=(i:number):XYZ=>[-.022+.064*Math.sin(i*Math.PI/8),base+1.972+.064*Math.cos(i*Math.PI/8),.049]
  for(let i=0;i<15;i++)t.pipe(ring(i),ring(i+1),.008,'#e7e6dd',4)
  t.pipe([-.013,base+2.068,.049],[-.014,base+1.98,.049],.011,'#e7e6dd')
  t.pipe([-.014,base+1.98,.049],[.088,base+1.98,.049],.011,'#e7e6dd')
  t.pipe([.088,base+1.98,.049],[.119,base+1.927,.049],.011,'#e7e6dd')
}
export function studioFurniture(s:Section,seats:Seat[]){
  for(const [x,z,yaw] of studioTables)roundTable(s,x,z,yaw,seats)
  for(const v of [5.823,-1.182,-10.774]){
    const [x,z]=plan(s.grid,-1.668,v)
    seats.push({x,z,y:level(-1.668,v),yaw:s.grid.angle+Math.PI/2})
  }
  bikeParking(s)
  corner(s)
}
