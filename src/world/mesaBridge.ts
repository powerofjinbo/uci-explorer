import type {Campus} from './campus'
import {Section} from './construction'
import {ALUMINUM,EXPOSED,FORMED, type Batch,type XYZ} from './mesh'
import {mainPiers,mesaGrid,mesaBents,mesaChord,mesaGrade,mesaRows,
  mesaCenter,mesaRadius,mesaEdge, type BridgeRow} from './mesaSite'

const steel='#625447',base='#51453a',seam='#554f4b',patina='#746152',zinc='#93928c'
const graphite='#4d4743',stone='#c4b9a8',clay='#c2ab8e',girder='#948678'

// A rectangular hollow section with square ends in 3D. Rolling each
// section about a horizontal transverse axis keeps the top flange
// normal to the local chord, including the diagonals at the arch ends.
function tube(g:Batch,a:XYZ,b:XYZ,w:number,h:number,col=steel){
  const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2]
  const m=Math.hypot(x,z),len=Math.hypot(m,y)
  const cx=m>1e-6?x/m:1,sz=m>1e-6?z/m:0
  const j=y/len,k=m/len
  function corner(o:XYZ,r:number,s:number):XYZ{
    const d=w*r*.5,q=h*s*.5
    return [o[0]-sz*d-j*cx*q,o[1]+k*q,o[2]+cx*d-j*sz*q]
  }
  const ends=(o:XYZ)=>[corner(o,-1,-1),corner(o,-1,1),corner(o,1,1),corner(o,1,-1)]
  const p=ends(a),q=ends(b)
  for(let i=0;i<4;i++){
    const r=(i+1)%4
    g.quad(p[i],p[r],q[r],q[i],col,ALUMINUM)
  }
  g.quad(p[3],p[2],p[1],p[0],base)
  g.quad(q[0],q[1],q[2],q[3],base)
}

type Point=(offset:number,rise?:number)=>XYZ
function station(t:Section,row:BridgeRow):Point{
  return (r,h=0)=>{
    const [u,v]=mesaEdge(row,r)
    return t.at(u,row.y+h,v)
  }
}

function slab(g:Batch,a:Point,b:Point,j:number){
  const r=mesaRadius+.039
  const deck=j<9?'#c8c0b3':'#c5bcab'
  for(const side of [-1,1]){
    const l=side<0?-mesaRadius:0,h=side>0?mesaRadius:0
    g.quad(a(l),a(h),b(h),b(l),deck,EXPOSED)
  }
  const y=-.172
  for(const sign of [-1,1]){
    const s=sign*mesaRadius
    const q=sign*r
    if(sign>0)g.quad(a(s),a(s,y),b(s,y),b(s),clay,EXPOSED)
    else g.quad(a(s),b(s),b(s,y),a(s,y),clay,EXPOSED)
    tube(g,a(q,-.119),b(q,-.119),.175,.234,steel)
    tube(g,a(s*.489,-.196),b(s*.489,-.196),.126,.139,base)
  }
  g.quad(a(mesaRadius,y),a(-mesaRadius,y),b(-mesaRadius,y),b(mesaRadius,y),girder,FORMED)
  tube(g,a(-r,-.218),a(r,-.218),.127,.224,steel)
  if(j%2===1)tube(g,b(-r*.963,-.234),a(r*.963,-.234),.094,.062,base)
  else tube(g,a(-r*.963,-.234),b(r*.963,-.234),.094,.062,base)
  tube(g,a(-r+.103,.001),a(r-.103,.001),j%4?.016:.032,.007,seam)
}

