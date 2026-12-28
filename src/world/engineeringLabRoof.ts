import type { Section } from './construction'
import { ALUMINUM, LIGHT, LOUVER, MEMBRANE, SOLAR } from './mesh'
import type { XY } from './surveySites'
import { charcoal, depth, frame, half, lip, metal, parapet, pitch, pocket,
  stacks, stackTop, stackU, stone, tarmac } from './engineeringLabPlan'

// Control heights in cm above 21 m. A robust fit of 15,755 roof returns
// resolves the ridges, east valley and fall to the northern scuppers.
const U=[-30.47,-25.16,-18.3,-12.2,-6.1,-.2,3.3,11.3,16.77,20.57,23.4,25.78,30.47]
const V=[-18.19,-14.18,-9.17,-6.13,-5.21,-1.27,2.06,8.64,14.14,18.19]
const H=[
  [13,-12,-6,3,12,20,16,2,-6,-14,-16,-15,-8],
  [23,8,14,20,26,31,27,16,11,8,3,-5,-17],
  [29,33,43,46,46,50,47,42,41,38,33,13,-13],
  [33,54,63,61,61,61,59,57,59,57,56,29,-10],
  [33,54,59,57,61,57,53,54,49,47,58,28,-8],
  [26,38,47,64,45,25,9,0,3,34,53,25,-9],
  [21,28,37,68,36,11,-8,-21,-3,40,53,23,-7],
  [27,14,16,31,23,-1,-20,-24,-1,40,52,24,-12],
  [16,6,-2,14,16,-12,-30,-26,0,38,53,25,-12],
  [17,1,-14,7,18,-16,-31,-31,0,38,56,25,-15],
]
function cell(a:number[],x:number){
  let j=0
  while(j<a.length-2&&x>a[j+1])j++
  return j
}
export function roofLevel(u:number,v:number){
  const i=cell(U,u),j=cell(V,v)
  const r=(u-U[i])/(U[i+1]-U[i]),s=(v-V[j])/(V[j+1]-V[j])
  return 21+.01*((1-Math.max(r,s))*H[j][i]+Math.max(0,r-s)*H[j][i+1]
    +Math.max(0,s-r)*H[j+1][i]+Math.min(r,s)*H[j+1][i+1])
}

function membrane(s:Section,detail:boolean){
  const {a,b,x}=pocket
  const point=(u:number,v:number)=>s.at(u,roofLevel(u,v),v)
  function clip(polygon:XY[],axis:0|1,value:number,side:number){
    const result:XY[]=[]
    for(const [i,p] of polygon.entries()){
      const q=polygon[(i+1)%polygon.length]
      const d=(p[axis]-value)*side,e=(q[axis]-value)*side
      if(d>=0)result.push(p)
      if(d*e<0)result.push([p[0]+(q[0]-p[0])*d/(d-e),p[1]+(q[1]-p[1])*d/(d-e)])
    }
    return result
  }
  function polygon(loop:XY[]){
    for(let i=2;i<loop.length;i++)
      s.g.tri(point(...loop[0]),point(...loop[i-1]),point(...loop[i]),tarmac,MEMBRANE)
  }
  // Clip only the two western facets touched by the notch. Subdividing
  // the whole grid at these cuts would move surveyed diagonal ridges.
  for(let j=1;j<V.length;j++){
    const z=V[j-1],v=V[j]
    for(let i=1;i<U.length;i++){
      const l=U[i-1],r=U[i]
      const nw:XY=[l,z],ne:XY=[r,z],sw:XY=[l,v],se:XY=[r,v]
      for(const loop of [[nw,sw,se],[nw,se,ne]]){
        if(l>=x||z>=b||v<=a)polygon(loop)
        else{
          polygon(clip(loop,0,x,1))
          const left=clip(loop,0,x,-1)
          polygon(clip(left,1,a,-1))
          polygon(clip(left,1,b,1))
        }
      }
    }
  }
  const outline:XY[]=[[-half,-depth],[half,-depth],[half,depth],[-half,depth],
    [-half,b],[x,b],[x,a],[-half,a]]
  s.edges(outline,(t,_,length)=>{
    t.block(0,length,20.46,parapet-.056,-.226,0,stone)
    t.block(-.009,length+.009,parapet-.056,parapet,-.244,.017,lip)
    if(detail){
      t.face(0,length,parapet-.103,parapet-.066,.003,'#b9a98f')
      for(let u=pitch;u<length-.5;u+=pitch)t.face(u-.013,u+.013,20.46,parapet-.103,.004,'#c4b69b')
    }
  })
  const cap=(u:number,v:number)=>s.at(u,22.788+.00308*u-.00133*v,v)
  const l=-17.38,r=-7.897,z=-6.16,v=9.207
  s.block(l,r,20.773,22.662,z,v,'#938b7b')
  s.g.quad(cap(l,z),cap(l,v),cap(r,v),cap(r,z),'#e5ddc9',MEMBRANE)
  const shell:XY[]=[[l,z],[r,z],[r,v],[l,v]]
  s.edges(shell,(t,i,len)=>{
    const [x1,v1]=shell[(i+1)%4],[x2,v2]=shell[i]
    s.g.quad(t.at(len,22.643,0),cap(x2,v2),cap(x1,v1),t.at(0,22.643,0),frame,ALUMINUM)
    if(detail)for(let u=.948;u<len;u+=.948)t.box(u,21.889,.021,.031,1.594,.041,'#807b70')
  })
}

