import type {Section} from './construction'
import {ALUMINUM,BRONZE,BUFF_BLOCK,CHECK_TILE,GLAZED_TILE,LIGHT,STANDING_SEAM,SANDED,type XYZ} from './mesh'
import {baseboard,bronze,capstone,cream,graphite,ink,straw,seal,check,quarters} from './studentDetails'

export const belfry={x:-63.29954,z:2.40423,halfU:2.213,halfV:3.885,
  peak:14.11849,slopeU:.68746,slopeV:.37906,edge:12.938}
export function bellHeight(u:number,v:number){
  return belfry.peak-Math.max(belfry.slopeU*Math.abs(u),belfry.slopeV*Math.abs(v))
}

function cap(s:Section,detail:boolean){
  const {peak,edge,slopeU,slopeV}=belfry
  const w=(peak-edge)/slopeU,d=(peak-edge)/slopeV
  const rim=[[-w,-d],[-w,d],[w,d],[w,-d]]
  for(const [i,[x,z]] of rim.entries()){
    const [X,Z]=rim[(i+1)%4]
    s.g.tri(s.at(x,edge,z),s.at(X,edge,Z),s.at(0,peak,0),'#5c6982',STANDING_SEAM)
    s.g.tri(s.at(X,edge-.079,Z),s.at(x,edge-.079,z),s.at(0,peak-.079,0),graphite)
    s.run(x,z,X,Z,edge-.077,.142,.172,ink,ALUMINUM)
    if(!detail)continue
    s.pipe([x,edge+.01,z],[0,peak+.014,0],.043,graphite,6)
    const n=i%2===0?9:5
    for(let j=1;j<n;j++){
      const f=j/n
      s.pipe([x+(X-x)*f,edge+.007,z+(Z-z)*f],[0,peak,0],.011,graphite,5)
    }
  }
  for(const x of [-1.296,1.296])for(const z of [-2.61,2.61])
    s.box(x,11.631,z,.179,2.887,.188,ink,ALUMINUM)
}

// Cast bell with a concave interior and a turned, flared lip. The
// visible bell is suspended on a yoke inside the open louvres.
function bell(s:Section){
  const gold='#865936',dark='#49382f'
  const rim=[[.616,7.684],[.642,7.742],[.616,7.804],[.536,7.849],[.474,7.979],
    [.417,8.191],[.387,8.474],[.369,8.561],[.288,8.624],[.118,8.681]] as const
  const n=20
  const point=(j:number,k:number,d=0)=>{
    const a=j*Math.PI*2/n
    const [r,h]=rim[k]
    return s.at((r+d)*Math.cos(a),h,(r+d)*Math.sin(a))
  }
  for(let j=0;j<n;j++){
    for(let i=0;i+1<rim.length;i++){
      s.g.quad(point(j,i),point(j,i+1),point(j+1,i+1),point(j+1,i),gold,BRONZE)
      s.g.quad(point(j+1,i,-.038),point(j+1,i+1,-.038),point(j,i+1,-.038),point(j,i,-.038),dark,BRONZE)
    }
    s.g.quad(point(j,0),point(j+1,0),point(j+1,0,-.038),point(j,0,-.038),gold,BRONZE)
  }
  for(const [y,r] of [[7.829,.564],[8.371,.406],[8.432,.403]])
    s.post(0,y,0,r,.021,bronze,20,r,BRONZE)
  s.post(0,7.551,0,.036,1.407,'#54433a',8)
  s.post(0,7.566,0,.086,.113,seal,9,.108)
  s.box(0,8.92,0,.287,.182,6.428,ink,ALUMINUM)
  s.box(0,8.744,0,.407,.206,.641,bronze)
}

