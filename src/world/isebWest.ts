import {type Section} from './construction'
import {ALUMINUM,COATED_GLASS,FORMED,GLASS,LIGHT,MEMBRANE,SANDSTONE,shade} from './mesh'
import type {Inscriptions} from './craft'
import {switchback,cableRail} from './metalwork'
import {fold,foldStart,foldDepth,lastFold,pitch,levels,stairFront,south,west,north,
  steel,light,cement,bone,slab,dark,glass,visor} from './isebPlan'

// West sun screens. The four fitted wall normals are 15° off the lab
// grid. Each sawtooth has a glazed return and a gently sloping parapet.
function screens(s:Section,text?:Inscriptions){
  const w=Math.hypot(pitch,foldDepth)
  const y=18.623,low=39.574,high=40.517
  for(let j=0;j<4;j++){
    const v=foldStart+j*pitch
    const f=s.turn(fold,v,Math.atan2(pitch,foldDepth))
    const {box,at,g}=f
    const top=(u:number)=>high+(low-high)*u/w
    // Two vertical pours, with a horizontal construction joint. The
    // narrow backing closes the joints without hiding the reveal.
    f.block(0,w,y,low,-.169,-.026,'#786c60')
    const split=j===3?.68:.238
    for(const [a,b] of [[0,w*split-.006],[w*split+.006,w]]){
      const c=shade(bone,a===0?.986:1.006)
      f.block(a,b,y,28.407,-.211,0,c,SANDSTONE)
      f.block(a,b,28.422,low,-.211,0,c,SANDSTONE)
    }
    const a=at(0,high,0),b=at(w,low,0),c=at(0,low,0)
    const aa=at(0,high,-.206),bb=at(w,low,-.206),cc=at(0,low,-.206)
    g.tri(a,c,b,bone,SANDSTONE)
    g.tri(aa,bb,cc,bone,SANDSTONE)
    g.quad(a,b,bb,aa,steel,ALUMINUM)
    g.quad(a,aa,cc,c,bone,SANDSTONE)
    const back=s.turn(fold,v,Math.PI)
    back.block(-.224,0,y,high,-.243,.039,bone,SANDSTONE)
    back.block(-3.57,-.224,y,low,-.296,-.163,glass,GLASS,3,5)
    if(!text)continue
    for(const level of levels.slice(1))back.box(-1.792,level,-.079,3.217,.142,.249,steel)
    for(let k=0;k<3;k++)back.box(-.335-k*.946,29.01,-.121,.069,20.601,.106,dark)
    for(const h of [.021,.939]){
      f.pipe([-.009,high+h,-.144],[w+.009,low+h,-.144],h<.2?.043:.028,h<.2?cement:steel,6)
    }
    for(let k=0;k<=4;k++){
      const u=k*w/4
      box(u,top(u)+.484,-.144,.031,.927,.046,steel)
    }
    if(j===3){
      const label=(x:number,name:string,height:number,ink:string)=>
        text.put(at(x,33.596,.044),f.grid.angle,name,10.861,height,ink,0,-Math.PI/2)
      label(w-1.056,'Interdisciplinary Science and Engineering',.542,'#34373b')
      label(w-.511,'SUSAN & HENRY SAMUELI',.744,'#282d32')
    }
  }
  s.block(fold+foldDepth-.089,west+.286,18.481,39.694,lastFold-.19,lastFold+.033,cement,FORMED)
  // A walkable recess below the suspended edge of the west wall.
  const wall=s.turn(west,foldStart,Math.PI/2)
  const span=lastFold-foldStart
  wall.block(0,span,18.296,18.629,-.16,2.834,cement,FORMED)
  wall.block(0,span,18.635,40.065,-.179,0,glass,GLASS,15,5)
  wall.lid(0,span,-.426,2.772,40.071,'#c2c2bd',MEMBRANE)
  if(!text)return
  for(let i=0;i<4;i++){
    const u=(i+.29)*pitch
    wall.box(u,16.298,2.584,.534,4.23,.514,cement,FORMED)
    wall.box(u,14.517,2.584,.562,.498,.554,'#969387')
    wall.box(u+1.687,18.273,1.277,1.663,.034,.081,light,LIGHT)
    for(let h=0;h<6;h++)wall.box(u+.161+h*.264,18.278,2.431,.086,.106,.581,steel,ALUMINUM)
  }
  wall.box(-2.029,26.917,-.116,4.49,25.39,.217,glass,GLASS,4,6)
  wall.box(-1.554,39.856,-.14,3.889,.639,.577,cement,FORMED)
}