// The short approach spans use the guard itself as the top chord.
// On the long span there is a separate, bowed sixteen-panel truss.
function web(g:Batch,a:Point,b:Point,p:BridgeRow,q:BridgeRow,sign:number,j:number){
  const r=sign*(mesaRadius+.046),rail=sign*(mesaRadius-.052)
  const [u,v]=mainPiers,mid=(p.u+q.u)*.5
  const main=mid>=u&&mid<=v,ramp=mid<1.161,end=mid>mesaBents[3]
  const height=(m:BridgeRow)=>main?mesaChord(m.u)-m.y-.064:ramp?1.141:1.242
  const A=height(p),B=height(q)
  const high=main?.154:.119
  tube(g,a(r,A),b(r,B),.147,high,patina)
  tube(g,a(r,-.13),a(r,A+.046),.125,.13,steel)
  if(j===mesaRows.length-2||main&&Math.abs(q.u-v)<.0001)
    tube(g,b(r,-.13),b(r,B+.038),.121,.13,steel)
  if(!ramp&&!end){
    const right=main?mid<(u+v)/2:mid<u?mid<(mesaBents[0]+u)/2:mid<(v+mesaBents[3])/2
    const a0=right?a(r,A-.019):a(r,-.1)
    const a1=right?b(r,-.1):b(r,B-.019)
    tube(g,a0,a1,.108,.134,steel)
  }
  if(main){
    const lo=sign*(mesaRadius-.211)
    tube(g,a(lo,.113),a(r,A-.178),.078,.082,base)
    tube(g,a(rail,1.168),b(rail,1.168),.085,.081,graphite)
  }
  tube(g,a(rail,.129),b(rail,.129),.06,.057,steel)
  tube(g,a(rail,1.063),b(rail,1.063),.058,.064,graphite)
  g.rod(a(rail-sign*.061,.918),b(rail-sign*.061,.918),.034,patina,7)
  g.rod(a(rail+.033*sign,.874),a(rail-sign*.064,.913),.022,base,5)
  const l=a(rail),m=b(rail)
  const n=Math.max(2,Math.round(Math.hypot(l[0]-m[0],l[2]-m[2])/.124))
  for(let i=0;i<n;i++){
    const t=(i+.5)/n
    const x=l[0]+t*(m[0]-l[0]),y=l[1]+t*(m[1]-l[1]),z=l[2]+t*(m[2]-l[2])
    g.rod([x,y+.128,z],[x,y+1.064,z],.013,graphite,4)
  }
  if(j%2===0){
    const k=r+sign*.069
    for(const h of [.021,.102])g.rod(a(k-.026*sign,h),a(k+.019*sign,h),.018,zinc,6)
  }
}

function supports(t:Section,world:Campus){
  for(const [j,u] of mesaBents.entries()){
    const e=t.turn(u,mesaCenter(u),j===3?-.281:0)
    const y=mesaGrade(u),h=y-.602
    const wide=j===1||j===2
    const width=wide?1.516:1.077
    const out=wide?2.384:2.071
    for(const sign of [-1,1]){
      const z=sign*(out-.499)
      const [x,,v]=e.at(0,0,z)
      const low=world.surface(x,v)-.221
      e.block(-width/2,width/2,low,h,z-.482,z+.482,stone,FORMED)
      e.box(0,low+.268,z,width+.156,.561,1.12,clay,FORMED)
      for(const x of [-.392,.392]){
        e.box(x*width,(low+h)/2,z+.487*sign,.027,h-low,.011,'#a59c8d')
      }
      e.box(0,y-.358,sign*1.631,width*.71,.1,.451,graphite,ALUMINUM)
      e.box(0,y-.296,sign*1.631,width*.8,.051,.443,base,ALUMINUM)
    }
    e.box(0,h-.162,0,width,.621,2*out,stone,FORMED)
    e.box(0,h+.153,0,width+.036,.074,2*out+.087,clay,EXPOSED)
    e.box(0,h-.456,0,width+.025,.044,2*out+.028,'#aca08e',FORMED)
  }
  // Concrete upstands on the two sloping runs and their intermediate
  // landing meet the path under the box trees at the Mesa end.
  for(let i=0;i<8;i++){
    const p=mesaRows[i],q=mesaRows[i+1]
    const a=station(t,p),b=station(t,q)
    for(const sign of [-1,1]){
      const r=sign*1.675,v=sign*1.731
      const low=i<4?-1.35:-2.03
      if(sign>0)t.g.quad(a(r,.105),a(r,low),b(r,low),b(r,.105),stone,FORMED)
      else t.g.quad(a(r,.105),b(r,.105),b(r,low),a(r,low),stone,FORMED)
      tube(t.g,a(v,.091),b(v,.091),.245,.128,stone)
    }
  }
}
export function mesaBridge(world:Campus,g:Batch){
  const t=new Section(g,mesaGrid)
  for(let i=0;i<mesaRows.length-1;i++){
    const p=mesaRows[i],q=mesaRows[i+1]
    const a=station(t,p),b=station(t,q)
    slab(g,a,b,i)
    for(const side of [-1,1])web(g,a,b,p,q,side,i)
  }
  supports(t,world)
}
