import { Section } from './construction'
import { decking, pier, type Inscriptions } from './craft'
import { Batch, GLASS, LIGHT, PRECAST, SMOKED_GLASS, WOOD, type XYZ } from './mesh'
import { arcadePier, galleryGuard, galleryLamp } from './libraryArcade'
import { galleryY, lowerEntry, studyHall, studyEntries, studySlope, libraryLocal } from './libraryPlan'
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

// A cast rim rolls down outside the ceiling and tucks up under the clay
// eave. The raised ends align with the joints in the paired mullions.
function petal(s:Section,x:number,d:number,near:boolean){
  const {at,g}=s,n=near?10:3
  const row=(j:number)=>{
    const a=Math.PI*j/n,t=Math.sin(a),u=x-.5*pitch*Math.cos(a)
    const v=d+.47+.634*t,y=soffit-.012-.016*t
    const inner=near?[at(u,soffit,v-.087),at(u,y,v-.087)]:[]
    return [at(u,soffit,d-studyHall.glassOffset),...inner,at(u,y,v),
      at(u,13.231-.123*t,v),at(u,13.298,d-.161)]
  }
  const colors=near?['#e0d1b8','#a59176',ivory,chalk,'#d8c8b3']:['#e0d1b8',chalk,'#d8c8b3']
  const normal=(j:number):XYZ=>{
    const a=Math.PI*j/n,u=-.634*Math.cos(a),v=.5*pitch*Math.sin(a)
    const {c,s:sn}=s.grid,k=1/Math.hypot(u,v)
    return [(u*c-v*sn)*k,0,(u*sn+v*c)*k]
  }
  const origin=at(x,soffit,d-studyHall.glassOffset)
  let a=row(0)
  for(let i=1;i<=n;i++){
    const b=row(i)
    if(near){
      // The ceiling behind the lip is a single flat fan.
      if(i===1)g.tri(a[0],origin,a[1],colors[0])
      g.tri(origin,b[1],a[1],colors[0])
      if(i===n)g.tri(origin,b[0],b[1],colors[0])
    }
    for(let j=near?1:0;j<colors.length;j++){
      if(j===colors.length-2){
        const p=normal(i-1),q=normal(i)
        g.smoothPanel([a[j],b[j],b[j+1],a[j+1]],[p,q,q,p],chalk,0,0,0,1,1)
      }else g.quad(a[j],b[j],b[j+1],a[j+1],colors[j])
    }
    a=b
  }
  if(near)s.face(x-.012,x+.012,soffit-.021,13.101,d+1.107,'#9b8b7c')
}

// The recessed lower entrance is centred between two widely spaced
// supports, underneath the first four windows facing the plaza.
function lowerDoor(s:Section,near:boolean){
  const {x,y,z,half}=lowerEntry
  const edge='#958976'
  s.block(x-half,x+half,y-.134,y+.016,z-.04,z+.218,edge)
  for(const dx of [-2.106,-half,0,half,2.106])
    s.box(x+dx,3.277,z+.054,.07,3.025,.123,bronze)
  if(!near)return
  for(const side of [-1,1]){
    const u=x+side*half*.5
    s.box(u,y+.083,z+.062,half-.051,.139,.111,'#807563')
    s.box(u,y+.956,z+.064,half-.06,.061,.121,bronze)
    s.box(u+side*.266,4.022,z+.108,.323,.101,.132,bronze)
    const hand=x+side*.136
    s.pipe([hand,y+.79,z+.221],[hand,y+1.207,z+.221],.021,'#baa885')
    for(const h of [.824,1.175])s.box(hand,y+h,z+.123,.038,.035,.202,edge)
    s.face(u-.132,u+.132,y+1.294,y+1.563,z+.008,'#e8e1d6')
    s.face(u-.132,u+.132,y+1.486,y+1.563,z+.011,'#4d5970')
  }
  s.box(x-2.492,3.193,z+.032,.272,.36,.074,'#6e6559')
  s.face(x-2.591,x-2.389,3.098,3.248,z+.073,'#cec6b9')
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
    if(side===0)lowerDoor(s,near)
    for(let i=0;i<=n;i++){
      if(side===0&&i>0&&i<4)continue
      const x=i*pitch-half
      s.box(x,3.278,z+.053,.069,3.011,.12,bronze)
      if(!near||side!==1||i===n||i%4!==1)continue
      for(const k of [-1,1]){
        s.box(x+.762+k*.148,2.876,z+.177,.032,.496,.035,'#9b8d77')
        s.box(x+.762+k*.381,2.876,z+.086,.725,.059,.184,bronze)
      }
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
    if(near&&i<n)galleryLamp(s,x+2*pitch,outer-.718)
  }
}

