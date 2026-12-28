import type { Section } from './construction'
import { ALUMINUM, EXPOSED, LOUVER, SANDED, SANDSTONE, type XYZ } from './mesh'
import { ivory, landing, shell } from './kriegerPlan'
import { eastFlight, entryFlight, flights, middleFlight, parkFlight, station, stepY,
  westFlight, type Flight } from './kriegerGrades'

const aggregate='#b7aa94',cap='#cfc1a9',steel='#a6a7a3',dark='#474846'

// Cut two different profiles along the same chord. The guard is a
// vertical web, while the coping follows a constant-depth incline.
function wedge(s:Section,x:number,u:number,z:number,v:number,low:number,end:number,
    high:number,top:number,tint:string,mat:number,openStart=false){
  const p=s.at,g=s.g
  const a=p(x,low,z),b=p(u,end,z),c=p(u,end,v),d=p(x,low,v)
  const e=p(x,high,z),f=p(u,top,z),h=p(u,top,v),k=p(x,high,v)
  g.quad(a,b,c,d,tint,mat)
  g.quad(e,k,h,f,tint,mat)
  g.quad(d,c,h,k,tint,mat)
  g.quad(a,e,f,b,tint,mat)
  g.quad(b,f,h,c,tint,mat)
  if(!openStart)g.quad(a,d,k,e,tint,mat)
}

function localFlight(s:Section,f:Flight){
  if(f.axis==='u')return {t:s,left:f.lo,right:f.hi}
  const angle=f.axis==='v'?Math.PI/2:Math.PI
  return {t:s.turn(0,0,angle),left:-f.hi,right:-f.lo}
}

function trim(s:Section,f:Flight){
  const {t,left,right}=localFlight(s,f)
  const tile=f.axis!=='u'
  for(let i=0;i<f.count;i++){
    const x=station(f,i),y=stepY(f,i),h=stepY(f,i+1)
    // The quarry tile returns over the nosing. White risers remain
    // visible from Ring Mall below the dark tread edge.
    const end=x+.008
    t.turn(end,0,-Math.PI/2).face(-right,-left,h-.003,y-.037,0,tile?shell:'#c0b39e',tile?SANDSTONE:EXPOSED)
    t.box(x-.009,y-.016,(left+right)*.5,.051,.037,right-left,tile?'#8d5c46':'#9c907a',SANDED)
    if(i>0&&(!tile||i===1||i===f.count-1)){
      const d=f.axis==='u'?.047:.072
      t.lid(x-.105,x-.105+d,left,right,y+.004,tile?'#c8b8a2':'#a49683',EXPOSED)
    }
  }
}

function sideWalls(s:Section,f:Flight){
  const {t,left,right}=localFlight(s,f)
  const front=f===entryFlight,stone=f===eastFlight
  const x=front?landing.x:f.a+(stone?.109:.182),u=f.b+(front?.256:stone?.141:.138)
  const y=f.start+(stone?1.217:1.119),h=f.end+(front?1.247:stone?1.133:1.235)
  const a=front?landing.x:stone?-4.88:landing.z
  const c=stone?aggregate:shell,d=stone?cap:ivory,m=stone?EXPOSED:SANDSTONE
  for(const sign of [-1,1]){
    const side=sign<0?left:right
    const w=stone?.474:front?.278:.356,center=side+sign*w*.5
    const z=center-w/2,v=center+w/2,base=f.end-.53
    const offset=front?.054:stone?.034:.058
    wedge(t,x,u,z,v,base,base,y-.117,h-.117,c,m,!front)
    wedge(t,x,u,z-offset,v+offset,y-.127,h-.127,y,h,d,m,!front)
    if(x>a+.002){
      t.block(a,x,base,y-.117,z,v,c,m)
      t.block(a,x,y-.127,y,z-offset,v+offset,d,m)
    }
    if(stone){
      // Two recessed formwork joints in the cast retaining walls.
      for(const cut of [.269,.824]){
        wedge(t,x,u,z-.003,v+.003,y-cut-.024,h-cut-.024,y-cut,h-cut,'#716451',EXPOSED,true)
        t.block(a,x,y-cut-.024,y-cut,z-.003,v+.003,'#716451',EXPOSED)
      }
      continue
    }
    const color=front?dark:steel,rail=side-sign*.144
    const dy=f.end-f.start
    const at=(x:number)=>f.start+.859+dy*(x-f.a)/(f.b-f.a)
    const start=f.a+.064,stop=f.b-.096
    t.pipe([start,at(start),rail],[stop,at(stop),rail],.028,color,8)
    for(const x of [start,stop])t.pipe([x,at(x),rail],[x,at(x),side],.028,color,8)
    for(const q of [.08,.365,.648,.946]){
      const r=start+q*(stop-start),h=at(r)
      t.pipe([r,h-.113,side],[r,h-.113,rail],.019,color)
      t.pipe([r,h-.113,rail],[r,h,rail],.019,color)
    }
    for(const q of [.195,.815]){
      const r=start+q*(stop-start),level=at(r)-.531
      const lum=t.turn(r,side,sign>0?Math.PI:0)
      lum.box(0,level,.01,.216,.184,.025,'#8c887d',ALUMINUM)
      lum.face(-.096,.096,level-.077,level+.077,.024,'#4b4941',LOUVER)
    }
  }
}

