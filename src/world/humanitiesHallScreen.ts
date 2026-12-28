import type {Section} from './construction'
import {SANDED,type XYZ} from './mesh'
import {bay,ceiling,east,north,south,terrace,west} from './humanitiesHallPlan'

const ivory='#f0e7d7',bone='#e7ded0',chalk='#e6d7c6'
const base=6.213,cap=10.195
type Ring=XYZ[]
// Work around a portal starting on the sill, counterclockwise from the
// outside. Return the straight flats between the four radiused corners.
function round(w:number,lo:number,hi:number,d:number,r:number):Ring{
  const ring:Ring=[]
  for(let k=0;k<4;k++)for(let j=0;j<=2;j++){
    const a=(k-1+j*.5)*Math.PI*.5
    ring.push([(k<2?w-r:r-w)+r*Math.cos(a),
      (k===0||k===3?lo+r:hi-r)+r*Math.sin(a),d])
  }
  return ring
}
const lip=round(.503,7.311,9.454,1.054,.129)
const bevel=round(.439,7.381,9.384,1.039,.113)
const bore=round(.394,7.478,9.254,.671,.089)
const back=round(.409,7.457,9.287,.531,.101)
const rectangle=(w:number,lo:number,hi:number,d:number):Ring=>[[w,lo,d],[w,hi,d],[-w,hi,d],[-w,lo,d]]
const farLip=rectangle(.501,7.312,9.45,1.02)
const farBack=rectangle(.391,7.461,9.262,.541)

// The reveal projects further than the recessed vertical joint. Each
// shoulder runs out to a different line at the beam and at the cornice.
function border(near:boolean):Ring{
  if(!near)return rectangle(bay/2,base,cap,.45)
  const b:Ring=[]
  const corner:Ring=[[.686,base,.444],[bay/2,base,.444],[bay/2,7.371,.607],
    [bay/2,9.407,.607],[bay/2,cap,.445],[.674,cap,.445]]
  b.push(...corner)
  for(const [x,y,d] of [...corner].reverse())b.push([-x,y,d])
  return b
}

function screen(s:Section,n:number,near:boolean){
  const length=bay*n,outer=border(near)
  for(let i=0;i<n;i++){
    const center=(i+.5)*bay
    const place=([x,y,d]:XYZ)=>s.at(center+x,y,d)
    const edge=outer.map(([x,y,d])=>{
      const u=x===-bay/2&&!i?-d:x===bay/2&&i===n-1?length+d:center+x
      return s.at(u,y,d)
    })
    const join=(a:Ring,b:Ring,color:string,inside=false)=>{
      for(let j=0;j<a.length;j++){
        const k=(j+1)%a.length
        if(inside)s.g.quad(a[k],a[j],b[j],b[k],color,SANDED)
        else s.g.quad(a[j],a[k],b[k],b[j],color,SANDED)
      }
    }
    const shoulder=(near?lip:farLip).map(place)
    const inner=(near?back:farBack).map(place)
    join(edge,shoulder,i%6===3?bone:ivory)
    if(near){
      const face=bevel.map(place),throat=bore.map(place)
      join(shoulder,face,ivory)
      join(face,throat,chalk)
      join(throat,inner,bone)
    }else join(shoulder,inner,bone)
    join(edge,inner,'#d9c9b5',true)
  }
  // The folded upper edge mitres into its neighbour at each corner.
  const at=(h:number,d:number,side:number)=>s.at(side?length+d:-d,h,d)
  const strip=(a:number,b:number,c:number,d:number,color:string)=>{
    s.g.quad(at(a,b,0),at(a,b,1),at(c,d,1),at(c,d,0),color,SANDED)
  }
  strip(cap,near?.445:.45,10.752,.117,'#e5d8c6')
  strip(10.752,.117,10.836,.112,ivory)
  strip(10.836,.112,10.897,-.031,'#e4dacc')
  strip(5.632,.083,base,.099,'#ede2d3')
  strip(base,.099,base,near?.444:.45,'#cdbca8')
  // Sloping returns between the outer frame, the walking surface and
  // the soffit. The inner faces are visible from the stair landing.
  strip(base,near?.444:.45,terrace,-.042,'#d3c3ae')
  strip(ceiling+.018,-.036,cap,near?.445:.45,'#bca990')
  if(near){
    for(let i=1;i<n;i+=2){
      const x=bay*i
      s.pipe([x,cap,.447],[x,10.749,.123],.0055,'#a69989',4)
    }
  }
}

export function humanitiesScreen(s:Section,near:boolean){
  screen(s.turn(east,north,Math.PI),30,near)
  screen(s.turn(west,north,Math.PI/2),25,near)
  screen(s.turn(west,south),30,near)
  screen(s.turn(east,south,-Math.PI/2),25,near)
}
