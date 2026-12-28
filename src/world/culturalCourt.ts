import {bankEnd,bankRows,bankTop,lipCuts} from './culturalBank'
import {paving,pavingJoint} from './slopingPaving'
import {rect} from './surveySites'
import {channelLetters} from './studentLetters'
import type {Section} from './construction'
import type {Inscriptions} from './craft'
import {type XYZ,MOWN,ALUMINUM,SANDED,CONCRETE,EXPOSED,PERFORATED_STEEL,TERRACE_PAVING,shade} from './mesh'
import {lime,nickel,rail} from './culturalMaterials'
import {culturalFurniture} from './culturalFurniture'
import {crossWall,westWall} from './culturalPlan'
import {
  alongCourt,approachY,courtEdge,crosswalk,inner,landingY,lawnEdge,pathEdge,pathStart,
  patioEnd,patioKnee,patioX,patioY,rearEnd,rearGrade,rearRight,rearSeam,
  eastPad,eastPadY,sideLanding,signTop,signW,signX,signZ,terraceZ,
} from './culturalSite'

function flag(t:Section,x:number,u:number,z:number,v:number,start:number,end:number,c:string){
  const a=t.at(x,start,z),b=t.at(x,start,v),f=t.at(u,end,v),d=t.at(u,end,z)
  t.g.quad(a,b,f,d,c,TERRACE_PAVING,v-z,u-x)
  for(const [i,j,k,l] of [[x,z,x,v],[x,v,u,v],[u,v,u,z],[u,z,x,z]]){
    const p=t.at(i,i===x?start:end,j),q=t.at(k,k===x?start:end,l)
    t.g.quad(p,[p[0],p[1]-.34,p[2]],[q[0],q[1]-.34,q[2]],q,c,CONCRETE)
  }
}

// Each paving strip drops towards the main footpath. Align the landing,
// step-free side entrance, seat walls and threshold on the same grade.
function terrace(p:Section){
  const strips=[-6.89,patioX,-1.036,1.562,patioKnee,patioEnd]
  flag(p,strips[0],patioX,-5.512,-2.44,patioY(strips[0]),patioY(patioX),'#d9c4ac')
  for(let i=2;i<strips.length;i++){
    const x=strips[i-1],u=strips[i],a=patioY(x),b=patioY(u)
    const e=terraceZ(x),v=terraceZ(u)
    flag(p,x,u,-7.96,.231,a,b,'#d5a487')
    const c=p.at(x,a,.231),d=p.at(u,b,.231),f=p.at(u,b,v),g=p.at(x,a,e)
    p.g.quad(c,g,f,d,'#dfad8d',TERRACE_PAVING,(e+v)/2-.231,u-x)
    p.g.quad(g,p.at(x,1.371,e),p.at(u,1.371,v),f,'#ae8c72',EXPOSED,u-x,.689)
    p.run(x,e,u,v,(a+b)/2-.087,.154,.189,lime,CONCRETE)
    if(i===2)p.box(x,1.892,(e+.231)/2,.111,.444,e-.231,lime,CONCRETE)
  }
}

function terminal(p:Section,detail:boolean){
  const {start,end,front,back}=eastPad
  flag(p,start,end,front,back,eastPadY(start),eastPadY(end),'#d4a687')
  // A low return on each side of the central path, below the short
  // canopy. The lawn beyond the northeast corner belongs to Ring Road.
  for(const [lo,hi] of [[-6.892,-4.87],[-2.977,-.371]]){
    const s=lo< -4?-.083:.115
    p.block(21.508+s,21.955+s,1.817,2.548,lo,hi,'#d0b79c',EXPOSED)
  }
  if(!detail)return
  for(const x of [19.947,21.461])pavingJoint(p,[x,front],[x,back],eastPadY)
  for(const z of [-6.132,-4.071,-2.044])pavingJoint(p,[start,z],[end,z],eastPadY)
}

function approach(t:Section,detail:boolean){
  const x=pathEdge,u=lawnEdge
  const [lo,hi]=crosswalk
  const surface='#dfd3be'
  paving(t,rect(x,pathStart,u,-5.512),approachY,surface)
  paving(t,rect(x,-5.512,inner,-2.44),approachY,surface)
  paving(t,rect(-11.364,lo,x,hi),approachY,surface)
  if(!detail)return
  for(const z of [pathStart,-15.27,lo,hi,-10.132,-8.743,-7.197,-5.512])
    pavingJoint(t,[x,z],[u,z],approachY)
  for(const a of [-10.085,-8.496,x])pavingJoint(t,[a,lo],[a,hi],approachY)
  pavingJoint(t,[x,-3.9],[inner,-3.9],approachY)
}

