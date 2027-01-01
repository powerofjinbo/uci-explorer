import { returnWall, stores, storeLeft, storeRight, storeLength } from './barclayYard'
import type { Section } from './construction'
import { ALUMINUM, FORMED, LOUVER, MEMBRANE, SANDED, STANDING_SEAM, type Tint } from './mesh'
import {
  boxBack, boxEdge, boxWest, dockEnd, dockOpening, east, eastBack, eastFront, flyBack, flyEast,
  flyFront, flyWest, lathStations, north, service, serviceY, stageEnd, trellis, trellisEnd,
  upperBack, upperEast, upperWest, wallNear, westFront, westReturn,
} from './barclayPlan'

const wall='#d3b9a7',light='#dfccba',screen='#c7a38f',joint='#977966'
const rim='#f2e8d3',gravel='#856960',metal='#aca89e',zinc='#cac7bb',shadow='#514d49'

// Exposed edges of the stepped walls. A return against a taller volume
// has no coping or parapet of its own.
function edge(s:Section,x:number,z:number,u:number,v:number,y:number,top:number,t=.22,color:Tint=wall){
  const length=Math.hypot(u-x,v-z)
  const e=s.turn(x,z,Math.atan2(v-z,u-x))
  e.block(0,length,y-.186,top,-t,.007,color,FORMED)
  e.block(-.015,length+.015,top,top+.047,-t-.018,.016,rim,ALUMINUM)
}
function solid(s:Section,x:number,u:number,z:number,v:number,lo:number,y:number,tint:Tint=wall){
  s.block(x,u,lo,y-.061,z,v,tint,FORMED)
  s.block(x+.018,u-.018,y-.061,y,z+.018,v-.018,gravel,MEMBRANE)
}
function offices(s:Section,near:boolean){
  // Fly loft at the rear, two low stories under the long arm of the L.
  solid(s,flyWest,flyEast,stageEnd,flyBack+.169,-4.36,5.636)
  solid(s,service,flyEast,north,stageEnd,-4.76,5.647)
  edge(s,flyWest,stageEnd,flyWest,flyBack,5.636,6.088)
  edge(s,service,stageEnd,flyWest,stageEnd,5.636,6.088)
  edge(s,service,north,service,stageEnd,5.647,6.149)
  edge(s,flyEast,north,service,north,5.647,6.149)
  edge(s,flyEast,eastBack,flyEast,north,5.647,6.149)
  solid(s,wallNear,386.179,flyFront-.153,upperBack,-4.69,5.66)
  edge(s,wallNear,flyFront,wallNear,upperBack,5.66,5.996)
  solid(s,upperWest,386.179,upperBack,-50.16,-4.69,5.702)
  edge(s,upperWest,upperBack,upperWest,-50.16,5.702,7.363)
  edge(s,wallNear,upperBack,upperWest,upperBack,5.702,7.363)
  solid(s,boxWest,boxEdge,boxBack,westFront,-4.369,1.868,light)
  solid(s,boxEdge,wallNear,boxBack,upperBack,-4.42,1.877,light)
  edge(s,boxWest,boxBack,boxWest,westFront,1.868,2.207,.23,light)
  edge(s,wallNear,boxBack,boxWest,boxBack,1.868,2.207,.23,light)
  edge(s,boxWest,westFront,boxEdge,westFront,1.868,2.207,.23,light)
  // Narrow north-west projection at the outer end of the lattice.
  solid(s,westReturn,flyWest,stageEnd,trellisEnd,-4.22,.234)
  edge(s,westReturn,stageEnd,westReturn,trellisEnd,.234,.547,.17)
  edge(s,flyWest,stageEnd,westReturn,stageEnd,.234,.547,.17)
  if(!near)return
  const e=s.turn(boxWest,westFront,Math.PI/2)
  e.face(boxBack-westFront,0,.682,.718,.008,joint)
  e.face(boxBack-westFront,0,1.206,1.25,.008,joint)
  for(let j=1;j<5;j++)e.face(-j*3.104-.012,-j*3.104+.012,-2.212,2.202,.009,joint)
  e.face(-10.781,-3.733,-1.378,.636,.021,'#625752',LOUVER,1,25)
  e.block(-10.964,-3.552,.61,.683,.009,.13,rim)
  for(const [x,z,r,y] of [
    [376.161,-54.913,.382,1.868],[381.959,-48.767,.342,7.041],
    [384.797,-53.8,.381,5.702],[385.074,-54.75,.363,5.702],
    [393.111,-93.067,.118,5.636],[398.72,-93.067,.118,5.636],
  ]){
    s.post(x,y-.04,z,r,.45,metal,8)
    s.post(x,y+.383,z,r*1.21,.117,zinc,8)
  }
  for(const [x,z] of [[379.385,-55.826],[382.518,-57.77],[405.633,-93.814]]){
    const y=x<383?1.87:5.645
    s.box(x,y+.191,z,1.209,.451,1.098,metal,LOUVER,1,7)
    s.box(x,y+.446,z,1.257,.072,1.193,zinc,ALUMINUM)
  }
}

