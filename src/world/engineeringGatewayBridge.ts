import type {Section} from './construction'
import {ALUMINUM,GLASS,LIGHT,GLAZED_TILE} from './mesh'
import {band,rib,panels,type Course,type Light} from './engineeringGatewayPanels'
import {courtWest,courtEast,arch,left,right,front,rear,northHead,southHead,bridgeCoping,
  passageCeiling,courtY} from './engineeringGatewayPlan'

const pitch=3.3528,grid=(courtWest+courtEast)/2
const shade='#9f9e97',cap='#dbd5ca',beam='#c6c4bd',silver='#aeadab'
const glass='#587880',joint='#767874',floor=21.456,ceiling=23.774
const bridgeFront=27.306,bridgeRear=34.835,upperEnd=36.529

function offices(s:Section,a:number,b:number,north:boolean,near:boolean){
  const dir=north?-1:1,width=b-a,mid=a===left
  const t=s.turn(north?b:a,north?front:rear,north?Math.PI:0)
  const centers:number[]=[]
  for(let i=-5;i<=5;i++){
    const u=grid+i*pitch
    if(u>a&&u<b)centers.push(north?b-u:u-a)
  }
  centers.sort((x,y)=>x-y)
  const lights:Light[]=centers.map(x=>({x,w:1.682}))
  const base=mid?(north?northHead:southHead):north&&a===right?12.998:15.674
  if(!mid)t.face(0,width,10.517,base,0,'#bf9d7d')
  const c:Course[]=[]
  const short=a===right
  if(!mid){
    if(short){
      const doorX=north?width*.37:width*.603,entry=north?courtY:16.562
      if(north){
        c.push({base:entry,top:entry+2.7,lights:[{x:doorX,w:3.924,kind:'door'}]})
        c.push({base:17.277,top:19.971,lights:[{x:width/2,w:width-1.349,kind:'ribbon'}]})
      }else{
        c.push({base:entry,top:19.819,lights:[{x:doorX,w:4.138,kind:'door'}]})
      }
      if(near&&!north){
        t.face(.69,1.731,17.12,18.684,.013,'#eee3ce')
        t.face(.762,1.657,17.197,18.61,.022,'#877267')
        for(let j=0;j<6;j++)t.face(.85,1.554,18.342-.128*j,18.374-.128*j,.032,'#c4a975')
      }
      band(t,.131,width-.131,20.462,near,true)
    }else{
      const running=centers.map(x=>({x,w:1.61}))
      if(north)c.push({base:16.006,top:19.709,lights:[
        {x:3.697,w:4.269,kind:'door'},...running.slice(2),
      ]})
      else c.push({base:17.722,top:19.602,lights:running})
      band(t,0,width,20.462,near,true)
    }
    c.push({base:22.421,top:24.257,lights})
    if(short===north)band(t,0,width,16.486,near,true)
  }
  if(!mid||north)c.push({base:26.993,top:28.829,lights})
  const origin=dir*(grid-(north?b:a))
  panels(t,width,base,bridgeCoping-.081,c,near,true,origin)
  for(const y of [25.424,30.311])if(y>base)band(t,0,width,y,near,true)
  for(const o of c){
    const h=(o.base+o.top)/2
    if(h<17.65)continue
    let x=0
    for(const one of o.lights){
      const w=one.w/2
      band(t,x,one.x-w-.168,h,near,true)
      x=one.x+w+.168
    }
    band(t,x,width,h,near,true)
  }
  for(const x of centers){
    let h=base
    for(const row of c){
      if(row.base-h>.39)rib(t,x,h+.012,row.base-.192,near,true)
      h=row.top+.192
    }
    if(h<bridgeCoping-.13)rib(t,x,h,bridgeCoping-.092,near,true)
    if(near){
      const d=x+pitch/2
      if(d<width-.03)t.face(d-.057,d+.057,Math.max(base,20.56),bridgeCoping-.087,.004,'#e5d9c3')
    }
  }
  if(short&&north&&near){
    t.face(width-1.661,width-.521,13.918,16.031,.021,'#353f42')
    for(let i=0;i<8;i++)
      t.face(width-1.558,width-1.138+i%4*.093,15.705-i*.127,15.736-i*.127,.032,'#c6ccc9')
  }
  if(!mid&&!short&&north&&near){
    t.box(3.696,19.826,.411,4.638,.105,.981,'#b4b9b6',ALUMINUM)
    for(const x of [1.55,5.845])t.pipe([x,19.859,.861],[x,20.369,.009],.022,'#858679')
  }
  t.box(width/2,bridgeCoping-.05,-.08,width,.1,.211,'#909292',ALUMINUM)
}