function monument(p:Section,text?:Inscriptions){
  const t=p.turn(signX,signZ,Math.PI/2)
  const l=signW*.5
  t.block(-l+.009,l-.009,1.046,1.697,-.183,-.017,'#988274',EXPOSED)
  t.block(-l,l,1.695,signTop,-.197,0,'#d2beab',SANDED)
  if(!text)return
  // Open counters, bronze returns and stand-offs project through the
  // moving sun. The two small rows have different letter spacing.
  for(const [v,h,w,word] of [[2.387,.148,1.94,'CROSS-CULTURAL'],[2.157,.155,.922,'CENTER']] as const)
    channelLetters(t,word,w,v,h,.004,'#bd8f6a','#553628','#432718',.044,.00185,true)
  for(const k of [-1,1])t.box(l*k,2.508,-.041,.014,.017,.021,nickel,ALUMINUM)
}

// Average the two tangents either side of a station. Use smooth normals
// across the grass and a sharp break into the jointed kerb.
function turf(s:Section){
  const p=bankRows.map(r=>r.y.map((y,i)=>s.at(r.left+i*r.step,y,r.v)))
  const normal=p.map((line,j)=>line.map((_,i):XYZ=>{
    const a=line[Math.max(0,i-1)],b=line[Math.min(line.length-1,i+1)]
    const c=p[Math.max(0,j-1)][i],d=p[Math.min(p.length-1,j+1)][i]
    const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2]
    const u=d[0]-c[0],v=d[1]-c[1],w=d[2]-c[2]
    const nx=v*z-w*y,ny=w*x-u*z,nz=u*y-v*x,len=Math.hypot(nx,ny,nz)
    return [nx/len,ny/len,nz/len]
  }))
  const edge=(j:number,h:number)=>{
    const r=bankRows[j],a=bankRows[Math.max(0,j-1)],b=bankRows[Math.min(bankRows.length-1,j+1)]
    const dx=Math.hypot(1,(b.left-a.left)/(b.v-a.v))*.154
    return s.at(r.left-dx,r.y[0]+h,r.v)
  }
  for(let j=1;j<p.length;j++){
    for(let i=1;i<p[j].length;i++){
      const corners=(list:XYZ[][])=>[list[j-1][i-1],list[j][i-1],list[j][i],list[j-1][i]]
      s.g.smoothPanel(corners(p),corners(normal),'#7f9951',MOWN,i-1,j-1,1,1)
    }
    const u=edge(j-1,0),v=edge(j,0),t=j%7===0?'#c7b396':'#c9b79e'
    s.g.quad(u,v,p[j][0],p[j-1][0],t,EXPOSED)
    s.g.quad(edge(j-1,-.614),edge(j,-.614),v,u,t,EXPOSED)
  }
  const low=([x,y,z]:XYZ):XYZ=>[x,y-.849,z]
  for(let i=1;i<lipCuts.length;i++){
    const [x,z,y]=lipCuts[i-1],[u,v,h]=lipCuts[i]
    const a=s.at(x,y,z),b=s.at(u,h,v)
    s.g.quad(a,s.at(x,y,bankTop),s.at(u,h,bankTop),b,'#7f9951',MOWN)
    s.g.quad(low(a),a,b,low(b),'#806749',MOWN)
  }
}

export function culturalCourt(s:Section,p:Section,text?:Inscriptions){
  terrace(p)
  terminal(p,!!text)
  approach(p,!!text)
  if(text){
    for(const x of [-5.23,patioX,-1.036,1.562,patioKnee]){
      const porch=x>=patioX
      pavingJoint(p,[x,porch?-7.948:-5.51],[x,porch?terraceZ(x): -2.442],patioY)
    }
    for(const z of [-6.088,-4.022,-1.939,.231,2.301]){
      const xs=[patioX,patioKnee,patioEnd]
      for(let j=1;j<xs.length;j++)pavingJoint(p,[xs[j-1],z],[xs[j],z],patioY)
    }
  }
  monument(p,text)
  culturalFurniture(p,text)
  turf(s)
  for(const [a,b] of [[bankEnd,crossWall],[crossWall,rearSeam]]){
    const y=alongCourt(a),h=alongCourt(b)
    const u=westWall(a)+.081,x=westWall(b)+.081
    const v=courtEdge(a),z=courtEdge(b)
    s.g.quad(s.at(v,y,a),s.at(z,h,b),s.at(x,h,b),s.at(u,y,a),lime,TERRACE_PAVING,b-a,(u-v+x-z)/2)
    s.run(v,a,z,b,(y+h)/2-.232,.139,.472,lime,EXPOSED)
  }
  // The rear flagstones fall towards the Ring Road planting.
  const t=s.turn(0,rearEnd,Math.PI/2)
  flag(t,rearSeam-rearEnd,0,-rearRight,-courtEdge(rearSeam),rearGrade(rearSeam),rearGrade(rearEnd),'#d7c9b2')
  for(const path of sideLanding)paving(s,path,landingY,'#ccab91',EXPOSED,1.1)
  if(text)for(const x of [23.546,34.232]){
    s.box(x,.312,18.932,.193,.023,.36,shade(rail,.63),PERFORATED_STEEL)
  }
}
