import type {Section} from './construction'
import {ALUMINUM,ASPHALT,CONCRETE,EXPOSED,LIGHT,MOWN,MULCH,SANDED,type XYZ} from './mesh'
import {studioGrade} from './trevorCourtSite'
import {cap,paving,stripe} from './trevorCourtPaving'
import {dock723,house723,mesaV,planterRing,rightEdge} from './trevorCourtStudio'
import {laneLimit,stairPoints} from './trevorCourtMesa'
import {atU,mix} from './trevorCourtPlan'
import type {Finish} from './studentGradeField'

const surface:Record<Finish,[string,number]>={
  walk:['#cfc3b0',CONCRETE],earth:['#715439',MULCH],stall:['#555656',ASPHALT],
  step:['#bab0a2',SANDED],red:['#936856',EXPOSED],road:['#809158',MOWN],
  curb:['#c3b9ac',SANDED],gutter:['#a59d8e',EXPOSED],stone:['#c6baa6',EXPOSED],
}
const ground=(u:number,v:number)=>studioGrade.level(u,v)!
const steel='#9a9993'
export const armFoot=[-14.98,10.44] as const
export const armHead:XYZ=[-15.45,6.03,13.53]

// The curved arm reads particularly clearly in the university street
// photograph. The aerial shows the rectangular head above the curb.
function arm(s:Section){
  const [u,v]=armFoot,y=ground(u,v),[a,h,b]=armHead,k=5.31
  s.post(u,y-.21,v,.208,.28,'#aeaa9e',11,.193,SANDED)
  s.post(u,y+.067,v,.139,.267,steel,10,.113,ALUMINUM)
  s.post(u,y+.324,v,.11,k-y-.324,'#999994',10,.073,ALUMINUM)
  s.post(u,k-.118,v,.091,.169,'#81817c',10,.093,ALUMINUM)
  const bend=(t:number):XYZ=>[mix(u,a,t),mix(k,h,1-(1-t)**2),mix(v,b,t)]
  for(let i=0;i<8;i++)s.pipe(bend(i/8),bend((i+1)/8),.043,steel,7)
  const lamp=s.turn(a,b,Math.atan2(u-a,b-v))
  lamp.box(0,h+.03,0,.39,.135,.724,'#7a7d7a',ALUMINUM)
  lamp.box(0,h+.11,0,.32,.07,.594,steel,ALUMINUM)
  lamp.box(0,h-.05,.023,.308,.055,.56,'#fff0c0',LIGHT)
  s.box(u-.006,-.64,v+.12,.473,.578,.035,'#a6aa9e',ALUMINUM)
  s.box(u-.006,-.64,v+.142,.414,.51,.015,'#7e8c85',ALUMINUM)
}

function fittings(s:Section){
  // Service standpipes and their bands at the left edge of the apron.
  for(const [u,v,d] of [[-26.15,2.73,.19],[-30.49,3.49,.114],[-28.84,3.76,.105]]){
    const y=ground(u,v),h=y+d*6.25
    const paint='#416257',stripe='#bc3e3a'
    s.post(u,y-.197,v,d*1.97,.314,'#a99f8c',10,d*1.91,SANDED)
    s.post(u,y+.115,v,d,h-y-.14,paint,10,d*.93,ALUMINUM)
    for(const z of [h-3.9*d,h-1.4*d,h-.21*d])s.post(u,z,v,d*1.104,d*.25,'#314e47',9,d*1.104,ALUMINUM)
    s.post(u,h-.12*d,v,d*.94,d*.66,paint,9,d*.48,ALUMINUM)
    for(const k of [-1,1]){
      s.pipe([u,h-1.87*d,v],[u+k*d*1.48,h-1.87*d,v],d*.53,paint,8)
      s.pipe([u+k*d*1.43,h-1.87*d,v],[u+k*d*1.86,h-1.87*d,v],d*.72,stripe,8)
    }
    s.box(u,h-2.39*d,v+d,d*1.64,d,.025,stripe)
    s.box(u,h-2.4*d,v+d+.015,d*1.25,d*.23,.01,'#efe6d4')
  }
  // Bollards in front of the long concrete planter.
  for(const x of [15.45,16.29]){
    const z=atU(planterRing[4],planterRing[3],x)+.638,y=ground(x,z)
    s.post(x,y-.135,z,.071,.892,'#dfb543',8,.07)
    s.post(x,y+.619,z,.072,.058,'#eee4c6',8)
  }
  const u=24.26,z=-2.071,y=ground(u,z)
  s.post(u,y-.048,z,.399,.059,'#8e8779',18,.393)
  s.post(u,y+.011,z,.342,.01,'#5a5750',16,.342,ALUMINUM)
  for(let i=-3;i<=3;i++){
    const x=u+i*.069,l=Math.sqrt(.093-(i*.069)**2)
    s.lid(x-.008,x+.008,z-l,z+l,y+.022,'#716c63')
  }
}