function mouth(s:Section,u:number,v:number,top:number,r:number,n:number){
  const pt=(j:number,h:number,radius:number)=>{
    const a=Math.PI*2*j/n
    return s.at(u+radius*Math.cos(a),h,v+radius*Math.sin(a))
  }
  const outer='#713027',inner='#3b2825'
  for(let i=0;i<n;i++){
    const j=i+1
    const p=pt(i,top,r+.022),q=pt(j,top,r+.022)
    const a=pt(i,top,r-.034),b=pt(j,top,r-.034)
    s.g.quad(pt(i,top-.086,r+.022),p,q,pt(j,top-.086,r+.022),outer)
    s.g.quad(a,b,q,p,'#7f453a')
    s.g.quad(a,pt(i,top-.426,r-.034),pt(j,top-.426,r-.034),b,inner)
    s.g.tri(s.at(u,top-.426,v),pt(j,top-.426,r-.034),pt(i,top-.426,r-.034),'#241c19')
  }
}

function exhaust(s:Section,j:number,detail:boolean){
  const v=stacks[j],u=stackU,last=j===6
  const y=last?16.47:roofLevel(u,v),top=last?28.72:stackTop
  const n=detail?16:9,r=.259
  const red=['#94362b','#973b2d','#96392d','#97382e','#91342a','#993c30','#a34232'][j]
  s.box(u,y+.004,v,.876,.392,.876,'#767169')
  s.post(u,y+.141,v,.363,.185,'#854234',n,.312)
  s.pipe([u,y+.224,v],[u,top-.046,v],r,red,n)
  mouth(s,u,v,top,r,n)
  if(detail){
    for(let h=top-2.378;h>y+.623;h-=2.378){
      s.post(u,h-.043,v,.279,.068,'#652b25',n)
    }
    // Localized loss of red paint on the two most exposed risers.
    if(j===0||j===4){
      const offset=j===0?2.388:2.646
      for(let k=0;k<8;k++){
        const pt=(q:number,z:number)=>s.at(u+.262*Math.cos(q),top-z,v+.262*Math.sin(q))
        const a=3.47+.19635*k,b=a+.193
        const lo=offset+1.19+.236*Math.sin(k*5),hi=offset-.24+.34*Math.cos(k*2)
        s.g.quad(pt(a,lo),pt(a,hi),pt(b,hi+.107),pt(b,lo-.242),k%3?'#88504a':'#91665e')
      }
    }
    for(const [x,z] of [[u-2.157,Math.max(-17.713,v-3.564)],[u+4.575,Math.min(17.824,v+2.13)],
      [u+.81,Math.min(17.726,v+4.614)]]){
      const l=last?16.522:roofLevel(x,z),b=last?Math.min(24.315,Math.max(21.45,z)):z
      if(last&&x>-23.42)continue
      s.box(x,l+.052,b,.197,.204,.167,'#77736b')
      const d=Math.hypot(x-u,b-v)
      for(const h of [top-.143,top-2.397,top-4.782]){
        const p=.257/d
        s.pipe([u+(x-u)*p,h,v+(b-v)*p],[x,l+.123,b],.0115,'#69645d',4)
      }
    }
  }
  if(last)return
  const x=-26.572,z=v-1.156,h=j===0?22.118:j===4?22.47:22.294
  const lo=roofLevel(x,z)-.093
  s.block(x-.408,x+.408,lo,h-.109,z-.63,z+.612,'#9f9b91')
  s.box(x,h-.057,z,.91,.114,1.337,'#d4cec1',ALUMINUM)
  s.pipe([x,h-.271,z],[x,h-.271,v],.153,metal,8)
  s.pipe([x,h-.271,v],[u,h-.271,v],.146,metal,8)
  if(detail){
    s.box(x,lo+.133,z,1.086,.181,1.427,'#68645c')
    s.face(x-.355,x+.355,h-.444,h-.16,z+.618,'#756e65',LOUVER,1,4)
    for(const a of [x-.294,u+.284])s.pipe([a,h-.271,v],[a+.058,h-.271,v],.168,frame,8)
  }
}

