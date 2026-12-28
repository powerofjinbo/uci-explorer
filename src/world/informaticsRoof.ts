import type {Section} from './construction'
import {ALUMINUM,MEMBRANE,SANDED,type XYZ} from './mesh'
import {duct,exhaust,roofUnit} from './roofWorks'
import {corner,court,outside,palette,roof,shell,wells,type Rectangle} from './informaticsPlan'

// Each side of a hip is one plane. This also handles an inward fall at
// the open court and the little vertical return into each equipment well.
function hip(s:Section,a:Rectangle,y:number,b:Rectangle,h:number,tint:string,finish=MEMBRANE){
  const path=([l,r,v,d]:Rectangle,k:number):XYZ[]=>[
    s.at(l,k,v),s.at(l,k,d),s.at(r,k,d),s.at(r,k,v),
  ]
  const p=path(a,y),q=path(b,h)
  for(let i=0;i<4;i++){
    const j=(i+1)%4
    s.g.quad(p[i],p[j],q[j],q[i],tint,finish)
  }
}

function service(s:Section,idx:number,detail:boolean){
  const [a,b,v,d]=wells[idx]
  const {outer,inner,high,low}=roof
  const left=idx?inner[1]:outer[0],right=idx?outer[1]:inner[0]
  for(const [x,z,c,e] of [[left,right,outer[2],v],[left,right,d,outer[3]],[left,a,v,d],[b,right,v,d]])
    s.lid(x,z,c,e,high,'#d6cbb6',MEMBRANE)
  s.lid(a,b,v,d,low,'#71695f',MEMBRANE)
  // The vertical lining faces the inside of the well, down to its floor.
  hip(s,wells[idx],high,wells[idx],low,'#998f80',SANDED)
  if(!detail){
    if(idx===0)s.block(-17.073,-15.217,low,21.007,.056,1.191,'#a39d8f')
    else{
      s.block(15.265,16.493,low,21.389,-8.161,-6.686,'#aca592')
      s.block(15.312,17.386,low,21.225,-6.686,-5.475,'#b5ad98')
      s.block(15.416,16.453,low,20.597,-3.798,-2.968,'#b7afa4')
    }
    return
  }
  const cap:Rectangle=[a-.128,b+.128,v-.128,d+.128]
  hip(s,cap,high+.004,wells[idx],high+.041,'#ebe1ce',ALUMINUM)
  hip(s,wells[idx],high+.041,wells[idx],high,'#aca291',ALUMINUM)
  for(const [edge,shift] of [[a,1],[b,-1]]){
    s.box(edge+.074*shift,low+.086,(d+v)/2,.154,.172,d-v,'#847a69',ALUMINUM)
    s.box(edge+.01*shift,high-.128,(d+v)/2,.026,.042,d-v,'#6f6556')
  }
  // The shorter slot contains a single group just south of the axis.
  // The two conspicuous clusters in the other slot are near its north end.
  if(idx===0){
    roofUnit(s,-16.217,.655,low,1.198,1.112,1.123,1,'#b4aa95')
    duct(s,-17.50,.737,-16.61,.737,low+.552,.642,.561)
    duct(s,-15.634,.61,-15.16,.61,low+.585,.593,.473)
    s.box(-16.227,low+.144,3.84,1.536,.287,1.147,'#776e60',MEMBRANE)
  }else{
    roofUnit(s,15.817,-7.456,low,1.393,1.584,1.477,1,'#adaa9e')
    roofUnit(s,15.967,-6.055,low,1.585,1.155,1.33,1)
    duct(s,16.51,-6.297,17.556,-6.297,low+.657,.933,.717)
    duct(s,16.928,-6.66,16.928,-5.432,low+.649,.781,.657)
    roofUnit(s,15.945,-3.388,low,1.048,.828,.717,0)
    exhaust(s,16.199,-1.378,low,.25,1.086)
    exhaust(s,15.357,1.011,low,.205,1.449)
    s.box(16.401,low+.073,3.865,1.33,.146,1.061,'#8a8275',MEMBRANE)
  }
}