function dial(s:Section,width:number){
  const cx=width*.5,h=4.348,r=.647
  const q=(a:number,d:number,v:number):XYZ=>[cx+Math.sin(a)*d,h+Math.cos(a)*d,v]
  for(let j=0;j<32;j++){
    const a=j*Math.PI/16,b=(j+1)*Math.PI/16
    s.pipe(q(a,r,.071),q(b,r,.071),.008,bronze,5)
  }
  for(let j=0;j<12;j++){
    const a=j*Math.PI/6
    s.pipe(q(a,r*.669,.074),q(a,r*.94,.074),.054,'#ffdb8e',7)
    s.pipe(q(a,r*.684,.119),q(a,r*.953,.119),.041,ink,7)
  }
  for(const [a,w] of [[-1.047,.33],[.878,.474]])s.pipe(q(a,-.089,.142),q(a,w,.142),.044,ink,6,.021)
  s.pipe(q(0,0,.131),q(0,0,.189),.061,bronze,10)
  // The backlit relief sits above the tile band, below the dial.
  const contour=[[-1.341,2.53,2.467],[-1.24,2.828,2.534],[-1,3.023,2.67],
    [-.724,3.126,2.824],[-.46,3.243,2.674],[-.135,3.261,2.653],[.282,3.229,2.643],
    [.534,3.154,2.727],[.864,3.028,2.845],[1.198,2.791,2.708],[1.337,2.629,2.559]]
  for(let i=1;i<contour.length;i++){
    const [x,y,b]=contour[i-1],[u,v,l]=contour[i]
    s.g.quad(s.at(cx+x,b,.184),s.at(cx+u,l,.184),s.at(cx+u,v,.184),s.at(cx+x,y,.184),ink)
    s.pipe([cx+x,y,.05],[cx+u,v,.05],.055,'#e7c695',6)
    s.pipe([cx+x,y,.142],[cx+u,v,.142],.041,graphite,6)
  }
  for(const [a,b] of [[-.547,-.68],[-.354,-.129],[.128,.021],[.335,.461]]){
    s.pipe([cx+a,2.833,.184],[cx+b,2.466,.178],.107,ink,8,.076)
    s.pipe([cx+b,2.466,.178],[cx+b+.119,2.453,.176],.076,ink,8,.04)
  }
  s.box(cx,.477,.026,.425,.055,.141,'#edc178',LIGHT)
}

export function studentBell(s:Section,detail:boolean){
  const {x,z,halfU:u,halfV:v}=belfry
  const t=s.turn(x,z),w=2*u,d=2*v
  const base=-6.971,top=10.76
  for(const i of [-1,1])for(const j of [-1,1]){
    const a=i*(u-.68),b=j*(v-1.098)
    t.box(a,(base+.391)/2,b,1.363,.391-base,2.206,baseboard,GLAZED_TILE)
    t.box(a,4.532,b,1.346,8.305,2.184,straw,BUFF_BLOCK)
    t.box(i*(u-.693),9.72,j*(v-1.14),1.272,2.074,2.102,'#c18e54',SANDED)
    if(detail)for(const y of [-5.733,.322,8.686,top])
      t.box(a,y,b,1.381,.078,2.214,y>0?capstone:bronze)
  }
  const walls=[
    [t.turn(-u,-v,Math.PI/2),d,2.181],[t.turn(u,v,-Math.PI/2),d,2.181],
    [t.turn(u,-v,Math.PI),w,1.348],[t.turn(-u,v),w,1.348],
  ] as const
  for(const [i,[side,L,end]] of walls.entries()){
    const f=side.turn(end,0)
    const span=L-2*end,wide=i<2
    const low=wide?5.462:5.827
    f.block(-.012,span+.012,base,.352,-.583,-.063,baseboard,GLAZED_TILE)
    f.block(-.008,span+.008,1.889,low,-.404,-.063,straw,BUFF_BLOCK)
    side.box(L/2,.319,.009,L,.095,.043,bronze,GLAZED_TILE)
    side.box(L/2,8.687,-.111,L,.079,.226,cream)
    if(detail){
      check(f,0,span,1.881,-.062,wide?3:2)
      for(const a of [.553,L-.553]){
        quarters(side,a,-.673,.014)
        side.face(a-.153,a+.153,-4.931,-1.257,.014,cream,CHECK_TILE,2,24)
      }
      if(i===0)dial(f.turn(0,-.062),span)
    }
    // The long faces and the end faces have independent blade pitches.
    for(let j=0;j<9;j++){
      const h=(wide?5.853:6.488)+j*(wide?.799:.729)
      const size=L-(j<7?end*1.526:.832)
      side.box(L*.5,h,.046,size,.141,.752,ink,ALUMINUM)
      if(detail)side.box(L*.5,h+.061,.417,size+.019,.028,.091,graphite)
    }
    for(const y of [11.5,12.278])side.box(L/2,y,-.746,L-1.083,.145,.191,ink,ALUMINUM)
  }
  if(detail)bell(t)
  cap(t,detail)
}
