import {Section} from './construction'
import {ALUMINUM,LOUVER,FORMED,MEMBRANE} from './mesh'
import {annexBack,annexLeft,annexRight,cement,links,parapet,steel,dark,
  zinc,ridge,west,east,north,south,annexFace,yDeck} from './isebPlan'
import {duct,roofUnit,exhaust} from './roofWorks'

const left=west-.394,right=east+.406,rear=north-.596,front=south+.478
const roof='#ccc9c0',rail='#9d9d98'
function pitched(s:Section,x0:number,x1:number,z0:number,z1:number,h:number,fall:number){
  // Ridges at the walls and shallow falls into the long internal valleys.
  const d=Math.min((z1-z0)*.41,(x1-x0)*.41)
  const xs=[x0,x0+d*.474,x0+d,x1-d,x1-d*.474,x1]
  const zs=[z0,z0+d*.658,z0+d,z1-d,z1-d*.658,z1]
  const point=(x:number,z:number)=>s.at(x,h-fall*Math.min(x-x0,x1-x,z-z0,z1-z),z)
  for(let k=1;k<xs.length;k++)for(let j=1;j<zs.length;j++){
    const x=xs[k-1],z=zs[j-1],b=xs[k],v=zs[j]
    s.g.quad(point(x,z),point(x,v),point(b,v),point(b,z),roof,MEMBRANE)
    s.g.mapUV(x,z,x,v,b,v,b,z)
  }
}
function perimeter(s:Section,x:number,b:number,z:number,v:number,railings:boolean){
  const box=s.box
  const w=b-x,d=v-z
  for(const x0 of [x,b])box(x0,40.074,(z+v)*.5,.238,.768,d,cement,FORMED)
  for(const v0 of [z,v])box((x+b)*.5,40.074,v0,w+.238,.768,.241,cement,FORMED)
  s.curb(x-.125,b+.125,z-.124,v+.124,40.293,parapet,cement,zinc,.224)
  if(!railings)return
  for(const a of [s.turn(x,z),s.turn(b,v,Math.PI)]){
    for(const side of [false,true]){
      const f=side?a.turn(.529,0,Math.PI/2):a.turn(0,.501)
      const width=side?d:w
      const n=Math.round(width/2.363)
      for(let i=0;i<=n;i++){
        const u=.513+(width-1.026)*i/n
        f.box(u,(ridge+40.285)*.5,0,.041,ridge-40.285,.041,rail,ALUMINUM)
        if(i%2===0)f.box(u,40.409,0,.107,.264,.077,steel)
      }
      for(const y of [40.928,ridge])f.box(width/2,y,0,width-.961,.048,.049,rail,ALUMINUM)
    }
  }
}