// The outsides of the four blades form re-entrant corners. Their vertical
// reveals finish in triangular returns at the top and bottom folds.
function eave(s:Section,long:boolean,detail:boolean){
  const {at:p,g}=s
  const w=long?corner.u:corner.v,d=long?outside.v:outside.u
  const inner=long?corner.v:corner.u,{cap,eave}=shell
  const tip=cap+.076
  g.quad(p(w,cap,d),p(w,tip,d),p(-w,tip,d),p(-w,cap,d),palette.limestone,SANDED)
  g.quad(p(-w,tip,d),p(w,tip,d),p(w,eave,inner),p(-w,eave,inner),palette.cream,SANDED)
  for(const k of [-1,1]){
    const a=p(k*w,cap,inner),b=p(k*w,tip,d),c=p(k*w,eave,inner),front=p(k*w,cap,d)
    if(k<0){
      g.tri(a,front,b,palette.cream,SANDED)
      g.tri(a,b,c,palette.cream,SANDED)
    }else{
      g.tri(a,b,front,palette.cream,SANDED)
      g.tri(a,c,b,palette.cream,SANDED)
    }
  }
  if(!detail)return
  s.box(0,eave-.021,inner+.015,2*w+.021,.096,.066,'#b9ae9b',ALUMINUM)
  s.box(0,eave+.026,inner-.01,2*w+.019,.021,.052,'#f2ebdb',ALUMINUM)
  const n=long?15:12
  for(let j=1-n;j<n;j++){
    const x=(w-.092)*j/n
    const edge=(du:number,t:number)=>p(x+du,tip+t*(eave-tip)+.003,d+t*(inner-d)+.002)
    g.quad(edge(-.008,0),edge(.008,0),edge(.008,1),edge(-.008,1),'#b7ac9b')
  }
}

export function informaticsRoof(s:Section,detail:boolean){
  const {outer,inner,high,throat,throatY}=roof
  const boundary:Rectangle=[-corner.u,corner.u,-corner.v,corner.v]
  const opening:Rectangle=[-court.u,court.u,-court.v,court.v]
  const shoulder:Rectangle=[-corner.u+.174,corner.u-.174,-corner.v+.174,corner.v-.174]
  hip(s,boundary,shell.eave,shoulder,21.136,'#c8bca8',ALUMINUM)
  hip(s,shoulder,21.136,outer,high,'#dbcdae')
  hip(s,inner,high,throat,throatY,'#dbceb2')
  hip(s,throat,throatY,opening,shell.cap,'#ddd4c3',SANDED)
  for(let i=0;i<4;i++)eave(s.turn(0,0,i*Math.PI/2),i%2===0,detail)
  for(let i=0;i<wells.length;i++)service(s,i,detail)
  if(!detail)return
  const [a,b,v,d]=throat
  const lip:Rectangle=[a-.081,b+.081,v-.081,d+.081]
  const drip:Rectangle=[a+.066,b-.066,v+.066,d-.066]
  hip(s,lip,throatY+.037,drip,throatY+.037,'#f1ead9',ALUMINUM)
  hip(s,lip,throatY+.008,lip,throatY+.037,'#b9ae9b',ALUMINUM)
  hip(s,drip,throatY+.037,drip,throatY-.079,'#c9bda6',ALUMINUM)
  for(const z of [v,d]){
    s.box((a+b)/2,throatY-.016,z,b-a,.092,.061,'#c9bda6',ALUMINUM)
  }
  for(const u of [a,b])s.box(u,throatY-.016,(v+d)/2,.061,.092,d-v,'#c9bda6',ALUMINUM)
  // Short round flashings beside both ridges, seen in the nadir image.
  for(const sign of [-1,1]){
    for(const z of [-8.864,-3.5,1.736,6.914]){
      s.post(sign*18.838,21.821,z,.126,.077,'#958875',8)
      s.post(sign*18.838,21.877,z,.064,.165,'#b7ad99',8)
    }
    for(const u of [-13.789,-7.824,-2.57,2.579,7.82,13.777])
      s.post(u,21.868,sign*13.824-.071,.086,.187,'#aaa08e',8)
  }
}
