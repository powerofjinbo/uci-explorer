import type {Section} from './construction'
import {WOOD,BRONZE,shade,type XYZ,type Tint} from './mesh'
import {atrium} from './studentMainPlan'

const {y}=atrium
const wood='#bd8967',rail='#cca180',legs='#a37354'
const metal='#846244',shadow='#3b3026'
const height=y+.734

// Annular top, inside reveal and the edge of the tabletop. The hole
// at the intersection of the centre boards opens all the way through.
function band(t:Section,r:number,b:number,top:number,h:number,c:Tint,n=40){
  const at=(i:number,dist:number,q:number)=>t.at(dist*Math.cos(i*2*Math.PI/n),q,dist*Math.sin(i*2*Math.PI/n))
  for(let i=0;i<n;i++){
    const a=at(i,r,top),e=at(i,b,top),f=at(i+1,b,top),d=at(i+1,r,top)
    t.g.quad(a,d,f,e,c,WOOD)
    t.g.quad(at(i,b,top-h),e,f,at(i+1,b,top-h),wood,WOOD)
    t.g.quad(d,a,at(i,r,top-h),at(i+1,r,top-h),legs,WOOD)
    t.g.quad(at(i,r,top-h),at(i,b,top-h),at(i+1,b,top-h),at(i+1,r,top-h),legs)
  }
}

function teakTable(t:Section){
  for(const a of [0,Math.PI/2]){
    const f=t.turn(0,0,a)
    for(const d of [-1,1]){
      f.box(d*.232,y+.042,0,.4,.067,.087,legs,WOOD)
      f.box(d*.308,y+.379,0,.061,.641,.053,wood,WOOD)
      f.box(d*.227,y+.669,0,.391,.065,.067,wood,WOOD)
      f.box(d*.381,y+.007,0,.085,.014,.068,shadow)
    }
  }
  band(t,.478,.575,height,.037,rail)
  const width=.955/21
  for(let j=-10;j<=10;j++){
    const q=width*j
    const end=Math.sqrt(.481**2-q**2)
    const plank=shade(rail,.914+.081*Math.cos(3.257*j+2))
    if(j===0){
      for(const s of [-1,1])
        t.box(s*(end+.028)/2,height-.016,0,end-.028,.029,width-.004,plank,WOOD)
    }else{
      // Trim each end into the inside edge of the circular frame.
      const low=q-width*.5+.002,high=q+width*.5-.002
      const a=Math.sqrt(.48**2-low**2),b=Math.sqrt(.48**2-high**2)
      const up=height-.002,base=height-.031
      const p=t.at(-a,up,low),r=t.at(-b,up,high),s=t.at(b,up,high),v=t.at(a,up,low)
      const P=t.at(-a,base,low),R=t.at(-b,base,high),S=t.at(b,base,high),V=t.at(a,base,low)
      t.g.quad(p,r,s,v,plank,WOOD,a+b,width)
      t.g.quad(r,R,S,s,wood,WOOD)
      t.g.quad(v,V,P,p,legs,WOOD)
      t.g.quad(P,V,S,R,legs)
    }
  }
  band(t,.021,.034,height+.001,.033,metal,16)
  band(t,.022,.061,y+.079,.074,shade(legs,.51),12)
  t.box(0,height-.024,.574,.046,.019,.008,metal,BRONZE)
}

// Between a pair of horizontal sections of a square-section part.
// The seat dips at the middle and the back splats rake away from it.
function piece(t:Section,x:number,w:number,a:number,z:number,b:number,v:number,d:number,c:Tint){
  const q=(p:number,y0:number,z0:number,r:number):XYZ=>t.at(x+p*w/2,y+y0,z0+r*d/2)
  const l=q(-1,a,z,-1),m=q(-1,a,z,1),n=q(1,a,z,1),o=q(1,a,z,-1)
  const L=q(-1,b,v,-1),M=q(-1,b,v,1),N=q(1,b,v,1),O=q(1,b,v,-1)
  t.g.quad(l,m,M,L,c,WOOD)
  t.g.quad(n,o,O,N,c,WOOD)
  t.g.quad(m,n,N,M,c,WOOD)
  t.g.quad(o,l,L,O,c,WOOD)
  t.g.quad(L,M,N,O,rail,WOOD)
}

// A profiled board runs from the back of the seat to the front.
// Edge thickness and gaps persist even under glancing solar light.
function seat(t:Section,x:number,c:Tint){
  const profile=[[-.183,.431],[-.123,.409],[-.041,.401],[.072,.407],[.16,.427],[.216,.425]]
  const points=profile.map(([z,h])=>[
    t.at(x-.014,y+h,z),t.at(x+.014,y+h,z),
    t.at(x-.014,y+h-.017,z),t.at(x+.014,y+h-.017,z)])
  for(let j=1;j<points.length;j++){
    const [a,b,d,f]=points[j-1],[p,q,r,s]=points[j]
    t.g.quad(a,p,q,b,c,WOOD)
    t.g.quad(a,d,r,p,wood,WOOD)
    t.g.quad(b,q,s,f,wood,WOOD)
    t.g.quad(d,f,s,r,legs)
    if(j===points.length-1)t.g.quad(p,r,s,q,c,WOOD)
  }
}

function chair(e:Section,x:number,z:number,dir:number){
  const t=e.turn(x,z,dir)
  for(const s of [-1,1]){
    const a=s*.207
    piece(t,a,.041,0,-.188,.414,-.186,.042,wood)
    piece(t,a,.041,.414,-.186,.849,-.262,.042,wood)
    piece(t,a,.041,0,.199,.409,.191,.042,wood)
    t.box(a,y+.143,.006,.025,.032,.369,legs,WOOD)
    t.box(a,y+.384,.012,.041,.071,.407,wood,WOOD)
    // Round the exposed end grain. Close the two half circles so the
    // curve has no cut-out when seen from the end of the rail.
    for(let i=0;i<6;i++){
      const point=(k:number,x:number):XYZ=>t.at(a+x,y+.849+.021*Math.sin(k*Math.PI/6),
        -.262+.021*Math.cos(k*Math.PI/6))
      const l=point(i,-.0205),r=point(i,.0205),n=point(i+1,-.0205),m=point(i+1,.0205)
      t.g.quad(l,r,m,n,rail,WOOD)
      t.g.tri(t.at(a-.0205,y+.849,-.262),l,n,wood)
      t.g.tri(t.at(a+.0205,y+.849,-.262),m,r,wood)
    }
    t.pipe([a,y+.808,-.283],[a,y+.808,-.288],.005,metal,6)
  }
  t.box(0,y+.379,.187,.384,.054,.037,wood,WOOD)
  t.box(0,y+.381,-.174,.384,.049,.032,legs,WOOD)
  piece(t,0,.384,.766,-.249,.842,-.263,.033,rail)
  for(let j=-4;j<=4;j++){
    const c=shade(rail,.976+.08*Math.sin(j*2.73+.45))
    piece(t,.041*j,.032,.412,-.183,.779,-.251,.02,c)
    seat(t,.041*j,c)
  }
}

export function maTables(t:Section){
  teakTable(t.turn(39.092,26.62,-.19))
  chair(t,38.726,26.015,-.652)
  chair(t,39.399,27.161,2.47)
  chair(t,38.61,26.998,-1.9)
  chair(t,37.112,31.224,.214)
  teakTable(t.turn(40.282,34.38,.21))
  chair(t,40.623,33.653,.229)
  chair(t,40.176,35.206,-2.934)
}
