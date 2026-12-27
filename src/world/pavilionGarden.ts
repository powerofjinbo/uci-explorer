import {parkedBike} from './fixtures'
import {ShapeUtils,Vector2} from 'three'
import type {Section} from './construction'
import type {BankPlant} from './flowerBanks'
import {ALUMINUM,FORMED,GRANITE,LIGHT,MULCH,type XYZ} from './mesh'
import {plan,pavilionGrid,type XY} from './surveySites'
import {eastGrade,bank,contains} from './pavilionSite'
import {iron,steel,light} from './pavilionPlan'

// Separate seats and sloping cushion backs on a continuous steel frame.
const tubular='#3e4343',linen='#c0c0b6'
function chair(s:Section,x:number,z:number,a:number,doubled=false){
  const y=eastGrade(x,z)+.003,q=s.turn(x,z,a)
  const n=doubled?2:1,w=n*.718
  q.box(0,y+.326,0,w,.068,.707,tubular,ALUMINUM)
  for(let i=0;i<n;i++){
    const u=(i-(n-1)*.5)*.718
    q.box(u,y+.412,.042,.692,.126,.634,linen)
    const p=(x:number,h:number,off:number):XYZ=>q.at(u+x,y+.386+h,-.264-.208*h+off)
    q.g.quad(p(.342,0,0),p(.342,.493,0),p(-.342,.493,0),p(-.342,0,0),linen)
    q.g.quad(p(.342,.493,0),p(.342,.493,-.112),p(-.342,.493,-.112),p(-.342,.493,0),linen)
    q.g.quad(p(-.342,0,-.112),p(-.342,.493,-.112),p(.342,.493,-.112),p(.342,0,-.112),'#8b8c86')
    for(const side of [-1,1]){
      const x=.34*side
      const b=side>0?0:-.112
      q.g.quad(p(x,0,b),p(x,.493,b),p(x,.493,-b-.112),p(x,0,-b-.112),linen)
      q.g.rod(p(x,.005,-.126),p(x,.456,-.126),.029,tubular,4)
    }
    for(const h of [.057,.399]){
      q.g.rod(p(-.347,h,-.123),p(.347,h,-.123),.025,tubular,4)
    }
  }
  for(const sign of [-1,1]){
    const dx=(w*.5+.014)*sign
    for(const v of [-.329,.329])q.box(dx,y+.322,v,.035,.643,.038,tubular,ALUMINUM)
    for(const h of [.03,.648])q.box(dx,y+h,0,.055,.041,.727,tubular,ALUMINUM)
  }
}
function table(s:Section,x:number,z:number,a:number,tall=false){
  const q=s.turn(x,z,a),y=eastGrade(x,z),ht=tall?.732:.484
  const r=tall?.421:.273
  q.box(0,y+ht,0,r*2+.087,.043,r*2+.082,tubular,ALUMINUM)
  for(const sign of [-1,1]){
    for(const d of [-r,r])q.box(r*sign,y+ht*.5,d,.036,ht,.035,iron)
    q.box(r*sign,y+.018,0,.036,.036,2*r,iron)
    q.box(0,y+ht*.39,r*sign,2*r,ht*.080,.041,iron)
  }
  q.box(0,y+ht+.024,0,2*r,.011,2*r,'#7b7c77')
}
function seating(s:Section){
  // The grouping at the time of the survey. Individual chairs face
  // one another across low tables instead of aligning with the stairs.
  for(const [x,z,a]of [[19.898,11.274,-.117],[21.122,17.967,.144],[25.694,15.946,-.536]]){
    const c=Math.cos(a),b=Math.sin(a)
    chair(s,x-1.387*c,z-1.387*b,a-Math.PI*.5,true)
    chair(s,x+1.39*c,z+1.39*b,a+Math.PI*.5,true)
    table(s,x,z,a)
    table(s,x-.911*b,z+.911*c,a-.118)
  }
  for(const [u,v,t]of [[23.334,8.184,-.109],[24.943,8.181,.089],[19.145,14.629,.338],
    [20.071,14.611,-.235],[22.681,14.293,-.119],[23.937,12.883,3.01],[25.014,12.638,2.69],
    [22.812,21.113,1.387],[22.817,20.26,1.526],[17.805,20.917,-1.998],
    [19.187,18.733,-1.259],[19.573,17.391,-1.707],[16.809,7.472,.549],[17.853,7.424,.336]]){
    chair(s,u,v,t)
  }
  for(const [u,v,t]of [[24.238,10.949,.401],[20.475,21.038,-.32],[16.65,9.029,.507]]){
    table(s,u,v,t,true)
  }
}

