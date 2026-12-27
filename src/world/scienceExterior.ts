import type {Section} from './construction'
import type {Inscriptions} from './craft'
import {
  ALUMINUM, GRANITE, GLASS, SANDSTONE, LIGHT, type Tint,
} from './mesh'
import {
  arcPoints, shoulder, shoulderX, corner, drum, nose, stack, spine, returnEnd, heel, span,
  join, porch, roof, soffit, slot, halfPi, stone, ivory, lime, plum, cream, slate, ink,
  heights, tile, rust,
} from './sciencePlan'
import {folds} from './scienceReading'

const reglet='#a29a8e',jamb='#aa9b83'
const basement=1.583, head=7.19
// An opening has four real reveals and a dark pane at the back. Splitting
// the finished surface here keeps the same cast shadow at grazing angles.
function eye(s:Section,x:number,w:number,y:number,h:number,v:number,c:Tint,d=.228,detail=true){
  const {g,at}=s, a=x-w/2,b=x+w/2,z=v-d,t=y+h
  if(!detail){
    s.face(a,b,y,t,v,ink)
    return
  }
  g.quad(at(a,y,v),at(a,y,z),at(a,t,z),at(a,t,v),c,SANDSTONE)
  g.quad(at(b,y,z),at(b,y,v),at(b,t,v),at(b,t,z),c,SANDSTONE)
  g.quad(at(a,t,z),at(b,t,z),at(b,t,v),at(a,t,v),c,SANDSTONE)
  s.lid(a,b,z,v,y,c,SANDSTONE)
  s.face(a,b,y,t,z,'#354652',GLASS)
  s.box(x,y+.016,(v+z)*.5,w+.014,.037,d+.045,'#706958',ALUMINUM)
}

function perforated(s:Section,w:number,n:number,y:number,detail:boolean,c:Tint=lime){
  const step=w/n
  const start=y>15?3:2
  const width=.395
  let bottom=y
  for(let k=start;k<6;k++){
    const sill=heights[k]+1.323,t=sill+.523
    s.face(0,w,bottom,sill,0,c,SANDSTONE)
    let x=0
    for(let j=0;j<n;j++){
      const m=(j+.5)*step
      s.face(x,m-width*.5,sill,t,0,c,SANDSTONE)
      eye(s,m,width,sill,t-sill,0,jamb,.264,detail)
      x=m+width*.5
    }
    s.face(x,w,sill,t,0,c,SANDSTONE)
    bottom=t
    if(detail){
      s.face(0,w,heights[k]-.009,heights[k]+.011,.004,reglet)
      if(n>1)for(let j=0;j<n;j+=2)s.face(j*step,j*step+.018,heights[k],heights[k+1],.003,'#b5aa9a')
    }
  }
  s.face(0,w,bottom,roof,0,c,SANDSTONE)
}

function panel(s:Section,w:number,detail:boolean,ports:number,plinth=true){
  const c=plinth?stone:ivory
  s.face(0,w,basement,join,0,c,SANDSTONE)
  if(detail){
    s.face(0,w,basement,4.162,.016,plinth?rust:jamb,GRANITE)
    for(const y of [7.87,11.571,12.346])s.face(0,w,y-.011,y+.009,.006,plinth?'#935d49':reglet)
  }
  if(ports)perforated(s,w,ports,join,detail)
  else s.face(0,w,join,roof,0,lime,SANDSTONE)
}

// The long west wing is tangent to neither side of the rotunda. Separate
// straight necks span the gap at the north and south shoulders.
function outside(s:Section,f?:Section){
  const detail=!!f
  for(const side of [1,-1]){
    const a=side===1?0:Math.PI
    const pts=arcPoints(drum,a+corner,a+Math.PI-corner,20)
    for(let i=0;i<pts.length-1;i++){
      const [x,z]=pts[i+1],[u,v]=pts[i]
      const w=Math.hypot(u-x,v-z)
      // Split each bay on either side of its punched window to keep the
      // measured curve, including the shoulder-to-wing junctions.
      const q=s.turn(x,z,Math.atan2(v-z,u-x))
      panel(q,w,detail,1)
      if(detail&&i%2===1)q.face(0,.015,join,roof,.003,reglet)
    }
    const near=(a:number,b:number,z:number)=>s.turn(side===1?a:b,side*z,side===1?0:Math.PI)
    panel(near(shoulderX,nose,shoulder),nose-shoulderX,detail,8)
    panel(near(stack,-shoulderX,shoulder),-shoulderX-stack,detail,3)
    panel(near(returnEnd,stack,span),stack-returnEnd,detail,7)
    const east=s.turn(stack,side===1?span:-shoulder,-halfPi)
    panel(east,span-shoulder,detail,9)
    const door=s.turn(returnEnd,side>0?heel:-span,halfPi)
    panel(door,span-heel,detail,0)
    const end=s.turn(side===1?spine:returnEnd,side*heel,side===1?Math.PI:0)
    const endFilm=f?.turn(side===1?spine:returnEnd,side*heel,side===1?Math.PI:0)
    const w=spine-returnEnd
    end.face(0,w,basement,join,0,stone,SANDSTONE)
    folds(end.turn(w*.5),endFilm?.turn(w*.5),w*.5)
    const west=s.turn(spine,side===1?10.061:-heel,halfPi)
    panel(west,heel-10.061,detail,7)
    const inset=s.turn(spine,side===1?0:-10.061,halfPi)
    inset.face(0,10.061,head,join,0,stone,SANDSTONE)
    inset.face(side>0?4.235:0,side>0?10.061:5.826,join,roof,0,lime,SANDSTONE)
    for(const h of [7.949,11.57,12.36])inset.face(0,10.061,h,h+.019,.005,plum)
    if(detail){
      const q=s.turn(spine-.001,side*15.455,halfPi)
      q.box(0,5.168,.048,3.613,3.103,.172,plum,GRANITE)
      q.ribbon(-1.653,1.653,3.782,6.591,.135,4,'#344d52',ink,.055,5.918)
      q.box(0,6.751,.784,3.677,.118,1.611,cream)
    }
  }
  folds(s.turn(spine,0,halfPi),f?.turn(spine,0,halfPi),4.235)
}

