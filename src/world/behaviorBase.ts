import type {Section} from './construction'
import {ALUMINUM,BOND,LIGHT,LOUVER,SANDED,type Batch} from './mesh'
import {behaviorAtrium} from './behaviorAtrium'
import {openingRow} from './behaviorOffice'
import {west,east,nw,sw,ne,se,meet,glassStart,eastReturn,arcadeFront,arcadeBack,front,back,
  jamb,rearLedge,head,service,court,diningPier,diningX,ivory,zinc,almond,gold,shadow,reveal,clay,
  bronze,glazing,dark} from './behaviorPlan'

function pier(s:Section,u:number,h:number,r:number,grade:number){
  s.box(u,(grade+h)/2,-.589,2*r,h-grade,1.162,gold,SANDED)
  s.box(u,grade+.219,-.585,2*r+.057,.457,1.219,clay,SANDED)
  for(const y of [court+.849,court+1.08,court+1.307]){
    s.face(u-r,u+r,y-.019,y+.019,-.002,reveal)
    s.box(u,y+.013,-.561,2*r+.013,.009,1.133,almond)
  }
}

function arcade(s:Section,south:boolean,detail:boolean){
  const sign=south?1:-1,z=south?se:ne,backWall=south?arcadeFront:arcadeBack
  const v=sign*(backWall-z),a=south?glassStart:-eastReturn,b=south?eastReturn:-meet
  const t=s.turn(0,z,south?0:Math.PI)
  const col=south?front:back
  for(const x of col)pier(t,sign*x,head+.103,jamb(x),south?5.667:3.886)
  t.block(a,b,south?3.61:1.73,court+.077,v-.281,v,clay,BOND)
  t.box((a+b)/2,head-.024,-.21,b-a,.139,.419,gold,SANDED)
  t.box((a+b)/2,head-.267,v-.116,b-a,.667,.31,almond)
  t.ribbon(a,b,court+.082,head-.575,v,Math.round((b-a)/1.446),glazing,ivory,.081,court+2.442)
  const marks=south?[a,12.974,17.546,22.118,26.69,31.262,35.834,b]:[-b,.44,7.118,15.3,22.4,30.41,-a]
  for(const x of marks){
    const pos=sign*x
    t.box(pos,7.693,v+.082,.367,3.854,.273,gold,SANDED)
    if(!detail)continue
    t.box(pos,8.367,v+.24,.146,.469,.091,bronze)
    t.box(pos,8.367,v+.271,.104,.394,.093,'#fff1b8',LIGHT)
  }
  if(detail)for(let i=1;i<col.length;i++){
    const x=sign*(col[i-1]+col[i])*.5
    t.box(x,head+.001,v*.521,.373,.052,.347,shadow)
    t.box(x,head-.024,v*.521,.273,.043,.252,'#ffebc5',LIGHT)
  }
}
function eastEnd(s:Section,detail:boolean){
  const t=s.turn(east,0,-Math.PI*.5)
  const d=eastReturn-east
  t.block(-arcadeFront,-arcadeBack,3.33,court+.148,d-.386,d,gold,SANDED)
  t.ribbon(-arcadeFront,5.636,court+.149,head-.368,d,9,dark,zinc,.074,8.427)
  t.face(-arcadeFront,5.672,head-.375,head+.045,d+.022,almond,SANDED)
  t.face(5.633,-arcadeBack,3.172,head,d,gold,SANDED)
  for(const z of diningPier){
    const angle=Math.atan2(-1,diningX(z-.5)-diningX(z+.5))
    const bay=s.turn(diningX(z),z,angle)
    pier(bay,0,head+.042,.562,5.197)
    if(detail){
      const length=diningX(z)-eastReturn-.989
      bay.box(0,head-.084,-.989-length/2,.463,.245,length,clay)
    }
  }
  if(detail){
    for(const x of [-4.42,1.972])t.box(x,head-.023,d*.568,.427,.065,.273,'#fff1c7',LIGHT)
  }
}
function rear(s:Section,detail:boolean){
  const t=s.turn(0,nw,Math.PI)
  const v=nw+5.768
  t.block(-meet,-rearLedge,3.997,court+.041,v-.083,v,clay)
  t.ribbon(-meet,-rearLedge,court+.027,head-.507,v,7,glazing,ivory,.086,8.36)
  t.face(-meet,-rearLedge,head-.538,head+.045,v+.005,gold,SANDED)
  t.box(-(meet+rearLedge)*.5,head+.078,v/2,rearLedge*-1+meet,.163,-v,almond)
  t.box(-rearLedge,7.596,v/2,.22,4.166,-v,gold,SANDED)
  const r=s.turn(meet,0,Math.PI/2)
  r.face(arcadeBack,-5.757,4.182,head,.007,clay,SANDED)
  if(detail){
    for(const x of [-12.933,-7.861]){
      t.box(-x,head-.073,v*.42,.469,.143,.471,'#e9e7d2',LIGHT)
      t.box(-x,7.06,v+.187,.04,.758,.047,zinc,ALUMINUM)
    }
    t.box(10.279,9.014,v+.143,1.412,.143,.135,bronze)
  }
}
function westEnd(s:Section,detail:boolean){
  const t=s.turn(west,0,Math.PI/2)
  t.face(nw,sw,service-1.13,head,.013,gold,SANDED)
  for(const x of [-6.284,-3.193,10.239,12.719]){
    t.box(x,4.004,.059,2.179,3.688,.139,bronze)
    t.face(x-.981,x+.981,2.183,5.749,.131,'#6a5f51',LOUVER)
    if(detail){
      t.box(x,4.014,.157,.059,3.709,.086,zinc,ALUMINUM)
      t.box(x,5.971,.123,2.416,.179,.448,clay)
      t.ribbon(x-.873,x+.873,6.718,8.874,.048,1,dark,ivory,.061,8.384)
    }
  }
}
export function behaviorBase(s:Section,film:Batch|undefined,detail:boolean){
  // Undersides of the lower slabs. The bridge over the atrium starts
  // one floor higher and leaves both faces of the acute corner open.
  s.block(west,meet,head,head+.16,nw,sw,almond,SANDED)
  s.block(meet,glassStart,head,head+.16,ne,2.213,almond,SANDED)
  s.block(glassStart,east,head,head+.16,ne,se,almond,SANDED)
  openingRow(s,true,detail)
  openingRow(s,false,detail)
  rear(s,detail)
  for(const side of [false,true])arcade(s,side,detail)
  eastEnd(s,detail)
  westEnd(s,detail)
  behaviorAtrium(s,film,detail)
}
