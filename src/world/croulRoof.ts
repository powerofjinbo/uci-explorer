import {ShapeUtils,Vector2} from 'three'
import type {Section} from './construction'
import {AGED_BRONZE,ALUMINUM,MEMBRANE,STANDING_SEAM,WALL,shade,type XYZ} from './mesh'
import {outlineAt,type XY} from './surveySites'
import {coping,drum,eave,flat,ledge,namePier,stairTower,type P} from './croulPlan'
import {maroon,red} from './croulWall'

const skin='#c2b48e',walk='#aaa59b',bronze='#746a5e',beam='#542c28'

// The red shelter over the plant is a shallow cylinder with a level
// east-west crown. Its circular section fits 22 one-metre laser strips.
export const crest={y:32.745,v:.5,R:48.9}
export const shelterY=(v:number)=>crest.y-crest.R+Math.sqrt(crest.R**2-(v-crest.v)**2)
export const shelter:P[]=[
  [-10.56,-10.55],[8.24,-10.55],[8.24,11.47],[-16.72,11.47],
  [-16.72,2.04],[-13.68,2.04],[-13.68,-6.15],[-10.56,-6.15],
]
// The rotunda skylight has a long bronze slope and a sheltered north light.
export const lantern={
  w:[11.35,-5.5] as P,n:[17.4,-11.5] as P,e:[23.4,-5.5] as P,s:[17.4,.5] as P,
  a:[19.1,-7.05] as P,b:[20.95,-5.2] as P,foot:29.78,ridge:33.4,shelf:30.32,
}
// Highest parts of the membrane fall to each perimeter.
export const lobbyRoof=(v:number)=>v<-4?flat+.27*Math.max(0,(v+10.4)/6.4):
  v<3?flat+.27:flat+.27*Math.max(0,(15.6-v)/12.6)

function sheet(s:Section,path:P[],height:(u:number,v:number)=>number,c:string,m=MEMBRANE,under=false){
  const faces=ShapeUtils.triangulateShape(path.map(([x,z])=>new Vector2(x,z)),[])
  const p=path.map(([u,v])=>s.at(u,height(u,v),v))
  for(const [a,b,d] of faces){
    if(under)s.g.tri(p[a],p[b],p[d],c,m)
    else s.g.tri(p[d],p[b],p[a],c,m)
  }
}

function lowRoofs(s:Section,detail:boolean){
  const cap=(path:P[],y:number,c=skin)=>s.g.cap(outlineAt(s.grid,path as XY[]),[],y,c,MEMBRANE)
  const main:P[]=[[-22.88,-14.42],[14.62,-14.42],[15.6,-12.3],[8.76,-10.4],[8.76,19.74],[-22.88,19.74]]
  cap(main,flat)
  cap([[20.15,-14.42],[26.26,-14.42],[26.26,-9.35],[23.8,-8.2],[19.4,-12.3]],flat)
  const strip=(path:P[])=>sheet(s,path,(_u,v)=>lobbyRoof(v),skin)
  // Stop inside the drum wall, clear of its separate roof 4 cm lower.
  const round=(a:number,b:number,n:number)=>Array.from({length:n+1},(_,i):P=>{
    const t=a+(b-a)*i/n,r=drum.r-.12
    return [drum.x+r*Math.cos(t),drum.z+r*Math.sin(t)]
  })
  strip([[8.76,-10.4],...round(3.888,2.929,9),[8.76,-4]])
  strip([[8.76,-10.4],[15.6,-12.3],[17.4,-10.4]])
  strip([[8.76,-4],...round(2.929,.3256,24),[26.2,-2.1],[26.2,1.95],[25.2,3],[8.76,3]])
  strip([[8.76,3],[25.2,3],[24.6,5.5],[17.2,15.7],[8.76,15.7]])
  // Two terraces at the foot of the exposed drum.
  cap([[14.2,-14.6],[20.6,-14.6],[20.6,-11],[14.2,-11]],ledge)
  cap([[22.6,-10],[26.44,-10],[26.44,-1.2],[22.6,-1.2]],ledge)
  // Red edge metal stands above each clear-finished concrete overhang.
  const edge=(a:P,b:P)=>{
    const t=s.turn(a[0],a[1],Math.atan2(b[1]-a[1],b[0]-a[0])),w=Math.hypot(b[0]-a[0],b[1]-a[1])
    t.block(0,w,eave-.02,coping,-.2,.02,red,ALUMINUM)
    if(detail)t.box(w/2,coping+.012,-.09,w+.03,.03,.27,'#94454d',ALUMINUM)
  }
  edge([-22.9,19.76],[namePier.a,19.76])
  edge([-22.9,stairTower.d],[-22.9,19.76])
  edge([-22.9,-14.44],[-22.9,stairTower.v])
  edge([14.6,-14.44],[-22.9,-14.44])
  edge([15.42,-12.5],[14.6,-14.44])
  edge([20.15,-14.44],[19.6,-12.45])
  edge([26.28,-14.44],[20.15,-14.44])
  edge([26.28,-9.38],[26.28,-14.44])
  edge([23.95,-8.4],[26.28,-9.38])
  edge([26.28,1.95],[26.28,-2.02])
  edge([26.28,-2.02],[24.2,-3])
  if(!detail)return
  // Pale maintenance path visible inside the parapet from above.
  const pave=(a:number,v:number,b:number,d:number,y=flat+.012)=>
    s.box((a+b)/2,y,(v+d)/2,b-a,.035,d-v,walk,WALL)
  pave(-21,-12.55,12.1,-11.8);pave(-21,-11.8,-20.3,-6.1)
  pave(-21,0,-20.3,17.6);pave(-20.3,16.85,6.5,17.6);pave(-1.6,12.4,-.95,16.85)
  for(const [u,v] of [[-18.5,-13.7],[-8,-13.7],[2.3,-13.7],[11.3,-13.7],[-21.9,-9.6],[-21.9,4.6],
    [-21.9,14.1],[-18.2,18.8],[-7.5,18.8],[3,18.8],[24.9,-13.6],[25.7,-10.6],[12.8,14.6]]){
    for(const d of [-.22,.22]){
      s.post(u+d,flat+.01,v,.15,.05,'#6f6a5e',12)
      s.post(u+d,flat+.06,v,.1,.05,'#4e4b45',10,.07)
    }
  }
}