// Upper reading rooms span the slots. Each thin bar is recessed under
// its own lintel behind the outer face of the two projecting stacks.
function bridge(s:Section,text?:Inscriptions){
  const x=27.59, w=slot, a=s.turn(x,0,-halfPi)
  a.block(-w,w,head,12.931,-1.06,0,stone,SANDSTONE)
  a.face(-w,-.296,12.931,13.535,0,stone,SANDSTONE)
  a.face(.296,w,12.931,13.535,0,stone,SANDSTONE)
  a.face(-w,w,13.535,join,0,stone,SANDSTONE)
  eye(a,0,.592,12.931,.604,0,rust,.398)
  for(let k=3;k<6;k++){
    const y=heights[k],h=heights[k+1]
    const sill=y+.144,top=h-1.016
    a.block(-w,w,top,h,-2.172,.018,ivory,SANDSTONE)
    a.block(-w,w,y-.019,sill,-1.829,.014,k===3?plum:cream,SANDSTONE)
    for(const side of [-1,1])a.box(side*(w-.186),.5*(sill+top),-.963,.382,top-sill,1.944,ivory,SANDSTONE)
    a.ribbon(-w+.372,w-.372,sill,top,-1.784,6,'#3a535d',slate,.079,top-.672)
    for(const v of [-1,1])a.box(v*2.614,(sill+top)*.5,-1.572,.135,top-sill,.402,ink,ALUMINUM)
    if(text){
      for(const u of [-3.174,0,3.174])a.box(u,(sill+top)*.5,-.194,.057,top-sill,.054,ink)
      for(const j of [.107,.332,.541,.74,.912])a.box(0,sill+j,-.194,6.411,.022,.028,slate)
      a.box(0,sill+1.016,-.181,6.427,.065,.061,slate)
      for(const u of [-2.182,2.182])a.box(u,top-.018,-.876,.191,.043,.217,'#f7ead8',LIGHT)
    }
  }
  text?.put(a.at(0,7.749,.027),a.grid.angle,'SCIENCE LIBRARY',4.104,.42,'#342e30')
  for(const side of [-1,1]){
    const sideWall=s.turn(side===1?nose:x,side*w,side===1?Math.PI:0)
    const length=nose-x
    sideWall.face(0,length,soffit,join,0,stone,SANDSTONE)
    sideWall.face(0,length,join,roof,0,lime,SANDSTONE)
    sideWall.box(length*.5,join-.194,.049,length,.478,.233,plum,GRANITE)
    sideWall.box(length*.5,join+.075,.04,length,.062,.307,'#9d6757',GRANITE)
    if(text){
      const row=13.007
      for(let j=0;j<10;j++){
        const k=(j+.5)*length/10
        sideWall.face(k-.178,k+.178,row,row+.469,.021,'#443735',GLASS)
        sideWall.box(k,row+.003,.047,.372,.056,.142,plum)
      }
      for(const h of [12.282,20.254,24.131])sideWall.face(0,length,h,h+.016,.005,h>16?reglet:plum)
    }
    // The heads are separate from the square buttresses below.
    const face=s.turn(nose,side*(shoulder+slot)*.5,-halfPi)
    const h=(shoulder-slot)*.5
    face.face(-h,h,soffit,join,0,stone,SANDSTONE)
    face.face(-h,h,soffit,soffit+.075,.015,'#b7795f',SANDSTONE)
    face.face(-h,h,12.356,12.377,.008,plum)
    if(text){
      face.box(0,11.575,.012,2*h,.078,.052,'#be876b')
      for(let j=1;j<4;j++)face.face(-h+h*j/2,-h+h*j/2+.013,soffit,join,.006,'#b37b61')
    }
  }
}