const island:XY[]=[
  [26.932,7.715],[30.292,7.815],[31.445,8.044],[32.244,8.375],[32.788,8.832],[33.136,9.491],
  [33.329,10.241],[33.292,10.999],[33.005,11.724],[32.419,12.532],[31.019,13.364],
  [29.977,14.175],[29.344,14.557],[28.522,14.754],[27.854,14.704],[27.107,14.363],
  [26.556,13.858],[26.113,13.157],[25.923,12.494],[25.922,11.887],[26.058,10.699],[26.616,9.687],
]
function plantBed(s:Section,pts:XY[],base:number,skip:number[]){
  const indices=ShapeUtils.triangulateShape(pts.map(p=>new Vector2(...p)),[])
  const g=s.g,top=base+.331
  const p=(i:number)=>s.at(pts[i][0],base,pts[i][1])
  for(const [a,b,c]of indices)g.tri(p(a),p(c),p(b),'#705037',MULCH)
  for(let i=0;i<pts.length;i++){
    const a=pts[i],b=pts[(i+1)%pts.length]
    const w=Math.hypot(b[0]-a[0],b[1]-a[1])
    const q=s.turn(...a,Math.atan2(b[1]-a[1],b[0]-a[0]))
    const seat=!skip.includes(i),h=seat?top:base+.026
    q.box(w*.5,h-.421,0,w+.083,.819,seat?.424:.146,'#b8ac98',FORMED)
    if(!seat)continue
    q.box(w*.5,h,0,w+.118,.086,.451,'#dbcfb9',GRANITE)
    q.box(0,h+.046,0,.012,.011,.429,'#877867')
    q.box(w*.5,base-.008,-.217,w,.079,.022,'#756b5e')
  }
}

function racks(s:Section){
  const y=eastGrade(30.815,5.132)
  for(let i=0;i<6;i++){
    const q=s.turn(27.951+i*.882,5.196,.246)
    for(const sign of [-1,1]){
      const v=sign*.401
      q.post(0,y-.04,v,.027,.771,iron,7)
      q.post(0,y-.04,v,.078,.083,iron,8)
      q.pipe([0,y+.721,v],[0,y+.814,v*.796],.029,steel)
    }
    q.pipe([0,y+.811,-.32],[0,y+.811,.32],.028,steel)
  }
}
function fixtures(s:Section){
  for(const [i,color]of [[1,'#70483b'],[4,'#3a616d']] as const){
    const x=28.154+i*.882
    parkedBike(s.g,...s.at(x,eastGrade(x,5.188)+.006,5.188),s.grid.angle+1.795,color)
  }
  for(const [u,v,a]of [[23.578,26.148,-.601],[41.256,12.618,-.566],[13.904,35.332,.466],[-31.64,15.27,3.334]]){
    const q=s.turn(u,v,a),y=u>0?eastGrade(u,v):.201
    const h=y+4.71
    q.post(0,y-.587,0,.084,5.457,'#333d41',10,.064,ALUMINUM)
    q.post(0,y-.308,0,.132,.688,iron,8,.119)
    q.box(0,h,-.311,.247,.117,.759,tubular,ALUMINUM)
    q.box(0,h-.067,-.398,.192,.033,.534,light,LIGHT)
  }
}
export function pavilionGarden(s:Section){
  plantBed(s,island,1.914,[8,9,16,17,18,19,20,21])
  seating(s)
  racks(s)
  fixtures(s)
}

export function pavilionBeds(plant:BankPlant[],rnd:()=>number){
  const fill=(u:number,v:number,w:number,h:number,base?:number)=>{
    const [x,z]=plan(pavilionGrid,u,v)
    plant.push({x,z,w,d:w*(.742+.207*rnd()),yaw:rnd()*6.283,top:h,base,
      low:true,flower:0,light:.627+.504*rnd(),hedge:true})
  }
  for(let i=0;i<49;i++){
    const phi=i*2.39996,r=.498*Math.sqrt(i+1)
    const x=29.296+r*Math.cos(phi),z=11.285+.933*r*Math.sin(phi)
    if(contains(island,x,z))fill(x,z,.776+rnd()*.514,.28+rnd()*.289,1.914)
  }
  for(let i=1;i<bank.length;i++){
    const a=bank[i-1],b=bank[i],l=Math.hypot(b[0]-a[0],b[1]-a[1])
    for(let j=0;j<l*1.439;j++){
      const t=(j+.123)/(l*1.44)
      const d=.971+rnd()*1.421
      const u=a[0]+(b[0]-a[0])*t+.63*d,v=a[1]+(b[1]-a[1])*t+.776*d
      fill(u,v,.912+rnd()*.677,.414+.567*rnd())
    }
  }
  for(let i=0;i<20;i++){
    const v=-1.93-.58*i
    const w=.741+rnd()*.351
    fill(-41.477+.164*v,v,w,.573+rnd()*.531)
    if(i<16)fill(-36.618+.306*v,v,.862+rnd()*.692,.661+rnd()*.242)
  }
  for(const [u,v,r,h]of [[-29.613,17.144,2.557,.753],[-24.872,26.447,2.227,.724],
    [-19.559,36.025,1.886,.478],[-37.227,-.468,1.714,.411]]){
    for(let i=0;i<22;i++){
      const a=2.39996*i,d=r*Math.sqrt((i+1)/22)
      fill(u+d*Math.cos(a),v+d*Math.sin(a),.789+rnd()*.473,h*(.633+rnd()*.452))
    }
  }
}
