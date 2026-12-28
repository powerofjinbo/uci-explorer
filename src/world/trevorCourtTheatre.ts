import type {Section} from './construction'
import {ALUMINUM,CONCRETE,EXPOSED,LIGHT,MEMBRANE,PERFORATED_STEEL,SANDED,shade,type XYZ} from './mesh'
import {floorY} from './trevorTheatrePlan'
import {type Flight,mix} from './trevorCourtPlan'
import {alleyWells,equipment} from './trevorCourtEast'
import {gateFlights} from './trevorCourtLane'
import {southRuns,westRun} from './trevorCourtSouth'
import {cap} from './trevorCourtPaving'
import {theatreField} from './trevorCourtSite'

const steel='#707879',base='#b8ad9e',blue='#475967',silver='#a8acaa'
const grade=(x:number,z:number)=>theatreField.level(x,z)!

// A short horizontal return keeps each pipe on its landing and out of
// the way of the next flight. Posts are founded on individual nosings.
function rail(s:Section,f:Flight,z:number,double=true){
  const {start:a,end:b,n,top,bottom}=f
  const step=(top-bottom)/n
  const r=.024
  for(const h of double?[.94,.525]:[.915]){
    const ra=h<.8?.017:r
    s.pipe([a-.275,bottom+h,z],[a,bottom+h,z],ra,steel,7)
    s.pipe([a,bottom+h,z],[b,top+h,z],ra,steel,7)
    s.pipe([b,top+h,z],[b+.276,top+h,z],ra,steel,7)
  }
  for(const x of [a-.275,b+.276]){
    const y=x<a?bottom:top
    s.pipe([x,y-.045,z],[x,y+(double?.94:.915),z],r,steel,7)
    s.post(x,y,z,.057,.041,steel,8)
  }
  const intervals=Math.ceil((b-a+.55)/1.69)
  for(let i=1;i<intervals;i++){
    const j=Math.floor((n-1)*i/intervals)
    const x=mix(a,b,(j+.5)/(n-1)),y=bottom+step*(j+1)
    const railY=mix(bottom,top,(x-a)/(b-a))+(double?.94:.915)
    s.pipe([x,y-.09,z],[x,railY,z],r,steel,7)
    s.post(x,y,z,.057,.041,steel,8)
  }
}
function retaining(s:Section){
  const [long,short]=gateFlights
  for(const v of [long.near+.085,long.far-.085])rail(s,long,v,false)
  rail(s,short,short.near+.093,false)
  for(const run of southRuns)for(const v of [run.near+.085,run.far-.085])rail(s,run,v)
  rail(s,westRun,westRun.near+.08,false)
  for(const [a,b,z] of [[-9.62,-7.16,34.798],[5.117,6.083,-15.005]]){
    const y=grade((a+b)/2,z)+.004
    s.lid(a,b,z-.083,z+.083,y,'#444747')
    const n=Math.round((b-a)/.083)
    for(let i=0;i<n;i++){
      const x=mix(a,b,(i+.5)/n)
      s.box(x,y+.006,z,.037,.012,.169,'#777775',ALUMINUM)
    }
  }
  const ledge=(a:XYZ,b:XYZ,w=.172,h=.284)=>cap(s,a,b,w,h,'#c7bba9')
  // Concrete parapet on the upper side of the planted island and the
  // lower retaining wall at the walk past the scene shop.
  ledge([-7.792,-2.84,-23.471],[-7.792,-2.628,-15.678],.212,.625)
  ledge([-7.792,-2.84,-23.471],[2.693,-2.866,-23.471],.21,1.19)
  ledge([-7.794,-2.627,-15.675],[-2.84,-2.64,-15.675],.213,.58)
  ledge([-2.84,-2.64,-15.675],[1.729,-1.113,-15.675],.213,.57)
  ledge([1.829,-1.109,-15.6],[1.829,-1.143,-21.595],.162,.74)
  ledge([1.799,-1.134,-21.64],[4.522,-1.139,-21.64],.168,.74)
  for(const [a,b,z] of [[-19.64,-10.33,-20.359],[-15.924,-10.33,-16.777]])
    ledge([a,-3.395,z],[b,-3.385,z],.152)
  ledge([-10.362,-3.388,-20.375],[-10.362,-3.387,-16.772],.163,.652)
  ledge([10.55,-.399,-17.36],[21.335,-.444,-17.36],.139,.24)
  ledge([22.965,-.444,-17.36],[26.925,-.457,-17.36],.139,.24)
  for(const u of [21.34,22.97])ledge([u,-.444,-17.36],[u,-.472,-19.12],.129,.174)
  ledge([21.335,-.472,-19.12],[22.971,-.472,-19.12],.13,.18)
  for(const [u,v] of alleyWells){
    for(let i=0;i<4;i++){
      const a=Math.PI/4+i*Math.PI/2,b=a+Math.PI/2
      const at=(t:number):XYZ=>{
        const x=u+1.087*Math.cos(t),z=v+1.087*Math.sin(t)
        return [x,grade(x,z)+.038,z]
      }
      ledge(at(a),at(b),.125,.186)
    }
  }
  ledge([10.55,-.399,-17.36],[10.55,-.396,-14.219],.139,.24)
  // South face, a low wall with a descending handrail beside the
  // landing under the outer glass frame.
  const x=-6.998
  ledge([x,-3.708,27.315],[x,-4.974,31.10],.198,.57)
  for(const k of [.912,.481])s.pipe([x,-3.708+k,27.315],[x,-4.974+k,31.1],.028,blue,7)
  for(let i=0;i<=3;i++){
    const v=mix(27.315,31.1,i/3),y=mix(-3.708,-4.974,i/3)
    s.pipe([x,y,v],[x,y+.92,v],.027,blue,7)
  }
}

