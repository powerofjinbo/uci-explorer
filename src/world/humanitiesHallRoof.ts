import type {Section} from './construction'
import {ALUMINUM,LIGHT,LOUVER,MEMBRANE,PANTILES,SANDED,type XYZ} from './mesh'
import {tapered} from './humanitiesHallStructure'
import {duct,roofUnit} from './roofWorks'
import {ceiling,depth,east,north,south,span,u,v,west} from './humanitiesHallPlan'

const tile=['#ad634e','#b26857','#b46d5b','#ac614f']
const zinc='#c3b9ac',stone='#e3d9c9',soffit='#b09f89'
export const valley=10.915,rise=.909
const corners=(x:number,z:number,h:number,w:number,d:number):XYZ[]=>[
  [x-w,h,z-d],[x-w,h,z+d],[x+w,h,z+d],[x+w,h,z-d],
]

// A tapered ring of four true pitches. Opposite slopes have different
// falls per metre. Keep the clay courses parallel to the local valley.
function slopes(s:Section,bottom:XYZ[],top:XYZ[],shade:string,material:number){
  for(let i=0;i<4;i++){
    const j=(i+1)%4
    const a=bottom[i],b=bottom[j],c=top[j],d=top[i]
    const length=Math.hypot(b[0]-a[0],b[2]-a[2])
    const offset=(length-Math.hypot(c[0]-d[0],c[2]-d[2]))/2
    const run=Math.hypot(c[1]-b[1],i%2?c[2]-b[2]:c[0]-b[0])
    if(offset>=length/2-.0001){
      s.g.tri(s.at(...a),s.at(...b),s.at(...c),shade,material)
      s.g.mapUV(0,0,length,0,length/2,run)
    }else{
      s.g.quad(s.at(...a),s.at(...b),s.at(...c),s.at(...d),shade,material)
      s.g.mapUV(0,0,length,0,length-offset,run,offset,run)
    }
  }
}

// A rectangular inclined concrete strut, with a horizontal bottom
// section at its joint to the roof and a vertical end cut at the crown.
function diagonal(s:Section,a:XYZ,b:XYZ,w:number,h:number){
  const t=s.turn(a[0],a[2],Math.atan2(b[2]-a[2],b[0]-a[0]))
  const length=Math.hypot(b[2]-a[2],b[0]-a[0])
  const face=(x:number,y:number)=>[
    t.at(x,y-h,-w/2),t.at(x,y-h,w/2),t.at(x,y,w/2),t.at(x,y,-w/2)]
  const p=face(0,a[1]),q=face(length,b[1])
  for(let i=0;i<4;i++){
    const j=(i+1)%4
    s.g.quad(p[i],q[i],q[j],p[j],i===0?soffit:stone,SANDED)
  }
}

function canopy(s:Section,i:number,j:number,near:boolean){
  const x=u(i+.5),z=v(j+.5),w=span/2,d=depth/2
  const open=i===0&&j<4,sky=i===2&&j<2
  const f=open?.496:sky?.247:0,k=open?1.035:rise
  const h=valley+k*(1-f),a=w*f,b=d*f
  const color=tile[(i+j*3)%tile.length]
  slopes(s,corners(x,z,valley,w,d),corners(x,z,h,a,b),color,PANTILES)
  if(open||sky){
    s.curb(x-a,x+a,z-b,z+b,ceiling,h+.067,stone,zinc,.182)
    if(open){
      for(const pt of corners(x,z,h+.107,a-.076,b-.076)){
        diagonal(s,pt,[x,11.934,z],.294,.414)
      }
      s.box(x,11.757,z,.455,.402,.455,stone,SANDED)
    }else{
      slopes(s,corners(x,z,h+.102,a,b),corners(x,z,12.124,.023,.023),'#e5e0d6',ALUMINUM)
      s.lid(x-.026,x+.026,z-.026,z+.026,12.125,'#e3ded2',ALUMINUM)
    }
  }
  // Leave the four X-braced openings genuinely open through the
  // soffit. The opaque lanterns have diffusers on the underside.
  const plate=(l:number,r:number,p:number,q:number)=>s.block(l,r,ceiling,valley-.026,p,q,soffit,SANDED)
  if(open){
    plate(x-w,x-a,z-d,z+d)
    plate(x+a,x+w,z-d,z+d)
    plate(x-a,x+a,z-d,z-b)
    plate(x-a,x+a,z+b,z+d)
  }else plate(x-w,x+w,z-d,z+d)
  if(!near)return
  for(const t of corners(x,z,valley+.026,w-.014,d-.014)){
    const q:XYZ=[x+(t[0]-x)*f,h+.022,z+(t[2]-z)*f]
    s.pipe(t,q,.046,'#b66351',6)
  }
  if(open)pendant(s,x,z)
  if(sky)s.block(x-a,x+a,ceiling-.043,ceiling+.024,z-b,z+b,'#ede7db')
}

