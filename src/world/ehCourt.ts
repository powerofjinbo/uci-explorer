import {Section} from './construction'
import {type Batch,type XYZ,CONCRETE,WOOD,AGGREGATE,ALUMINUM,MULCH,LIGHT,BRICK,TILES} from './mesh'
import {ehGrid} from './surveySites'
import {arcBand,tensionShade,polar,radial} from './arcs'
import {opening,bowlFloor as deck,arcX,arcZ,arcLow,arcHigh,startArc,endArc,
  arcSteps,arcLevel,a0,a1,eastRise,ehWalk,plazaY,entrance,eastWalk,westFlight,westCenter,apron,
  bowlRise,bowlSteps,pavingRadius,northWall,northGrade} from './ehSite'
import {type flight} from './plazas'
import {bins} from './fixtures'
import {TAU} from './campus'
import {cafe} from './terraceFurniture'

const cream='#ded6c4',cement='#bcb6ab',sand='#c8b9a5',stone='#bca389',metal='#767873',gold='#b38341'
const body='#bc7958',earth='#55442b'

// The plaza around the sails rises towards the south-west. The study
// floor stays level. Break the concentric seat walls at the side entries.
function pavilion(a:Section){
  const s=a.turn(...opening)
  s.post(0,11.866,0,9.499,.951,stone,84)
  arcBand(s,.043,9.476,0,TAU,deck-.255,deck,stone,'#c1ac98',CONCRETE,.741)
  for(const r of [3.561,6.146,8.849]){
    arcBand(s,r-.049,r+.049,0,TAU,deck-.045,deck+.009,cream,cream,AGGREGATE,.822)
  }
  for(let j=0;j<14;j++){
    const t=j*TAU/14
    s.run(...polar(3.632,t),...polar(9.199,t),deck+.004,.033,.01,'#8f7863')
  }
  for(const [a,b] of [[-2.014,-1.105],[-.718,1.873],[2.305,3.735]]){
    arcBand(s,7.236,9.527,a,b,deck-.259,14.146,'#a77559',stone,BRICK)
    arcBand(s,7.294,9.353,a,b,14.131,14.173,earth,earth,MULCH)
    for(const radius of [7.179,9.327])arcBand(s,radius,radius+.284,a,b,14.136,14.247,sand,cream,AGGREGATE)
    // Seating on the inward edge, with a narrow bullnose to the coping.
    arcBand(s,6.684,7.261,a+.017,b-.017,deck,13.284,stone,sand,AGGREGATE)
    arcBand(s,6.632,7.261,a+.014,b-.014,13.269,13.351,sand,cream,AGGREGATE)
  }
  for(let j=0;j<bowlSteps;j++){
    const width=2.751/bowlSteps,r=6.847+j*width,h=deck+bowlRise*(j+1)/bowlSteps
    arcBand(s,r,r+width+.001,1.879,2.299,deck-.041,h,stone,cream,AGGREGATE)
    arcBand(s,r+.057,r+.102,1.889,2.291,h,h+.006,cement,cement)
  }
  for(const theta of [1.932,2.236]){
    const f=(r:number,y:number)=>radial(s,r,theta,y)
    for(let j=0;j<=2;j++){
      const r=7.2+j*1.072
      s.g.rod(f(r,12.824),f(r,13.902+j*.449),.031,metal,6)
    }
    s.g.rod(f(6.85,13.745),f(9.608,14.884),.035,metal,7)
  }
  // A small fixed canopy and screen on the eastern arc sit below the
  // two fabric surfaces, partially visible through their curved edges.
  arcBand(s,5.921,8.347,-.432,.564,15.921,16.115,stone,cream,ALUMINUM,.412,true)
  for(const theta of [-.382,.042,.515]){
    const [x,z]=polar(7.478,theta)
    s.post(x,13.514,z,.081,2.471,metal,9)
    s.run(...polar(5.893,theta),...polar(8.37,theta),15.877,.112,.119,metal)
  }
  s.box(6.371,14.669,.282,.162,1.582,3.625,metal,ALUMINUM)
  s.box(6.279,14.651,.277,.038,1.442,3.422,'#e9e2ce')
  for(const v of [-1.224,1.776]){
    s.box(6.386,14.386,v,.089,3.148,.074,metal,ALUMINUM)
    s.box(6.383,deck+.038,v,.249,.068,.154,'#635e51')
    s.box(6.31,15.859,v,.291,.119,.147,'#585a56',ALUMINUM)
  }
  s.box(6.216,13.914,.272,.147,.028,3.467,metal,ALUMINUM)
  s.box(6.149,13.944,.272,.013,.046,3.457,'#454844',ALUMINUM)
  // Two layers of tensioned fabric. Each mast is located at a support
  // point and leans out by a few degrees to take the horizontal load.
  const sails:[string,XYZ[],number,number][]=[
    ['#e5b56d',[[-6.221,15.895,-2.796],[-.825,16.414,-6.479],[7.923,17.193,-4.521],[-4.718,15.941,4.164]],.215,.276],
    ['#a94838',[[-6.174,17.199,-2.766],[7.926,17.91,-4.54],[4.064,17.817,6.83],[-4.737,16.904,4.174]],.246,.226],
  ]
  for(const [c,points,sag,draw] of sails)tensionShade(s,points,c,sag,draw)
  for(const [x,y,z]of [sails[0][1][1],...sails[1][1]]){
    const mag=1+.342/Math.hypot(x,z)
    const height=y+.161
    s.pipe([x*.947,deck-.037,z*.947],[x*mag,height,z*mag],.124,'#68645c',8,.087)
    s.post(x*.947,deck-.012,z*.947,.203,.134,'#635c4c',8)
  }
  for(const [x,z,t] of [[-3.318,-.976,.228],[-.377,2.616,.817],[2.497,-2.361,.667]])cafe(s,x,deck,z,t)
  for(const k of [-1,1]){
    const x=-.58+k*3.842
    s.box(x,deck+.739,2.09,1.671,.081,.613,'#99532e',WOOD)
    for(const sign of [-1,1])s.box(x+.635*sign,deck+.344,2.09,.103,.73,.421,metal)
  }
}

