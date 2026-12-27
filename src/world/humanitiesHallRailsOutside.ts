import {type Section} from './construction'
import {ALUMINUM,PRECAST,SANDED} from './mesh'
import {deck,leftGap} from './humanitiesHallPlan'
import {backFlight,entry,flights,rampCuts,runGrade,turnGrade,type Flight} from './humanitiesHallLandscape'

const limestone='#b2a38d',cap='#cabba5',joint='#847763',steel='#7a8484'
const edge='#d4c6b1'

// A rectangular sloping coping, retaining cheek or handrail. Heights
// at both ends are explicit, so a steep side need not be a thin plane.
function bar(t:Section,x:number,w:number,d:number,lo:number,hi:number,h:number,k:number,
  color=limestone,m=PRECAST){
  const a=x-w/2,b=x+w/2,p=t.at
  const A=p(a,lo,0),B=p(b,lo,0),C=p(b,hi,d),D=p(a,hi,d)
  const E=p(a,h,0),F=p(b,h,0),G=p(b,k,d),H=p(a,k,d)
  t.g.quad(A,B,C,D,color,m)
  t.g.quad(E,H,G,F,color,m)
  t.g.quad(A,D,H,E,color,m)
  t.g.quad(C,B,F,G,color,m)
  t.g.quad(B,A,E,F,color,m)
  t.g.quad(D,C,G,H,color,m)
}
function handrail(s:Section,x:number,len:number,y:number,k:number,double:boolean,extended=false){
  const n=Math.max(1,Math.ceil(len/1.603))
  for(let j=0;j<=n;j++){
    const h=y+(k-y)*j/n,z=len*j/n
    s.post(x,h-.083,z,.025,1.023,steel,6,.025,ALUMINUM)
    s.post(x,h-.019,z,.058,.053,'#686e6a',8,.042,ALUMINUM)
  }
  bar(s,x,.068,len,y+.889,k+.889,y+.959,k+.959,steel,ALUMINUM)
  if(double)for(const t of [.337,.62])s.pipe([x,y+t,0],[x,k+t,len],.018,steel)
  if(extended)for(const [z,h,d] of [[0,y,-1],[len,k,1]]){
    const p=s.turn(0,z+Math.min(0,d*.264))
    bar(p,x,.068,.264,h+.889,h+.889,h+.959,h+.959,steel,ALUMINUM)
    s.post(x,h+.738,z+d*.264,.031,.196,steel,6,.031,ALUMINUM)
  }
}

function flight(s:Section,f:Flight){
  const t=s.turn(f.x,f.z,f.angle).turn(0,f.landing),{base,top,w,count}=f
  const length=f.length-f.landing
  const pitch=length/count,step=(top-base)/count
  for(let j=0;j<count;j++){
    const y=base+step*(j+1)
    t.box(0,y+.002,j*pitch+.041,w-.051,.007,.043,
      j===0||j===count-1?'#a58a64':'#a39680',SANDED)
  }
  for(const sign of [-1,1]){
    const x=sign*(w/2+.014)
    if(f===entry){
      bar(t,x,.253,length,base-.201,base-.201,base+.82,top+.82)
      bar(t,x,.259,length,base+.82,top+.82,base+.84,top+.84,joint)
      bar(t,x,.281,length,base+.84,top+.84,base+1.05,top+1.05,cap)
      bar(t,x,.262,length,base+.275,top+.275,base+.293,top+.293,joint)
      handrail(t,sign*(w/2-.209),length,base+.028,top-.014,false,true)
    }else{
      const k=f===backFlight?base-.272:top-.563
      bar(t,x,.142,length,base-.416,k,base+.135,top+.107)
      bar(t,x,.157,length,base+.135,top+.107,base+.181,top+.153,cap)
      handrail(t,sign*(w/2-.094),length,base+.081,top,true,f!==backFlight)
    }
  }
}

