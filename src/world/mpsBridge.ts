import {steelTube} from './bridgeSteel'
import type {Section} from './construction'
import {ALUMINUM,CONCRETE,EXPOSED,FORMED,type XYZ} from './mesh'
import {cast,concrete,trim} from './mpsFrame'
import {
  abutments,archEnd,archHeight,archStart,court,crossing,gallery,galleryRails,piers,rails,stations,straightY,
} from './mpsBridgeSite'

const arch='#4c797b',edge='#578781',base='#354f55',infill='#708e8a',walk='#d2c8b6',joint='#958b78'
const lower=(p:XYZ,h:number):XYZ=>[p[0],p[1]+h,p[2]]
const between=(a:XYZ,b:XYZ,t:number):XYZ=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]

function slab(s:Section){
  const p=s.at,g=s.g
  for(const field of [crossing,gallery,court]){
    const depth=field===crossing?.186:.226
    for(const {a,b,c} of field.faces){
      g.tri(p(...a),p(...b),p(...c),walk,EXPOSED)
      g.tri(p(...lower(a,-depth)),p(...lower(c,-depth)),p(...lower(b,-depth)),concrete,CONCRETE)
    }
  }
}

function steel(s:Section,near:boolean){
  const g=s.g,p=s.at
  const at=(z:number,x:number,h:number):XYZ=>p(-5.961-.00905*(z-66)+x,h,z)
  const tube=(a:XYZ,b:XYZ,w:number,h:number,col=arch)=>steelTube(g,a,b,w,h,col,base)
  // A pair of curved steel chords, ending in the bottom girders on
  // either bank. The roadway and both sidewalks pass below the span.
  const start=archStart+.695,end=archEnd-.448
  for(const k of [-1,1]){
    const x=k*1.947
    const cap=(z:number)=>at(z,x,Math.max(archHeight(z)-.091,straightY(z)-.13))
    for(let i=0;i<=12;i++){
      const z=start+(end-start)*i/12,y=straightY(z)
      if(i)tube(cap(z-(end-start)/12),cap(z),.206,.194)
      if(!i||i===12)continue
      const head=archHeight(z)-.097
      if(head>y)tube(at(z,x,y-.178),at(z,x,head),.109,.11,edge)
      if(near){
        const a=at(z,x-k*.14,y-.248),b=at(z,-x+k*.14,y-.248)
        if(k===1)tube(a,b,.112,.251)
        if(head>y+1.2)g.rod(at(z,x+k*.069,head),at(z,x+k*.123,head),.029,trim,5)
      }
    }
  }
  for(const [u,y,z] of abutments){
      s.block(u-.293,u+.293,-5.146,y+.071,z-.324,z+.324,cast,FORMED)
      s.box(u,y+.029,z,.793,.32,.764,trim)
      s.box(u,y+.579,z,.436,1.218,.536,concrete,FORMED)
      s.box(u,y+1.217,z,.546,.092,.633,trim)
  }
}

function sides(s:Section,near:boolean){
  const p=s.at,g=s.g
  for(const runs of [galleryRails,rails])for(const {a,b} of runs){
    const len=Math.hypot(a[0]-b[0],a[2]-b[2])
    const lip=runs===galleryRails?.162:.121
    const at=(q:XYZ,y:number)=>p(...lower(q,y))
    // Box girders, continuous top rail and open infill.
    const girder=(y:number,w:number,t:number,col:string)=>{
      const x=(b[2]-a[2])*w/len,z=(a[0]-b[0])*w/len
      const point=(q:XYZ,k:number,h:number)=>p(q[0]+x*k,q[1]+y+h,q[2]+z*k)
      const A=point(a,-1,t),B=point(b,-1,t),C=point(b,1,t),D=point(a,1,t)
      const E=point(a,-1,-t),F=point(b,-1,-t),G=point(b,1,-t),H=point(a,1,-t)
      g.quad(A,B,C,D,col)
      g.quad(A,E,F,B,col)
      g.quad(C,G,H,D,col)
      if(near)g.quad(E,H,G,F,base)
    }
    girder(-.208,.092,.169,edge)
    girder(1.115,.044,.044,arch)
    if(near)for(const h of [.192,.464,.727,.946])
      g.rod(at(a,h),at(b,h),h===.946?.032:.019,infill,4)
    const count=Math.max(1,Math.round(len/(near?1.58:3.6)))
    for(let j=0;j<count;j++){
      const q=between(a,b,j/count)
      g.rod(at(q,-lip),at(q,1.12),.053,arch,4)
    }
    if(b[2]>99.5||b[2]===58.02)g.rod(at(b,-lip),at(b,1.12),.053,arch,4)
  }
  for(let i=1;i<stations.length;i++){
    const a=stations[i-1],b=stations[i]
    if(near){
      const x=a.at(-a.width+.046,.003),z=a.at(a.width-.046,.003)
      g.quad(p(...x),p(x[0],x[1]+.002,x[2]+.025),p(z[0],z[1]+.002,z[2]+.025),p(...z),joint)
      for(const sign of [-1,1]){
        const A=a.at((a.width-.23)*sign,.001),B=b.at((b.width-.23)*sign,.001)
        g.quad(p(...A),p(...B),p(...b.at(b.width*sign,.001)),p(...a.at(a.width*sign,.001)),trim,EXPOSED)
      }
    }
    if(a.z<77||a.z>98)continue
    if(!near)continue
    for(const sign of [-1,1]){
      const A=a.at(sign*.894,-.183),B=b.at(sign*.894,-.183)
      steelTube(g,p(...A),p(...B),.156,.184,edge,base)
    }
  }
  // Supports stop below the plates. Avoid the two lower walks running
  // across the projected span, on either side of the Mesa Road pavement.
  for(const [x,h,z] of piers){
    const a=stations.find(p=>p.x===x&&p.z===z)!,y=h+.295
    const bottom=z<50?-7.741:-3.82
    s.post(a.x,bottom,a.z,.354,y-.302-bottom,cast,near?10:6,.354,FORMED)
    const u=a.at(-1.809,-.321),v=a.at(1.809,-.321)
    steelTube(g,p(...u),p(...v),.644,.332,cast,concrete)
  }
  for(const {a,b} of galleryRails.slice(1)){
    const n=Math.ceil(Math.hypot(a[0]-b[0],a[2]-b[2])/7.52)
    for(let j=0;j<n;j++){
      const [x,y,z]=between(a,b,j/n)
      s.post(x,-7.164,z,.182,y+7.01,concrete,near?8:6,.182,FORMED)
    }
  }
  const start=stations.at(-3)!,end=stations.at(-1)!
  for(const a of [start,end]){
    const [x,y,z]=a.at(0,-.328)
    s.box(x,y,z,3.329,.52,.397,concrete,ALUMINUM)
  }
}

export function mpsBridge(s:Section,near:boolean){
  slab(s)
  steel(s,near)
  sides(s,near)
}
