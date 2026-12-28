import type {Section} from './construction'
import {ALUMINUM,FORMED,GLASS,LIGHT,MEMBRANE,SANDSTONE,shade} from './mesh'
import type {Inscriptions} from './craft'
import {cableRail} from './metalwork'
import {fold,foldStart,foldDepth,lastFold,pitch,levels,stairFront,south,west,north,
  steel,light,cement,bone,slab,dark,glass,visor} from './isebPlan'
import {staircase} from './isebFlights'
import {samueli} from './isebLetters'

// The four fitted face normals are 15° off the lab grid. A return
// light and a triangular soffit fill each fold of the west screen.
function screens(s:Section,text?:Inscriptions){
  const w=Math.hypot(pitch,foldDepth)
  const y=18.623,low=40.11,high=40.517
  for(let j=0;j<4;j++){
    const v=foldStart+j*pitch
    const f=s.turn(fold,v,Math.atan2(pitch,foldDepth))
    const {box,at,g}=f
    const top=(u:number)=>high+(low-high)*u/w
    const seam=(u:number)=>28.476-.241*u/w
    // Two recessed vertical control joints and a raking horizontal
    // joint, at the same positions across all four precast panels.
    f.block(0,w,y,low,-.196,-.025,'#847568')
    for(const [a,b] of [[0,w*.214-.008],[w*.214+.008,w*.642-.008],[w*.642+.008,w]]){
      const c=shade(bone,a===0?.985:b===w?.996:1.008)
      for(const upper of [false,true]){
        const bottom=(x:number)=>upper?seam(x)+.009:y
        const head=(x:number)=>upper?top(x):seam(x)-.009
        const p=at(a,bottom(a),0),q=at(b,bottom(b),0),r=at(b,head(b),0),t=at(a,head(a),0)
        const pp=at(a,bottom(a),-.209),qq=at(b,bottom(b),-.209)
        const rr=at(b,head(b),-.209),tt=at(a,head(a),-.209)
        g.quad(p,q,r,t,c,SANDSTONE)
        g.quad(pp,p,t,tt,c,SANDSTONE)
        g.quad(qq,rr,r,q,c,SANDSTONE)
        g.quad(pp,tt,rr,qq,c,SANDSTONE)
        g.quad(t,r,rr,tt,upper?steel:c,upper?ALUMINUM:SANDSTONE)
        g.quad(p,pp,qq,q,c,SANDSTONE)
      }
    }
    const back=s.turn(fold,v,Math.PI)
    back.block(-.22,0,y,high,-.217,.026,bone,SANDSTONE)
    back.block(-3.982,-.22,y,low,-.277,-.153,glass,GLASS,3,5)
    const end=fold+foldDepth
    for(const h of [y,40.068]){
      const a=s.at(fold,h,v),b=s.at(end,h,v+pitch),c=s.at(end,h,v)
      if(h===y)g.tri(a,c,b,cement,FORMED)
      else g.tri(a,b,c,'#c2c2bd',MEMBRANE)
    }
    if(!text)continue
    for(const level of levels.slice(1))back.box(-1.966,level,-.127,3.568,.142,.201,steel)
    for(let k=0;k<4;k++)back.box(-.335-k*.946,29.192,-.12,.069,20.963,.126,dark)
    for(const h of [.021,.454]){
      f.pipe([.141,top(.141)+h,-.315],[w,low+h,-.315],h<.2?.037:.026,h<.2?cement:steel,6)
    }
    for(let k=0;k<=2;k++){
      const u=.141+k*(w-.141)/2
      box(u,top(u)+.211,-.315,.032,.503,.044,steel)
    }
    if(j===3)samueli(f,text,w-.896,33.702,10.766,true)
  }
  s.block(fold+foldDepth-.089,west+.286,18.481,39.694,lastFold-.19,lastFold+.033,cement,FORMED)
  // The suspended edge, four square piers and corner return also
  // support the folding panels at the coarse level of detail.
  const wall=s.turn(west,foldStart,Math.PI/2)
  const span=lastFold-foldStart
  wall.block(0,span,18.381,18.629,-.16,2.648,cement,FORMED)
  wall.block(0,span,18.635,40.065,-.179,0,glass,GLASS,15,5)
  wall.lid(0,span,-.426,2.65,40.071,'#c2c2bd',MEMBRANE)
  for(let i=0;i<4;i++){
    const u=(i+.29)*pitch
    wall.box(u,16.298,2.354,.534,4.238,.514,cement,FORMED)
    if(!text)continue
    wall.box(u,14.517,2.354,.562,.498,.554,'#969387')
    wall.box(u+1.687,18.361,1.277,1.663,.046,.081,light,LIGHT)
    for(let h=0;h<6;h++)wall.box(u+.161+h*.264,18.352,2.231,.086,.092,.581,steel,ALUMINUM)
  }
  wall.block(north-foldStart,0,18.639,39.856,-.179,0,glass,GLASS,2,5)
  wall.box((north-foldStart)/2,39.856,-.14,foldStart-north,.639,.577,cement,FORMED)
}

export function westStair(s:Section,film?:Section,text?:Inscriptions){
  screens(s,text)
  const w=south-lastFold,span=w-.588
  const face=s.turn(stairFront,lastFold,Math.PI/2)
  const depth=west-stairFront
  face.block(0,w,14.215,39.722,-depth-.084,-depth+.064,'#8f8274',FORMED)
  face.block(span+.089,w+.063,14.135,40.063,-.416,.177,cement,FORMED)
  face.box(.079,27.109,-.121,.166,25.54,.206,cement,FORMED)
  staircase(face,film?.turn(stairFront,lastFold,Math.PI/2),span,depth-.061,false)
  if(!film)return
  for(const y of levels.slice(0,6)){
    face.box(.823,y+1.478,-depth+.109,1.267,2.969,.143,steel,ALUMINUM)
    face.box(.823,y+1.464,-depth+.162,1.107,2.833,.118,visor)
    face.box(1.251,y+1.063,-depth+.237,.062,.284,.078,'#eeeeea')
  }
  cableRail(face,.174,w-.253,40.066,-.261,.468)
  face.box(w-.881,15.04,-.056,.174,.987,.203,'#b3332d')
  for(let i=0;i<2;i++){
    const p=face.turn(.379+i*.21,.14)
    p.post(0,slab,0,.069,2.173,'#9e352b',7)
    for(const y of [slab+.194,16.381])p.post(0,y,0,.089,.112,dark,7)
  }
}