function apronWalk(a:Section,stairs:typeof flight){
  const s=a.turn(...opening)
  const g=s.g
  const p=(r:number,t:number,h=0)=>radial(s,r,t,apron(t,r)+h)
  // The radial paving is cut to the back of the west flight.
  const width=pavingRadius-9.448
  const radius=(t:number,r:number)=>{
    const c=Math.cos(t)
    if(c>-.937)return r
    const edge=westCenter+westFlight[5]-opening[0]
    const d=Math.max(edge/c,9.523)
    const v=opening[1]+Math.sin(t)*d
    return v>23.512&&v<27.713?9.448+(d-9.448)*(r-9.448)/width:r
  }
  for(let j=0;j<160;j++){
    const t=TAU*j/160,u=TAU*(j+1)/160
    const at=(t:number,r:number,h=0)=>p(radius(t,r),t>Math.PI?t-TAU:t,h)
    for(const [i,o,c]of [[9.448,9.906,sand],[9.906,10.018,cream],[10.018,12.447,'#cab8a4'],
          [12.447,12.49,stone],[12.49,pavingRadius,'#cbbba9']] as const){
      g.quad(at(t,i),at(u,i),at(u,o),at(t,o),c,AGGREGATE)
    }
    g.quad(at(t,pavingRadius,-.877),at(t,pavingRadius),at(u,pavingRadius),at(u,pavingRadius,-.877),stone)
    if(j%4===0){
      const q=t+.0022
      g.quad(at(t,10.018,.005),at(q,10.018,.005),at(q,pavingRadius,.005),at(t,pavingRadius,.005),'#988573')
    }
  }
  const west=a.turn(westCenter,0,Math.PI/2)
  const [lo,hi,start,end,,half]=westFlight
  stairs(g,west.at,westFlight,half,[-3.817,0,3.817],false,metal)
  west.block(21.716,lo,start-.844,start,-half,half,sand,AGGREGATE)
  west.block(hi,30.457,start-.457,end,-half,half,sand,AGGREGATE)
  // Street drains and flush utility lids in the upper paving.
  for(const [u,v,r] of [[-9.775,36.605,.387],[-21.914,37.358,.421],[-16.377,11.981,.248]]){
    const d=Math.hypot(u-opening[0],v-opening[1])
    const y=apron(Math.atan2(v-opening[1],u-opening[0]),d)
    a.post(u,y-.081,v,r,.113,'#938e82',18)
    a.post(u,y+.031,v,r*.895,.013,'#6a685d',18)
    for(let j=-2;j<=2;j++)a.box(u+j*r*.295,y+.049,v,.017,.011,r*1.206,'#434039')
  }
}

