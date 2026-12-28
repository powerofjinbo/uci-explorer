import {ALUMINUM,FORMED,GLASS,LOUVER,MEMBRANE} from './mesh'
import {channelLetters} from './studentLetters'
import type {Section} from './construction'
import {plan} from './surveySites'
import {eastFloor,rehearsal,smithRight,studioFloor,galleryPosts} from './musicMediaPlan'
import {white,cream,coping,lights,roofGrid,roofUnit,type Detail} from './musicMediaShared'

const concrete='#ada99e',oxide='#aa776b',blue='#222b43',cobalt='#183272'
const ceiling=5.627,rib=5.42

// Eight faces on the stem carry the four corner creases all the way
// through the changing curvature of the capital.
function capital(s:Section,d:Detail,u:number,v:number,base:number){
  const loop=(h:number,r:number)=>{
    const b=.597*r
    return [[-b,-r],[b,-r],[r,-b],[r,b],[b,r],[-b,r],[-r,b],[-r,-b]]
      .map(([x,z])=>s.at(u+x,h,v+z))
  }
  const steps=d.near?7:3
  let a=loop(base,.329)
  for(let j=0;j<=steps;j++){
    const t=j/steps,b=loop(3.376+2.216*t,.329+.699*t*t)
    for(let i=0;i<8;i++){
      const k=(i+1)%8
      s.g.quad(a[i],b[i],b[k],a[k],white)
    }
    a=b
  }
}

function coffer(s:Section,a:number,b:number,z:number,v:number){
  const nx=Math.round((b-a)/1.154),nz=Math.round((v-z)/1.154)
  for(let i=0;i<=nx;i++){
    const u=a+.074+(b-a-.148)*i/nx
    s.block(u-.071,u+.071,rib,ceiling+.003,z,v,concrete,FORMED)
  }
  for(let i=0;i<=nz;i++){
    const w=z+.074+(v-z-.148)*i/nz
    s.block(a,b,rib+.003,ceiling+.005,w-.071,w+.071,concrete,FORMED)
  }
}

function doubleDoor(t:Section,d:Detail,x:number,y:number){
  const h=y+2.113,u=t.turn(x)
  u.block(-.942,.942,y,h+.054,-.105,.014,'#635e56')
  for(const a of [-.448,.448]){
    u.block(a-.441,a+.441,y+.027,h,.014,.061,blue,ALUMINUM)
    if(!d.near)continue
    u.face(a-.097,a+.097,y+1.06,h-.182,.063,'#282d39',GLASS)
    const j=a*.196
    u.box(j,y+.988,.084,.035,.24,.058,'#a39b89',ALUMINUM)
  }
  if(d.near)u.box(1.061,y+1.363,.032,.151,.158,.055,'#29282b')
}

function teaching(t:Section,d:Detail,a:number,b:number,n:number,doors=false){
  const w=(b-a)/n
  t.face(a,b,-6.78,eastFloor-.015,0,cream)
  for(let j=0;j<n;j++){
    const start=a+j*w,end=start+w
    const window=(low:number,high:number,top:number,cap:number,m:number)=>{
      const l=start+.42,r=end-.442
      t.block(start,end,low,high,-.312,0,cream)
      t.block(start,l,high,top,-.312,0,cream)
      t.block(r,end,high,top,-.312,0,cream)
      t.block(start,end,top,cap,-.312,0,cream)
      lights(t,d,l,r,high,top,m,.14,undefined,'#4e514e','#4a5a5b')
    }
    if(j===0&&doors){
      t.face(start,end,eastFloor-.015,1.824,0,cream)
      doubleDoor(t,d,start+w*.598,eastFloor)
    }else window(eastFloor-.015,.833,1.706,1.824,4)
    window(2.406,2.448,4.532,ceiling,4)
    if(d.near)t.box(end-.171,2.223,.091,.117,6.757,.205,cream)
  }
  t.block(a,b,1.824,2.406,-.342,.214,concrete,FORMED)
}

