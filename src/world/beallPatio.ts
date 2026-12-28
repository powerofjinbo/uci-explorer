import type {Section} from './construction'
import {ALUMINUM,EXPOSED,SAIL,SANDED,type XYZ} from './mesh'
import {anchors,curvedSeat,outdoorTables,sail,cycleStand,menuBoard} from './beallFittings'
import {plaza} from './beallGrade'

const frame='#353835',silver='#a5a59b'
const ground=(x:number,z:number)=>plaza.level(x,z)!

// Least-squares fit to the separate patio canopy. The two high opposite
// corners, plan rotation and sag differ from the awnings on the building.
export function sailHeight(x:number,z:number){
  return 3.958-.1241*x-.26872*z+.0748666*x*z-.01035*x*x+.001938*z*z
}
function shade(s:Section){
  const {x,z,a,w}=sail
  const t=s.turn(x,z,a),n=12
  const cord=(i:number,j:number):XYZ=>{
    const u=w*i/n+.318*(1-2*i/n)*Math.sin(j*Math.PI/n)
    const v=w*j/n+.263*(1-2*j/n)*Math.sin(i*Math.PI/n)
    return [u,sailHeight(u,v),v]
  }
  const p=(i:number,j:number)=>t.at(...cord(i,j))
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){
    const a=p(i,j),b=p(i,j+1),c=p(i+1,j+1),d=p(i+1,j)
    t.g.quad(a,b,c,d,'#82a5a6',SAIL)
    t.g.quad(a,d,c,b,'#789a99',SAIL)
  }
  for(let j=0;j<n;j++){
    for(const k of [0,n]){
      t.pipe(cord(k,j),cord(k,j+1),.017,'#5e807d',4)
      t.pipe(cord(j,k),cord(j+1,k),.017,'#5e807d',4)
    }
    t.pipe(cord(j,j),cord(j+1,j+1),.009,'#608889',4)
  }
  for(const [u,v] of anchors){
    const corner=cord(u<0?0:n,v<0?0:n)
    const h=corner[1]+.061
    const y=ground(x+u*Math.cos(a)-v*Math.sin(a),z+u*Math.sin(a)+v*Math.cos(a))
    t.post(u,y-.057,v,.073,h-y+.211,frame,8,.073,ALUMINUM)
    t.post(u,y-.044,v,.17,.139,'#858175',8,.154,EXPOSED)
    t.post(u,h-.031,v,.094,.064,silver,8)
    t.pipe(corner,[u,h,v],.022,silver,5)
  }
}

function curvedWall(s:Section){
  // A single rounded concrete seat at the edge of the lower terrace.
  const yz=-.597
  const edge=curvedSeat.map(([x,z],i)=>{
    const [a,b]=curvedSeat[Math.max(0,i-1)],[c,d]=curvedSeat[Math.min(i+1,curvedSeat.length-1)]
    const w=.227/Math.hypot(c-a,d-b)
    return (k:number,h:number)=>s.at(x+w*k*(b-d),h,z+w*k*(c-a))
  })
  for(let i=1;i<edge.length;i++){
    const a=edge[i-1],b=edge[i]
    s.g.quad(a(-1,yz),a(1,yz),b(1,yz),b(-1,yz),'#c7b8a4',SANDED)
    for(const k of [-1,1]){
      const [u,v]=k<0?[a,b]:[b,a]
      s.g.quad(u(k,yz),v(k,yz),v(k,-1.407),u(k,-1.407),'#ab9987',EXPOSED)
    }
    for(const k of [-1,1]){
      const fn=k<0?a:b
      if(k<0?i===1:i===edge.length-1)
        s.g.quad(fn(-k,yz),fn(k,yz),fn(k,-1.407),fn(-k,-1.407),'#ae9f8a',EXPOSED)
    }
  }
}

// Small black tables and matching loose chairs, with the four feet set
// into the grade of the terrace even where it falls towards the south.
function table(s:Section,x:number,z:number,yaw:number){
  const y=ground(x,z)
  s.post(x,y-.038,z,.211,.089,frame,9,.19,ALUMINUM)
  s.post(x,y+.032,z,.042,.679,frame,7)
  s.post(x,y+.706,z,.474,.042,'#444944',14,.467,ALUMINUM)
  for(let j=0;j<4;j++){
    const a=yaw+j*Math.PI*.5+(.034*j-.053)
    const u=x-.708*Math.sin(a),v=z+.708*Math.cos(a)
    const t=s.turn(u,v,a),h=ground(u,v)
    t.box(0,h+.439,0,.411,.034,.428,frame,ALUMINUM)
    for(const k of [-1,1]){
      t.box(k*.184,h+.401,.188,.034,.879,.033,frame)
      t.box(k*.184,h+.201,-.174,.034,.472,.033,frame)
    }
    for(const a of [.591,.69,.796])
      t.box(0,h+a,.188,.401,.064,.031,'#464c46',ALUMINUM)
  }
}

function cafeSigns(s:Section){
  const [x,z]=cycleStand,h=ground(x,z)
  s.post(x,h-.042,z,.029,1.003,frame,6)
  const p=(i:number):XYZ=>[x,h+.492+.247*Math.cos(i*Math.PI/8),z+.247*Math.sin(i*Math.PI/8)]
  for(let i=0;i<16;i++)s.pipe(p(i),p(i+1),.017,frame,5)
  const [u,v]=menuBoard,t=s.turn(u,v,1.213),y=ground(u,v)
  t.box(0,y+.631,0,.494,.819,.049,'#594034')
  for(const k of [-1,1]){
    for(const j of [-1,1])t.pipe([k*.268,y-.042,j*.228],[k*.268,y+1.074,0],.018,frame,4)
    const a=k>0?t:t.turn(0,0,Math.PI)
    a.face(-.216,.216,y+.241,y+.997,.026,'#502f28')
    a.face(-.188,.188,y+.527,y+.936,.029,'#c49f76')
    for(let j=0;j<3;j++)a.face(-.137,.137,y+.321+.059*j,y+.339+.059*j,.03,'#edc89c')
  }
}

export function beallPatio(s:Section){
  shade(s)
  curvedWall(s)
  cafeSigns(s)
  for(const [x,z,a] of outdoorTables)table(s,x,z,a)
}
