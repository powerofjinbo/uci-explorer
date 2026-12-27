import type {Section} from './construction'
import {ALUMINUM,CONCRETE,EXPOSED,SANDED} from './mesh'
import {strip} from './studentDockPaving'
import {dockRamp,frontSteps,rampY,rampBack,rampFront,highBay,highFace,storeSet,
  lowApron,serviceFloor,upperY,eastZ,receiving,washBay,dockEast} from './studentDockGrade'

const cement='#a39d92',face='#b5aa96',metal='#4e595e',reflector='#d9ac47'
const tire='#28292b',steel='#828788'

function rail(t:Section,z:number,keys:number[],floor:(x:number,z:number)=>number){
  for(const x of keys){
    const y=floor(x,z)
    t.post(x,y-.041,z,.027,1.045,metal,7)
    t.box(x,y+.013,z,.124,.024,.112,steel,ALUMINUM)
  }
  for(let i=1;i<keys.length;i++){
    const a=keys[i-1],b=keys[i],y=floor(a,z),top=floor(b,z)
    for(const h of [.478,1.007])t.pipe([a,y+h,z],[b,top+h,z],.026,metal,7)
  }
}

function ramp(t:Section){
  const keys=dockRamp.map(([x])=>x),end=keys[keys.length-1]
  // Joints at the head and foot of both runs and the intermediate landing.
  strip(t,keys[0],end,()=>rampFront,()=>rampBack,rampY,face,EXPOSED,keys,1.67,1.042)
  for(const z of [rampFront+.093,rampBack-.093]){
    const stops=[keys[0]+.086,12.019,13.592,15.165,16.739,18.216,19.864,21.513,23.162]
    if(z<rampFront+.4)stops.push(end-.092)
    rail(t,z,stops,rampY)
    // The outboard curb retains the full run. Leave the top return
    // clear where the level landing opens to the raised deck.
    for(let i=1;i<keys.length;i++){
      const a=keys[i-1],b=keys[i]
      if(b===end&&z>rampFront+.4)break
      strip(t,a,b,()=>z-.081,()=>z+.081,(x,v)=>rampY(x,v)+.098,cement,SANDED,[],6,.119)
    }
    for(const x of [12.019,16.739,18.216,23.162]){
      t.box(x,rampY(x,z)+.102,z,.058,.009,.158,reflector)
    }
  }
  const x=end-.082
  for(const v of [rampFront+.094,rampBack-.137]){
    if(v>rampFront+.16)t.post(x,rampY(x,v)-.03,v,.027,1.043,metal,7)
  }
  for(const h of [.478,1.007]){
    const a=rampFront+.094,b=rampBack+.38
    t.pipe([x,rampY(x,a)+h,a],[x,upperY(x,b)+h,b],.026,metal,7)
  }
  t.post(x,upperY(x,rampBack+.38),rampBack+.38,.027,1.014,metal,7)
}

function flight(t:Section){
  const {left,right,back,count}=frontSteps
  const run=(right-left)/count,rise=(serviceFloor-lowApron)/count,end=washBay[2]+.023
  for(let i=0;i<count;i++){
    const a=left+run*i,b=a+run,y=lowApron+rise*(i+1)
    t.block(a,b,lowApron-.267,y-.043,back,end,cement,CONCRETE)
    t.block(a-.021,b,y-.043,y,back,end,face,EXPOSED)
    t.block(a-.008,a+.038,y,y+.004,back+.047,end-.085,reflector)
  }
  const first=left-.283,last=right+.413
  const h=(x:number)=>lowApron+Math.min(1,Math.max(0,(x-left)/(right-left)))*(serviceFloor-lowApron)
  // Keep the wall rail on the short return inside the recess.
  for(const z of [back+.085,-7.687]){
    rail(t,z,[first,left,(left+right)/2,right,last],h)
  }
  // The apron of the stairs is six inches below the asphalt at the
  // runoff channel. A formed cheek encloses the short side of the ramp.
  t.block(left-.055,right,-5.84,-5.182,back-.143,back,cement,CONCRETE)
  t.block(left-.055,right,-5.182,-5.148,back-.146,back,reflector)
  t.block(right-.103,right+.06,lowApron-.144,serviceFloor,-7.576,end,cement,CONCRETE)
}

function deck(t:Section){
  const {right}=frontSteps
  const lip=(x:number,z:number)=>upperY(x,z)
  const main=(x:number,z:number)=>upperY(Math.min(x,highBay),z)
  const outer=29.323
  const end=(x:number,z:number)=>upperY(Math.max(x,highBay+.001),z)
  // The first slab falls across its full width. The projecting dock
  // has its own short drainage arris, 47 cm from its outer lip.
  for(const [a,b] of [[rampBack,-7.987],[-7.987,-7.516]])
    strip(t,right,highBay,()=>a,()=>b,main,face,CONCRETE,[right+.619,23.162,24.822],.91,1.468)
  for(const [a,b] of [[highFace,highFace+.47],[highFace+.47,-7.516]]){
    strip(t,highBay,outer,()=>a,()=>b,end,face,CONCRETE,[],1.66,1.468)
    strip(t,outer,storeSet,()=>a,()=>Math.min(b,eastZ+.046),end,face,CONCRETE,[dockEast],1.66,1.474)
  }
  strip(t,receiving[0]-.043,receiving[1]+.034,()=>-7.518,()=>receiving[2]+.021,
    lip,face,CONCRETE,[],1.77,1.115)
  for(const x of [27.063,29.164,30.854,32.683,34.366,36.194,37.862,39.696,41.347]){
    const y=end(x,highFace)
    t.box(x,y-.343,highFace-.053,.336,.658,.126,metal,ALUMINUM)
    for(const dx of [-.071,.071]){
      t.box(x+dx,y-.342,highFace-.127,.131,.625,.143,tire)
      for(const h of [.112,.573])t.box(x+dx,y-h,highFace-.202,.046,.062,.022,steel)
    }
  }
  for(let i=0;i<23;i++){
    const x=highBay+.228+i*.652,y=end(x,highFace)
    t.box(x,y+.004,highFace+.063,.559,.012,.106,reflector,SANDED)
  }
  for(const x of [highBay+.141,outer-.141,storeSet-.146]){
    const y=end(x,highFace+.147)
    t.post(x,y,highFace+.147,.073,.978,reflector,8)
    t.post(x,y+.764,highFace+.147,.074,.128,tire,8)
  }
  rail(t,rampBack+.131,[right+.031,12.954,14.977,17.012,19.041,21.067,23.067],main)
  rail(t,rampBack+.131,[24.741,highBay+.112],main)
}

export function loadingRamp(t:Section){
  deck(t)
  flight(t)
  ramp(t)
}