// The stair at the north end has daylight coming through a slit and a
// deep blue corner opening, with the landing visible behind both returns.
function stair(s:Section,d:Detail) {
  const x=35.496,z=18.454
  const a=s.turn(x,z,Math.PI/2),b=s.turn(x,z,Math.PI)
  a.block(0,5.678,-4.624,2.713,-.227,0,concrete,FORMED)
  b.block(-3.874,0,-4.624,2.713,-.234,0,concrete,FORMED)
  a.block(1.373,5.678,2.713,ceiling,-.227,0,concrete,FORMED)
  b.block(-2.422,-.748,2.713,ceiling,-.234,0,concrete,FORMED)
  b.block(-3.693,-2.422,2.674,2.713,-.501,-.234,concrete,FORMED)
  b.block(-3.874,-2.422,3.325,ceiling,-.234,0,concrete,FORMED)
  b.block(-3.874,-3.672,2.713,3.325,-.234,0,concrete,FORMED)
  b.block(-.748,0,2.713,3.201,-.234,0,concrete,FORMED)
  for(const w of [.748,2.422])b.box(-w,4.321,-.335,.067,2.67,.713,w<1?cobalt:concrete)
  a.block(1.317,1.395,2.713,ceiling,-.653,.021,cobalt)
  a.block(0,1.373,2.713,3.189,-.452,0,concrete,FORMED)
  s.block(35.721,39.33,2.485,2.717,18.683,23.933,'#73716b')
  s.block(35.496,39.355,-5.14,ceiling,23.861,24.132,concrete,FORMED)
  s.block(39.187,39.421,-5.14,ceiling,18.454,24.132,concrete,FORMED)
  if(!d.near)return
  for(let i=0;i<10;i++)a.block(1.382+i*.27,1.652+i*.27,2.568+i*.175,2.733+i*.175,-2.67,-1.297,concrete)
  a.box(5.164,.607,.015,.274,.424,.024,'#6c3431')
  a.box(5.164,.251,.017,.207,.245,.025,'#c2bbaa')
}

function teachingWing(s:Section,d:Detail){
  roofGrid(s,[33.625,47.586],[16.386,49.041],()=>6.191,oxide,ceiling)
  roofGrid(s,[39.967,42.42],[49.041,51.929],()=>6.194,oxide,ceiling)
  for(const [x,z] of galleryPosts)capital(s,d,x,z,z<33?-2.445:-4.848)
  for(const z of [24.219,32.791,40.221,47.65])capital(s,d,46.281,z,-4.848)
  const t=s.turn(36.217,0,Math.PI/2)
  teaching(t,d,24.132,47.463,4,true)
  teaching(s.turn(46.558,0,-Math.PI/2),d,-47.463,-18.454,5)
  teaching(s.turn(0,18.454,Math.PI),d,-46.558,-39.37,2)
  teaching(s.turn(0,47.463),d,36.217,46.558,2)
  stair(s,d)
  if(!d.near)return
  coffer(s,33.625,47.586,16.386,19.557)
  coffer(s,33.625,36.217,19.557,47.463)
  coffer(s,46.558,47.586,19.557,47.463)
  coffer(s,33.625,47.586,47.463,49.041)
  const c='#24262a'
  channelLetters(t.turn(29.171),'714',.501,2.008,.201,.215,c,c,c,.029)
  channelLetters(t.turn(33.245),'ARTS INSTRUCTION AND TECHNOLOGY',4.285,2.153,.124,.215,c,c,c,.026)
  channelLetters(t.turn(33.245),'RESOURCE CENTER',2.192,1.94,.124,.215,c,c,c,.026)
  s.post(38.062,6.187,39.705,.438,.211,'#bfbdad',12,.391)
  s.post(38.062,6.381,39.705,.176,.164,'#888479',9)
  for(const z of [16.386,49.041])s.box(40.605,6.167,z,13.965,.115,.072,coping)
}

