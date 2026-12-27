import {duct,roofUnit} from './roofWorks'
import type {Section} from './construction'
import {ALUMINUM,CONCRETE,FORMED,LOUVER,MEMBRANE,SOLAR, type XYZ} from './mesh'
import {outlineAt} from './surveySites'
import {parapet,high,ink,steel,silver,wall,ash} from './pavilionPlan'

// Standing seams and shallow drainage falls lead to four roof drains.
// The raised solar array is on its own bearing, square to the angled wall.
function photovoltaic(s:Section){
  const a=s.turn(9.716,-9.063,-.47516)
  const columns=[4,5,6,7,8,8,9,9,10,10,11,11,12,12]
  const w=1.971,dy=1.434
  for(let i=0;i<columns.length;i++){
    for(let k=i===10?6:0;k<columns[i];k++){
      const x=i*w,z=k*dy,h=17.039
      // A galvanized frame and separate cells, with the low edge
      // open above the membrane and the raised edge on a pair of feet.
      const {at,g}=a
      const p=(u:number,t:number,l=0):XYZ=>at(x+u,h+.247*(1-t)+l,z+t*1.049)
      g.quad(p(0,0),p(0,1),p(w-.025,1),p(w-.025,0),silver,ALUMINUM)
      g.quad(p(.034,.036,.015),p(.034,.966,.015),p(w-.062,.966,.015),p(w-.062,.036,.015),ink,SOLAR)
      g.quad(p(0,0,-.044),p(w-.025,0,-.044),p(w-.025,1,-.044),p(0,1,-.044),steel,ALUMINUM)
      g.quad(p(w-.025,0,-.044),p(w-.025,0),p(0,0),p(0,0,-.044),steel,ALUMINUM)
      for(const u of [.194,w-.203]){
        a.box(x+u,16.913,z+.487,.066,.083,1.217,steel,ALUMINUM)
        a.box(x+u,17.046,z+.185,.073,.334,.079,silver,ALUMINUM)
        a.box(x+u,16.85,z+.654,.191,.149,.552,ink)
      }
    }
  }
}
function equipment(s:Section){
  const cover='#aaa999'
  s.block(-15.835,-3.314,16.641,20.491,-9.053,-3.431,'#bbb7a7',LOUVER)
  s.lid(-15.938,-3.21,-9.109,-3.359,20.549,'#c6c7be',MEMBRANE)
  for(let j=0;j<=8;j++){
    const u=-15.839+j*1.567
    s.box(u,20.565,-6.231,.052,.048,5.772,silver,ALUMINUM)
    for(const v of [-9.039,-3.449])s.box(u,18.736,v,.108,3.592,.1,steel)
  }
  s.box(-9.552,20.578,-6.244,12.793,.076,.164,'#a0a091')
  s.box(-8.498,16.99,-18.962,11.613,.696,3.86,steel)
  s.box(-8.498,18.348,-18.962,11.389,2.188,3.637,'#b4ae98',LOUVER)
  for(let i=0;i<6;i++){
    const x=-13.242+i*1.892
    s.box(x,19.439,-18.962,1.883,.103,3.659,cover,MEMBRANE)
    s.box(x,18.386,-17.131,.093,2.23,.102,silver)
    s.box(x,19.496,-18.962,.052,.051,3.748,silver)
  }
  roofUnit(s,8.331,-10.971,16.868,2.997,1.914,1.938,2,steel)
  const piping=(x:number,z:number,u:number,v:number,width:number,h:number)=>
    duct(s,x,z,u,v,17.161,width,h-17.161,'#bab8ac')
  piping(-12.036,-12.912,-8.301,-12.912,1.645,19.391)
  piping(-8.696,-13.031,-4.085,-8.486,1.543,19.41)
  piping(-2.86,-19.052,1.687,-19.052,1.687,19.173)
  piping(1.583,-19.052,1.583,-13.845,1.729,19.192)
  piping(-2.77,-14.249,1.829,-14.249,.919,18.383)
  piping(-13.344,-17.515,-13.344,-8.303,.523,18.188)
  for(const x of [-15.906,-3.181]){
    s.box(x,17.064,-6.129,.188,.389,5.869,'#8a9394')
  }
  for(const [u,v] of [[-27.035,-22.692],[-12.032,1.223],[12.688,-1.512],[3.226,1.788]]){
    s.post(u,16.829,v,.117,.547,steel,9)
    s.post(u,17.365,v,.192,.073,ink,9)
  }
}

export function pavilionRoof(s:Section,detail:boolean){
  const p=outlineAt(s.grid,parapet)
  s.g.cap(p,[],high,'#c9c9bd',MEMBRANE)
  s.edges(parapet,(q,_i,w)=>{
    q.face(0,w,16.347,16.974,0,wall,FORMED)
    q.face(0,w,16.345,16.461,.015,'#d4d2c7')
    q.box(w*.5,16.973,-.085,w+.025,.061,.239,silver,ALUMINUM)
    if(!detail)return
    const a=q.at
    q.g.quad(a(0,16.349,0),a(0,16.349,-1.677),a(w,16.349,-1.677),a(w,16.349,0),ash,CONCRETE)
    for(let i=1;i<w/3.048;i++){
      q.box(i*3.048,16.672,-.012,.022,.475,.035,steel)
    }
  })
  if(detail){
    photovoltaic(s)
    equipment(s)
  }else{
    s.block(-15.835,-3.314,high,20.512,-9.053,-3.431,wall)
    s.block(-14.102,-2.875,high,19.453,-20.781,-17.184,ash)
    s.box(24.693,17.161,-10,23.42,.218,11.366,steel,SOLAR,11,8,-.475)
  }
}