function plant(s:Section,detail:boolean){
  for(const [u,v,w,d,h] of [[14.078,11.12,1.914,1.75,22.04],[-23.825,-6.989,1.457,1.286,21.894],
    [-1.591,-6.743,1.156,1.154,21.854],[11.37,-4.282,.738,1.162,23.642],[-2.392,-11.988,.837,.846,21.892],
    [-24.733,12.965,1.326,1.137,22.233],[24.118,14.521,1.126,1.089,21.475],[11.378,14.715,.838,.816,21.392]]){
    const y=roofLevel(u,v)
    s.block(u-w/2,u+w/2,y-.079,h-.071,v-d/2,v+d/2,'#8c877e')
    s.box(u,h-.035,v,w+.085,.07,d+.085,'#d2ccbf',ALUMINUM)
    if(detail&&h-y>.45){
      s.face(u-.397*w,u+.397*w,h-.411,h-.112,v+d/2+.008,'#67655e',LOUVER,1,7)
      s.box(u,y+.028,v,w+.216,.168,d+.216,'#7f756c')
    }
  }
  for(const [u,v,r,h] of [[-7.293,1.21,.322,21.885],[-7.308,8.163,.361,21.737],[6.735,5.547,.593,21.689],
    [6.466,-6.823,.312,22.02],[24.15,-3.641,.29,22.16],[11.401,-10.869,.276,22.121],
    [9.736,13.35,.235,21.76],[8.141,13.241,.213,21.587],[-26.026,11.562,.596,23.639]]){
    const y=roofLevel(u,v)
    s.post(u,y-.13,v,r*.78,h-y+.044,'#898782',9)
    s.post(u,h-.137,v,r,.137,frame,10,.784*r,ALUMINUM)
    if(detail)s.post(u,y-.083,v,r+.109,.162,'#766d66',10)
  }
  // The fifth riser has a taller fan and a larger return plenum, visible
  // behind the west parapet cut-out in both overhead surveys.
  s.block(-27.066,-25.779,21.493,22.902,9.023,10.89,'#aba89e')
  s.block(-27.017,-25.821,22.901,23.174,9.253,10.663,'#bcb7a9',ALUMINUM)
  s.pipe([-26.423,22.674,10.15],[-26.423,22.674,11.648],.443,'#a6a59f',11)
  s.pipe([-26.423,22.684,11.65],[-26.006,22.311,12.991],.434,metal,11,.315)
  s.pipe([-26.462,22.518,9.574],[-27.971,22.518,9.806],.284,metal,9)
  if(detail){
    for(const v of [9.262,9.809,10.342])s.box(-26.406,23.183,v,1.218,.028,.042,frame)
    s.face(-26.952,-25.842,22.034,22.794,10.909,'#858079',LOUVER,1,9)
  }
  const t=s.turn(-6.669,-16.436,.61)
  const at=(u:number,v:number)=>t.at(u,22.372-v*.418,v)
  for(const a of [-1.331,.014]){
    const b=a+1.318
    t.g.quad(at(a,-.695),at(a,.695),at(b,.695),at(b,-.695),'#435069',SOLAR)
    if(detail)for(const x of [a,b]){
      t.pipe([x,22.664,-.695],[x,22.082,.695],.033,frame)
      for(const z of [-.578,.578])t.post(x,21.035,z,.032,1.334-z*.418,metal,6)
    }
  }
  s.post(-12.261,21.79,-18.173,.037,1.309,metal,7)
  s.box(-12.261,22.989,-18.173,1.213,.06,.066,charcoal)
  for(const u of [-12.784,-12.261,-11.741]){
    s.box(u,23.127,-18.175,.243,.222,.165,'#77746c')
    if(detail)s.box(u,23.127,-18.261,.203,.174,.021,'#e7e2d3',LIGHT)
  }
}

export function engineeringLabRoof(s:Section,detail:boolean){
  membrane(s,detail)
  for(let i=0;i<stacks.length;i++)exhaust(s,i,detail)
  plant(s,detail)
}
