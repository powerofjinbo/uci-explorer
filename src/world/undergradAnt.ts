import {courtPaving} from './highBayPaving'
import {antPaving,antNose,antStations,antStep,antSteps} from './undergradSite'
import {Section} from './construction'
import type {Inscriptions} from './craft'
import {ALUMINUM,GLASS,LIGHT,SANDED,UPLIT,WOOD,type Batch} from './mesh'
import {antGrid} from './surveySites'
import {antFloor,antFace,antPosts,antRear,rectangle} from './undergradPlan'
import {baseCoat,cap,dark,fascia,flashing,ivory,oxide,pitch,post,rake,reveal,shell,stucco,
  timber,wall,windowBay,windowTint,type Pitch} from './undergradArchitecture'

// The public contact photograph looks across the row of posts toward
// the cross gable. The sign hangs from the beam in front of the doors.
function entrance(s:Section,text?:Inscriptions,film?:Batch){
  const near=!!(text||film),f=film&&new Section(film,s.grid)
  const grade=antFloor,left=-3.49,right=3.93
  const door=-.727,hinge=1.107
  wall(s,left,-1.55,grade,15.59,near)
  wall(s,1.93,right,grade,15.59,near)
  s.face(-1.55,1.93,14.41,15.59,0,stucco,SANDED)
  s.face(-1.55,1.93,10.3,grade,0,baseCoat,SANDED)
  const frame='#e8dcc1'
  for(const [a,b] of [[-1.55,door],[hinge,1.93]]){
    s.block(a,b,grade,grade+.216,-.26,.021,frame)
    s.block(a,b,14.045,14.192,-.24,.036,ivory)
    s.face(a,b,14.191,14.43,0,stucco,SANDED)
  }
  for(const [x,w,h] of [[-1.482,.136,14.125],[door,.162,14.437],[.19,.143,14.422],
                        [hinge,.162,14.437],[1.862,.136,14.125]]){
    s.box(x,(h+grade)/2,-.097,w,h-grade,.274,frame,ALUMINUM)
  }
  s.block(door-.08,hinge+.08,14.263,14.459,-.236,.042,ivory,ALUMINUM)
  s.block(door,hinge,grade,grade+.187,-.177,.015,frame,ALUMINUM)
  for(const [l,r,b,t] of [[-1.431,door-.03,.20,14.05],[door+.06,.128,.18,14.27],
      [.249,hinge-.062,.18,14.27],[hinge+.04,1.818,.20,14.05]]){
    if(f){
      f.face(l,r,grade+b,t,-.097,'#3f5657',GLASS)
      f.face(r,l,grade+b,t,-.097,'#3f5657',GLASS)
    }else s.face(l,r,grade+b,t,-.097,windowTint,GLASS)
    if(near){
      s.face(l,r,t-.052,t,-.078,reveal)
      for(const u of [l,r])s.box(u,(grade+b+t)/2,-.056,.034,t-grade-b,.076,reveal,ALUMINUM)
    }
  }
  if(f){
    // A small, enclosed vestibule behind the four transparent lights.
    s.block(-1.76,2.15,grade+.001,grade+.02,-2.6,-.13,'#837565')
    s.face(-1.76,2.15,grade,14.61,-2.51,'#5f5448')
    for(const x of [-1.645,2.023])s.box(x,13.217,-1.37,.13,2.56,2.6,'#aa9780')
    s.block(-1.76,2.15,14.43,14.56,-2.6,-.18,'#ac9786')
    s.block(-.41,.78,14.409,14.432,-1.85,-1.59,'#f7ddac',LIGHT)
    s.face(-1.22,1.57,12.14,14.25,-2.49,'#3e4947')
    for(const x of [-1.15,.17,1.51])s.box(x,13.21,-2.46,.066,2.16,.097,dark)
  }
  rake(s,[left,0],[.211,0],15.58,15.712,18.253)
  rake(s,[.211,0],[right,0],15.58,18.253,15.752)
  for(const [u,w,h] of [[-.567,.528,16.549],[.189,.555,17.064],[.936,.532,16.549]]){
    s.face(u-w/2-.032,u+w/2+.032,15.763,h+.035,.012,reveal)
    s.face(u-w/2,u+w/2,15.802,h,.019,'#294a5b',GLASS)
    if(near){
      for(const a of [u-w/2,u+w/2])s.box(a,(h+15.8)/2,.02,.027,h-15.765,.077,reveal)
      s.box(u,15.785,.039,w+.039,.033,.082,fascia)
    }
  }
  // Opposite triangular ventilation grilles below the rake boards.
  for(const sign of [-1,1]){
    const x=.208+sign*2.396,tip=x+.61*sign,y=15.786
    const p=s.at
    s.g.tri(p(x,y,.018),p(sign>0?tip:x,sign>0?y:y+.401,.018),
      p(sign>0?x:tip,sign>0?y+.401:y,.018),dark)
    if(near)for(let i=0;i<5;i++){
      const w=.598-i*.12
      s.box(x+sign*w/2,y+.045+.078*i,.039,w,.038,.064,stucco)
    }
  }
  if(!near)return
  s.block(-.709,1.122,grade+.007,grade+.021,.044,.766,'#3f3832')
  for(const a of [-1.8,2.205]){
    s.box(a,13.589,.036,.119,.334,.067,reveal)
    s.post(a,13.422,.095,.084,.335,'#f6e3be',10,.084,UPLIT)
    for(const h of [13.413,13.751])s.post(a,h,.095,.087,.016,fascia,10)
  }
  for(const u of [.081,.299]){
    s.pipe([u,12.927,.063],[u,13.312,.063],.019,dark)
    for(const h of [12.976,13.283])s.box(u,h,.014,.032,.03,.104,dark)
  }
  s.box(-2.121,13.522,.053,.122,.14,.115,dark)
  s.box(2.921,13.634,.019,.301,.268,.065,'#303538')
  for(const x of [-1.13,1.492]){
    s.face(x-.123,x+.124,13.483,13.74,-.087,'#d9d2bc')
    s.face(x-.116,x+.117,13.534,13.728,-.078,'#354b54')
  }
}