function drumRoof(s:Section,detail:boolean){
  const {x,z,r,rim,roof}=drum,n=detail?72:32,courses=detail?16:1
  const p=(i:number,y:number,d=0):XYZ=>{
    const a=2*Math.PI*i/n
    return s.at(x+(r+d)*Math.cos(a),y,z+(r+d)*Math.sin(a))
  }
  const h=(rim-ledge)/courses
  for(let i=0;i<n;i++){
    // Weathered copper shingles lap in bands of about sixteen inches.
    for(let j=0;j<courses;j++){
      const y=ledge+j*h-.02,c=shade(bronze,detail?.72+.05*((i*7+j*11)%5)/2:.8)
      s.g.quad(p(i,y,.028),p(i,y+h+.02,.004),p(i+1,y+h+.02,.004),p(i+1,y,.028),c,AGED_BRONZE,1,h)
    }
    s.g.quad(p(i+1,roof-.02,-.24),p(i+1,rim,-.24),p(i,rim,-.24),p(i,roof-.02,-.24),'#8f8778',WALL)
    s.g.quad(p(i,rim,-.26),p(i+1,rim,-.26),p(i+1,rim,.05),p(i,rim,.05),'#7e7568',ALUMINUM)
    s.g.quad(p(i,rim-.1,.05),p(i,rim,.05),p(i+1,rim,.05),p(i+1,rim-.1,.05),'#6d6458',ALUMINUM)
    s.g.tri(s.at(x,roof,z),p(i+1,roof,-.23),p(i,roof,-.23),skin,MEMBRANE)
  }
}