// Alternating ribs and shadows in the orthophotos coincide with returns
// at +0.57 m and ground returns at -3.1 m under the same six bays.
function pergola(s:Section,near:boolean){
  for(const [i,z] of lathStations.entries()){
    const end=i===0
    const x=i<=2?wallNear:i===6?westReturn:flyWest
    s.block(trellis,x,.164,.575,z-.108,z+.108,rim,FORMED)
    if(end)continue
    s.block(trellis,trellis+.269,-3.609,.23,z-.142,z+.142,light,FORMED)
    if(near)s.block(trellis-.023,trellis+.291,-3.44,-2.748,z-.158,z+.158,wall,SANDED)
  }
  // Narrow members follow the long axis. The first six cross the
  // north-west projection and the remainder stop at its inner wall.
  for(let i=0;i<14;i++){
    const u=trellis+.071+i*.526,v=i<6?stageEnd:trellisEnd
    if(u>wallNear)break
    const w=i===0?.145:.128
    s.block(u-w*.5,u+w*.5,.302,.564,v,boxBack,rim,FORMED)
  }
  for(const u of [383.852,384.398])
    s.block(u-.062,u+.062,.312,.566,trellisEnd,flyFront,rim,FORMED)
  if(!near)return
  for(const [u,v,z] of [[wallNear,-74.203,-65.1],[flyWest,-87.713,-75.361]]){
    const e=s.turn(u,0,Math.PI/2)
    e.block(v,z,-.903,-.766,0,1.148,wall,FORMED)
    e.block(v,z,-.916,-.779,1.134,1.218,metal,ALUMINUM)
    for(const d of [v+1.435,z-1.512]){
      e.face(d-.667,d+.667,-3.308,-.859,.009,shadow)
      e.face(d-.601,d+.601,-3.282,-.925,.024,'#70655b',ALUMINUM)
      e.block(d+.352,d+.531,-2.215,-2.172,.014,.096,rim)
    }
  }
}

function yard(s:Section,near:boolean){
  const y=serviceY+2.588
  for(const [i,v] of stores.entries()){
    const z=v+storeLength
    s.block(storeLeft,storeRight,serviceY-.139,y,v,z,'#c9bca7',ALUMINUM)
    s.block(storeLeft-.022,storeRight+.027,y,y+.071,v-.026,z+.026,'#efe4c6',STANDING_SEAM)
    if(!near)continue
    const e=s.turn(storeRight,0,-Math.PI/2)
    for(let j=1;j<20;j++){
      const x= -v-j*storeLength/20
      e.face(x-.022,x+.022,serviceY+.057,y-.071,.006,'#ac9c87')
    }
    const front=s.turn((storeLeft+storeRight)/2,i?v:z,i?Math.PI:0)
    for(const sign of [-1,1]){
      front.box(sign*.556,serviceY+1.279,.029,1.094,2.442,.057,'#bfae91',ALUMINUM)
      for(const k of [.212,.902])front.box(sign*k,serviceY+1.28,.074,.04,2.372,.047,metal,ALUMINUM)
      front.box(sign*.398,serviceY+1.044,.115,.46,.041,.057,zinc,ALUMINUM)
    }
  }
  // Refuse bay at the lower level, with a split gate to the truck court.
  const low=-4.187,cap=-2.111
  s.block(returnWall,returnWall+.179,low-.141,cap,dockEnd,north,wall,FORMED)
  s.block(returnWall-.02,returnWall+.191,cap,cap+.057,dockEnd-.02,north,light)
  const front=s.turn(0,dockEnd,Math.PI)
  for(const x of [390.7,394.193]){
    front.block(-x-1.728,-x+1.728,low+.089,cap-.158,-.15,-.045,'#695b50',LOUVER,1,21)
    front.box(-x,cap-.155,-.083,3.476,.062,.159,metal)
    front.box(-x,low+.103,-.082,3.471,.077,.161,metal)
    for(const dir of [-1,1])
      front.box(-x+dir*1.72,low+1,-.091,.069,1.891,.143,metal)
  }
  if(!near)return
  for(const x of [389.9,392.29,394.684]){
    s.box(x,low+.772,-111.739,1.891,1.432,1.446,'#55635a',ALUMINUM)
    s.box(x,low+1.54,-111.747,1.976,.149,1.514,'#474b47')
  }
}

