import type {Section} from './construction'
import type {Inscriptions} from './craft'
import {ALUMINUM,ASPHALT,CONCRETE,FORMED,GLASS,SANDED} from './mesh'
import {bronze,cast,navy,peach,rail,sand,white} from './scpsFrame'
import {
  cornice,east,eastApron,flutes,forecourt,kiosk,landing,levels,lift,lipBack,lipCount,lipDepth,
  lipEnd,lipHeight,lipSide,paving,pavingV,south,stairFront,stepEnds,stepsEast,stepsWest,
} from './scpsPlan'

const tawny='#c6aa97',asphalt='#777674',yellow='#d8a742',blue='#224d8b'
const ground=levels[1]

// The sidewalk rises towards the theatre. Three steps wrap the elevator
// jamb, then two additional treads start along the outward curve.
function entranceSteps(s:Section){
  const g=s.g,p=s.at
  for(let i=1;i<stepEnds.length;i++){
    const a=stepEnds[i-1],b=stepEnds[i],u=(a+b)/2
    const c=lipBack(a),d=lipBack(b),back=u<lift[1]?lift[3]:stairFront
    const side=lipSide(u),n=lipCount(u)
    let y=lipHeight(side)
    g.quad(p(a,y,back),p(a,y,c),p(b,y,d),p(b,y,back),tawny,CONCRETE)
    if(side>0){
      const v=d+(side-1)*lipDepth
      g.quad(p(b,y,back),p(b,y,v),p(b,y-.137,v),p(b,y-.137,back),cast)
      s.face(a,b,ground-.22,y,back,cast)
    }
    for(let k=0;k<n;k++){
      const q=c+k*lipDepth,r=d+k*lipDepth,t=lipHeight(Math.max(side,k+1))
      if(t>y)g.quad(p(a,t,q),p(b,t,r),p(b,y,r),p(a,y,q),cast)
      g.quad(p(a,t,q),p(a,t,q+lipDepth),p(b,t,r+lipDepth),p(b,t,r),tawny,CONCRETE)
      if(t>y)g.quad(p(a,t+.005,q),p(a,t+.005,q+.031),p(b,t+.005,r+.031),p(b,t+.005,r),'#927767')
      if((a===30.26||a===33.53)&&k===n-1)
        g.quad(p(a,t,q),p(a,t-.294,q),p(a,t-.294,q+lipDepth),p(a,t,q+lipDepth),cast)
      y=t
    }
    const l=c+n*lipDepth,r=d+n*lipDepth
    g.quad(p(a,y-.619,l),p(b,y-.619,r),p(b,y,r),p(a,y,l),cast)
  }
  s.block(36.26,37.03,-5.851,-4.286,38.73,40.69,cast,FORMED)
  s.block(36.21,37.08,-4.287,-4.222,38.68,40.74,white)
  for(const u of [31.63,35.39]){
    const v=lipBack(u)-.153,d=lipEnd(u)+.117,h=lipHeight(lipCount(u))
    for(const [z,y] of [[v,ground],[d,h]])s.pipe([u,y-.098,z],[u,y+.902,z],.038,rail)
    for(const a of [.467,.902])s.pipe([u,ground+a,v],[u,h+a,d],.035,rail)
  }
  const v=lift[3]+.119
  s.pipe([28.013,-4.317,v],[29.24,-4.796,v],.039,rail)
  for(const [u,y] of [[28.013,-4.317],[29.24,-4.796]])s.pipe([u,y,v-.14],[u,y,v],.039,rail)
}

function court(s:Section,near:boolean){
  const g=s.g,p=s.at
  for(let j=1;j<paving.length;j++){
    const a=paving[j-1],b=paving[j],road=j===2||j===3
    const pos=(u:number,v:number)=>p(u,forecourt(u,v,true),v)
    const rows=[south,29.41,30.88,32.35,33.82,35.29,36.74,pavingV]
    for(let r=1;r<rows.length;r++){
      const c=rows[r-1],d=rows[r]
      g.quad(pos(a,c),pos(a,d),pos(b,d),pos(b,c),road?asphalt:tawny,road?ASPHALT:CONCRETE)
    }
    g.quad(pos(a,pavingV),p(a,-6.331,pavingV),p(b,-6.331,pavingV),pos(b,pavingV),cast)
  }
  s.lid(stepsWest,lift[1],south,lift[2],ground,tawny,CONCRETE)
  s.lid(landing,38.32,south,stairFront,ground,tawny,CONCRETE)
  s.lid(stepsEast,38.32,stairFront,38.56,ground,tawny,CONCRETE)
  s.face(stepsEast,38.32,-6.09,ground,38.56,cast)
  entranceSteps(s)
  const slope=(u:number,v:number)=>p(u,eastApron(u),v)
  g.quad(slope(east,-24.32),slope(east,-12.55),slope(57.13,-12.55),slope(57.13,-24.32),asphalt,ASPHALT)
  if(!near)return
  for(const [a,b,z] of [[11.16,14.454,32.36],[17.48,20.117,36.82],[21.499,24.096,36.82]]){
    for(let j=0;j<15;j++){
      const l=a+(b-a)*j/15,r=a+(b-a)*(j+1)/15,u=(l+r)/2
      s.box(u,forecourt(u,z)+.014,z,r-l,.041,.297,j%3===1?yellow:'#3f403f')
    }
  }
  for(const [u,c,d] of [[20.829,south,38.04],[15.134,south,37.21],[17.257,south,37.21],[10.69,south,37.92],[24.594,south,37.91]]){
    const pt=(x:number,v:number)=>p(x,forecourt(x,v)+.012,v)
    g.quad(pt(u-.044,c),pt(u-.044,d),pt(u+.044,d),pt(u+.044,c),u<18&&u>13?yellow:white)
  }
  for(const v of [-19.01,-18.74]){
    const paint=(u:number,z:number)=>p(u,eastApron(u)+.013,z)
    g.quad(paint(east,v-.043),paint(east,v+.043),paint(57.1,v+.043),paint(57.1,v-.043),yellow)
  }
}

