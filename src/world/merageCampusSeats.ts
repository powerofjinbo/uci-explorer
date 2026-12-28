import {Section} from './construction'
import {ALUMINUM,EXPOSED,SANDED,type XYZ} from './mesh'
import type {XY} from './surveySites'
import {merageOneGrid} from './surveySites'
import {westArc,interpolate} from './merageCampusPlan'
import {rows,grove,cross,along,courtBeds,quadGrade} from './merageCampusCentral'
import {arcBays,arcInner,arcOuter,arcSeat,arcWallGrade,arcBase,arcTread,arcStation} from './merageCampusArc'
import {stairBeds,stairY,stairZ,stairZones,stairCount,turnX} from './merageCampusSouth'
import {wells} from './merageCampusWest'
import {northHi,northLo,northLanding,northY,northRisers,northStep,northToe,northL,northR,
  northEdge,walkNorth,curbZ} from './merageCampusNorth'
import {island,yardGrade,eastBankGrade,bankToe} from './merageCampusEast'
import {cap,curb,shadow,lip,metal} from './merageCampusPaving'

function groves(s:Section){
  for(const z of rows)for(const x of grove){
    const y=quadGrade(x,z)
    for(const k of [-1,1]){
      const u=x+k*cross,v=z+k*(along+.087)
      // The narrow ends are flush. The two long sides are solid benches
      // with a recessed foot, as in the photograph across the glazed hall.
      s.box(u,y+.013,z,.084,.123,2*along,shadow,SANDED)
      s.box(x,y+.036,v,2*cross+.054,.135,.375,'#79736f',EXPOSED)
      s.box(x,y+.243,v,2*cross+.128,.367,.513,'#b9afa2',SANDED)
      s.box(x,y+.429,v,2*cross+.136,.027,.52,cap,SANDED)
      for(const sign of [-1,1])s.box(x+sign*.667,y+.443,v,.014,.006,.493,'#868480',ALUMINUM)
    }
  }
  for(const {ring,height} of [...courtBeds.slice(8),...stairBeds]){
    const [[x,v],,[u,d]]=ring,y=height(x,v)+.073
    s.curb(x-.113,u+.113,v-.115,d+.115,y-(y>10?1.681:.782),y,curb,cap,.177)
  }
}
function circularSeats(s:Section){
  for(const {x,z,r,rim:y} of wells){
    const n=40,t=Math.PI*2/n
    const p=(a:number,r:number,h:number)=>s.at(x+r*Math.cos(a),h,z+r*Math.sin(a))
    const inside=r-.276,outside=r+.145
    for(let i=0;i<n;i++){
      const a=i*t,b=a+t,stone=i%5===0?'#c4b8a6':curb
      const ring=(r0:number,r1:number,y0:number,y1:number,c:string,mat:number)=>{
        s.g.quad(p(a,r0,y0),p(b,r0,y0),p(b,r1,y1),p(a,r1,y1),c,mat)
      }
      ring(inside,outside,y,y,stone,SANDED)
      ring(outside,outside,y,y-.088,stone,SANDED)
      ring(outside-.041,outside-.041,y-.088,y-.893,'#a89c8a',EXPOSED)
      ring(inside,inside,y-.261,y,stone,SANDED)
      if(i%2===0)lip(s,[x+inside*Math.cos(a),y+.002,z+inside*Math.sin(a)],
        [x+outside*Math.cos(a),y+.002,z+outside*Math.sin(a)],.009,0,'#7c7267')
    }
  }
}
const xyz=([u,z]:XY,y:number):XYZ=>[u,y,z]
const stone='#bfb9b0'
function arcSeats(s:Section){
  for(const {a,b,steps:n,seat} of arcBays){
    const mid=(a+b)/2,p=(t:number,r:number,y:number)=>xyz(westArc(t,r),y)
    const outer=(t:number)=>arcBase(t)+.476
    if(n){
      for(const k of [a+.147,b-.147]){
        const high=arcTread(k,0,n)+.895,low=arcTread(k,n,n)+.895
        const h=arcStation(0),z=arcStation(n-1)
        s.pipe(p(k,h,high),p(k,z,low),.026,metal,8)
        for(const [r,y,d] of [[h,high,-.335],[z,low,.367]]){
          s.pipe(p(k,r,y),p(k,r+d,y),.026,metal,8)
          s.pipe(p(k,r+d,y),p(k,r+d,y-.925),.024,metal,7)
          s.post(westArc(k,r+d)[0],y-.928,westArc(k,r+d)[1],.073,.054,metal,10,.066,ALUMINUM)
        }
        if(n>=6)s.pipe(p(k,(h+z)/2,(high+low)/2),p(k,(h+z)/2,(high+low)/2-1.015),.022,metal,7)
      }
      for(let i=0;i<n;i++){
        const r=arcStation(i)-.037
        lip(s,p(a+.029,r,arcTread(a,i,n)+.006),p(b-.029,r,arcTread(b,i,n)+.006),.042,0,shadow)
      }
      continue
    }
    // The upper retaining wall is continuous behind the seats, interrupted
    // at three stair landings. The lower wall turns to form recessed bays.
    for(const [l,r] of [[a,mid],[mid,b]]){
      const first=p(l,arcInner+.171,arcWallGrade(l)),second=p(r,arcInner+.171,arcWallGrade(r))
      lip(s,first,second,.322,1.237,stone,SANDED,true)
      lip(s,[first[0],first[1]+.049,first[2]],[second[0],second[1]+.049,second[2]],.367,.052,cap)
      const f=seat?arcSeat+.076:arcOuter-.139
      lip(s,p(l,f,outer(l)),p(r,f,outer(r)),seat?.503:.32,.671,stone,SANDED,true)
    }
    for(const t of [a+.195,b-.195]){
      if(!seat)lip(s,p(t,arcSeat,outer(t)),p(t,arcOuter-.18,outer(t)),.451,.69,cap,SANDED,true)
    }
    for(const t of [a,b]){
      if(!arcBays.some(q=>q.steps&&(q.a===t||q.b===t)))continue
      lip(s,p(t,arcInner,arcWallGrade(t)),p(t,arcSeat,outer(t)),.249,1.202,stone,SANDED,true)
    }
  }
}
function southSteps(s:Section){
  for(let k=0;k<stairCount;k++){
    const z=stairZ(k)-.060
    for(const [u,r] of stairZones){
      const x=u===stairZones[0][0]?turnX(z)+.063:u+.055
      const n=Math.ceil((r-x)/1.727)
      for(let i=0;i<n;i++){
        const point=(j:number):XYZ=>{
          const p=interpolate(x,r-.05,j/n)
          return [p,stairY(p,k)+.007,z]
        }
        lip(s,point(i),point(i+1),.033,0,'#8a8172')
      }
    }
    const a=stairZ(k-1),b=stairZ(k)
    if(k>0)lip(s,[turnX(a),stairY(turnX(a),k)+.081,a],
      [turnX(b),stairY(turnX(b),k)+.081,b],.212,.946,curb,SANDED,true)
  }
  // Close the buried end of the curved bank where it reaches the terrace.
  for(const [a,b] of [[7.319,8.721],[8.721,10],[10,10.84],[10.84,12.733],[12.733,stairZ(0)]]){
    const point=(v:number):XYZ=>[turnX(v),interpolate(10.557,10.407,(v-10)/3.616),v]
    lip(s,point(a),point(b),.215,.856,curb,SANDED,true)
  }
}
function northSteps(s:Section){
  const high=northY(northRisers),low=northY(0)
  for(const x of [northLo+.137,northHi-.137]){
    s.pipe([x,low+.896,northToe],[x,high+.896,northLanding],.027,metal,8)
    for(const [y,z,d] of [[low,northToe,-.34],[high,northLanding,.331]]){
      s.pipe([x,y+.896,z],[x,y+.896,z+d],.027,metal,8)
      s.post(x,y-.043,z+d,.023,.949,metal,8)
      s.post(x,y-.005,z+d,.062,.035,'#7c7d79',10)
    }
    const u=x<northLo+.4?northLo-.041:northHi+.041
    lip(s,[u,low+.126,northToe-.16],[u,high+.126,northLanding+.028],.184,.489,cap,SANDED,true)
  }
  for(let i=0;i<northRisers;i++)s.box((northHi+northLo)/2,northY(i+1)+.003,northStep(i)+.052,
    northHi-northLo-.114,.008,.033,'#867869',SANDED)
  for(const [a,b] of [[northL,northLo],[northHi,northR]]){
    const n=Math.ceil((b-a)/1.162)
    for(let i=0;i<n;i++){
      for(const z of [northEdge,0]){
        const f=(j:number):XYZ=>{
          const x=interpolate(a,b,j/n),v=z||curbZ(x)
          return [x,walkNorth(x,v)+(z?.174:.024),v]
        }
        lip(s,f(i),f(i+1),z?.14:.238,z?.29:.38,curb)
      }
    }
  }
}
function service(s:Section){
  for(let i=1;i<island.length;i++){
    const p=([x,z]:XY):XYZ=>[x,yardGrade(x,z)+.128,z]
    lip(s,p(island[i-1]),p(island[i]),.144,.283,cap,SANDED,true)
  }
  // The long yard wall is part of 221. Only its falling return is here.
  for(let i=0;i<10;i++){
    const p=(j:number):XYZ=>{
      const x=45+j*.54
      return [x,Math.max(eastBankGrade(x,bankToe)+.101,8.32-.11*j),bankToe]
    }
    lip(s,p(i),p(i+1),.259,1.969,curb)
  }
  for(const v of [-6.18,-3.687,-1.364]){
    const y=yardGrade(39.722,v)
    s.box(39.722,y+.069,v,.172,.143,1.528,'#b7aea1',EXPOSED)
    for(const d of [-.446,.446])s.post(39.722,y+.143,v+d,.021,.008,shadow,7)
  }
}
export function merageSeats(s:Section){
  groves(s)
  circularSeats(s)
  arcSeats(s)
  southSteps(s)
  northSteps(new Section(s.g,merageOneGrid))
  service(s)
}