function risingWalk(s:Section){
  // Connect the landing to the walk below the north laboratory windows.
  const ramp=[-24.048,-19.91,-15.72,-11.52,-7.355,-4.251,-1.5,1.125]
  const road=(u:number,f:number,h=0)=>s.at(u,northGrade(u)+h,1.562+f*(northWall(u)-1.562))
  for(let i=1;i<ramp.length;i++){
    const x=ramp[i-1],end=ramp[i]
    s.g.quad(road(x,0),road(x,1),road(end,1),road(end,0),sand,AGGREGATE)
    s.g.quad(road(x,1),road(x,1,-.847),road(end,1,-.847),road(end,1),cement)
    s.g.quad(road(x,0,.004),road(x,1,.004),road(x+.037,1,.004),road(x+.037,0,.004),'#8d8374')
  }
  const a=s.turn(arcX,arcZ)
  arcBand(a,0,startArc,a0,a1,9.831,arcLow,stone,cream,AGGREGATE)
  const step=(endArc-startArc)/arcSteps
  for(let j=0;j<arcSteps;j++){
    const r=startArc+j*step,y=arcLevel(r+.022)
    arcBand(a,r,r+step,a0,a1,9.965,y,cement,sand,AGGREGATE,.332)
    arcBand(a,r+.061,r+.094,a0,a1,y,y+.004,'#957e66','#957e66')
  }
  arcBand(a,endArc,endArc+.742,a0,a1,11.336,arcHigh,cement,sand,AGGREGATE)
  for(const theta of [a0+.054,2.146,a1-.053]){
    for(const k of [0,3,6,9,11]){
      const r=startArc+(k+.53)*step
      const [x,z]=polar(r,theta)
      a.post(x,arcLevel(r)-.153,z,.033,1.012,metal,7)
    }
    const at=(r:number,h:number)=>radial(a,r,theta,h)
    const bot=at(startArc,arcLow+.96),top=at(endArc,arcHigh+.96)
    const e=at(startArc-.365,arcLow+.96),f=at(endArc+.356,arcHigh+.96)
    s.g.rod(bot,top,.036,metal,7)
    s.g.rod(bot,e,.035,metal,7);s.g.rod(top,f,.035,metal,7)
    s.g.rod(e,at(startArc-.365,arcLow+.731),.035,metal,7)
    s.g.rod(f,at(endArc+.356,arcHigh+.731),.035,metal,7)
  }
}

