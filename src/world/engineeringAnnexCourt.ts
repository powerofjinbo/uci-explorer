import {ALUMINUM,LOUVER,MOWN,type XYZ,type Batch} from './mesh'
import {Section} from './construction'
import {courtPaving} from './highBayPaving'
import {engineeringAnnexGrid,type XY} from './surveySites'
import {annexFloor,detachedFloor,trailerFloor} from './engineeringAnnexPlan'
import {flights,nosing,tread,highRamp,lowRamp,sideRamp,southRamp,type Flight} from './engineeringAnnexGrade'
import {field,lawns} from './engineeringAnnexSite'

type Line=ReturnType<typeof courtPaving>
const zinc='#98998f',brown='#64554b',shoe='#685f52'
const at=(u:number,v:number)=>field.level(u,v)!
const flat=(y:number,...points:XY[])=>points.map(([x,z]):XYZ=>[x,y,z])
const run=(h:(x:number)=>number,z:number,...xs:number[])=>xs.map((x):XYZ=>[x,h(x),z])

// The posts are set on the treads, while the two rails follow the pitch
// line. It is important not to sample the lower run across the centre joint
// of the return ramp, where the rails are only centimetres apart in plan.
function rail(s:Section,points:XYZ[],metal=zinc){
  const raised=([x,y,z]:XYZ,h:number):XYZ=>[x,y+h,z]
  function stake(x:number,y:number,z:number){
    const floor=at(x,z)
    const foot=Math.abs(floor-y)<.26?floor:y
    s.box(x,foot+.011,z,.099,.022,.099,shoe,ALUMINUM)
    s.post(x,foot,z,.024,y+.958-foot,metal,7,.023,ALUMINUM)
  }
  stake(...points[0])
  for(let i=1;i<points.length;i++){
    const p=points[i-1],q=points[i]
    for(const h of [.476,.934])s.pipe(raised(p,h),raised(q,h),h>.5?.025:.019,metal,7)
    const dx=q[0]-p[0],dz=q[2]-p[2],pieces=Math.ceil(Math.hypot(dx,dz)/1.74)
    for(let j=1;j<=pieces;j++){
      const t=j/pieces
      stake(p[0]+dx*t,p[1]+(q[1]-p[1])*t,p[2]+dz*t)
    }
  }
}

function stairs(s:Section,f:Flight){
  const along=f.along==='u',sign=Math.sign(f.end-f.start)
  const point=(a:number,y:number,b:number):XYZ=>along?[a,y,b]:[b,y,a]
  const metal=f.high>=12.05?brown:zinc
  for(let j=0;j<f.count-1;j++){
    const y=tread(f,j)
    const a=nosing(f,j)+sign*.057
    const mid=(f.left+f.right)/2,w=f.right-f.left-.046
    s.box(...point(a,y+.002,mid),along?.041:w,.007,along?w:.041,'#645f53')
    const edge=nosing(f,j)+sign*.009
    s.box(...point(edge,y-.008,mid),along?.031:w,.019,along?w:.031,'#e1d4bf')
  }
  for(const b of [f.left+.069,f.right-.069]){
    const a=f.start+sign*.047,end=f.end-sign*.057
    const p=point(a,tread(f,0),b),q=point(end,f.high,b)
    rail(s,[p,q],metal)
    for(const [center,dir] of [[p,-sign],[q,sign]] as const){
      const [x,y,z]=center
      const d=dir*.197
      const start=along?x:z
      const e=point(start+d,y+.934,b)
      s.pipe(point(start,y+.934,b),e,.025,metal,7)
      s.pipe(e,point(start+d,y+.811,b),.025,metal,7)
    }
  }
}