function skylight(s:Section,detail:boolean){
  const {w,n,e,s:south,a,b,foot,ridge,shelf}=lantern
  const p=(q:P,y:number)=>s.at(q[0],y,q[1]),g=s.g
  const loop=[w,n,e,south]
  s.edges(loop as XY[],(t,_i,l)=>t.face(0,l,drum.roof-.03,foot,0,'#6b6256',AGED_BRONZE))
  // South-west and south-east roof planes meet a level square ridge.
  g.quad(p(w,foot),p(south,foot),p(b,ridge),p(a,ridge),bronze,AGED_BRONZE)
  g.tri(p(south,foot),p(e,foot),p(b,ridge),shade(bronze,.95),AGED_BRONZE)
  g.tri(p(n,foot),p(w,foot),p(a,ridge),shade(bronze,1.05),AGED_BRONZE)
  // A narrow north light and its lower apron face the back of the rotunda.
  g.quad(p(b,shelf),p(b,ridge),p(a,ridge),p(a,shelf),'#26343a',ALUMINUM)
  g.quad(p(e,foot),p(n,foot),p(a,shelf),p(b,shelf),shade(bronze,.92),AGED_BRONZE)
  g.tri(p(a,shelf),p(a,ridge),p(n,foot),'#5f574c',AGED_BRONZE)
  g.tri(p(e,foot),p(b,ridge),p(b,shelf),'#5f574c',AGED_BRONZE)
  if(!detail)return
  const mix=(q:XYZ,r:XYZ,f:number,d=0):XYZ=>[q[0]+(r[0]-q[0])*f,q[1]+(r[1]-q[1])*f+d,q[2]+(r[2]-q[2])*f]
  const seam=(l:XYZ,m:XYZ,r:XYZ,q:XYZ,k:number)=>{
    for(let i=1;i<k;i++)g.rod(mix(l,m,i/k,.012),mix(r,q,i/k,.012),.012,'#574e44',4)
  }
  seam(p(w,foot),p(a,ridge),p(south,foot),p(b,ridge),13)
  seam(p(south,foot),p(b,ridge),p(e,foot),p(b,ridge),12)
  seam(p(w,foot),p(a,ridge),p(n,foot),p(a,ridge),12)
  for(const [q,r,y,h] of [[a,b,ridge,ridge],[w,a,foot,ridge],[south,b,foot,ridge],[n,a,foot,ridge],[e,b,foot,ridge]] as [P,P,number,number][])
    g.rod(p(q,y+.02),p(r,h+.02),.035,'#8b8071',6)
  for(let i=0;i<=5;i++)g.rod(mix(p(a,shelf),p(b,shelf),i/5),mix(p(a,ridge),p(b,ridge),i/5),.03,maroon,5)
}

function shelterRoof(s:Section,detail:boolean){
  const [u0,u1,v0,v1]=[-16.72,8.24,-10.55,11.47],cuts=[-10.55,-6.15,2.04,11.47]
  const left=(v:number)=>v<-6.15?-10.56:v<2.04?-13.68:u0
  const g=s.g,p=s.at,t=.11
  for(let k=0;k<3;k++){
    const n=detail?Math.ceil((cuts[k+1]-cuts[k])/.9):3
    for(let i=0;i<n;i++){
      const a=cuts[k]+(cuts[k+1]-cuts[k])*i/n,b=cuts[k]+(cuts[k+1]-cuts[k])*(i+1)/n
      const l=left((a+b)/2),y=shelterY(a),h=shelterY(b)
      g.quad(p(l,y,a),p(l,h,b),p(u1,h,b),p(u1,y,a),'#9e4f58',STANDING_SEAM,u1-l,b-a)
      g.mapUV(l,a,l,b,u1,b,u1,a)
      g.quad(p(u1,y-t,a),p(u1,h-t,b),p(l,h-t,b),p(l,y-t,a),beam,WALL)
      for(const [u,f] of [[u1,1],[l,-1]]){
        const q=[p(u,y-.3,a),p(u,y+.02,a),p(u,h+.02,b),p(u,h-.3,b)]
        if(f>0)g.quad(q[3],q[2],q[1],q[0],maroon,ALUMINUM)
        else g.quad(q[0],q[1],q[2],q[3],maroon,ALUMINUM)
      }
      if(detail)for(let u=l+3.1;u<u1-1;u+=3.1){
        const lo=.44
        g.quad(p(u,y-lo,a),p(u,y-t,a),p(u,h-t,b),p(u,h-lo,b),beam,ALUMINUM)
        g.quad(p(u,h-lo,b),p(u,h-t,b),p(u,y-t,a),p(u,y-lo,a),beam,ALUMINUM)
      }
    }
  }
  for(const [v,a,b] of [[v0,-10.56,u1],[v1,u0,u1],[-6.15,-13.68,-10.56],[2.04,u0,-13.68]])
    s.box((a+b)/2,shelterY(v)-.15,v,b-a+.06,.34,.13,maroon,ALUMINUM)
  if(!detail)return
  for(let v=-9.6;v<11;v+=1.5){
    const l=left(v)
    s.box((l+u1)/2,shelterY(v)-.2,v,u1-l-.1,.13,.1,'#6a3932',ALUMINUM)
  }
}

