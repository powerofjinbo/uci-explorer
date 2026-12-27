import type {Section} from './construction'
import {ALUMINUM,EXPOSED,HALL_PAVING,PLAZA_PAVING,MULCH} from './mesh'
import {bed,stands} from './plazaGarden'
import {slope} from './plazaRails'
import {turn} from './plazaPlan'
import {pavement,northGutter,ecoBeds,walkStairs,outer,central,southEdge,rampU,gallery,treadAt,topAt,
  type Stairway,type Pavement} from './ecologyWalk'

const coat='#c8b79f',ash='#a99c8b',edge='#cabb9f',iron='#514d48'
function strip(s:Section,p:Pavement){
  const {x,r,z,b,h:[h,y,q,k],kind}=p
  const {at,g}=s
  const tone=kind===1?'#b3a58f':kind===3?'#ab9179':kind===2?'#bbaa96':'#beb29f'
  const m=kind===1?EXPOSED:kind===3?HALL_PAVING:PLAZA_PAVING
  const a=at(x,h,z),c=at(x,y,b),d=at(r,q,b),e=at(r,k,z)
  g.tri(a,c,d,tone,m)
  g.tri(a,d,e,tone,m)
  const lo=Math.min(y,q,h,k)-(kind===1?.293:1.618)
  const i=at(x,lo,z),j=at(x,lo,b),l=at(r,lo,b),n=at(r,lo,z)
  g.quad(j,c,a,i,ash,EXPOSED)
  g.quad(l,d,c,j,ash,EXPOSED)
  g.quad(n,e,d,l,ash,EXPOSED)
  g.quad(i,a,e,n,ash,EXPOSED)
}

function rail(s:Section,x:number,path:Stairway){
  const t=s.turn(x,0,turn)
  let z=0,h=0
  for(const f of path.flights){
    const u=topAt(f,0)+.903,v=f.hi+.903
    if(!z)t.pipe([f.a-.354,u,0],[f.a,u,0],.027,iron,9)
    else t.pipe([z,h,0],[f.a,u,0],.027,iron,9)
    t.pipe([f.a,u,0],[f.b,v,0],.027,iron,9)
    const gap=z?.049:-.354
    for(const [w,y,top] of [[f.a+gap,z?topAt(f,0):f.lo-.026,u],[f.b+.198,f.hi-.022,v]]){
      t.post(w,y-.041,0,.026,top-y+.056,iron,8)
      t.post(w,y-.015,0,.064,.064,iron,9,.058,ALUMINUM)
    }
    z=f.b;h=v
  }
  t.pipe([z,h,0],[z+.369,h,0],.027,iron,9)
}

function staircase(s:Section,path:Stairway){
  const {u,end,flights}=path
  const last=flights[flights.length-1]
  const first=flights[0]
  for(const f of flights){
    for(let i=0;i<f.n;i++){
      const z=treadAt(f,i),y=topAt(f,i)
      s.box((end+u)*.5,y-.018,z+.009,end-u,.036,.026,coat)
      s.lid(u,end,z+.053,z+.098,y+.006,'#55514b')
      s.lid(u,end,z+.13,z+.147,y+.005,'#786f65')
    }
  }
  // Long stringers double as the top of the cut into the planted bank.
  for(const x of [u+.033,end-.033]){
    const t=s.turn(x,0,turn)
    const solid=path===central?.182:.139
    function curb(a:number,b:number,h:number,y:number){
      slope(t,a,b,h+.169,y+.169,0,solid,1.34,ash)
      slope(t,a,b,h+.199,y+.199,0,solid+.028,.051,edge)
    }
    let a=first.a-.442,h=first.lo
    for(const f of flights){
      curb(a,f.a,h,f.lo)
      curb(f.a,f.b,f.lo,f.hi)
      a=f.b;h=f.hi
    }
    curb(a,last.b+.53,h,h)
  }
  rail(s,u+.279,path)
  rail(s,end-.279,path)
}

function southWall(s:Section){
  const z=southEdge
  for(let i=1;i<rampU.length;i++){
    const a=rampU[i-1],b=rampU[i]
    const y=gallery(a,z),h=gallery(b,z)
    const k=Math.min(1.258,.072+(a-rampU[0])*.035)
    const l=Math.min(1.258,.072+(b-rampU[0])*.035)
    const {g,at}=s
    g.quad(at(a,y-.049,z),at(a,y+k,z),at(b,h+l,z),at(b,h-.049,z),ash,EXPOSED)
    g.quad(at(a,y-.049,z+.224),at(b,h-.049,z+.224),at(b,h+l,z+.224),at(a,y+k,z+.224),ash,EXPOSED)
    slope(s,a,b,y+k+.093,h+l+.093,z+.106,.268,.124,coat)
    // Face-mounted bronze handrail, thermal breaks and short brackets.
    s.pipe([a,y+.861,z-.078],[b,h+.861,z-.078],.026,iron,9)
    const n=Math.ceil((b-a)/1.716)
    for(let j=0;j<n;j++){
      const x=a+(j+.064)*(b-a)/n,top=gallery(x,z)+.861
      if(x<36.788)s.post(x,top-.906,z-.078,.026,.921,iron,8)
      else s.pipe([x,top-.053,z+.017],[x,top,z-.078],.02,iron)
    }
    const t=s.turn(b,z,turn)
    t.face(0,.219,h-.067,h+l,0,ash,EXPOSED)
  }
  s.post(49.323,6.513,z-.078,.026,.933,iron,8)
}

export function ecologyLane(s:Section){
  for(const p of pavement)strip(s,p)
  for(const path of walkStairs)staircase(s,path)
  for(const [a,b,z,y,h] of northGutter){
    slope(s,a,b,y+.058,h+.058,z,.208,.206,edge)
  }
  southWall(s)
  for(const p of ecoBeds)bed(s,p.x,p.z,p.w,p.d,6.238,p.rim-6.238,p.soil)
  // Keep stands on the pavement outside the uninterrupted line of hedges.
  stands(s.turn(51.804,-.491,turn),13,1.137,x=>6.454+x*.0028)
  stands(s.turn(49.024,-10.936,.885),7,.978,x=>6.428+x*.007)
  // Cut-back beds at either side of the central stairs.
  s.block(5.593,15.824,7.306,8.789,12.919,14.331,'#765941',MULCH)
  s.box(10.708,8.787,12.955,10.261,.084,.21,coat,EXPOSED)
  s.block(-5.481,.059,6.233,7.714,11.648,13.373,ash,EXPOSED)
  s.box(-2.71,7.738,11.653,5.581,.071,.212,edge,EXPOSED)
  for(const {u,end,flights} of [central,outer]){
    const a=u-.052,z=flights[0].a-.41,y=flights[0].lo
    const w=(end-a)/3
    for(let i=0;i<3;i++){
      const t=s.turn(a+w*(i+.5),z)
      t.box(0,y+.001,0,w-.039,.009,.085,iron)
      for(let x=-w/2+.069;x<w/2-.03;x+=.053)t.box(x,y+.009,0,.017,.018,.093,'#7d766b',ALUMINUM)
    }
  }
}