function front(a:Section,stairs:typeof flight){
  const {g}=a,y=plazaY
  a.block(17.932,40.32,9.518,y,-22.634,.127,'#b68d77',TILES)
  a.lid(17.934,40.32,-22.624,.11,y+.009,'#a57a65',TILES)
  for(const z of [-21.451,-18.388,-15.297,-12.173,-9.133,-6.041,-2.948]){
    a.lid(19.471,40.311,z-.043,z+.043,y+.016,sand,AGGREGATE)
  }
  for(const x of [19.848,23.668,26.851,30.034,33.217,36.4,39.583])
    a.lid(x-.053,x+.053,-22.641,.102,y+.023,cream,AGGREGATE)
  const p=(x:number,v:number,h=0)=>a.at(x,entrance(x)+h,v)
  for(const [f,r] of [[1.12,2.9],[2.9,17.941]]){
    g.quad(p(f,-9.952),p(f,6.883),p(r,6.883),p(r,-9.952),'#bfa694',AGGREGATE)
    g.quad(p(f,6.883),p(f,6.883,-.796),p(r,6.883,-.796),p(r,6.883),cement)
    for(const z of [-6.673,-3.446,-.241,2.982,6.126])
      g.quad(p(f,z,.005),p(f,z+.099,.005),p(r,z+.099,.005),p(r,z,.005),cream)
  }
  a.block(1.174,11.13,9.987,10.496,-3.081,4.776,sand)
  a.block(17.928,24.161,9.887,10.389,-6.997,3.354,sand)
  a.block(17.83,27.914,9.869,10.382,-3.576,.733,sand)
  const slope=a.turn(ehWalk,0,Math.PI*.5)
  const walk=(start:number,end:number)=>{
    const h=eastWalk(start),top=eastWalk(end)
    const p=(x:number,v:number)=>slope.at(x,x===start?h:top,v)
    g.quad(p(start,-3.316),p(start,3.316),p(end,3.316),p(end,-3.316),cream,AGGREGATE)
    for(const sign of [-3.314,3.314]){
      const l=p(start,sign),r=p(end,sign)
      g.quad(l,[l[0],h-.374,l[2]],[r[0],top-.374,r[2]],r,sand)
    }
  }
  let at=.126
  for(const grade of eastRise){
    walk(at,grade[0])
    stairs(g,slope.at,grade,grade[5],[-3.071,3.071],false,'#8d8f88')
    at=grade[1]
  }
  walk(at,34.196)
  for(let j=0;j<3;j++){
    const lo=.126+j*9.82,hi=lo+9.82,h=11.963+j*.763
    a.block(29.691,33.514,9.795,h,lo,hi,cement,AGGREGATE)
    a.lid(29.774,33.263,lo+.221,hi-.218,h+.006,earth,MULCH)
    a.box(33.39,h+.053,(lo+hi)*.5,.323,.123,hi-lo+.107,cream)
    const z=lo+7.027
    a.post(33.17,h-.331,z,.061,3.929,metal,8)
    a.post(33.17,h+3.499,z,.232,.241,'#534e45',10)
    a.post(33.17,h+3.483,z,.176,.021,'#f7e4cb',10,.179,LIGHT)
  }
  bins(g,a.at(30.384,y,-8.703),a.grid.angle)
}
export function engineeringCourt(g:Batch,stairs:typeof flight){
  const s=new Section(g,ehGrid)
  front(s,stairs)
  pavilion(s)
  apronWalk(s,stairs)
  risingWalk(s)
  for(let i=0;i<6;i++){
    const x=-33.824+i*3.892,z=8.712-.0062*(x+23.1)**2
    const y=12.652+.004*x
    s.box(x,y-.612,z,3.932,1.682,.425,stone,AGGREGATE)
    s.box(x,y+.218,z,3.937,.082,.487,cream)
  }
  for(const [x,z,y] of [[-34.432,8.129,12.369],[-8.234,6.806,11.493],[-5.696,16.467,12.777],[-23.917,34.277,13.966]]){
    s.post(x,y-.344,z,.084,3.962,'#494644',8,.051)
    s.post(x,y+3.537,z,.233,.263,'#514738',12)
    s.post(x,y+3.52,z,.194,.021,'#fff5d3',10,.194,LIGHT)
  }
  s.block(-23.608,-14.213,11.182,12.51,1.579,3.442,body,BRICK)
  for(const x of [-22.927,-14.846])s.box(x,14.315,5.872,.125,3.561,.136,gold)
}