export const stacks:P[]=[[-14.05,5.8],[-2.5,5.8],[-5.1,9.95]]
function shelterFrame(s:Section,detail:boolean){
  // Tube columns stand outside the plant screen and carry curved beams.
  for(const u of [-16.3,-10.3,-4.2,1.9,7.85])for(const v of [-10.05,-5.2,2.55,6.9,10.95]){
    if(v< -6.2&&u< -10.5||v<2&&u< -13.7)continue
    if(!detail&&v>-10&&v<10&&u>-16&&u<7)continue
    s.box(u,(flat+shelterY(v)-.4)/2,v,.2,shelterY(v)-.4-flat,.2,'#6f3a33',ALUMINUM)
  }
  for(const [u,v] of stacks){
    const y=shelterY(v)
    s.box(u,y+.09,v,1.75,.24,1.65,'#a9a79f',ALUMINUM)
    s.post(u,flat,v,.52,34.72-flat,'#b8bcbd',detail?24:10,.52,ALUMINUM)
    s.post(u,34.72,v,.52,.36,'#c6cacb',detail?24:10,.43,ALUMINUM)
    if(!detail)continue
    s.post(u,35.081,v,.42,.012,'#2f3437',20)
    for(const h of [33.2,34.1,34.72])s.post(u,h,v,.535,.035,'#d2d5d5',24)
  }
}

function louvers(s:Section,detail:boolean){
  const lo=27.86,hi=29.4
  const run=(u:number,v:number,angle:number,w:number)=>{
    const t=s.turn(u,v,angle)
    if(!detail){t.block(0,w,lo,hi,-.12,.06,maroon,ALUMINUM);return}
    for(let i=0;i<9;i++)t.box(w/2,lo+.08+i*.173,0,w,.035,.17,'#70342f',ALUMINUM)
    t.box(w/2,hi,0,w+.05,.07,.2,maroon,ALUMINUM)
    const n=Math.ceil(w/2.4)
    for(let i=0;i<=n;i++)t.box(i*w/n,(flat+hi)/2,-.06,.09,hi-flat,.09,maroon,ALUMINUM)
  }
  run(-18.33,12.22,0,27.11)
  run(8.78,-10.44,Math.PI,27.11)
  run(8.78,12.22,-Math.PI/2,22.66)
  run(-18.33,-10.44,Math.PI/2,4.4)
  run(-18.33,stairTower.d,Math.PI/2,12.22-stairTower.d)
}

function plant(s:Section,detail:boolean){
  // Large equipment is only partly visible below the shelter. The pale
  // enclosure beside the lobby has an independently measured flat roof.
  s.block(8.86,10.95,27.05,28.57,5.2,10.7,'#c9c6bb',WALL)
  s.lid(8.86,10.95,5.2,10.7,28.574,'#d3cdbb',MEMBRANE)
  if(!detail)return
  const pale='#aeb2b0'
  for(const [u,v,w,d,h] of [[-6.4,-4.1,7.2,3.4,2.4],[3.1,-4.7,4.6,3.2,2.1],[-9.8,6.2,3.6,4.4,2.3],
    [2.6,6.4,5.8,2.8,2.6],[-15,8.8,1.7,3.2,1.8],[-13.2,-8.2,3.1,1.7,1.4]]){
    s.box(u,flat+.1,v,w+.2,.2,d+.2,'#6c6b67')
    s.box(u,flat+.2+h/2,v,w,h,d,pale,ALUMINUM)
    for(let i=1;i<w/1.1;i++)s.box(u-w/2+i*1.1,flat+.2+h/2,v,.025,h+.01,d+.015,'#868b8a')
    s.pipe([u-w*.3,flat+h*.7,v+d/2],[u-w*.3,flat+h*.7,v+d/2+1.4],.16,'#c8cbc8',10)
  }
  // Two weather masts beside the west screen are visible from the mall.
  for(const [u,v,h] of [[-17.4,13,36.4],[2.3,12.6,35.1],[-14.6,12.5,33.2]]){
    s.pipe([u,flat,v],[u,h,v],.032,'#8d8f8d',6,.02)
    s.pipe([u,h-1.4,v],[u+.55,h-1.4,v],.018,'#8d8f8d',5)
    s.post(u+.5,h-1.62,v,.075,.24,'#e6e6e0',10)
  }
  for(const [u,v] of [[-16.6,13],[-18.2,14.1]])s.pipe([-17.4,30.4,13],[u,flat,v],.008,'#777a78',4)
}

export function croulRoof(s:Section,detail:boolean){
  lowRoofs(s,detail)
  drumRoof(s,detail)
  skylight(s,detail)
  shelterRoof(s,detail)
  shelterFrame(s,detail)
  louvers(s,detail)
  plant(s,detail)
}