function aisle(s:Section,side:number,detail:boolean){
  const board='#c3ab94'
  const ceiling='#d7d0bd'
  const start=26.943
  const z=side*(shoulder+porch)/2
  const end=s.turn(nose,z,-halfPi),width=shoulder-porch
  end.face(-width*.5,width*.5,basement,soffit,0,stone,SANDSTONE)
  end.face(-width*.5,width*.5,4.792,4.821,.013,'#af6952',SANDSTONE)
  s.turn(start,z,halfPi).face(-width*.5,width*.5,basement,soffit,0,stone,SANDSTONE)
  const mid=s.turn(side===1?nose:start,side*porch,side===1?Math.PI:0)
  const len=nose-start
  mid.box(.5*len,5.421,.132,len,5.6,.272,ivory,SANDSTONE)
  mid.box(.5*len,3.613,.158,len,1.694,.285,plum,GRANITE)
  mid.box(.5*len,8.263,.233,len,.526,.466,board,SANDSTONE)
  mid.ribbon(0,len,8.488,soffit,.273,15,'#405456',ink,.054,9.278)
  mid.box(.5*len,11.443,.289,len,.232,.685,cream,SANDSTONE)
  for(let j=0;j<=15;j++){
    const x=len*j/15
    mid.box(x,9.801,.549,.185,3.562,.455,ivory,SANDSTONE)
    if(detail)mid.box(x,8.134,.662,.239,.428,.676,cream)
  }
  const offset=side*(porch+slot)*.5
  s.box((nose+start)*.5,soffit+.16,offset,nose-start,.32,porch-slot,ceiling,SANDSTONE)
  for(let i=0;i<5;i++){
    const x=45.133-i*3.659,v=side*3.986
    s.post(x,3.101,v,.401,soffit-3.101,ivory,detail?20:9,.401,SANDSTONE)
    if(!detail)continue
    s.post(x,11.412,v,.414,.172,lime,20,.414,SANDSTONE)
    const lamp=x-1.724
    s.box(lamp,soffit-.041,offset,.251,.073,.251,slate)
    s.box(lamp,soffit-.084,offset,.172,.038,.172,'#ffebc6',LIGHT)
    s.box(x-.217,soffit-.007,offset,.017,.018,porch-slot,reglet)
  }
  const q=s.turn(start,offset,-halfPi)
  q.block(-2.886,2.886,basement,soffit,-3.122,0,stone,SANDSTONE)
  q.ribbon(-2.122,2.122,3.592,6.932,.048,4,'#455757',ink,.063,6.072)
  q.box(0,7.177,.201,4.711,.386,.631,ivory)
}

function passage(s:Section,detail:boolean){
  const east=27.551, court=Math.sqrt(14.454**2-3.302**2)
  for(const sign of [1,-1]){
    const a=sign===1?court:spine
    const b=sign===1?east:-court
    s.block(a,b,head,head+.412,-3.715,3.715,tile,SANDSTONE)
    const count=sign>0?4:8
    for(const side of [-1,1]){
      const q=s.turn(side>0?b:a,3.302*side,side>0?Math.PI:0)
      const w=b-a
      q.block(sign<0&&side<0?.932:0,sign<0&&side>0?w-.932:w,2.168,head+.479,-.431,0,ivory,SANDSTONE)
      q.face(sign<0&&side<0?.932:0,sign<0&&side>0?w-.932:w,2.622,4.411,.01,plum,GRANITE)
      if(sign===1){
        q.block(side>0?0:5.317,side>0?w-5.317:w,head,soffit,-1.127,-.037,stone,SANDSTONE)
      }else{
        s.box(spine+.822,5.436,side*6.687,.158,3.811,6.731,ivory,SANDSTONE)
        s.box(spine+.485,5.167,side*10.061,1.121,4.242,.271,stone,SANDSTONE)
        s.post(spine+.309,3.1,side*3.978,.361,head-3.1,lime,14,.361,SANDSTONE)
        s.box(spine+.517,head+.087,side*6.551,1.171,.207,7.031,tile)
      }
    }
    if(detail)for(let i=0;i<count;i++){
      const x=a+(i+.5)*(b-a)/count
      s.box(x,head-.028,0,.584,.073,.824,ink)
      s.box(x,head-.062,0,.493,.032,.701,'#ffedcc',LIGHT)
      for(const side of [-1,1]){
        s.box(x,head-.026,side*2.653,.059,.067,1.289,'#afa696')
        s.box(x,5.551,side*3.288,.026,3.381,.036,reglet)
      }
    }
  }
}

export function scienceExterior(s:Section,text?:Inscriptions,film?:Section){
  outside(s,film)
  bridge(s,text)
  passage(s,!!text)
  for(const sign of [-1,1]){
    const v=sign*(shoulder+slot)*.5
    folds(s.turn(nose,v,-halfPi),film?.turn(nose,v,-halfPi),(shoulder-slot)*.5)
    aisle(s,sign,!!text)
  }
}