// A central pendant hangs under each cruciform beam. The short neck
// and turned amber globe can be seen through the upper screen.
function pendant(s:Section,x:number,z:number){
  s.post(x,8.756,z,.011,2.871,'#645545',5)
  s.post(x,8.721,z,.057,.09,'#685948',8,.038,ALUMINUM)
  const bulb=(i:number,j:number)=>{
    const t=Math.PI*i/5,a=Math.PI*2*j/9,r=.166*Math.sin(t)
    return s.at(x+r*Math.cos(a),8.575-.167*Math.cos(t),z+r*Math.sin(a))
  }
  for(let j=0;j<9;j++){
    s.g.tri(bulb(0,j),bulb(1,j),bulb(1,j+1),'#efbd71',LIGHT)
    for(let i=1;i<4;i++)s.g.quad(bulb(i,j),bulb(i+1,j),bulb(i+1,j+1),bulb(i,j+1),'#efbd71',LIGHT)
    s.g.tri(bulb(4,j),bulb(5,j),bulb(4,j+1),'#efbd71',LIGHT)
  }
}

// The long opening is a third-floor court. Four cross beams remain
// above it. Only its west end has a deck carrying the equipment.
function court(s:Section,near:boolean){
  const a=u(2),b=u(4),c=v(2),d=v(3),floor=10.306
  s.block(a,7.64,9.983,floor,c,d,'#968b7a',MEMBRANE)
  for(const z of [c,d]){
    s.box((a+b)/2,10.406,z,b-a+.28,.889,.276,stone,SANDED)
    s.box((a+b)/2,10.84,z,b-a+.27,.087,.287,zinc,ALUMINUM)
  }
  for(const x of [a,7.646,b])s.box(x,10.365,(c+d)/2,.216,.765,d-c,stone,SANDED)
  for(const x of [10.676,13.736,16.784,19.832]){
    tapered(s,x,(c+d)/2,[[9.525,.868,d-c],[9.86,.601,d-c],[10.1245,.308,d-c]],stone,SANDED)
  }
  s.block(21.655,b,9.764,10.237,54.21,56.898,zinc,ALUMINUM)
  s.box(21.644,9.992,55.549,.043,.327,2.554,'#807972',LOUVER,3,2)
  for(const [j,z] of [53.546,55.159,57.003,58.497].entries()){
    const tint=j<2?'#d1d1c8':'#926955'
    if(near){
      roofUnit(s,5.831,z,floor,1.344,1.06,1.306,0,tint)
      duct(s,6.494,z,7.342,z,10.702,.622,.784,'#b9b1a1')
      s.box(7.266,10.798,z,.319,1.014,.661,zinc,ALUMINUM)
    }else s.box(6.033,11.001,z,1.968,1.382,1.11,tint)
  }
}

export function humanitiesRoof(s:Section,near:boolean){
  for(let i=0;i<5;i++)for(let j=0;j<5;j++){
    if(j!==2||i<2||i>3)canopy(s,i,j,near)
  }
  court(s,near)
  for(let i=1;i<5;i++){
    const x=u(i),z=v(i)
    if(i===3){
      for(const [a,b] of [[north,v(2)],[v(3),south]])s.box(x,valley+.006,(a+b)/2,.126,.048,b-a,'#a78372',ALUMINUM)
    }else s.box(x,valley+.006,v(2.5),.126,.048,south-north,'#a78372',ALUMINUM)
    s.box(u(2.5),valley+.012,z,east-west,.128,.116,'#b08873',ALUMINUM)
  }
  if(!near)return
  for(let i=0;i<=5;i++)for(let j=0;j<=5;j++){
    if(i===2||j===1||j===4||((i===4||i===2)&&(j===2||j===3))){
      s.box(u(i),11.016,v(j),.422,.175,.42,zinc,ALUMINUM)
    }
  }
  for(const x of [-.762,2.01,6.237,8.351,10.902])s.box(x,11.089,v(1),.207,.212,.798,zinc,ALUMINUM)
  for(const z of [39.838,42.298,46.005,48.089,50.092])s.box(u(2),11.093,z,.857,.204,.184,zinc,ALUMINUM)
}
