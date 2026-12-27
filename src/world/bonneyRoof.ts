import type {Section} from './construction'
import {ALUMINUM,LOUVER,MEMBRANE,PERFORATED_STEEL,SANDED} from './mesh'
import {outlineAt,type XY} from './surveySites'
import {duct,exhaust,roofUnit} from './roofWorks'
import {fan} from './roofFan'
import {east,equipmentPad,flat,hallY,labNorth,labSouth,lobby,plantWest,recess,west} from './bonneyPlan'
import {slitDepth} from './bonneyWalls'

export const red='#b7756d'
const zinc='#c9c4b5',dark='#685e54'
function notch(v:number,width=2.53):XY[]{
  return [[east,v],[east-slitDepth,v],[east-slitDepth,v+width],[east,v+width]]
}
function skins(s:Section){
  const north:XY[]=[...labNorth,...notch(-26.49),...notch(-15.59),...notch(-4.54),
    [west,-2.01],[west,-15.52],[-16.49,-15.52]]
  const south:XY[]=[[west,26.65],[east,26.65],...notch(27.08),...notch(37.91,1.11),
    ...labSouth.slice(0,6),[-15.43,29.56],[-15.43+slitDepth,29.56],
    [-15.43+slitDepth,27.03],[-15.43,27.03],...labSouth.slice(6)]
  for(const p of [north,south])s.g.cap(outlineAt(s.grid,p),[],flat,red,MEMBRANE)

  // The two planes rise at 0.405 and fall at 0.409. There is a shallow
  // drainage crown between them, not a ridge along the length of the hall.
  const p=s.at
  const cuts=[-2.01,lobby.back,7.8,11.88,16.99,lobby.front,26.65]
  for(let i=1;i<cuts.length;i++){
    const a=cuts[i-1],b=cuts[i],x=a>=lobby.back&&b<=lobby.front?recess:east
    const y=hallY(a),h=hallY(b)
    s.g.quad(p(west,y,a),p(west,h,b),p(x,h,b),p(x,y,a),red,MEMBRANE)
    s.g.mapUV(west,a,west,b,x,b,x,a)
  }
}

// Service well below the west parapet. Only the tall casings and fan
// collars project above it. The tank to the north stands at ground level.
function plant(s:Section,near:boolean){
  const deck=7.355
  s.g.cap(outlineAt(s.grid,[...plantWest,[west,-15.52]]),[],deck,'#d9d2c4',MEMBRANE)
  for(let i=1;i<plantWest.length;i++){
    const [x,z]=plantWest[i],[a,b]=plantWest[i-1]
    const t=s.turn(a,b,Math.atan2(z-b,x-a))
    t.face(0,Math.hypot(z-b,x-a),deck,8.46,.22,'#bd9d7b',SANDED)
  }
  for(const [t,w] of [[s.turn(-16.49,-15.52),10.06],[s.turn(west,-15.52,Math.PI/2),5.76]] as const){
    t.block(0,w,deck,8.89,-.25,0,'#d2b18e',SANDED)
    t.box(w/2,8.89,-.1,w,.053,.27,zinc,ALUMINUM)
  }
  s.box(-9.22,8.25,-14.1,2.2,1.82,1.07,'#b6b3a9',ALUMINUM)
  s.box(-9.22,9.22,-14.1,2.29,.16,1.16,zinc)
  s.box(-13.59,8.02,-13.72,.95,1.34,2.95,'#99978b',ALUMINUM)
  s.post(-8.57,deck,-11.54,.79,1.23,'#b4afa5',16,.84,ALUMINUM)
  fan(s,-8.57,-11.54,8.629,.757,near)
  if(near){
    roofUnit(s,-14.83,-14.39,deck,1.55,1.03,1.48,1)
    roofUnit(s,-14.05,-11.46,deck,1.14,1.7,.68)
    duct(s,-13.65,-14.36,-10.95,-14.36,7.69,.71,.55)
    duct(s,-10.95,-14.32,-10.95,-11.22,7.72,.56,.49)
    for(const x of [-12.36,-10.86,-8.65])exhaust(s,x,x===-10.86?-11.62:-13.84,8.15,.172,1.29)
    for(const x of [-9.5,-8.93]){
      s.pipe([x,8.17,-13.75],[x,8.17,-11.63],.09,'#9b9389')
      s.pipe([x,8.17,-11.63],[x,7.51,-11.63],.09,'#9b9389')
    }
  }
  s.g.cap(outlineAt(s.grid,equipmentPad),[],4.075,'#b2a590',SANDED)
  s.post(-12.01,3.95,-49.91,.98,2.04,'#e1ded4',16,.98,ALUMINUM)
  s.post(-12.01,5.99,-49.91,1,.23,'#e9e3dc',16,.74,ALUMINUM)
  s.block(-12.64,-9.45,4.055,6.56,-48.78,-47.22,'#aaa79b',ALUMINUM)
  s.block(-12.68,-9.39,6.56,6.7,-48.84,-47.16,zinc)
  if(!near)return
  s.edges(equipmentPad,(t,i,w)=>{
    if(i===3)return
    t.face(0,w,4.09,6.16,0,'#938e82',PERFORATED_STEEL,Math.round(w),2)
    t.turn(w,-.024,Math.PI).face(0,w,4.09,6.16,0,'#867e70',PERFORATED_STEEL)
    for(const y of [4.15,6.17])t.box(w/2,y,0,w,.039,.052,dark)
    for(let j=0;j<Math.ceil(w/2.55);j++)t.post(w*j/Math.ceil(w/2.55),3.42,0,.042,2.83,dark,6)
  })
  s.face(-12.27,-9.74,4.54,6.14,-47.208,'#554e48',LOUVER,3,1)
  for(const z of [-48.72,-48,-47.3])s.pipe([-13.05,6.45,z],[-9.2,6.45,z],.048,dark)
}

export function labRoof(s:Section,near:boolean){
  skins(s)
  plant(s,near)
  // A 30.4 m linear strip on the north roof and a much shorter diagonal
  // run on the south wing. Both are nearly flush with the membrane.
  s.box(-8.87,8.571,-31.12,.86,.106,30.27,'#9c8f84',ALUMINUM)
  s.run(-13.69,20.4,-6.61,17.3,8.598,.58,.167,'#a79c92',ALUMINUM)
  s.post(-11.22,flat,-45.01,.405,.414,'#b8b1a3',12,.379,ALUMINUM)
  s.post(-11.22,8.934,-45.01,.457,.125,'#d6d2c8',12,.32,ALUMINUM)
  if(!near)return
  for(let i=0;i<30;i++){
    const z=-45.76+i*1.014
    s.lid(-9.19,-8.56,z-.344,z+.344,8.633,i%3===1?'#7e726b':'#706862',PERFORATED_STEEL)
    s.box(-8.87,8.639,z-.429,.823,.046,.058,zinc)
  }
  for(const v of [-25.62,-7.9,2.29,22.36,31.67]){
    const x=v<-10?-1.3:-.29
    s.post(x,hallY(v)-.064,v,.078,.228,dark,6)
  }
}
