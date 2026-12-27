import type {Section} from './construction'
import {ALUMINUM,EXPOSED,PERFORATED_STEEL,SOLAR,TERRACE_PAVING} from './mesh'
import {terraceY as y,westY} from './studentSouthPlan'
import {studentPlanters} from './studentSite'
import {ink,graphite,baseboard} from './studentDetails'

const navy='#233651',rails='#33343b'
type Table=[number,number,number?,boolean?]
export const upperTables:Table[]=[]
// Outside South, full-size tables stand across the arcade openings.
// The larger clearances on the ends are the routes to Ring Mall.
for(const x of [13.637,19.772,25.785,28.804,36.88,57.03,65.427,68.456,74.318,79.833]){
  upperTables.push([x,4.245,0,x===68.456])
}
for(const x of [14.324,18.584,25.514])upperTables.push([x,2.047])
for(const x of [14.453,17.29,19.972,22.689,25.273])upperTables.push([x,-5.877])
// The 2026 dining layout leaves two circulation aisles along the edges
// of the long group of tables in front of the East Food Court.
for(const [x,n] of [[30.981,4],[35.31,4],[40.396,5],[44.35,5],[47.046,5],
                   [49.681,5],[53.678,5],[58.764,4],[63.309,4]]){
  for(let j=0;j<n;j++){
    const z=[-7.076,-9.303,-11.647,-13.883,-16.819][j]
    const adm=j===0&&(x===40.396||x===53.678)||j===3&&x===30.981
    upperTables.push([x,z,0,adm])
  }
}

function table(s:Section,x:number,z:number,h:number,angle=0,access=false,color=navy){
  const t=s.turn(x,z,angle)
  const edge=(u:number,v:number,w:number,d:number,y:number)=>{
    t.box(u,h+y-.023,v,w,.049,d,color,PERFORATED_STEEL)
    for(const sign of [-1,1]){
      t.box(u,h+y-.021,v+sign*.5*d,w,.053,.021,color,ALUMINUM)
    }
  }
  edge(0,0,1.832,.753,.763)
  for(const sign of [-1,1]){
    const reach=access?1.27:1.812
    edge(access?-.224:0,sign*.683,reach,.271,.454)
    const u=access&&sign===1?.32:.652*sign
    t.box(u,h+.678,0,.038,.091,.768,rails,ALUMINUM)
    for(const k of [-1,1]){
      const a=k*.247,b=k*.692
      // A continuous bent sled supports both bench and tabletop.
      t.pipe([u,h+.727,a],[u,h+.108,a],.032,ink)
      t.pipe([u,h+.109,a],[u,h+.034,a+.076*k],.032,ink)
      t.pipe([u,h+.034,a+.076*k],[u,h+.034,b-.073*k],.032,ink)
      t.pipe([u,h+.034,b-.073*k],[u,h+.105,b],.032,ink)
      t.pipe([u,h+.105,b],[u,h+.424,b],.032,ink)
    }
  }
}

function patio(s:Section){
  for(let i=0;i<upperTables.length;i++){
    const [x,z,theta,access]=upperTables[i]
    table(s,x,z,y,theta,access,i%3===0?'#394655':'#253a52')
  }
  for(const [x,z] of [[13.637,4.245],[23.271,-5.877]]){
    s.post(x,y+.747,z,.043,1.925,graphite,7)
    s.box(x,y+2.602,z,1.856,.068,.912,ink)
    s.box(x,y+2.646,z,1.791,.019,.898,'#273a54',SOLAR,4,2)
    s.box(x,y+1.14,z,.176,.219,.136,graphite)
  }
  for(const x of [10.947,13.994,38.116,56.329,80.82]){
    const z=x===38.116||x===56.329?2.102:-3.91
    if(studentPlanters.some(([u,v])=>Math.hypot(u-x,z-v)<2.06))continue
    s.box(x,y+.454,z,1.803,.087,.553,rails,PERFORATED_STEEL)
    for(const u of [x-.649,x+.649])s.box(u,y+.205,z,.152,.432,.338,ink,ALUMINUM)
  }
  // Low bollards mark the change of paving. Leave a clear gap either
  // side of the main sight line along the centre of the upper terrace.
  for(const v of [-5.852,-3.773,-1.817,1.799,3.764,5.832]){
    const x=80.843
    s.box(x,y+.298,v,.383,.601,.392,baseboard,EXPOSED)
    s.box(x,y+.623,v,.405,.045,.419,'#aa8f72')
    for(const h of [.177,.472])s.box(x,y+h,v,.392,.024,.402,'#765639')
  }
}

function lawn(s:Section){
  const left=16.288,right=77.776,h=westY-.026
  const front=42.574,back=49.233
  const a=s.at
  s.g.tri(a(left,h,front),a(left,h,back),a(left+7.41,h,back),'#c49a83',EXPOSED)
  s.g.tri(a(right,h,front),a(right-7.41,h,back),a(right,h,back),'#c49a83',EXPOSED)
  for(const x of [19.954,23.252,26.475,33.84,38.485,42.69,47.33,51.347,55.92,60.032,64.313,68.439,72.885]){
    const z=x<28?46.614:47.065
    table(s,x,z,h,.002)
  }
  for(const [u,v] of [[-9.138,42.627],[-11.623,42.614],[-14.174,42.622],
    [-16.68,42.623],[-16.652,46.134],[-14.148,46.134],[-11.486,46.196],
    [1.156,45.326],[4.12,45.326],[7.05,45.326]]){
    table(s,u,v,westY-.033,Math.PI/2,false,'#4f4942')
  }
  s.lid(16.132,78.153,42.484,42.677,westY-.017,'#a2927d',TERRACE_PAVING)
}
export function studentTables(s:Section){
  patio(s)
  lawn(s)
}
