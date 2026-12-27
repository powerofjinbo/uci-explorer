import type {Section} from './construction'
import {ALUMINUM,GLASS,LOUVER,MEMBRANE,SANDED} from './mesh'
import {highRoof,midRoof,notch,east,sand,trim,quarter} from './ecologyOnePlan'

const metal='#9d9787',lip='#d3cab8',ash='#726956'
export const roofGlass=(u:number,v:number)=>Math.min(23.554,51.736-.00309*u-.582932*v)

// The south face is inclined at 30 degrees. A narrow flat strip
// separates it from the taller north-facing vertical band.
function monitor(s:Section,detail:boolean){
  const {at,g}=s
  const z=47.077,b=52.363,a=notch+.082,k=east-.059
  // The leading edge of the tilted plane is not exactly parallel
  // to the north glazing. Intersect it with the flat strip per rib.
  const start=(u:number)=>(51.736-.00309*u-23.554)/.582932
  const lo=highRoof-.042
  const point=(x:number,v:number)=>at(x,roofGlass(x,v),v)
  const count=detail?18:1
  for(let j=0;j<count;j++){
    const u=a+(k-a)*j/count,x=a+(k-a)*(j+1)/count
    const y=start(u),right=start(x)
    g.quad(point(u,y),point(u,b),point(x,b),point(x,right),'#c7c3b9',MEMBRANE)
    g.quad(at(u,lo,z),point(u,z),point(x,z),at(x,lo,z),sand,SANDED)
    g.quad(point(u,z),point(u,y),point(x,right),point(x,z),lip,ALUMINUM)
    if(!detail)continue
    const t=s.turn(x,z,Math.PI)
    t.face(.082,x-u-.08,21.548,23.226,.022,'#506167',GLASS)
    t.box(.039,22.396,.073,.081,2.194,.158,trim,ALUMINUM)
    t.box((x-u)*.5,21.521,.064,x-u,.147,.211,metal,ALUMINUM)
    t.box((x-u)*.5,23.257,.073,x-u,.131,.239,lip,ALUMINUM)
    s.pipe([x,roofGlass(x,right)+.017,right],[x,roofGlass(x,b)+.017,b],.023,lip,5)
    if(j%3===0)s.pipe([x,23.575,z],[x,23.575,right],.019,metal,5)
  }
  for(const [u,sign] of [[a,-1],[k,1]]){
    const t=s.turn(u,0,-sign*quarter)
    const y=start(u),h=roofGlass(u,y)
    const p=at(u,lo,y),q=at(u,h,y),r=at(u,lo,b)
    if(sign>0)g.tri(p,q,r,sand,SANDED)
    else g.tri(p,r,q,sand,SANDED)
    t.face(sign===1?-y:z,sign===1?-z:y,lo,h,0,sand,SANDED)
    s.pipe([u,h+.04,y],[u,highRoof+.042,b],.053,lip,7)
  }
  s.box((a+k)*.5,23.558,z+.017,k-a+.081,.081,.14,lip,ALUMINUM)
  s.box((a+k)*.5,highRoof+.081,b-.041,k-a+.118,.13,.225,metal,ALUMINUM)
}

// A small spherical cap above the octagonal room, substantially lower
// than the outer parapet. A cylinder would put all its returns too high.
export const lanternRadius=2.51
export const lanternHeight=(r:number)=>18.122-3.59+Math.sqrt(3.59**2-r*r)
function lantern(s:Section,detail:boolean){
  const t=s.turn(12.411,42.981)
  const rings=detail?7:4,n=detail?36:16
  const at=(i:number,j:number)=>{
    const a=j*Math.PI*2/n,r=lanternRadius*i/rings
    return t.at(r*Math.sin(a),lanternHeight(r),r*Math.cos(a))
  }
  t.post(0,midRoof-.051,0,2.738,.183,metal,n,2.718,MEMBRANE)
  t.post(0,midRoof+.092,0,2.588,.062,lip,n,2.563,ALUMINUM)
  for(let j=0;j<n;j++){
    const c='#9fa6a0'
    t.g.tri(at(0,0),at(1,j),at(1,j+1),c,ALUMINUM)
    for(let i=1;i<rings;i++){
      t.g.quad(at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1),c,ALUMINUM)
    }
    if(!detail||j%3)continue
    for(let i=0;i<rings;i++){
      const a=j*Math.PI*2/n,r=lanternRadius*i/rings,d=r+lanternRadius/rings
      t.pipe([r*Math.sin(a),lanternHeight(r)+.01,r*Math.cos(a)],
        [d*Math.sin(a),lanternHeight(d)+.01,d*Math.cos(a)],.018,lip,5)
    }
  }
  if(detail)t.post(0,18.103,0,.165,.055,metal,14,.119)
}

function plant(s:Section,detail:boolean){
  const h=highRoof
  for(const [x,z,w,d,y] of [[52.818,57.21,4.063,3.307,21.607],[29.205,45.683,3.401,2.727,22.141]]){
    const a=s.turn(x,z),b=y-h
    a.box(0,h+b*.5,0,w,b,d,metal,LOUVER)
    a.box(0,y+.032,0,w+.056,.074,d+.052,lip,ALUMINUM)
    if(detail){
      a.box(0,h+.067,0,w+.23,.159,d+.229,ash,MEMBRANE)
      for(let i=0;i<3;i++)a.box((i-1)*w/3,y+.096,0,.045,.084,d,ash,ALUMINUM)
    }
  }
  s.box(29.213,23.079,45.67,1.132,1.916,1.187,'#887e6a',LOUVER)
  s.box(29.213,24.187,45.67,1.408,.348,1.422,'#bbad9a',ALUMINUM)
  if(!detail)return
  for(const [u,v,r] of [[3.959,52.991,.346],[2.852,49.135,.268],[7.892,54.188,.461],
    [6.579,57.809,.282],[10.195,59.106,.379],[11.194,50.414,.338],[32.812,58.904,.436],
    [31.831,61.579,.19],[32.133,55.831,.235],[51.355,42.957,.248]]){
    s.post(u,h-.007,v,r*1.187,.262,metal,10,r*1.184,LOUVER)
    s.post(u,h+.251,v,r*1.249,.084,lip,10,r*1.213,ALUMINUM)
    s.post(u,h+.316,v,r,.082,ash,12,r*.95)
  }
  for(let i=0;i<3;i++){
    const u=53.063+i*.284
    s.pipe([u,h+.16,58.947],[u,h+.16,62.762],.047,lip,6)
    s.pipe([u,h+.16,62.762],[43.616,h+.16,62.762],.047,lip,6)
  }
}
export function oneRoof(s:Section,detail:boolean){
  monitor(s,detail)
  lantern(s,detail)
  plant(s,detail)
}