function loading(s:Section){
  const {w}=house723
  const drain=-.48
  stripe(s,studioGrade,[dock723.w+.105,drain],[w-.146,drain],.182,'#383938',.01)
  for(let i=0;i<60;i++){
    const u=dock723.w+.15+i*.108
    s.lid(u-.017,u+.017,drain-.084,drain+.084,ground(u,drain)+.016,'#625f57')
  }
  // Relieved edge of the concrete loading platform and the small
  // yellow field at the driveway return.
  cap(s,[-27.29,-3.687,-1.711],[-25.07,-3.541,-1.711],.122,.152,'#b6aa95')
  const base=(a:number,b:number):XYZ=>{
    const u=-15.945+a*Math.cos(.245)-b*Math.sin(.245)
    const v=11.892+a*Math.sin(.245)+b*Math.cos(.245)
    return [u,ground(u,v)+.008,v]
  }
  for(let j=-4;j<=4;j++){
    cap(s,base(-.53,.091*j),base(.53,.091*j),.091,0,'#d8aa4c',SANDED)
    for(let i=-5;i<=5;i++)s.post(...base(.09*i,.091*j),.023,.008,'#e7bf68',5,.018)
  }
}

function cuts(s:Section){
  const saw=(x:number,z:number,u:number,v:number)=>stripe(s,studioGrade,[x,z],[u,v],.014,'#978d7e',.005)
  for(const z of [-5.842,-3.61,-1.38,.85])saw(17.82,z,29.27,z)
  for(const x of [20.92,23.68,26.44])saw(x,-7.723,x,.827)
  for(const x of [12.315,15.37,17.909])saw(x,-.785,x,1.49)
  for(const z of stairPoints){
    const a=laneLimit+.048,b=rightEdge(z)-.102
    stripe(s,studioGrade,[a,z-.084],[b,z-.084],.046,'#e8decb',.007)
    saw(a,z-.15,b,z-.15)
  }
  saw(25.54,2.53,25.54,2.764)
  for(const z of [3,5,7,9,11,13])saw(21.54,z,23.65,z)
  const [x,z]=planterRing[1]
  cap(s,[x-.05,-3.625,4.41],[x-.05,-3.647,9.34],.115,.185)
  cap(s,[x-.05,-3.647,9.34],[x-.05,-3.656,z],.115,.205)
  for(const u of [-13.02,-9.98,-6.96,-3.94,-.92,2.1,5.12,8.14,11.16,14.18,17.2,20.22,23.24,
    26.26,29.28,32.3,35.32,38.34,41.36]){
    const z=mesaV(u)
    saw(u,z-.025,u+.24,z-1.384)
  }
}

export function studioPaving(s:Section){
  paving(s,studioGrade,(_x,_z,finish)=>surface[finish])
  arm(s)
  fittings(s)
  loading(s)
  cuts(s)
}
