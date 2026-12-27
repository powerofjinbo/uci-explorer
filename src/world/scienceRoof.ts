import { type Section } from './construction'
import { ALUMINUM, LOUVER, MEMBRANE, SANDSTONE, STANDING_SEAM, type XYZ } from './mesh'
import { outlineAt, type XY } from './surveySites'
import { duct, exhaust, roofUnit } from './roofWorks'
import { reference,ocular,arcPoints,angles,roof,cap,slate,zinc,cream,ink } from './sciencePlan'

// At every fold the mitres meet along a line running from the eave to
// the high edge. The circular portion follows y = 43.102 - 0.4852 r.
type Pair=[XY,XY]
const top=30.434,rim=28.716,upper=26.116,outer=29.734
function stations(detail:boolean):Pair[]{
  const segments=detail?72:33
  const p=Math.asin(16.191/outer),q=Math.asin(12.396/upper)
  const begin=arcPoints(outer,p,Math.PI-p,segments)
  const end=arcPoints(upper,q,Math.PI-q,segments)
  const a:Pair[]=[
    [[47.573,3.598],[43.968,3.598]],
    [[47.573,16.191],[43.968,12.396]],
    ...begin.map((pt,i):Pair=>[pt,end[i]]),
    [[-29.388,16.191],[-33.061,12.396]],
    [[-29.388,43.684],[-33.061,40.074]],
    [[-56.17,43.684],[-52.553,40.074]],
    [[-56.17,29.391],[-52.553,33.019]],
    [[-43.982,29.391],[-40.36,33.019]],
  ]
  const flipped=a.map(([[x,v],[u,z]]):Pair=>[[x,-v],[u,-z]]).reverse()
  return [...a,...flipped,
    [[29.747,-3.598],[26.13,-3.598]],[[29.747,3.598],[26.13,3.598]]]
}

function cornice(s:Section,detail:boolean) {
  const {g}=s
  const trace=stations(detail)
  function station([outer,inner]:Pair){
    const at=(p:XY,y:number):XYZ=>s.at(p[0],y,p[1])
    return [at(outer,rim),at(inner,top),at(outer,rim-.093),at(inner,top-.138),at(inner,roof-.034)]
  }
  const length=(p:XYZ,q:XYZ)=>Math.hypot(q[0]-p[0],q[2]-p[2])
  const mid=(p:XYZ,q:XYZ,t:number):XYZ=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t,p[2]+(q[2]-p[2])*t]
  let a=station(trace[trace.length-1]),offset=0
  for(const pair of trace){
    const b=station(pair)
    const w=.5*(length(a[0],b[0])+length(a[1],b[1]))
    g.quad(a[0],a[1],b[1],b[0],'#adb6b7',STANDING_SEAM)
    g.mapUV(offset,0,offset,4,offset+w,4,offset+w,0)
    offset+=w
    if(!detail){
      g.quad(a[2],b[2],b[3],a[3],slate)
      a=b
      continue
    }
    // Ridge flashing, the turned lip of the sheet, and the open
    // triangulated outriggers visible from the garden below.
    g.quad(a[2],a[0],b[0],b[2],zinc,ALUMINUM)
    g.quad(a[2],b[2],b[3],a[3],'#767d7d',ALUMINUM)
    g.quad(a[4],b[4],b[1],a[1],'#a2a49b',LOUVER)
    s.g.rod(a[1],b[1],.052,cap,6)
    const fold=(q:XYZ[])=>mid(q[1],q[0],-.076)
    const lipA=fold(a),lipB=fold(b)
    lipA[1]=top-.047
    lipB[1]=top-.047
    g.quad(a[1],lipA,lipB,b[1],cap,ALUMINUM)
    const foot=(v:XYZ):XYZ=>[v[0],v[1]-.167,v[2]]
    g.quad(lipA,foot(lipA),foot(lipB),lipB,zinc,ALUMINUM)
    const bevel=[a,b].map(x=>mid(x[2],x[3],.37))
    g.rod(bevel[0],bevel[1],.045,ink,5)
    const n=Math.max(1,Math.round(w/1.376))
    for(let j=0;j<n;j++){
      const v=mid(a[2],b[2],j/n),d=mid(a[3],b[3],j/n)
      const tie=mid(v,d,.62)
      tie[1]=28.175
      g.rod(v,tie,.04,slate,5)
      g.rod(mid(v,d,.503),tie,.043,'#7b807b',5)
      g.rod(mid(v,d,.248),mid(v,tie,.457),.038,'#73797a',5)
    }
    a=b
  }
}