function dock(s:Section,near:boolean){
  const lo=-4.362
  s.block(384.004,384.306,lo,-.694,north,stageEnd,wall,FORMED)
  s.block(384.306,dockOpening,lo,-.694,north,north+.224,wall,FORMED)
  for(const [u,v,x,z] of [
    [384.155,north,384.155,stageEnd],[384.155,north+.112,dockOpening,north+.112],
  ])s.run(u,v,x,z,-.678,.339,.062,rim)
  // The dock awning falls 0.7 m from the building to its outside edge.
  const back=service-.17,end=flyEast-.207,mid=(back+end)/2
  const height=(z:number)=>1.294+(z-dockEnd)*.164
  const p=s.at
  const a=p(back,height(dockEnd),dockEnd),b=p(back,height(north),north)
  const c=p(end,height(north),north),d=p(end,height(dockEnd),dockEnd)
  s.g.quad(a,b,c,d,zinc,STANDING_SEAM,end-back,north-dockEnd)
  const lower=(X:number,Z:number)=>p(X,height(Z)-.164,Z)
  s.g.quad(lower(back,dockEnd),lower(end,dockEnd),lower(end,north),lower(back,north),metal)
  s.box(mid,1.216,dockEnd,end-back+.09,.22,.119,rim,ALUMINUM)
  const e=s.turn(mid,north,Math.PI)
  for(const x of [-4.242,0,4.242]){
    e.face(x-1.931,x+1.931,serviceY,1.128,.008,shadow)
    e.face(x-1.849,x+1.849,serviceY+.013,1.023,.019,'#99948c',LOUVER,1,36)
    if(!near)continue
    for(const side of [-1,1]){
      e.box(x+side*1.93,-.934,.114,.137,4.219,.219,metal,ALUMINUM)
      e.box(x+side*1.697,-3.502,4.399,.312,.764,.197,shadow)
    }
  }
  for(let i=0;i<=6;i++){
    const x=back+(end-back)*i/6
    const w=i%2?.091:.164
    s.g.quad(p(x-w/2,height(dockEnd)-.262,dockEnd),p(x+w/2,height(dockEnd)-.262,dockEnd),
      p(x+w/2,height(north)-.262,north),p(x-w/2,height(north)-.262,north),rim)
    s.box(x,1.144,dockEnd+.086,w,.297,.14,metal)
    for(const t of [-1,1]){
      const u=x+t*w*.5,a=t<0?dockEnd:north,b=t<0?north:dockEnd
      s.g.quad(p(u,height(a)-.26,a),p(u,height(b)-.26,b),
        p(u,height(b),b),p(u,height(a),a),rim)
    }
    if(i%2===0)s.pipe([x,1.139,dockEnd+.307],[x,2.979,north],.039,metal,6)
  }
}