function portico(s:Section){
  // Long inset beside the auditorium, visible through the theatre frame.
  const y=floorY+.008
  for(const x of [3.326,7.812])s.lid(x,x+.426,14.612,23.234,y,'#9f927e',EXPOSED)
  for(const v of [14.612,22.796])s.lid(3.752,7.812,v,v+.438,y,'#9f927e',EXPOSED)
  s.lid(3.752,7.812,15.05,22.796,y,'#c7bcad',EXPOSED)
  for(const z of [17.592,20.202])s.lid(3.752,7.812,z-.008,z+.008,y+.004,'#887d70')
  // Backless stone bench with two inset feet. The grille stays visible
  // beyond the bench from either end of the portico.
  const x=5.196,z=16.926
  for(const u of [x-.955,x+.955]){
    s.box(u,y+.168,z,.221,.339,.412,'#a59781',SANDED)
    s.box(u,y+.044,z,.286,.085,.479,'#817968',SANDED)
  }
  s.box(x,y+.365,z,2.763,.133,.578,'#c7bba4',SANDED)
  s.box(x,y+.441,z,2.737,.023,.551,'#d0c5ad',SANDED)
  // Threshold mats remain clear of the display case and screen legs.
  for(const [n,d] of [[-7.401,-5.851],[-5.747,-4.203]]){
    s.lid(2.154,3.046,n,d,y,'#57554f')
    for(let i=0;i<9;i++)s.lid(2.18+i*.096,2.192+i*.096,n+.027,d-.027,y+.004,'#78746d')
  }
}

const plaster='#c8b99e',aluminium='#a4a092'
function louvre(s:Section,x:number,v:number,w:number,y:number,h:number){
  s.face(x,x+w,y,y+h,v,'#444842',PERFORATED_STEEL)
  for(const u of [x,x+w])s.box(u,y+h*.5,v+.03,.058,h+.075,.118,aluminium,ALUMINUM)
  const n=Math.round(h/.147)
  for(let j=0;j<=n;j++)s.box(x+w*.5,y+j*h/n,v+.049,w,.038,.089,'#8b8b7d',ALUMINUM)
}

// Freestanding plant rooms abut the north end of the low wing. Three
// distinct roofs and a lower connecting strip resolve the bright and
// brick-coloured rectangles on both aerials.
function serviceRoom(s:Section){
  const a=equipment
  const shell=(x:number,b:number,v:number,d:number,y:number,col:string,roof:string)=>{
    s.block(x,b,-1.34,y-.193,v,d,col,SANDED)
    s.block(x-.038,b+.038,y-.214,y-.024,v-.038,d+.038,'#a69982',SANDED)
    s.lid(x,b,v,d,y,roof,MEMBRANE)
    s.curb(x-.048,b+.048,v-.048,d+.048,y-.09,y+.079,'#b6ab98','#c4bda9',.107)
  }
  shell(a.w,a.e,a.n,a.s,6.106,plaster,'#b7afa3')
  shell(a.red,a.corner,a.end,a.front,6.103,'#ac9177','#a76e53')
  shell(a.e,a.red,-38.51,a.s,3.138,'#b3a487','#96958c')
  shell(a.red,a.corner,a.front,a.s,3.137,'#b3a487','#96958c')
  // The small north tower projects above the surrounding parapets.
  shell(32.301,35.132,a.cap,-38.498,7.466,'#ae9d84','#999082')
  shell(a.e,32.301,a.cap,-38.508,6.085,plaster,'#c0b7a6')
  shell(35.132,a.corner,a.cap,-38.502,5.972,'#948b7a','#c3b8a8')
  s.block(32.65,a.corner,2.91,3.148,-38.508,a.end,'#a09583',SANDED)
  s.block(32.66,35.16,3.101,5.86,-38.508,a.end,'#9f8d73',SANDED)
  louvre(s.turn(a.w,a.n,Math.PI/2),.597,.024,2.218,1.642,2.502)
  louvre(s.turn(a.corner,a.front,-Math.PI/2),.533,.03,2.864,.054,4.836)
  const gate=s.turn(a.w,-32.319,Math.PI/2)
  gate.face(-2.216,0,-.519,1.755,.021,'#746f61',SANDED)
  for(let j=0;j<2;j++){
    const x=-2.189+j*1.086
    gate.face(x,x+1.064,-.505,1.714,.046,'#979388',ALUMINUM)
    gate.box(j?-.91:-1.252,.512,.088,.044,.217,.068,'#5c5c54',ALUMINUM)
  }
  gate.box(-1.092,2.11,.094,.612,.125,.174,'#c4c4bd',ALUMINUM)
  gate.box(-1.092,2.041,.098,.566,.028,.156,'#ffeabd',LIGHT)
  for(const x of [23.415,30.831]){
    s.post(x,-.573,-38.916,.075,6.705,'#918b80',9)
    for(const h of [1.38,3.87,5.69])s.post(x,h,-38.916,.099,.064,aluminium,8)
  }
  s.block(26.422,27.58,6.104,6.334,-38.1,-36.53,'#9e8e75',CONCRETE)
  s.block(26.379,27.625,6.334,6.385,-38.151,-36.488,'#a8785a',MEMBRANE)
  s.block(26.439,27.374,6.1,6.38,-35.583,-34.822,shade(base,.9),ALUMINUM)
  s.post(26.93,6.38,-35.191,.213,.151,silver,12)
  s.post(26.93,6.531,-35.191,.132,.009,'#51514a',12)
}
export function theatreFittings(s:Section){
  portico(s)
  serviceRoom(s)
  retaining(s)
}