function gallery(s:Section,d:Detail){
  roofGrid(s,[smithRight,10.29,25.42,33.625],[33.828,39.796],(x,z)=>6.240963+.002469*x-.002756*z,oxide,ceiling)
  // Deep gallery beneath the overhead span, open to the small light court.
  const t=s.turn(0,37.442,Math.PI)
  for(const [a,b,n] of [[-36.217,-30.386,4],[-30.386,-15.185,10],[-15.185,-10.163,3]]){
    t.block(a,b,1.431,2.49,-2.354,0,cream)
    t.block(a,b,4.492,ceiling,-2.354,0,cream)
    t.block(a,b,2.49,4.492,-2.354,-.63,cream)
    lights(t,d,a,b,2.49,4.492,n,.129,undefined,'#665d50')
  }
  t.block(-30.386,-15.185,studioFloor-.537,1.431,-.202,0,cream)
  doubleDoor(t,d,-18.125,studioFloor)
  const roof=()=>5.532
  roofGrid(s,[smithRight,10.292],[25.811,33.828],roof,oxide,5.227)
  const end=s.turn(0,25.965,Math.PI)
  end.block(-10.163,-smithRight,-4.312,5.234,-9.691,0,cream)
  if(d.near){
    for(const x of [-9.532,-7.4,-5.27,-3.14,-1.01])end.box(x,2.15,.024,.071,6.23,.062,white)
    end.ribbon(-9.49,-1.06,1.735,2.211,.047,8)
    for(const x of [3.214,8.129])doubleDoor(s.turn(10.163,35.656,-Math.PI/2),d,x,-1.205)
  }
  for(const z of [27.58,30.087])roofUnit(s,d,5.591,z,5.52,1.621,1.351,.812)
  if(!d.near)return
  coffer(s,10.163,33.625,33.828,37.442)
  s.box(15.438,6.233,36.811,.202,.169,5.985,coping)
  for(const [x,v,end] of [[7.004,34.619,25.188],[6.223,37.237,27.796],[5.093,38.685,24.41]]){
    s.box((x+end)/2,6.392,v,end-x+.167,.219,.167,'#b3aea1',ALUMINUM)
    s.box(x,6.392,(v+34.01)/2,.171,.219,v-33.964,'#b3aea1',ALUMINUM)
    s.box(x,6.024,34.008,.174,.693,.184,'#b3aea1',ALUMINUM)
    for(let a=x+.23;a<end;a+=2.069)s.box(a,6.241,v,.121,.173,.345,'#736f68')
    s.pipe([end,6.374,v],[end+.43,6.198,v+(v>37.5?-.41:.41)],.101,'#d6d3c6')
  }
}

function studios(s:Section,d:Detail){
  const low=1.238
  roofGrid(s,[-1.806,7.237,10.85,15.185],[39.796,42.217,47.457],
    (x,z)=>1.941344+.014116*x-.009933*z,'#978b7c',low)
  roofGrid(s,[-2.38,-1.806],[42.39,45.921],
    (x,z)=>1.941344+.014116*x-.009933*z,'#978b7c',low)
  s.block(-1.806,15.185,-5.216,low,39.796,47.457,cream)
  s.block(-2.38,-1.806,-5.216,low,42.39,45.921,cream)
  s.block(36.345,39.309,-4.25,6.824,50.335,53.688,cream)
  s.block(36.272,39.38,6.824,7.143,50.269,53.757,concrete)
  s.lid(36.442,39.208,50.435,53.589,7.148,oxide,MEMBRANE)
  s.g.cap(rehearsal.flatMap(([u,v])=>plan(s.grid,u,v)),[],4.616,oxide,MEMBRANE)
  s.edges(rehearsal,(t,i,l)=>{
    if(i){
      const n=Math.floor(l/4.242)
      if(!n||i===13||i===2)t.face(0,l,-6.94,4.617,0,cream)
      else{
        const w=l/n
        for(let j=0;j<n;j++){
          const start=w*j,end=w*(j+1)
          t.block(start,end,-6.94,1.759,-.363,0,cream)
          t.block(start,end,3.577,4.617,-.363,0,cream)
          t.block(start,start+.741,1.759,3.577,-.363,0,cream)
          t.block(end-.741,end,1.759,3.577,-.363,0,cream)
          lights(t,d,start+.741,end-.741,1.759,3.577,3,.198,undefined,'#6a6259')
        }
      }
    }
    t.block(0,l,4.613,4.763,-.285,0,coping)
    if(d.near)t.block(-.018,l+.018,4.763,4.811,-.294,.029,'#eae1cf',ALUMINUM)
  })
  if(d.near){
    s.curb(26.814,29.774,58.806,63.248,4.611,4.796,cream)
    const door=s.turn(0,47.457)
    doubleDoor(door,d,12.198,-3.164)
    door.face(-.153,8.454,-.747,.617,.013,'#696a62',LOUVER,7)
    for(const x of [8.869,9.701])s.post(x,1.568,46.433,.12,.392,'#686758',8)
  }
}

export function musicEastWing(s:Section,d:Detail){
  teachingWing(s,d)
  gallery(s,d)
  studios(s,d)
}