// The stepped mechanical screen wraps the east perimeter, leaving a
// clear margin of the lower roof to the outside of the equipment.
function plant(s:Section,near:boolean){
  solid(s,flyEast-.157,east,eastBack,flyFront,-8.26,1.821)
  solid(s,412.879,east,flyFront,upperBack,-7.667,1.863)
  solid(s,upperEast,east,upperBack,eastFront,-5.149,1.852)
  edge(s,east,eastBack,flyEast,eastBack,1.821,2.36)
  edge(s,east,eastFront,east,eastBack,1.849,2.271)
  edge(s,upperEast,eastFront,east,eastFront,1.852,2.271)
  solid(s,412.879,414.765,flyFront,upperBack,1.682,5.68)
  solid(s,flyEast-.144,upperEast,-88.596,-79.355,1.597,5.745)
  edge(s,upperEast,-79.355,upperEast,-88.596,5.745,6.088)
  edge(s,upperEast,-88.596,flyEast,-88.596,5.745,6.088)
  edge(s,flyEast,-79.355,upperEast,-79.355,5.745,6.088)
  const barrier=[
    [414.53,-96.655],[424.38,-96.655],[424.38,-67.861],[422.531,-67.861],
    [422.531,-48.53],[upperEast,-48.53],
  ]
  for(let i=1;i<barrier.length;i++){
    const [x,z]=barrier[i-1],[u,v]=barrier[i]
    s.run(x,z,u,v,3.54,.171,3.754,screen,FORMED)
    s.run(x,z,u,v,5.451,.225,.071,rim)
    if(near)s.run(x,z,u,v,3.721,.193,.066,joint)
  }
  // Raised screen and supply line on the back of the stage.
  for(const [a,b,u,v] of [[400.908,-105.193,410.011,-105.193],[410.011,-105.193,410.011,-89.255]]){
    s.run(a,b,u,v,6.903,.164,2.64,screen,FORMED)
    s.run(a,b,u,v,8.186,.238,.081,rim)
  }
  for(const [x,z,w,d,y] of [
    [407.765,-98.798,2.409,6.178,7.18],[420.87,-94.226,5.821,2.312,4.439],
    [421.948,-85.68,2.594,6.343,4.438],[416.993,-75.687,2.661,7.281,4.388],
    [420.336,-64.541,2.712,8.603,4.424],
  ]){
    const low=x<410?5.65:1.814
    s.box(x,(low+y)/2,z,w,y-low,d,metal,LOUVER,1,20)
    s.box(x,y,z,w+.132,.105,d+.124,zinc,ALUMINUM)
    if(!near)continue
    const n=Math.floor(Math.max(w,d)/1.224)
    for(let i=1;i<n;i++){
      const t=i/n-.5
      s.box(x+(w>d?t*w:0),y+.071,z+(d>w?t*d:0),w>d?.056:w+.087,.053,d>w?.056:d+.087,metal)
    }
  }
  for(const [a,b,u,v,w,h] of [
    [414.516,-94.701,418.544,-94.701,1.925,3.91],[414.536,-90.184,421.597,-90.184,1.847,3.636],
    [421.597,-90.184,421.948,-87.559,1.85,3.643],[421.69,-79.12,421.69,-72.61,2.37,3.862],
    [417.006,-72.51,414.043,-67.971,1.04,3.766],[414.043,-67.972,414.043,-56.71,1.04,3.725],
    [420.287,-60.48,420.287,-53.761,.96,3.676],[420.287,-53.761,417.769,-53.761,.96,3.676],
  ])s.run(a,b,u,v,h-.531,w,1.062,metal,ALUMINUM)
  if(!near)return
  const e=s.turn(east,0,-Math.PI/2)
  for(const h of [-2.165,.951,1.497])e.face(-eastFront,-eastBack,h,h+.04,.014,joint)
  for(let j=0;j<12;j++){
    const x=-eastFront+(j+.651)*4.191
    e.face(x,x+.031,-4.241,2.13,.018,'#ad8976')
  }
  for(const x of [74.561,79.013,83.282,87.546,91.846])
    e.face(x-1.62,x+1.62,-.958,.882,.03,'#756762',LOUVER,1,24)
}

export function serviceWings(s:Section,near:boolean){
  offices(s,near)
  plant(s,near)
  pergola(s,near)
  dock(s,near)
  yard(s,near)
}