function switchback(s:Section,line:Line){
  rail(s,[...run(lowRamp,-14.492,11.51,11.132,8.642,3.671,1.876,-.408),
    ...flat(11.462,[-.408,-11.661]),...run(highRamp,-11.661,1.876,4.82,10.881,11.474)],brown)
  rail(s,run(lowRamp,-13.14,1.876,3.671,8.642,11.132,12.755),brown)
  rail(s,run(highRamp,-12.991,1.876,4.82,10.881,12.755),brown)
  rail(s,flat(12.055,[10.703,-11.52],[-2.149,-11.52],[-2.149,-9.316]),brown)
  rail(s,flat(12.055,[14.154,-13.009],[14.154,-9.411],[13.029,-9.411]),brown)
  rail(s,flat(annexFloor,[4.879,9.004],[4.879,11.332],[7.337,11.332]))
  rail(s,flat(annexFloor,[7.333,9.004],[7.333,9.976]))
  for(const x of [1.876,4.227,6.511,8.803,11.119]){
    line([x,-14.521],[x,-13.101])
    line([x,-13.021],[x,-11.622])
    line([x,-11.538],[x,-9.327])
  }
  line([1.911,-13.066],[12.814,-13.066],.044,'#8c7964')
  line([11.465,-11.573],[14.16,-11.573])
  // Utility cabinets against the blind panel beside the upper landing.
  for(const x of [4.723,5.381]){
    const t=s.turn(x,-9.301,Math.PI),base=annexFloor-.039
    t.block(-.297,.297,base,base+.896,0,.477,'#737960',ALUMINUM)
    t.block(-.314,.314,base+.896,base+.942,-.012,.492,'#9b9b82',ALUMINUM)
    t.face(-.201,.201,base+.51,base+.779,.483,'#575a46',LOUVER)
    t.box(.21,base+.32,.486,.046,.087,.021,'#454740',ALUMINUM)
  }
  // Flush warning mat at the foot of the return ramp.
  for(let j=0;j<6;j++){
    const z=-16.209+j*.088
    line([11.802,z],[12.741,z],.083,'#dfb349',.008)
  }
}

function detached(s:Section,line:Line){
  rail(s,flat(11.514,[21.008,-14.986],[21.008,-12.577]))
  rail(s,[...flat(11.514,[22.968,-14.959]),...run(sideRamp,-14.959,26.941,30.78,34.672)])
  rail(s,[...flat(11.514,[26.878,-12.574],[26.878,-13.509]),...run(sideRamp,-13.509,30.78,34.672)])
  for(const x of [23.993,26.938])line([x,-15.004],[x,-12.555])
  for(const x of [28.94,30.781,32.664,34.769])line([x,-14.999],[x,-13.465])
  for(const x of [20.998,22.189,29.084,30.276])rail(s,flat(detachedFloor,[x,5.49],[x,6.339]))
}

function trailer(s:Section,line:Line){
  const edge=(...p:XY[])=>rail(s,flat(trailerFloor,...p),brown)
  edge([7.435,33.062],[7.435,34.123])
  edge([7.435,36.298],[7.435,40.104])
  edge([-5.608,40.212],[-1.148,40.212])
  edge([1.069,40.212],[1.969,40.212],[1.969,41.696])
  rail(s,run(southRamp,41.748,2.113,3.861,6.624,8.674),brown)
  rail(s,run(southRamp,40.256,4.481,6.624,8.674),brown)
  edge([27.023,33.068],[27.023,35.521],[31.834,35.521],[31.834,35.134])
  for(const x of [-2.998,.049,2.779,5.641]){
    line([x,x>1.54?33.042:36.649],[x,40.119])
  }
  for(const z of [34.864,36.601,38.347])line([z>36.602?-5.725:1.574,z],[7.463,z])
  line([29.44,33.049],[29.44,35.534])
  line([27.006,34.303],[31.876,34.303])
  for(const x of [3.861,6.624,8.694])line([x,40.228],[x,41.767])
}

export function engineeringAnnexCourt(g:Batch) {
  const s=new Section(g,engineeringAnnexGrid)
  const line=courtPaving(s,field)
  for(const {a,b,c} of lawns)g.tri(s.at(...a),s.at(...b),s.at(...c),'#84934f',MOWN)
  for(const f of flights)stairs(s,f)
  switchback(s,line)
  detached(s,line)
  trailer(s,line)
  for(const x of [-2.087,.126,2.398,4.538,9.309,14.33,16.545,18.761,20.979,23.198,32.503,34.739,36.934]){
    const v=x<1?10.89:x>23?8.973:x>12&&x<21?10.399:9.039
    line([x,v],[x,11.816])
  }
  for(let j=0;j<10;j++){
    const v=-13.141+j*2.087
    line([35.645,v],[37.685,v])
  }
}