// The concrete guard above the sunken forecourt has rectangular
// apertures below its coping. A pair of solid returns flank the steps.
function guard(s:Section,len:number,y:number,pier:number){
  const n=Math.max(1,Math.round(len/pier))
  s.block(-.101,.101,y-1.74,y+.475,0,len,limestone,PRECAST)
  s.block(-.104,.104,y+.475,y+.494,0,len,joint)
  s.block(-.125,.125,y+.494,y+.547,0,len,limestone,PRECAST)
  s.block(-.153,.153,y+.867,y+1.047,-.124,len+.124,cap,PRECAST)
  for(let i=0;i<=n;i++){
    const z=i*len/n
    s.box(0,y+.705,z,.24,.328,.35,limestone,PRECAST)
    if(i<n){
      s.box(0,y+.927,z+len/(2*n),.309,.184,.012,joint)
      s.box(0,y-.302,z+len/(2*n),.209,1.643,.015,joint)
    }
  }
}
function terrace(s:Section){
  const a=entry.x-entry.w/2,b=entry.x+entry.w/2
  guard(s.turn(-4.88,32.954,-Math.PI/2),a+4.88,entry.top,3.075)
  guard(s.turn(b,32.954,-Math.PI/2),34.699-b,entry.top,3.075)
  guard(s.turn(-4.88,29.6),3.354,-1.914,3.29)
  guard(s.turn(34.699,32.954),4.079,entry.top,4.079)

  const wall=(t:Section,d:number)=>{
    t.block(-.122,.128,-2.24,1.067,0,d,limestone,PRECAST)
    t.block(-.133,.132,1.067,1.085,0,d,joint)
    t.block(-.205,.207,1.085,1.194,0,d,cap,PRECAST)
    const n=Math.max(1,Math.round(d/2.572))
    for(let j=0;j<n;j++){
      const z=(j+.5)*d/n
      t.box(.126,-.369,z,.026,2.869,.016,joint)
      for(const y of [-1.408,.487])for(const offset of [-.49,.49]){
        t.box(.129,y,z+offset,.017,.033,.033,joint)
      }
    }
    handrail(t,0,d,.848,.848,true)
  }
  wall(s.turn(-23.25,29.6),11.77)
  wall(s.turn(-23.25,41.37,Math.PI/2),5.95)
  // Raised beds either side of the east stair leave the sunken
  // colonnade and the theatre entrances open all the way to the rear.
  const side=s.turn(34.699,59.802)
  bar(side,0,.175,5.285,-2.213,-2.213,-1.737,.594)
  bar(side,0,.221,5.285,-1.737,.594,-1.663,.668,edge)
  s.block(34.612,34.786,-2.213,.593,65.087,75.094,limestone,PRECAST)
  s.block(34.587,34.811,.593,.673,65.087,75.094,cap,PRECAST)
  handrail(s.turn(34.699,65.087),0,10.007,.454,.416,true)
}

function rampSide(s:Section,x:number,z:number,a:number,b:number,y:number,h:number){
  const len=Math.hypot(x-a,z-b),t=s.turn(x,z,Math.atan2(x-a,b-z))
  bar(t,0,.166,len,y-.131,h-.131,y+.173,h+.173,limestone,SANDED)
  bar(t,0,.192,len,y+.173,h+.173,y+.216,h+.216,cap,SANDED)
  handrail(t,0,len,y+.124,h+.124,true)
}
export function humanitiesExteriorRails(s:Section){
  for(const f of flights)flight(s,f)
  terrace(s)
  for(const z of [76.737,78.514])for(let i=1;i<rampCuts.length;i++){
    const a=rampCuts[i-1],b=rampCuts[i]
    rampSide(s,a,z,b,z,runGrade(a),runGrade(b))
  }
  // The return run is a suspended slab, with open air above the
  // ground at the two tree rows. Its top follows the walking surface.
  const x=(deck.left-19.128)*.5,w=deck.left+19.128
  for(const [a,b] of [[leftGap[0],leftGap[1]],[leftGap[1],76.737]]){
    const y=turnGrade(a),h=turnGrade(b)
    bar(s.turn(0,a),x,w,b-a,y-.247,h-.247,y,h,'#c5b7a7',SANDED)
    for(const side of [-19.053,deck.left-.075])
      bar(s.turn(0,a),side,.139,b-a,y-.328,h-.328,y-.238,h-.238,limestone)
  }
  rampSide(s,-19.128,78.514,deck.left,78.514,1.727,1.727)
  for(const x of [-19.128,deck.left])
    rampSide(s,x,leftGap[1],x,76.737,turnGrade(leftGap[1]),turnGrade(76.737))
  rampSide(s,deck.left,76.737,deck.left,78.514,1.727,1.727)
  rampSide(s,-19.128,leftGap[0],-19.128,leftGap[1],2.204,2.204)
  rampSide(s,-19.128,leftGap[0],deck.left,leftGap[0],2.204,2.204)
}