function soffit(s:Section,z0:number,z1:number,h:number,near:boolean){
  const w=right-left
  s.block(left,right,h,h+.128,z0,z1,cap,ALUMINUM)
  if(!near)return
  const n=Math.ceil((z1-z0)/1.47)
  for(let j=0;j<7;j++){
    const x=left+(j+.5)*w/7
    if(j)s.box(x-w/14,h-.003,(z0+z1)/2,.021,.014,z1-z0,joint)
    if(j===1||j===5)for(let i=0;i<n;i+=2){
      const z=z0+(z1-z0)*(i+.5)/n
      s.box(x,h-.027,z,.381,.05,.184,shade,ALUMINUM)
      s.box(x,h-.058,z,.306,.02,.123,'#fbefd6',LIGHT)
    }
  }
  for(let i=1;i<n;i++)s.box(arch,h-.007,z0+(z1-z0)*i/n,w,.012,.018,joint)
}

function bridges(s:Section,near:boolean){
  const w=right-left
  function banded(y:number,t:number,z:number,b:number){
    s.block(left,right,y,t,z,b,beam,ALUMINUM)
    if(near)for(const p of [z-.006,b+.006])for(let i=1;i<8;i++)
      s.box(left+w*i/8,(y+t)/2,p,.018,t-y,.017,shade)
  }
  function span(y:number,t:number,z:number,b:number){
    for(const face of [s.turn(left,b),s.turn(right,z,Math.PI)]){
      if(!near){face.face(0,w,y,t,0,glass,GLASS,7);continue}
      face.face(0,w,y,t,0,glass,GLASS,7)
      for(let i=0;i<=7;i++)face.box(i*w/7,(y+t)/2,.013,.053,t-y,.094,'#434c4e',ALUMINUM)
      for(const h of [y+.026,t-.026])face.box(w/2,h,.026,w,.052,.097,joint,ALUMINUM)
    }
  }
  soffit(s,front,bridgeFront,northHead,near)
  soffit(s,bridgeFront,bridgeRear,passageCeiling,near)
  soffit(s,bridgeRear,upperEnd,24.617,near)
  soffit(s,upperEnd,rear,southHead,near)
  banded(passageCeiling+.128,floor,bridgeFront,bridgeRear)
  span(floor,ceiling,bridgeFront,bridgeRear)
  banded(ceiling,24.761,bridgeFront,bridgeRear)
  banded(24.745,25.096,bridgeRear,upperEnd)
  span(25.096,27.605,upperEnd-1.494,upperEnd)
  banded(27.605,southHead+.03,upperEnd-.422,upperEnd)
  s.block(left,right,southHead+.123,29.133,front+.06,rear-.06,beam)
}

function returns(s:Section,near:boolean){
  const d=rear-front
  // The projecting south lobby window looks onto the upper landing.
  for(const west of [true,false]){
    const t=s.turn(west?left:right,west?rear:front,west?-Math.PI/2:Math.PI/2)
    const x=west?d-2.227:d-2.274
    const levels:Course[]=[{base:17.154,top:19.963,lights:[{x,w:3.721,kind:'ribbon'}]}]
    t.face(0,d,10.517,12.986,0,'#bd9a7c')
    panels(t,d,12.986,29.239,levels,near,true)
    if(near){
      const a=x-1.863,b=x+1.863
      for(const u of [a,b])t.box(u,18.55,.059,.079,2.836,.113,silver)
      for(const h of [16.479,20.462,23.335,25.41,27.751])band(t,0,d,h,near,true)
      for(let i=1;i<5;i++)rib(t,d*i/5,20.563,29.113,near,true)
    }
  }
  for(const [x,z,length,angle] of [[courtWest,front,d,Math.PI/2],[courtEast,rear,d,-Math.PI/2]]){
    const t=s.turn(x,z,angle)
    t.face(0,length,26.291,bridgeCoping-.061,-.047,'#ded9ce')
    t.face(0,length,bridgeCoping-.061,bridgeCoping,0,'#9b9a94')
  }
  s.turn(courtWest,35.419,Math.PI/2).face(0,rear-35.419,11.24,26.297,0,'#cca681',GLAZED_TILE,8,49)
}

export function gatewayBridge(s:Section,near:boolean){
  for(const north of [true,false])for(const [a,b] of [[courtWest,left],[left,right],[right,courtEast]]){
    offices(s,a,b,north,near)
  }
  bridges(s,near)
  returns(s,near)
}
