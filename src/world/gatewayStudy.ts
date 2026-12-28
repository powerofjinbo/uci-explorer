import { Section } from './construction'
import { decking, pier, type Inscriptions } from './craft'
import { Batch, GLASS, LIGHT, PRECAST, SMOKED_GLASS, WOOD } from './mesh'
import { arcadePier, galleryGuard } from './libraryArcade'
import { galleryY, studyHall, studyEntries, studySlope, libraryLocal } from './libraryPlan'
import { libraryStairs, plazaFrame, tilt } from './libraryStairs'
import { gatewayStudyRoof } from './gatewayStudyRoof'
import { channelLetters } from './studentLetters'

const {pitch,w,d,bw,bd,soffit}=studyHall
const ivory='#e8e0d2',chalk='#eee8dc',bronze='#3e3b38',glass='#6f7774'
const transom=8.139,clerestory=11.283
const [doorU]=libraryLocal(studyHall,studyEntries[0].u,-14.871)
const slopeV=(v:number)=>-libraryLocal(studyHall,studySlope.start,v)[1]

function studyRamp(p:Section,near:boolean){
  const {start,end,v0,v1,low}=studySlope
  const s=p.turn(start,(v0+v1)/2,-Math.PI/2)
  const h=galleryY,b=end-start,half=(v1-v0)/2
  tilt(s,0,half*2+.335,-.026,b,h,low,.273,'#cfbfac')
  for(const k of [-1,1]){
    const x=(half+.08)*k
    tilt(s,x,.167,-.033,b,h+.976,low+.976,1.382,ivory)
    tilt(s,x,.194,-.04,b,h+1.04,low+1.04,.077,chalk)
    if(!near)continue
    const rail=x-k*.183
    s.pipe([rail,h+.887,0],[rail,low+.887,b],.024,'#6a5a4d',8)
    for(let i=0;i<=9;i++){
      const f=(i+.071)/9.142
      s.box(x-.119*k,h+(low-h)*f+.873,b*f,.151,.028,.039,bronze)
    }
    for(let i=1;i<=2;i++){
      const z=b*i/3
      s.box(x,h+(low-h)*i/3-.643,z,.186,.493,.329,'#d9cdb8')
    }
  }
  if(near){
    for(let i=1;i<11;i++){
      const f=i/11
      s.box(0,h+(low-h)*f+.0008,b*f,half*2,.003,.015,'#998673')
    }
  }
}

// The exposed tip is rounded in both elevation and plan. The lip rolls
// slightly down from the clay eave and returns under the end of each bay.
function petal(s:Section,x:number,d:number,near:boolean){
  const {at,g}=s,n=near?10:3
  const p=(j:number,k:number)=>{
    const a=Math.PI*j/n,t=Math.sin(a),u=x-.497*pitch*Math.cos(a)
    switch(k){
      case 0:return at(u,soffit,d-.568)
      case 1:return at(u,soffit-.028*t,d+.47+.634*t)
      case 2:return at(u,13.231-.123*t,d+.47+.634*t)
      default:return at(u,13.298,d-.161)
    }
  }
  for(let i=0;i<n;i++){
    for(let k=0;k<3;k++){
      g.quad(p(i,k),p(i+1,k),p(i+1,k+1),p(i,k+1),k===0?'#e0d1b8':k===1?chalk:'#d8c8b3')
    }
  }
  if(near)s.face(x-.011,x+.011,soffit-.021,13.101,d+1.107,'#9b8b7c')
}

function lower(s:Section,pane:Section|undefined,n:number,depth:number,outer:number,side:number,near:boolean){
  const half=n*pitch/2,z=depth-1.252
  s.face(-half,half,-1.351,1.724,z,'#a59b8c',PRECAST)
  const visible=side===0||side===1
  if(visible){
    const win=pane??s
    win.face(-half,half,1.722,4.793,z,'#4a5250',pane?SMOKED_GLASS:GLASS,n)
    s.face(-half,half,1.72,4.8,z-1.622,'#2e302e')
    for(const h of [1.819,4.102,4.748])s.box(0,h,z+.021,2*half,.076,.113,bronze)
    for(let i=0;i<=n;i++){
      const x=i*pitch-half
      s.box(x,3.278,z+.053,.069,3.011,.12,bronze)
      if(!near||i===n||i%4!==1)continue
      for(const k of [-1,1])s.box(x+.762+k*.148,2.876,z+.177,.032,.496,.035,'#9b8d77')
      s.box(x+.762,2.94,z+.089,.056,2.293,.112,bronze)
    }
  }else{
    s.face(-half,half,1.721,4.801,z,'#c6b69f',PRECAST)
    for(let i=0;i<n;i+=4){
      const x=(i+.531)*pitch-half
      s.block(x,x+2.75,3.558,4.574,z-.024,z+.028,'#4b5351',GLASS,3)
      if(near)s.box(x+1.373,3.538,z+.061,2.847,.086,.189,'#d8cebc')
    }
  }
  s.face(-half,half,4.748,5.366,z,ivory)
  for(let i=0;i<=n;i+=4){
    const x=i*pitch-half
    pier(s.g,s.at,x,[[-1.32,.522,z-.169,z+.857],[4.324,.501,z-.169,z+.857],
      [4.685,.562,z-.175,z+1.127],[5.343,.749,z-.226,outer-.101]],ivory)
    if(near&&i<n)s.box(x+2*pitch,5.338,outer-.718,.582,.058,.226,'#ffe4bb',LIGHT)
  }
}