function chamber(s:Section,x:number,z:number,w:number,d:number,y:number,detail:boolean){
  // Air handler at the branch connection. The horizontal ribs of the
  // panels are separate from the plinth, service doors and intake grilles.
  const g=s.turn(x,z)
  g.box(0,40.451,0,w-.148,.712,d-.127,dark)
  g.box(0,(y+40.651)*.5,0,w,y-40.676,d,'#a7a8a2')
  g.box(0,y-.044,0,w+.047,.091,d+.087,'#b9b9b3',ALUMINUM)
  if(!detail)return
  for(const sign of [-1,1]){
    const f=sign>0?g:g.turn(0,0,Math.PI)
    f.box(0,y-1.732,d*.5,w*.819,2.397,.09,'#5d6465',LOUVER)
    for(let j=0;j<4;j++)f.box(w*.269*(j-1.5),y-1.729,d*.5+.074,.091,2.453,.079,zinc)
    for(let j=0;j<4;j++){
      const v=(j-1.5)*d*.228
      f.box(.5*w,42.161,v,.086,2.615,d*.214,'#929995')
      f.box(.5*w+.067,42.163,v,.077,2.439,d*.188,'#b6bbb8')
      f.box(.5*w+.126,42.059,v+.513,.052,.288,.082,dark)
    }
  }
  for(let i=1;i<9;i++)g.box(0,y+.023,d*(i/9-.5),w+.047,.081,.047,steel,ALUMINUM)
}
// The north weather hoods drop away from the two air handlers. Their
// lips and intake faces read separately from the flat equipment roofs.
function intake(s:Section,x:number,z:number,y:number,detail:boolean){
  const a=s.turn(x,z,Math.PI)
  const {at,g}=a,w=2.478,d=1.176
  const p=at(-w,y,0),q=at(w,y,0),r=at(w,y-1.28,d),t=at(-w,y-1.28,d)
  const l=at(-w,y-2.556,0),b=at(w,y-2.556,0),c=at(w,y-2.556,d),e=at(-w,y-2.556,d)
  g.quad(p,t,r,q,'#b1b4ae',ALUMINUM)
  g.quad(l,e,t,p,steel,ALUMINUM)
  g.quad(b,q,r,c,steel,ALUMINUM)
  g.quad(e,c,r,t,'#5c666c',LOUVER)
  g.quad(l,b,c,e,steel)
  if(!detail)return
  a.box(0,y-1.299,d,2*w+.046,.09,.133,zinc,ALUMINUM)
  for(let i=-2;i<=2;i++){
    const u=i*(w-.019)/2
    a.pipe([u,y+.028,0],[u,y-1.251,d],.029,zinc,5)
    a.box(u,y-1.927,d+.059,.053,1.237,.054,steel,ALUMINUM)
  }
}