function porch(s:Section,near:boolean,text?:Inscriptions){
  const slope:Pitch=[0,-.305,16.762]
  pitch(s,[[-3.64,4.169],[13.91,4.169],[11.0,7.079],[-3.64,7.079]],slope,oxide,.112)
  if(near){
    for(let j=-7;j<=29;j++){
      const x=j*.465,back=4.169,front=Math.min(7.079,18.079-x)
      s.pipe([x,16.78-.305*back,back],[x,16.78-.305*front,front],.026,flashing,4)
    }
    s.box(5.055,15.475,4.19,17.39,.064,.078,flashing,ALUMINUM)
  }
  s.block(-3.37,11.15,14.305,14.607,6.745,6.935,timber,WOOD)
  s.block(3.88,13.74,15.097,15.368,4.167,4.346,timber,WOOD)
  for(const x of antPosts)post(s,x,6.84,antFloor-.076,14.346,near)
  for(const x of [4.02,6.2,8.38,10.56])post(s,x,4.26,antFloor-.074,15.143,near)
  post(s,11.59,6.2,antFloor-.076,14.541,near)
  s.run(10.953,6.84,11.598,6.19,14.455,.19,.272,timber,WOOD)
  if(!near)return
  for(const x of antPosts){
    s.pipe([x,15.335,4.257],[x,14.549,6.94],.086,timber,4)
  }
  const y=14.181
  s.box(.319,y,6.811,1.174,.254,.05,'#86271c')
  for(const a of [-.18,.816])s.box(a,14.318,6.81,.012,.139,.012,dark)
  text?.put(s.at(.088,y,6.846),s.grid.angle,'UCI',.376,.198,ivory)
  text?.put(s.at(.567,y+.033,6.846),s.grid.angle,'ANTrepreneur',.465,.075,ivory)
  text?.put(s.at(.454,y-.031,6.846),s.grid.angle,'Center',.235,.075,ivory)
}