function glassDoor(s:Section,x:number,v:number,leaf:number){
  const y=galleryY,a=.561,outer=leaf===0||leaf===3
  for(const d of [-a,a])s.box(x+d,6.979,v+.057,.076,2.234,.122,bronze)
  s.box(x,y+.1,v+.057,2*a,.173,.089,'#817564')
  s.box(x,8.009,v+.048,2*a,.134,.113,bronze)
  s.box(x,y+.027,v+.146,1.205,.054,.38,'#bcae98')
  // Alternating hinges and closers put each pair of handles on opposite
  // faces of a single pier. The notices on the two outer leaves are larger.
  const side=leaf%2===0?1:-1
  s.box(x-side*.235,7.923,v+.094,.304,.088,.144,'#2e2b28')
  const latch=x+side*.379
  s.pipe([latch,6.661,v+.197],[latch,7.162,v+.197],.019,'#a18c74')
  for(const h of [6.703,7.128])s.box(latch,h,v+.116,.037,.038,.18,bronze)
  const w=outer ? .126 : .081
  s.face(x-w,x+w,7.415-w,7.415+w,v+.008,'#344761')
  if(outer){
    s.face(x-.128,x+.128,7.148,7.257,v+.008,'#ede9da')
    s.face(x+side*.25-.107,x+side*.25+.107,7.011,7.199,v+.008,'#e4dfd1')
  }
}

// A light-coloured timber lining is visible through the entrance. A
// narrow continuous light and the desk return sit behind the glass.
function vestibule(s:Section,z:number){
  const v=z-4.142
  for(let i=-11;i<11;i++){
    const x=doorU+i*.452
    s.face(x,x+.447,6.67,10.316,v,i%2?'#997348':'#89653f',WOOD)
  }
  s.box(doorU,6.614,v+.368,9.95,1.453,.742,'#846641',WOOD)
  s.box(doorU,7.327,v+.369,10.07,.077,.853,'#b1976d',WOOD)
  s.face(doorU-4.88,doorU+4.88,7.034,7.216,v+.743,'#ffdfac',LIGHT)
  for(const k of [-1,1]){
    const x=doorU+k*3.5*pitch
    s.box(x,8.188,v+1.511,.189,4.675,2.997,'#a68762',WOOD)
    s.box(x,7.525,v+3.031,.196,.503,.103,'#ffe5bb',LIGHT)
  }
}

function readingRoom(s:Section,side:number,n:number,z:number,near:boolean){
  const span=n*pitch
  s.face(-span/2,span/2,galleryY,12.968,z-4.148,'#624e36',WOOD)
  if(!near)return
  if(side===0)vestibule(s,z)
  for(let j=0;j<n;j+=2){
    const x=(j+1-n/2)*pitch
    if(side===0&&Math.abs(x-doorU)<4.104)continue
    for(const v of [z-1.01,z-3.39]){
      s.box(x,12.747,v,1.887,.053,.171,'#ffdfac',LIGHT)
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

// Two small return loops are attached to the inward face just before
// the ramp opening. Each is clear of the tile and has two wall sockets.
function returnLoops(s:Section,z:number){
  for(const x of [-8.917,-8.363]){
    const y=galleryY+.132
    const path=[[z,y],[z-.278,y],[z-.35,y+.026],[z-.376,y+.088],
      [z-.376,y+.298],[z-.351,y+.361],[z-.278,y+.388],[z,y+.388]]
    for(let i=1;i<path.length;i++){
      const [a,h]=path[i-1],[b,k]=path[i]
      s.pipe([x,h,a],[x,k,b],.023,bronze)
    }
    for(const h of [y,y+.388])s.box(x,h,z,.083,.083,.041,bronze)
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
  if(near&&side===3)returnLoops(s,outer-.271)
  lower(s,film,n,depth,outer,side,near)
  readingRoom(s,side,n,z,near)
  for(let j=0;j<=n;j++){
    const x=j*pitch-a
    arcadePier(s,x,pitch,galleryY,soffit,z-.021,depth,depth+.479,near)
    if(near)tilt(s,x,.134,depth-.154,depth+.462,13.454,13.258,.176,ivory)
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
      // The bronze flanges stop at the splayed jambs. The hidden returns
      // are omitted along the back of the smoked pane.
      for(const h of [5.918,transom,clerestory,12.897]){
        const l=x+.12,r=x+pitch-.12
        s.face(l,r,h-.029,h+.029,z+.069,bronze)
        s.lid(l,r,z,z+.069,h+.029,'#7d725f')
        s.lid(r,l,z,z+.069,h-.029,bronze)
      }
      for(const k of [-1,1]){
        const u=m+k*.635
        s.face(u-.024,u+.024,5.866,12.908,z+.07,bronze)
      }
      if(side===0&&Math.abs(m-doorU)<2*pitch)glassDoor(s,m,z,j-n/2)
      if(side===0&&(j===n/2||j===n/2+4)){
        s.box(x,7.064,depth+.017,.162,.26,.056,'#716656')
        s.face(x-.049,x+.049,7.035,7.133,depth+.048,'#c4b493')
      }
      if(j%5===2&&!gaps.some(([u,v])=>m>u-.15&&m<v+.15)){
        const box=s.turn(side===3&&j===2?m-.933:m,outer-.271,Math.PI)
        box.box(0,6.058,.013,.198,.123,.056,'#7c7160')
        box.face(-.079,.079,6.012,6.069,.043,'#ffd586',LIGHT)
      }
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
