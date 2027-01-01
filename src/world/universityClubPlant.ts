import type {Section} from './construction'
import {ALUMINUM, LOUVER, MEMBRANE, SANDED} from './mesh'
import {bronze,ivory,memorial,nameWall,service,steel,trim} from './universityClubPlan'
import {membrane, type RoofGrid} from './roofSurface'

// Spot heights in millimetres. The kitchen drains towards the middle of
// the north wall. The service addition steps down at its east seam.
const flat:RoofGrid={
  x:[-9.78,-5,1,6,9.66,12,16,20,22,24.41],
  z:[-9.68,-6.5,-3,-.44,1.75,3.94,5.83,8.2],
  mm:[
    [17290,17290,17310,17300,17280,17265,17210,17285,17290,17290],
    [17280,17280,17300,17310,17280,17260,17210,17290,17300,17300],
    [17285,17285,17300,17300,17270,17250,17230,17260,17250,17260],
    [17300,17280,17310,17300,17305,17260,17250,17250,17250,17255],
    [17250,17260,17280,17280,17250,17300,17280,17260,17260,17270],
    [17244,17240,17250,17260,17270,17290,17290,17290,17300,17290],
    [17260,17230,17230,17260,17320,17310,17350,17360,17340,17250],
    [17310,17220,17240,17270,17320,17340,17350,17335,17330,17290],
  ],
}
const loading:RoofGrid={
  x:[20.6,22.9,24.41,26,28.9],z:[3.94,5.63,8.16,10.7,13,15.5,17.68],
  mm:[
    [17295,17300,17290,17210,17230],[17360,17330,17250,17210,17200],
    [17340,17330,17290,17220,17190],[17300,17290,17270,17220,17200],
    [17300,17290,17250,17210,17190],[17325,17290,17250,17200,17190],
    [17370,17314,17280,17250,17240],
  ],
}
const paper='#dccfbb',casing='#c5c2b7',rim='#ebe5d5'

// Two staggered rows of low translucent curbs and the three longer lights
// in the service addition are visible in both the 2024 and 2026 flights.
function roofLight(s:Section,x:number,z:number,y:number,w:number,d:number,detail:boolean){
  const {g,at:p}=s.turn(x,z)
  const a=w/2,b=d/2
  s.box(x,y-.157,z,w,.31,d,'#a4a196',ALUMINUM)
  s.box(x,y-.022,z,w+.051,.068,d+.05,rim,ALUMINUM)
  const h=y+.017,t=h+.147,c='#dadfd9'
  g.quad(p(-a,h,b),p(a,h,b),p(a-.16,t,b-.16),p(-a+.16,t,b-.16),c,ALUMINUM)
  g.quad(p(a,h,b),p(a,h,-b),p(a-.16,t,-b+.16),p(a-.16,t,b-.16),c,ALUMINUM)
  g.quad(p(a,h,-b),p(-a,h,-b),p(-a+.16,t,-b+.16),p(a-.16,t,-b+.16),c,ALUMINUM)
  g.quad(p(-a,h,-b),p(-a,h,b),p(-a+.16,t,b-.16),p(-a+.16,t,-b+.16),c,ALUMINUM)
  s.lid(x-a+.16,x+a-.16,z-b+.16,z+b-.16,t,'#e3e8e7',ALUMINUM)
  if(detail)for(const l of [-1,1])s.box(x+l*a,h,z,.037,.048,d,casing,ALUMINUM)
}