function lantern(s:Section,near:boolean){
  const x=.211,h=18.292,left=-3.799,right=4.293,back=-5.365,front=4.51
  pitch(s,rectangle(left,x,back,front),[.68,0,18.148])
  pitch(s,rectangle(x,right,back,front),[-.673,0,18.434])
  cap(s,[x,back],[x,front],h,h,.104)
  if(near){
    for(const [u,k] of [[left,15.565],[right,15.545]]){
      s.pipe([u,k-.103,front],[x,h-.103,front],.062,ivory,4)
      s.pipe([u,k+.011,front],[x,h+.011,front],.041,flashing,4)
    }
  }
  pitch(s,rectangle(-3.81,1.254,-8.113,-5.34),[0,.317,17.122])
  pitch(s,[[1.254,-8.113],[4.176,-5.34],[1.254,-5.34]],[0,.317,17.122])
  // Cross gable. The two small side projections stop well short of the
  // primary ridge instead of meeting in one raised central pyramid.
  for(const [l,r,x,sign] of [[-5.08,-1.2,-4.72,1],[1.54,5.554,5.18,-1]]){
    pitch(s,rectangle(l,r,-3.028,-.579),[0,.658,17.49])
    pitch(s,rectangle(l,r,-.579,2.106),[0,-.624,16.748])
    const e=s.turn(x,-.579,sign*Math.PI/2)
    rake(e,[-2.305,0],[0,0],15.293,15.516,17.072)
    rake(e,[0,0],[2.305,0],15.293,17.072,15.516)
    cap(s,[l,-.579],[r,-.579],17.107,17.107,.083)
  }
  const stack='#ba8a75'
  s.block(-.648,1.136,16.866,20.357,-5.261,-3.678,stack,SANDED)
  s.block(-.736,1.224,20.353,20.468,-5.347,-3.586,'#d5beaa')
  s.post(.239,20.469,-4.453,.381,.02,dark,near?12:7)
  if(!near)return
  s.block(-.708,1.197,20.231,20.279,-5.3,-3.614,'#a77661')
  for(const [l,r,k,c] of [[-.683,x,.68,18.148],[x,1.101,-.673,18.434]]){
    const roof=(u:number,v:number)=>s.at(u,c+k*u+.056,v)
    s.g.quad(roof(l,-1.213),roof(l,.048),roof(r,.048),roof(r,-1.213),'#394749',GLASS)
    for(const v of [-1.213,-.58,.048])s.g.rod(roof(l,v),roof(r,v),.036,fascia,4)
    for(const a of [l,r])s.g.rod(roof(a,-1.213),roof(a,.048),.049,fascia,4)
  }
}

function centre(s:Section,near:boolean){
  // Interrupt the main walls for the extended bays. The entrance itself
  // stays open behind the glazing, with a separate material pass for film.
  const l=-3.49,r=3.93
  for(const [x,offset,sign] of [[l,-4.72,1],[r,5.18,-1]]){
    const e=s.turn(x,0,sign*Math.PI/2)
    wall(e,sign===1?-5.351:-antFace,sign===1?-2.46:-1.91,antFloor,15.692,near)
    wall(e,sign===1?1.91:2.46,sign===1?antFace:6.1,antFloor,15.675,near)
    for(const z of [-2.46,1.91]){
      const a=s.turn((x+offset)*.5,z,z<0?Math.PI:0)
      const w=Math.abs(x-offset)*.5
      wall(a,-w,w,antFloor,15.5,near)
      windowBay(a,0,.636,antFloor,near)
    }
    const wing=s.turn(offset,-.275,sign*Math.PI/2)
    wall(wing,-2.185,2.185,antFloor,15.39,near)
    for(const a of [-1.396,0,1.396])windowBay(wing,a,.797,antFloor,near)
  }
  const back=s.turn(0,-7.77,Math.PI)
  wall(back,-1.72,3.49,antFloor,14.56,near)
  for(const x of [-.897,.647,2.359])windowBay(back,x,.753,antFloor,near)
  rake(s,[r,-5.35],[.211,-5.35],14.39,15.759,18.246)
  rake(s,[.211,-5.35],[l,-5.35],14.39,18.246,15.757)
  const lawn=s.turn(l,0,Math.PI/2)
  wall(lawn,-7.77,-5.348,antFloor,14.555,near)
  windowBay(lawn,-6.55,.792,antFloor,near)
  windowBay(lawn,-3.91,.792,antFloor,near)
  rake(s,[l,-7.77],[l,-5.35],14.52,14.613,15.348)
  const wing=s.turn(1.67,0,Math.PI/2)
  wall(wing,-15.91,-7.77,antFloor,14.66,near)
  for(const x of [-14.88,-13.357,-11.834,-10.311,-8.788])windowBay(wing,x,.697,antFloor,near)
  pitch(s,[[1.254,-15.61],[4.176,-16.873],[4.176,-5.34],[1.254,-8.113]],[.349,0,14.14])
  rake(s,[1.67,-15.91],[3.57,-15.91],11.12,14.681,15.264)
  rake(s,[4.74,-6.1],[3.93,-6.1],11.12,15.336,15.369)
  lantern(s,near)
}

