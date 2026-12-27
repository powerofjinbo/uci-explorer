import type {Section} from './construction'
import {ALUMINUM,LOUVER,MEMBRANE,SANDED} from './mesh'
import {cap,central,endBay,halfU,halfV,inner,longWall,mstbOutline,outer,screenTop,shortWall} from './mstbPlan'
import {mstbSolar} from './mstbSolar'
import type {XY} from './surveySites'

// A robust fit on unobstructed membrane returns separates the roof
// into seven longitudinal pitches and four crossfalls.
const heights:XY[]=[[-halfU,25.718],[-26.953,25.984],[-15.808,25.716],[-3.141,25.979],
  [3.185,25.726],[15.283,25.967],[28.929,25.714],[halfU,25.998]]
const falls:XY[]=[[-halfV,.2],[-9.789,0],[.077,.19],[9.607,-.002],[halfV,.205]]
function section(row:XY[],x:number){
  for(let i=1;i<row.length;i++){
    const [b,h]=row[i]
    if(x>b)continue
    const [a,l]=row[i-1]
    return l+(h-l)*(x-a)/(b-a)
  }
  return row[row.length-1][1]
}
export const mstbRoofHeight=(x:number,z:number)=>section(heights,x)+section(falls,z)
function membrane(s:Section){
  const t=.127
  const mirror=(row:number[])=>row.flatMap(x=>[x,-x])
  const stations=(row:XY[],x:number[])=>[...row.slice(1,-1).map(([a])=>a),...mirror(x)].sort((a,b)=>a-b)
  const xs=stations(heights,[central+t,inner-t,outer+t,shortWall-t,halfU-t])
  const zs=stations(falls,[endBay+t,longWall-t,halfV-t])
  const p=(x:number,z:number)=>s.at(x,mstbRoofHeight(x,z),z)
  for(let i=1;i<xs.length;i++)for(let j=1;j<zs.length;j++){
    const a=xs[i-1],b=xs[i],v=zs[j-1],d=zs[j]
    const x=Math.abs((a+b)/2),z=Math.abs((v+d)/2)
    if(x>shortWall-t&&z<endBay+t)continue
    if(z>longWall-t&&(x<central+t||x>inner-t&&x<outer+t))continue
    s.g.quad(p(a,v),p(a,d),p(b,d),p(b,v),'#a3655d',MEMBRANE,b-a,d-v)
  }
}
function coping(s:Section){
  // Mitre the corners of the pale liner and folded metal cap instead
  // of letting two coplanar bands overlap at each wall return.
  const p=mstbOutline,n=p.length
  const at=(i:number,offset:number,y:number)=>{
    const [x,z]=p[i%n],[a,b]=p[(i+n-1)%n],[c,d]=p[(i+1)%n]
    return s.at(x+offset*Math.sign(d-b),y,z-offset*Math.sign(c-a))
  }
  for(let i=0;i<n;i++){
    const j=i+1
    s.g.quad(at(i,.035,cap),at(i,-.213,cap),at(j,-.213,cap),at(j,.035,cap),'#e6cc99',ALUMINUM)
    s.g.quad(at(i,.035,cap-.103),at(i,.035,cap),at(j,.035,cap),at(j,.035,cap-.103),'#b58d57',ALUMINUM)
    s.g.quad(at(j,-.213,cap-.103),at(j,-.213,cap),at(i,-.213,cap),at(i,-.213,cap-.103),'#c5ac81',ALUMINUM)
    s.g.quad(at(j,-.183,25.65),at(j,-.183,cap-.103),at(i,-.183,cap-.103),at(i,-.183,25.65),'#e2d9c2',SANDED)
    s.g.quad(at(j,.035,cap-.103),at(j,-.213,cap-.103),at(i,-.213,cap-.103),at(i,.035,cap-.103),'#926e47')
  }
}