function equipment(s:Section,detail:boolean){
  const coat='#bcb9a9'
  // The tiled north slope stops short of the recessed mechanical equipment.
  for(const k of [-1,1]){
    const a=s.turn(13.307+k*3.442,3.818,k*Math.PI/2)
    a.g.tri(a.at(0,17.365,0),a.at(k*3.623,17.365,0),a.at(k*3.623,19.057,0),steel)
    a.g.tri(a.at(0,17.365,0),a.at(k*3.623,19.057,0),a.at(k*3.623,17.365,0),steel)
    s.pipe([13.307+k*3.442,17.391,3.818],[13.307+k*3.442,19.073,7.441],.052,bronze,4)
  }
  s.block(9.86,16.76,17.316,19.078,7.38,7.443,bronze,ALUMINUM)
  s.block(9.82,16.79,19.034,19.1,7.355,7.483,rim,ALUMINUM)
  for(const [x,z,w,d,h] of [[12.814,5.551,2.04,1.977,19.064],[15.303,5.58,1.60,1.784,19.053],
    [10.709,6.114,.804,1.537,18.532],[15.054,3.982,2.653,1.155,18.135]]){
    s.box(x,17.393,z,w-.122,.25,d-.08,steel)
    s.box(x,(17.463+h)/2,z,w,h-17.463,d,coat,LOUVER)
    s.box(x,h-.006,z,w+.068,.072,d+.075,casing,ALUMINUM)
    if(!detail)continue
    for(const sign of [-1,1]){
      s.box(x+sign*(w*.5-.039),.5*(h+17.465),z,.079,h-17.449,d+.021,'#99998c',ALUMINUM)
      s.box(x,h+.029,z+sign*.23*d,w,.021,.029,'#a8a69c',ALUMINUM)
    }
  }
  s.block(9.733,16.85,17.338,18.018,1.367,1.496,ivory,SANDED)
  s.block(16.73,16.877,17.29,18.017,1.365,3.841,ivory,SANDED)
  for(const [x,z] of [[13.707,1.85],[15.087,1.872],[16.019,2.69]]){
    s.post(x,17.278,z,.324,.637,coat,detail?10:6,.384,ALUMINUM)
    s.post(x,17.911,z,.426,.108,casing,detail?10:6,.426,ALUMINUM)
    if(detail)s.post(x,18.017,z,.277,.024,bronze,12)
  }
  s.block(14.22,16.737,17.326,18.943,6.391,7.37,casing,LOUVER)
  s.block(11.168,11.978,17.342,18.52,5.618,6.752,casing,ALUMINUM)
  s.block(10.218,12.493,17.32,17.915,2.122,2.896,coat,ALUMINUM)
  s.block(11.659,12.493,17.352,17.914,2.893,4.744,coat,ALUMINUM)
}

export function clubPlant(s:Section,detail:boolean){
  membrane(s,flat,[[-9.78,-5.287],[-8.714,-5.287],[-8.714,-.826],[9.162,-.826],
    [9.162,-9.68],[24.41,-9.68],[24.41,3.94],[20.6,3.94],[20.6,7.53],
    [5.932,7.53],[5.932,8.2],[-9.78,8.2]],paper)
  membrane(s,loading,[[20.6,3.94],[28.9,3.94],[28.9,17.68],[20.6,17.68]],paper)
  s.block(memorial.left+.021,-15.54,17.273,17.381,7.049,memorial.face-.021,paper,MEMBRANE)
  const cap=(a:number,b:number,c:number,d:number,y:number)=>{
    s.block(a,b,y-.14,y,c,d,trim,ALUMINUM)
  }
  cap(memorial.left-.034,-15.62,memorial.face-.22,memorial.face+.041,17.486)
  cap(memorial.left-.034,memorial.left+.161,7.19,memorial.face-.22,17.486)
  cap(nameWall.left,6.15,nameWall.face-.191,nameWall.face+.049,17.487)
  cap(9.47,24.446,service.back-.083,service.back+.157,17.434)
  cap(service.east-.144,service.east+.113,service.back+.157,4.077,17.448)
  cap(24.434,28.922,3.871,4.086,17.368)
  cap(28.677,28.922,4.086,17.424,17.342)
  cap(20.623,28.922,17.424,17.69,17.403)
  for(const x of [-8.493,-5.306,-2.165])roofLight(s,x,5.302,17.423,1.31,1.33,detail)
  for(const x of [.471,5.036,9.58])roofLight(s,x,-.061,17.47,1.374,1.26,detail)
  for(const z of [8.086,10.751,14.147])roofLight(s,26.133,z,17.273,1.945,.609,detail)
  // Broad pale chimney on the bistro's west pitch.
  s.block(-29.277,-28.053,16.99,20.414,-.79,2.922,ivory,SANDED)
  s.block(-29.339,-28.013,20.381,20.471,-.839,2.965,rim,ALUMINUM)
  if(detail){
    for(const z of [-.246,.469])s.post(-28.625,20.471,z,.123,.032,steel,8)
    for(const z of [4.536,6.677])s.post(21.913,17.344,z,.091,.47,casing,6)
  }
  equipment(s,detail)
}