function longWing(s:Section,near:boolean){
  const back:Pitch=[0,.337,17.832],front:Pitch=[0,-.338,15.704]
  const eave=-9.68,start=-22.825,outer=18.19,low=-6.999,ridge=-3.153
  pitch(s,rectangle(start,7.06,eave,low),back)
  pitch(s,[[low,low],[7.06,low],[7.06,ridge],[ridge,ridge]],back)
  pitch(s,rectangle(7.06,outer,-7.055,ridge),back)
  pitch(s,[[start,low],[low,low],[-7.882,-4.19],[start,-4.19]],[0,-.321,13.214])
  pitch(s,[[ridge,ridge],[outer,ridge],[14.89,.765],[.765,.765]],front)
  cap(s,[start,low],[low,low],15.472,15.472)
  cap(s,[ridge,ridge],[outer,ridge],16.771,16.771)
  // The terminal canopy turns back toward the central porch. Its two
  // unequal slopes are on a second grid at 45 degrees to the gable.
  pitch(s,[[outer,ridge],[outer,5.301],[14.89,5.301],[14.89,.765]],[.408,0,9.391])
  pitch(s,rectangle(outer,20.19,2.025,5.301),[-.396,0,23.999])
  cap(s,[outer,2.02],[outer,5.301],16.81,16.81)
  shell(s,antRear,antFloor,14.643,near)
  rake(s,[17.95,-3.153],[17.95,-6.65],14.61,16.698,15.531)
  rake(s,[17.95,.35],[17.95,-3.153],14.61,15.559,16.698)
  rake(s,[17.95,-6.65],[6.72,-6.65],14.61,15.514,15.514)
  rake(s,[6.72,-6.65],[6.72,-9.24],14.61,15.514,14.672)
  rake(s,[-22.61,-9.24],[-22.61,low],14.61,14.671,15.425)
  rake(s,[-22.61,low],[-22.61,-5.5],14.61,15.425,14.924)
  rake(s,[-22.61,-5.5],[-6.9,-5.5],14.61,14.924,14.924)
  rake(s,[-6.9,-5.5],[-2.03,-1.25],14.61,15.741,16.628)
  rake(s,[-2.03,-1.25],[-.2,.35],14.61,16.628,15.522)
  rake(s,[-.2,.35],[17.95,.35],14.61,15.523,15.523)
  const lower=s.turn(0,-5.5),court=s.turn(0,.35),backWall=s.turn(0,-9.24,Math.PI)
  for(let i=0;i<8;i++)windowBay(lower,-21.63+i*1.918,.749,antFloor,near)
  for(let i=0;i<12;i++)windowBay(backWall,-5.31+i*2.387,.825,antFloor,near)
  for(let i=0;i<9;i++)windowBay(court,1.329+i*1.984,.784,antFloor,near,.201,2.152)
  for(let i=0;i<4;i++)windowBay(s.turn(0,-6.65,Math.PI),-16.338+i*2.415,.794,antFloor,near)
  for(const x of [15.217,17.767,19.888]){
    const top=x<17?15.378:x>19?15.937:16.496
    post(s,x,5.017,antFloor+.131,top,near)
    if(x>19)post(s,x,2.303,antFloor+.131,top,near)
    s.box(x,top,3.703,.164,.147,2.865,timber,WOOD)
  }
  s.pipe([15.183,15.287,5.015],[18.191,16.537,5.015],.16,timber,4)
  s.pipe([18.191,16.537,5.015],[19.988,15.837,5.015],.16,timber,4)
}

export function antrepreneur(g:Batch,text?:Inscriptions,film?:Batch){
  const s=new Section(g,antGrid),near=!!(text||film)
  centre(s,near)
  entrance(s.turn(0,antFace),text,film)
  porch(s,near,text)
  longWing(s.turn(4,-7,Math.PI/4),near)
  const joint=courtPaving(s,antPaving)
  if(near){
    for(const x of antPosts)joint([x,4.26],[x,7.05],.011,'#8a7d6c')
    for(let j=0;j<6;j++){
      const y=antStep(j+1)+.004,z=antNose(antSteps[j])
      for(let i=1;i<antStations.length;i++){
        const a=antStations[i-1],b=antStations[i]
        g.quad(s.at(a,y,z(a)+.027),s.at(a,y,z(a)+.055),s.at(b,y,z(b)+.055),s.at(b,y,z(b)+.027),reveal)
      }
    }
  }
}