export function westStair(s:Section,film?:Section,text?:Inscriptions){
  screens(s,text)
  const h=39.63,w=south-lastFold
  const face=s.turn(stairFront,lastFold,Math.PI/2)
  const end=s.turn(west,south)
  const depth=west-stairFront
  face.block(0,w,14.215,39.722,-depth-.084,-depth+.064,'#8f8274',FORMED)
  face.block(-.036,w+.106,h,40.04,-depth,.197,'#b8b4a6',FORMED)
  face.block(w-.316,w+.163,14.135,40.1,-.416,.177,cement,FORMED)
  face.box(.121,27.109,-.059,.251,25.54,.316,cement,FORMED)
  if(!film||!text){
    face.face(0,w-.313,20.681,h,.055,glass,GLASS,7,4)
    end.face(-depth,0,20.681,h,.046,glass,GLASS,2,5)
    return
  }
  const clear=film.turn(stairFront,lastFold,Math.PI/2)
  // The upper four flights have staggered blue screens with openings
  // at the landing and above each stringer. Lower flights stay open.
  switchback(face.turn(w/2,-depth*.5),w-.483,depth-.022,levels.slice(0,6),false,true)
  for(let j=0;j<6;j++){
    const y=levels[j]
    face.box(1.079,y+1.478,-depth+.109,1.267,2.969,.143,steel,ALUMINUM)
    face.box(1.079,y+1.464,-depth+.162,1.107,2.833,.118,visor)
    face.box(1.512,y+1.063,-depth+.237,.062,.284,.078,'#eeeeea')
    if(j>0)face.box(1.112,y-.237,-.984,.772,.065,.093,light,LIGHT)
  }
  for(const y of [slab,levels[1]]){
    for(let i=0;i<2;i++){
      const u=i===0?1.112:w-1.31,t=y+i*2.1335
      face.box(u,t-.112,-1.162,1.851,.266,depth-.127,cement,FORMED)
      for(let k=0;k<=12;k++)face.box(u+(k-6)*.137,t+.554,.075,.024,1.102,.023,steel)
      face.box(u,t+1.103,.075,1.747,.046,.043,steel,ALUMINUM)
    }
  }
  for(let i=0;i<7;i++){
    const span=w-.356
    const x=span*i/7,b=x+span/7
    const bottom=20.584+Math.max(0,Math.min(i-1,5))*.408
    for(let j=0;j<5;j++){
      const a=bottom+j*4.267
      if(a>=h-.19)continue
      const top=Math.min(h,a+(i===0||i===6?2.791:3.061))
      clear.face(x,b,a,top,.094,'#426e85',COATED_GLASS)
      face.box((x+b)*.5,a,.04,b-x,.085,.189,dark)
      face.box((x+b)*.5,top,.07,b-x,.074,.112,steel,ALUMINUM)
    }
    face.box(x,(h+bottom)*.5,.091,.056,h-bottom+.092,.106,steel,ALUMINUM)
    face.box(x,(h+bottom)*.5,.159,.023,h-bottom+.084,.038,dark)
  }
  const side=film.turn(west,south)
  for(let j=2;j<6;j++){
    const y=levels[j]
    side.face(-depth+.366,-.192,y,y+2.859,.018,'#407382',COATED_GLASS,2)
    end.box(-depth*.5,y-.115,0,depth,.23,.322,dark)
    end.box(-depth*.5,y+1.429,.053,.062,2.861,.116,steel)
    end.box(-depth*.5,y+2.899,.063,depth-.263,.091,.108,dark)
  }
  cableRail(face,.174,w-.253,40.048,-.261,.886)
  face.box(w-.881,15.04,-.056,.174,.987,.203,'#b3332d')
  for(let i=0;i<2;i++){
    const p=face.turn(.379+i*.21,.14)
    p.post(0,slab,0,.069,2.173,'#9e352b',7)
    for(const y of [slab+.194,16.381])p.post(0,y,0,.089,.112,dark,7)
  }
  // The offset from the north bar is nearly one glazing bay.
  s.box(west,29.35,(north+foldStart)/2,.18,21.72,foldStart-north,'#566c74',GLASS,2,5)
}