function machineRoom(s:Section){
  const room='#b3b3a3'
  s.block(-31.589,-20.806,roof,32.417,-7.743,7.486,cream,SANDSTONE)
  s.lid(-31.567,-20.792,-7.732,7.48,32.465,room,MEMBRANE)
  s.curb(-31.612,-20.714,-7.779,7.523,32.381,32.795,room,'#dad5ca',.159)
  for(const [x,v,w,d,h] of [[-31.179,-.592,.987,4.312,3.271],[-26.289,-7.244,1.343,.998,3.312],[-27.553,6.978,1.486,1.014,3.537],[-22.116,6.649,1.421,1.167,2.057]]){
    const y=32.423+h
    s.box(x,y-h*.5,v,w,h,d,'#8b8980',LOUVER)
    s.box(x,y,v,w+.146,.112,d+.135,'#b9b8ac')
    s.box(x,y-.592,v,w+.067,.133,d+.058,slate)
  }
  for(const v of [-6.675,6.483]){
    s.box(-26.195,30.367,v,10.845,3.076,1.15,slate,LOUVER)
    s.box(-26.634,32.964,v*1.117,9.867,.066,.086,zinc)
  }
  // A rectangle of intake ductwork and a raised curb for the service hatch.
  s.curb(-26.786,-22.577,-3.323,.442,32.426,32.821,'#837f74')
  s.lid(-26.686,-22.69,-3.173,.265,32.488,slate)
  s.box(-24.716,32.592,-1.397,3.552,.148,2.941,'#9a9c92',LOUVER)
  for(let j=0;j<5;j++){
    const x=-31.16+j*2.381
    for(const v of [-7.749,7.486])s.box(x,30.423,v,.133,4.242,.197,cap)
  }
  // The rooftop plant stops short of both end bays.
  for(const [u,v,w,d,h] of [[-34.04,-13.666,1.86,7.941,3.137],[-32.543,-1.824,1.37,10.713,3.038],
    [-35.846,-3.417,1.43,7.158,2.922],[-35.65,3.328,1.728,2.119,2.586]]){
    roofUnit(s,u,v,28.294,w,d,h,d>3?3:1,'#aaa99e')
  }
  duct(s,-37.382,-17.651,-37.382,5.437,28.432,1.249,.911)
  for(const v of [-16.346,-11.631,-6.293,-1.127,3.465]){
    duct(s,-37.313,v,-31.575,v,28.457,1.076,.932)
  }
  for(const sign of [-1,1]){
    roofUnit(s,-45.156,sign*37.302,28.284,7.388,5.283,2.059,3,'#af9b89')
    duct(s,-41.626,sign*36.732,-34.267,sign*36.732,28.44,1.588,1.683)
    duct(s,-41.623,sign*38.926,-34.224,sign*38.926,28.431,1.624,1.786)
    duct(s,-34.837,sign*37.605,-34.837,sign*32.96,28.429,1.793,.803)
    for(let k=0;k<3;k++)exhaust(s,-38.434,sign*(13.214+k*2.042),28.235,.336,.935)
  }
}

// The south-west bank is nearer the courtyard. Twin runs of ducting
// turn from the north bank to the east wing, clear of the skylight.
function handlers(s:Section){
  for(let i=0;i<3;i++){
    const a=s.turn(0,0,angles[i])
    const x=i===1?18.741:20.564
    const w=i===1?7.056:7.21
    for(let k=0;k<6;k++){
      const v=k*1.364-3.228
      const h=30.477-.022*(k%3)
      a.box(x,roof+.201,v,w+.184,.375,1.364,'#918c81')
      a.box(x,(roof+h)/2,v,w,h-roof,1.341,'#aa9581',LOUVER)
      a.box(x,h-.063,v,w+.022,.126,1.367,k%2?'#a58e79':'#b19880',MEMBRANE)
      for(const u of [-.5,-.175,.174,.5])a.box(x+u*w,h+.008,v,.054,.058,1.347,'#ccc4b5')
      a.box(x,h+.014,v-.664,w,.058,.056,'#d1c7b3')
    }
    const tail=i===1?18.15:20.906
    duct(a,tail-1.49,4.05,tail-1.49,9.16,28.429,2.95,1.919,'#b5b2a8')
    duct(a,tail+1.471,4.05,tail+1.471,9.15,28.439,2.88,1.893,'#b5b2a8')
    a.box(x-w*.5-.496,29.041,.153,1.014,1.689,4.316,slate,LOUVER)
    for(let k=0;k<3;k++)a.box(x-w*.5-.469,29.903,-1.376+k*1.493,1.125,.093,1.456,cap)
  }
  const run=(x:number,z:number,u:number,v:number,width:number,h=30.35)=>
    duct(s,x,z,u,v,28.476,width,h-28.476,'#bcbab2')
  run(-10.831,-21.381,-3.859,-24.671,2.257)
  run(-7.71,-19.224,-3.984,-21.07,2.111)
  run(-4.66,-24.466,6.581,-24.466,2.128,30.399)
  run(-5.133,-21.896,5.667,-21.896,2.184)
  run(5.843,-24.902,20.184,-10.561,2.014,30.384)
  run(5.163,-22.699,18.956,-8.906,2.029)
  run(18.362,-10.597,27.212,-10.597,2.798,30.192)
  run(18.061,-9.167,27.104,-9.167,2.185)
  run(18.207,-5.677,18.207,-2.641,1.514)
  run(22.556,9.781,27.293,9.781,3.101,30.111)
  run(-17.814,9.238,-25.166,9.238,2.562,30.15)
  run(-18.046,11.324,-25.218,11.324,2.103,30.245)
  run(-1.181,18.243,.723,18.241,1.364,30.819)
}

export function scienceRoof(s:Section,detail:boolean) {
  s.g.cap(outlineAt(s.grid,reference),[outlineAt(s.grid,ocular)],roof,'#c1beb1',MEMBRANE)
  cornice(s,detail)
  if(!detail){
    s.block(-31.589,-20.806,roof,32.417,-7.743,7.486,cream)
    return
  }
  machineRoom(s)
  handlers(s)
  for(let i=0;i<2;i++){
    const d=i===0?1:-1
    s.curb(26.56,43.714,d*8.216-4.459,d*8.216+4.459,roof,28.443,zinc)
    for(let j=0;j<4;j++){
      const u=30.741+2.621*j
      s.lid(u-1.14,u+1.14,d*8.33-2.88,d*8.33+2.88,28.182,'#bfc0b8',MEMBRANE)
    }
  }
}