function screen(s:Section,detail:boolean){
  const screen:XY[]=[[-15.59,-9.083],[15.56,-9.083],[15.56,9.067],[-15.59,9.067]]
  s.edges(screen,(t,_i,len)=>{
    const bottom=26.22,n=Math.round(len/2.105)
    t.block(0,len,bottom,screenTop-.08,-.11,.016,'#ad8a70',LOUVER)
    t.block(0,len,screenTop-.08,screenTop,-.15,.039,'#d5cab2',ALUMINUM)
    if(detail)t.block(0,len,bottom,bottom+.058,-.155,.035,'#78604d')
    for(let j=0;j<n;j++){
      const x=(j+.5)*len/n
      t.box(x,27.407,-.134,.098,3.417,.161,'#baada1',ALUMINUM)
      if(!detail)continue
      t.pipe([x,screenTop-.367,-.16],[x,25.817,-2.116],.048,'#bdb6a3',5)
      t.box(x,26.008,-2.116,.229,.606,.262,'#96877c')
    }
  })
}

function equipment(s:Section,detail:boolean){
  const zinc='#c2b7a3',pale='#e1d6b9',rail='#a19d91',dark='#605954'
  s.block(-9.505,9.102,25.787,26.236,-5.739,5.802,'#ada396',SANDED)
  for(const [x,top] of [[-1.17,29.095],[5.407,28.956]]){
    s.block(x-1.79,x+1.79,26.218,26.572,-3.729,4.956,dark)
    s.block(x-1.971,x+1.971,26.539,top-.079,-3.907,5.06,zinc,LOUVER)
    s.block(x-2.012,x+2.012,top-.079,top,-3.951,5.098,pale,ALUMINUM)
    s.block(x-.715,x+.715,26.739,top-.163,-4.718,-3.876,'#b4b2a6',ALUMINUM)
    if(!detail)continue
    for(const u of [x-1.95,x,x+1.95])s.box(u,top+.016,.57,.053,.032,8.96,rail,ALUMINUM)
    for(const z of [-3.897,-1.725,.416,2.733,5.021])
      s.box(x,top+.026,z,3.978,.049,.045,'#c5bc9e',ALUMINUM)
    for(const k of [-1,1])s.box(x+2.104*k,top-.613,-.387,.345,.894,1.157,'#c0b9ac',ALUMINUM)
  }
  s.box(-7.234,26.736,1.915,2.634,1.084,2.102,'#918a75',LOUVER)
  s.box(-6.945,26.641,-2.44,2.317,.879,1.206,zinc)
  for(const [u,v,h] of [[-7.739,1.853,28.26],[-7.188,4.551,28.588],[-5.33,.386,28.157],
    [1.938,1.833,28.419],[7.29,-5.118,27.822],[-2.34,6.81,27.639],[2.342,6.618,27.581]]){
    s.post(u,26.008,v,.317,h-26.058,rail,8,.346,ALUMINUM)
    s.post(u,h-.097,v,.397,.132,zinc,8,.378,ALUMINUM)
    if(detail)s.post(u,h+.028,v,.327,.054,dark,10,.299)
  }
  if(!detail)return
  for(const x of [-8.868,-4.724,8.634]){
    s.box(x,26.743,.131,.167,.168,10.835,rail,ALUMINUM)
    for(const z of [-4.84,-1.42,1.66,4.743])s.box(x,26.46,z,.087,.516,.135,dark)
  }
  for(const z of [-5.291,5.395])s.box(-.031,26.614,z,17.837,.336,.348,zinc,ALUMINUM)
  for(const x of [-16.106,2.676]){
    s.box(x,26.216,9.893,1.494,.239,1.124,'#846959')
    s.box(x,26.377,9.893,1.237,.089,1.074,'#b8a693',ALUMINUM)
  }
  s.box(-36.22,26.061,.875,.736,.578,.688,'#dcd5c7')
  s.post(-35.916,26.323,.785,.111,.778,rail,8,.112,ALUMINUM)
  for(const [u,v] of [[-18.44,-13.53],[-17.34,-13.67],[38.752,1.843]])
    s.box(u,26.245,v,.64,.406,.562,'#e4d9c4',ALUMINUM)
}
export function mstbRoof(s:Section,detail:boolean){
  membrane(s)
  coping(s)
  mstbSolar(s,detail,mstbRoofHeight)
  screen(s,detail)
  equipment(s,detail)
}