function rail(s:Section,f:Flight,v:number){
  const h=f.start+.895,k=f.end+.914
  const points:XYZ[]=[[f.a-.359,h,v],[f.a,h,v],[f.b,k,v],[f.b+.361,k,v]]
  for(let j=1;j<points.length;j++)s.pipe(points[j-1],points[j],.032,steel,8)
  for(const [x,y,z] of [points[0],points[3]])s.post(x,y-.038,z,.034,.068,steel,8)
  for(const t of [0,.5,1]){
    const u=f.a+t*(f.b-f.a),y=h+t*(k-h)
    s.post(u,y-1.167,v,.026,1.167,steel,7)
  }
}

// The high planting bed continues over both runs of the main stair.
// On the far side a short flat return closes the joint with 601.
function westRetaining(s:Section){
  const a=westFlight.a,b=-23.25
  for(const side of [westFlight.lo,westFlight.hi]){
    const low=side===westFlight.lo
    const z=low?side-.272:side
    s.block(a,b,-2.405,.795,z,z+.272,aggregate,EXPOSED)
    s.block(a,b,.79,.894,z-.03,z+.302,cap,EXPOSED)
    for(const y of [.627,.104,-.419,-.942,-1.465])
      s.block(a,b,y-.016,y,z-.004,z+.276,'#80715c',SANDED)
    for(const x of [-31.91,-30.181,-28.453,-26.725,-24.997])
      s.block(x-.007,x+.007,-2.039,.898,z-.006,z+.278,'#827661',EXPOSED)
  }
  s.block(-23.475,-23.24,-2.45,.852,7.22,westFlight.lo-.272,aggregate,EXPOSED)
  // Beneath the opposite gallery, the service apron has the same
  // retaining line. The small north-west return retains the corner.
  s.block(-23.464,-23.249,-2.26,.823,-12.65,-7.21,aggregate,EXPOSED)
  s.block(-29.08,-23.464,-2.26,.823,-12.666,-12.461,aggregate,EXPOSED)
  const yard=s.turn(-29.08,-17.5,Math.PI/2)
  wedge(yard,0,2.29,0,.217,-2.351,-2.352,-.015,.642,aggregate,EXPOSED)
  wedge(yard,2.29,5.039,0,.217,-2.352,-2.352,.642,.823,aggregate,EXPOSED,true)
  s.block(-10.548,-10.358,-3.373,-1.489,-17.5,-7.21,aggregate,EXPOSED)
}

export function kriegerSteps(s:Section){
  for(const f of flights)trim(s,f)
  for(const f of [eastFlight,entryFlight,parkFlight])sideWalls(s,f)
  westRetaining(s)
  for(const f of [westFlight,middleFlight]){
    const w=(f.hi-f.lo)/3
    for(const v of [f.lo+w,f.lo+2*w])rail(s,f,v)
  }
  for(const v of [eastFlight.lo+.171,eastFlight.hi-.171])rail(s,eastFlight,v)
  for(const [a,b] of [[7.24,eastFlight.lo-.474],[eastFlight.hi+.474,29.7]]){
    s.block(-4.904,-4.51,-3.714,-.912,a,b,aggregate,EXPOSED)
    s.block(-4.936,-4.478,-.917,-.773,a,b,cap,EXPOSED)
    for(const y of [-1.076,-1.584])
      s.block(-4.909,-4.505,y-.023,y,a,b,'#7c6e59',EXPOSED)
  }
}