function glassDoor(s:Section,x:number,v:number){
  const y=galleryY,a=.561
  for(const d of [-a,a])s.box(x+d,6.979,v+.057,.057,2.234,.122,bronze)
  s.box(x,y+.1,v+.057,2*a,.173,.089,'#817564')
  s.box(x,8.009,v+.048,2*a,.134,.113,bronze)
  s.box(x,y+.027,v+.146,1.205,.054,.38,'#bcae98')
  const side=x<doorU?1:-1
  const latch=x+side*.361
  s.pipe([latch,6.661,v+.197],[latch,7.162,v+.197],.019,'#a18c74')
  for(const h of [6.703,7.128])s.box(latch,h,v+.132,.037,.038,.131,bronze)
  s.box(x,7.441,v+.071,.218,.21,.03,'#344761')
  s.box(x,7.247,v+.069,.244,.124,.031,'#ede9da')
}

function readingRoom(s:Section,side:number,n:number,z:number,near:boolean){
  const span=n*pitch
  s.face(-span/2,span/2,galleryY,12.968,z-4.148,'#624e36',WOOD)
  if(!near)return
  for(let j=0;j<n;j+=2){
    const x=(j+1-n/2)*pitch
    if(side===0&&Math.abs(x-doorU)<2.342)continue
    for(const v of [z-1.01,z-3.39]){
      s.box(x,12.632,v,1.887,.053,.171,'#ffdfac',LIGHT)
    }
    if(j%6===0)s.box(x-.89,9.229,z-3.397,.092,6.721,1.274,'#9a8263',WOOD)
    s.box(x,6.603,z-1.448,1.886,.093,.788,'#a38456',WOOD)
    for(const k of [-1,1]){
      s.box(x+k*.776,6.237,z-1.449,.065,.722,.648,bronze)
      s.box(x+k*.46,6.356,z-.882,.484,.079,.471,'#4c514b')
      s.box(x+k*.46,6.609,z-.659,.455,.443,.081,'#4a4e47')
    }
  }
}

function elevation(s:Section,film:Section|undefined,side:number,near:boolean){
  const long=side%2===0,n=long?studyHall.along:studyHall.across
  const half=(long?bw:bd)/2,outer=(long?bd:bw)/2
  const depth=(long?d:w)/2,a=n*pitch/2,z=depth-studyHall.glassOffset
  const gaps=side===0?[[doorU-3.253,doorU+3.253]]:
    side===3?[[slopeV(studySlope.v1)-.161,slopeV(studySlope.v0)+.161]]:[]
  let from=-half
  for(const [u,v] of gaps){
    galleryGuard(s,from,u,outer-.053,galleryY,pitch,near)
    from=v
  }
  galleryGuard(s,from,half,outer-.053,galleryY,pitch,near)
  if(near&&side===0){
    channelLetters(s.turn(12.315),'GATEWAY STUDY CENTER',3.838,5.895,.192,outer-.044,
      '#55493b','#483728','#382f29',.043,.003,true)
    s.box(-1.325,6.01,outer-.033,.309,.278,.022,'#56524e')
  }
  lower(s,film,n,depth,outer,side,near)
  readingRoom(s,side,n,z,near)
  for(let j=0;j<=n;j++){
    const x=j*pitch-a
    arcadePier(s,x,pitch,galleryY,soffit,z-.021,depth,depth+.479,near)
    if(j===n)break
    const m=x+pitch*.5
    petal(s,m,depth,near)
    if(side===2&&Math.abs(m)<10*pitch){
      s.face(x,x+pitch,galleryY,soffit,z+.033,'#cbbda5',PRECAST)
      if(near){
        s.box(m,8.848,z+.047,pitch-.241,.194,.111,'#d4c8af')
        if(j===9||j===18)s.block(x+.187,x+pitch-.187,galleryY,8.117,z+.027,z+.088,'#696660')
      }
      continue
    }
    const window=film??s
    window.face(x,x+pitch,galleryY,soffit,z,glass,film?SMOKED_GLASS:GLASS)
    if(near){
      for(const h of [5.918,transom,clerestory,12.897])
        s.box(m,h,z+.021,pitch-.122,.057,.096,bronze)
      for(const k of [-1,1])s.box(m+k*.635,9.387,z+.031,.049,7.042,.079,bronze)
      if(side===0&&Math.abs(m-doorU)<2*pitch)glassDoor(s,m,z)
      if(j%5===2)s.box(m,5.884,outer-.458,.137,.068,.103,'#ffd586',LIGHT)
    }
  }
}

export function gatewayStudy(g:Batch,text?:Inscriptions,film?:Batch){
  const p=plazaFrame(g),s=p.turn(studyHall.u,studyHall.v,studyHall.angle)
  const near=!!text
  s.box(0,1.798,0,w-5.942,6.931,d-5.946,'#6f675b')
  s.box(0,5.164,0,w+1.251,.382,d+1.479,'#d4c8af')
  decking(g,s.at(0,galleryY,0),s.grid.angle,bw,bd)
  s.box(0,9.481,0,w-10.241,7.154,d-10.242,'#605037')
  for(const k of [-1,1])for(const t of [-1,1]){
    s.box(k*(w/2-.43),9.392,t*(d/2-.438),.784,7.07,.783,ivory)
    s.box(k*(w/2-.058),9.433,t*(d/2-.049),.213,7.146,.227,chalk)
  }
  for(let i=0;i<4;i++){
    const a=s.turn(0,0,i*Math.PI/2)
    elevation(a,film?new Section(film,a.grid):undefined,i,near)
  }
  gatewayStudyRoof(s,near)
  libraryStairs(p,studyEntries[0],near)
  studyRamp(p,near)
}