function colonnade(s:Section,near:boolean,text?:Inscriptions){
  const p=s.at,g=s.g,y=-2.507,h=-1.306
  const n=near?28:12
  let a=-15.63
  for(let j=1;j<=n;j++){
    const b=-15.63+(27.39+15.63)*j/n
    const l=cornice(a)-.501,r=cornice(b)-.501,v=l+1.002,z=r+1.002
    g.quad(p(a,h,l),p(a,h,v),p(b,h,z),p(b,h,r),peach,SANDED)
    g.quad(p(a,y,l),p(b,y,r),p(b,y,z),p(a,y,v),sand)
    g.quad(p(a,y,v),p(b,y,z),p(b,h,z),p(a,h,v),sand,SANDED)
    g.quad(p(a,h,l),p(b,h,r),p(b,y,r),p(a,y,l),sand,SANDED)
    if(j===n)g.quad(p(b,h,r),p(b,h,z),p(b,y,z),p(b,y,r),sand)
    a=b
  }
  for(const u of flutes){
    const v=cornice(u),t=s.turn(u,v,Math.atan(.2167-.00678*u))
    const bottom=u<5?-8.29:forecourt(u,v)-.051
    t.block(-.336,.336,bottom,y+.03,-.344,.344,sand,SANDED)
    if(near)for(const x of [-.254,.254])t.block(x-.092,x+.092,bottom,y+.017,.342,.417,peach,SANDED)
    if(near&&u===16.26){
      t.block(-.197,.197,-5.202,-4.526,.425,.466,yellow)
      text?.put(t.at(0,-4.739,.474),t.grid.angle,'SLOW',.334,.135,'#3c3227')
      text?.put(t.at(0,-4.922,.474),t.grid.angle,'5 MPH',.332,.11,'#3c3227')
    }
  }
  const u=20.46,t=s.turn(u,cornice(u)+.522,Math.atan(.2167-.00678*u))
  t.face(-3.07,3.07,-2.471,-1.362,0,blue)
  t.face(-1.557,-1.541,-2.395,-1.414,.008,'#85b6dc')
  text?.put(t.at(-2.301,-1.835,.012),t.grid.angle,'UCI',1.077,.556,white)
  text?.put(t.at(-2.28,-2.231,.012),t.grid.angle,'#BrilliantFutureUCI',1.177,.128,white)
  text?.put(t.at(.66,-1.746,.012),t.grid.angle,'Together, let’s create',4.102,.381,white)
  text?.put(t.at(.66,-2.116,.012),t.grid.angle,'a brighter tomorrow.',4.092,.385,white)
}

function booth(s:Section,near:boolean,text?:Inscriptions){
  const [a,b,c,d]=kiosk
  s.block(a,b,-5.711,-4.675,c,d,sand,FORMED)
  s.block(a+.037,b-.037,-4.675,-2.929,c+.036,d-.036,'#384750',GLASS)
  s.block(a-.173,b+.173,-2.993,-2.638,c-.117,d+.143,navy)
  s.block(a-.194,b+.194,-2.647,-2.591,c-.134,d+.16,rail)
  if(near){
    for(const u of [a+.047,b-.047])for(const v of [c+.042,(c+d)/2,d-.042])
      s.box(u,-4.276,v,.122,2.661,.131,white)
    for(const h of [-4.685,-3.362,-3.014])s.box((a+b)/2,h,(c+d)/2,b-a+.034,.114,d-c+.044,white)
    s.block(a-.052,b+.052,-5.631,-5.543,c-.07,d+.074,bronze)
    for(const u of [a+.224,b-.233]){
      s.post(u,-5.643,d+.297,.075,1.064,rail,8)
      s.box(u,-2.823,d+.157,.133,.145,.057,'#293744')
    }
    for(const v of [c-.018,d+.019])s.box((a+b)/2,-4.019,v,.099,1.336,.069,white)
    for(const u of [14.736,24.142])s.box(u,-5.083,29.244,.163,1.09,.174,'#58585a',ALUMINUM)
  }
  for(const x of [12.69,19.71]){
    const w=x<14?.97:1.58
    s.face(x-w,x+w,-3.041,-2.295,south+.035,navy)
    if(x<14){
      text?.put(s.at(x,-2.52,south+.054),s.grid.angle,'DO NOT',1.251,.284,white)
      text?.put(s.at(x,-2.813,south+.054),s.grid.angle,'ENTER',1.144,.261,white)
    }else text?.put(s.at(x,-2.647,south+.054),s.grid.angle,'Student Center Parking',2.822,.225,white)
  }
}

export function scpsEntry(s:Section,text?:Inscriptions){
  court(s,!!text)
  colonnade(s,!!text,text)
  booth(s,!!text,text)
}