function airPlant(s:Section,detail:boolean){
  for(const [x,z,w,d,y] of [
    [-6.849,-.193,6.121,7.993,44.304],[1.926,-.233,6.064,8.007,44.316],
    [16.44,-.377,6.174,7.963,44.554],[17.198,-23.681,8.917,4.096,43.797],
  ])chamber(s,x,z,w,d,y,detail)
  intake(s,-6.849,-4.139,44.138,detail)
  intake(s,1.926,-4.168,44.156,detail)
  // Offset access cabinets and short branches immediately alongside
  // the three main chambers, measured independently of their roofs.
  for(const [x,v] of [[-10.48,1.76],[5.564,1.869],[20.084,.862]]){
    s.block(x-.625,x+.625,40.18,43.89,v-1.016,v+1.016,'#aeb0a9',ALUMINUM)
    if(detail){
      s.box(x,43.897,v,1.329,.047,2.087,zinc,ALUMINUM)
      s.box(x,42.125,v+1.058,.982,1.77,.083,dark,LOUVER)
    }
  }
  s.block(6.079,10.256,40.069,45.101,-3.813,-.112,'#c3c4be')
  s.box(8.163,45.111,-1.942,4.253,.119,3.83,'#dedace',MEMBRANE)
  // Four distinct circular outlets above the western manifold.
  for(let j=0;j<4;j++){
    const x=-26.135+3.052*j
    s.block(x-1.431,x+1.431,40.133,42.68,8.826,13.174,'#969b97')
    exhaust(s,x,10.24,42.649,.682,3.711,'#c7c7bf')
    if(detail){
      s.box(x,41.391,13.179,2.252,1.982,.093,'#656869',LOUVER)
      s.post(x,42.665,12.111,.632,.429,'#838b88',12)
      s.post(x,43.07,12.111,.553,.056,'#585f60',12)
      for(const side of [-1,1]){
        s.pipe([x+side*1.373,41.051,12.248],[x+side*.304,44.176,10.663],.047,rail)
        s.box(x+side*1.369,41.654,12.951,.126,3.16,.131,zinc)
      }
    }
  }
  type Run=[number,number,number,number,number,number]
  function run([x,z,b,v,w,top]:Run){
    const floor=top-1.512
    if(!detail){
      s.run(x,z,b,v,top-.756,w,1.512,'#9a9c98')
      return
    }
    duct(s,x,z,b,v,floor,w,1.512,'#abaeab',false)
    const a=s.turn(x,z,Math.atan2(v-z,b-x))
    const n=Math.ceil(Math.hypot(b-x,v-z)/3.14)
    for(let k=0;k<n;k++){
      const u=(k+.5)*Math.hypot(b-x,v-z)/n
      a.box(u,floor-.086,0,.153,.157,w+.276,steel)
      for(const sign of [-1,1]){
        a.box(u,(floor+40.041)/2,w*sign*.419,.117,floor-40.041,.123,'#7d8381')
      }
    }
  }
  const runs:Run[]=[
    [-32.472,8.237,-8.162,8.237,2.659,43.624],[-8.504,8.251,2.857,8.251,2.695,43.494],
    [2.05,8.983,2.05,3.017,2.287,43.83],[-6.622,9.078,-6.622,2.247,2.177,43.491],
    [-7.38,8.33,-4.366,11.63,2.309,43.341],[-4.966,11.533,20.527,11.533,2.318,43.177],
    [20.011,11.849,24.817,7.868,2.239,43.202],[24.175,8.116,32.468,8.116,2.131,43.224],
    [12.683,9.273,12.683,4.869,1.831,42.524],[11.864,5.076,11.864,-1.195,1.801,42.451],
    [15.897,-5.671,11.701,-5.671,1.947,43.662],[11.822,-5.799,11.822,-1.134,2.111,43.644],
    [6.294,-4.184,10.591,-4.184,1.012,43.117],[16.426,3.109,16.426,6.385,2.557,43.347],
  ]
  for(const a of runs)run(a)
  s.block(15.237,17.582,40.124,42.125,5.184,6.381,'#a1a8a6',ALUMINUM)
  s.block(15.83,18.841,40.228,43.89,-5.262,-4.186,'#a7a9a7',ALUMINUM)
  if(detail){
    for(const x of [15.223,17.628]){
      s.box(x,42.146,6.361,.073,2.427,.089,steel,ALUMINUM)
    }
    s.box(16.426,42.151,6.408,2.273,1.851,.091,'#7a8381',LOUVER)
    s.box(17.356,42.442,-5.279,2.667,1.987,.086,'#7a8381',LOUVER)
  }
  for(const u of [14.174,20.685])roofUnit(s,u,-26.938,40.103,2.874,3.762,2.789,1)
  s.block(4.046,7.121,40.21,40.782,15.862,19.653,roof,MEMBRANE)
  if(!detail)return
  s.post(5.667,40.769,17.41,.57,.311,steel,11)
  s.post(5.667,41.071,17.41,.432,.067,dark,11)
  for(let k=0;k<3;k++){
    const v=-1.284+k*.239
    s.pipe([-10.603,40.639,v],[-32.366,40.639,v],.081,steel)
    for(let i=0;i<4;i++)s.box(-31.537+i*2.975,40.537,v,.327,.382,.402,'#aaa594')
  }
}
export function isebRoof(s:Section,detail:boolean){
  pitched(s,left,right,rear,front,40.398,.0224)
  perimeter(s,left,right,rear,front,detail)
  pitched(s,annexLeft-.476,annexRight+.355,annexBack-.328,-21.534,40.357,.0217)
  pitched(s,links[0]-.298,annexRight+.355,-21.831,annexFace+.584,40.36,.031)
  perimeter(s,annexLeft-.476,annexRight+.355,annexBack-.328,-21.534,detail)
  s.block(links[0]-.249,annexRight+.355,39.467,parapet,annexFace+.194,annexFace+.583,cement,FORMED)
  for(let j=0;j<4;j+=2){
    const x=links[j]-.25,b=links[j+1]+.234
    pitched(s,x,b,annexFace+.217,north-.167,yDeck,.024)
    s.block(x,b,39.571,39.96,annexFace+.463,north-.21,cement,FORMED)
    for(const u of [x,b]){
      s.box(u,40.029,-13.746,.198,.893,7.676,cement,FORMED)
      s.box(u,40.494,-13.746,.242,.068,7.749,steel,ALUMINUM)
    }
  }
  s.block(links[0]-.25,links[3]+.259,39.862,40.204,-21.888,-17.671,'#9c9e9b')
  airPlant(s,detail)
}
