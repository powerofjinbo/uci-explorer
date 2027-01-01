import { Section } from './construction'
import { channelLetters } from './studentLetters'
import { decking, pier, type Inscriptions } from './craft'
import { Batch, GLASS, LIGHT, PRECAST, SMOKED_GLASS, TILES } from './mesh'
import { arcadePier, galleryDoors, galleryGlass, galleryGuard, galleryLamp, pierSweep, scallop } from './libraryArcade'
import { galleryY, langson } from './libraryPlan'
import { langsonPanels } from './langsonPanels'
import { langsonRoof } from './libraryRoofs'
import { langsonAccess, plazaFrame } from './libraryStairs'

const {pitch,w,d,bw,bd,soffit,top}=langson
const ivory='#ebe4d9',bone='#f3ede2',amber='#766657'

// At the flagpole end of the loading side the terrain drops between
// two supports. Here the stack-room window continues below the usual
// ribbon sill, between the fourth and seventh gallery piers.
function stackWindow(s:Section,film:Section|undefined,x:number,z:number,near:boolean){
  const a=1.5*pitch,y=2.146
  const pane=film??s
  pane.face(x-a,x+a,y,4.691,z,film?'#657578':'#384142',film?SMOKED_GLASS:GLASS,3)
  s.face(x-a,x+a,-2.23,y,z+.048,'#b7ab99',PRECAST)
  if(!near)return
  s.box(x,y,z+.074,2*a,.114,.193,'#cdc2b2')
  for(const side of [-1,1])
    s.box(x+side*pitch/2,3.428,z+.071,.066,2.548,.154,'#4c4842')
  // Only the portion of the stacks visible below the blind is modelled.
  for(let i=-2;i<=2;i++){
    const u=x+i*.914
    s.block(u-.441,u+.441,y-.14,4.127,z-1.057,z-.684,'#56493c')
    for(let j=0;j<4;j++){
      const h=2.681+j*.377
      s.face(u-.412,u+.412,h-.304,h,z-.681,j%2?'#8e7554':'#706857')
      s.face(u-.442,u+.442,h,h+.043,z-.678,'#c2a578')
    }
  }
  s.box(x,4.661,z-.562,4.387,.072,.149,'#ffe0ae',LIGHT)
}

function ground(s:Section,film:Section|undefined,side:number,count:number,z:number,outer:number,near:boolean){
  const width=count*pitch,a=width*.5
  const panels=side===3?[[-a,-9*pitch],[-6*pitch,a]]:[[-a,a]]
  for(const [l,r] of panels){
    s.face(l,r,-2.23,3.81,z-1.37,'#b7ab99',PRECAST)
    s.face(l,r,3.81,4.691,z-1.418,'#384142',GLASS,Math.round((r-l)/pitch))
    s.box((l+r)/2,3.803,z-1.32,r-l,.107,.205,'#d8ccbc')
  }
  if(side===3)stackWindow(s,film,-7.5*pitch,z-1.418,near)
  s.face(-a,a,4.691,5.361,z-1.362,'#b7ab99',PRECAST)
  for(let i=0;i<=count;i++){
    const x=i*pitch-a
    if(i%3===0){
      pier(s.g,s.at,x,[
        [-1.13,.494,z-1.252,z-.497],
        [4.391,.472,z-1.252,z-.497],
        [4.766,.509,z-1.252,z-.416],
        [5.149,.742,z-1.252,z+.725],
        [5.347,.853,z-1.252,outer-.04],
      ],ivory)
      if(near)s.box(x,5.27,z+.622,.556,.195,outer-z+1.164,'#dfd4c5')
    }
    if(near&&(side!==3||i<3||i>6))s.box(x,4.243,z-1.347,.052,.907,.15,'#524f48')
    if(near&&i%3===1)galleryLamp(s,x+pitch/2,outer-.679)
  }
}

// Return the two arcades round the corner with a single cast shoulder.
// The narrow setback behind each end flute continues into the upper
// ribs. A square slab here would clip the rising curves on both sides.
function galleryCorner(s:Section,near:boolean){
  const {at,g}=s
  const {rows}=pierSweep(pitch,galleryY,soffit-.401,1.331,near)
  const ring=(y:number,d:number,e:number)=>{
    const p=(u:number,v:number)=>at(u,y,v)
    return [p(-.638,e),p(-.526,e),p(-.505,d),p(d-.045,d),
      p(d,d-.045),p(d,-.505),p(e,-.526),p(e,-.638)]
  }
  const sections=rows.map(([h,a])=>{
    const f=1-Math.cos(a)
    return ring(h,.005+1.184*f,-.216+1.405*f)
  })
  const n=near?5:2
  for(let i=0;i<=n;i++){
    const a=i*Math.PI/(2*n),f=1-Math.sin(a)
    sections.push(ring(soffit+1.084*(1-Math.cos(a)),.003+1.186*f,-.056+1.245*f))
  }
  for(let i=1;i<sections.length;i++){
    const a=sections[i-1],b=sections[i]
    for(let j=0;j<7;j++)g.quad(a[j],a[j+1],b[j+1],b[j],ivory)
  }
}

function gallery(s:Section,film:Section|undefined,side:number,count:number,z:number,
  width:number,depth:number,near:boolean,text?:Inscriptions){
  const at=s.at,a=count*pitch/2,half=width/2
  const pane=z-langson.glassOffset,cap=z+1.189
  const gaps=side===2?[-4*pitch,4*pitch].map(x=>[x-3.449,x+3.449]):
    side===0?[[-10.328,10.218]]:[]
  let from=-half
  for(const [start,end] of gaps){
    galleryGuard(s,from,start,depth-.042,galleryY,pitch,near)
    from=end
  }
  galleryGuard(s,from,half,depth-.042,galleryY,pitch,near)
  // Lettering is fixed to the lower panels under the hanging webs.
  // One name faces Gateway and the other the approach from the flagpoles.
  if(near&&(side===2||side===3)){
    const inscription=(x:number,title:string,length:number,height:number)=>{
      channelLetters(s.turn(x),title,length,5.896,height,depth-.043,
        '#42382f','#392e26','#31271f',.033,0,false,14)
    }
    if(side===2)inscription(-27.8,'JACK LANGSON LIBRARY',2.94,.167)
    else{
      inscription(4.45,'JACK LANGSON LIBRARY',3.14,.179)
      inscription(-22.856,'102',.359,.15)
    }
  }
  const impost=soffit-.401
  const doorway=(x:number)=>side===2?Math.abs(Math.abs(x)-4*pitch)<pitch:side===0&&Math.abs(x)<2*pitch
  galleryGlass(s,film,2*a,galleryY,impost,pane,count,near,doorway)
  for(let i=0;i<=count;i++){
    const x=i*pitch-a
    arcadePier(s,x,pitch,galleryY,impost,pane-.035,z-.142,cap,near)
    if(i===count)continue
    const m=x+pitch/2
    scallop(s,m,pitch,z-.146,cap,.217,impost,soffit,near)
    if(doorway(m)){
      galleryDoors(s,m,pane,galleryY,pitch,text,Math.abs(m)>4*pitch?'LANGSON LIBRARY':undefined)
    }else if(near){
      s.box(m,8.138,pane+.024,pitch-.205,.056,.099,'#4a443c')
      if(i%5===1)s.box(m,impost-.014,pane+.631,.259,.03,.138,'#ffe0ad',LIGHT)
    }
  }
  if(near&&side===2){
    for(const x of [-4*pitch,4*pitch]){
      s.box(x,7.458,z-.134,.207,.328,.044,amber)
      text?.put(at(x,7.458,z-.106),s.grid.angle,'102',.167,.098,'#fff4dc')
    }
  }
}

function roofGallery(s:Section,count:number,depth:number,width:number,long:boolean,near:boolean){
  // The upper guard is behind the eave, in front of the recessed row of
  // reading rooms. A through-slot beneath the coping carries a metal rail.
  // The terrace curb flares to a wider coping. The median return at
  // the side is 31.23 m, and 20.92 m on the longitudinal facades.
  const edgeDepth=depth-(long ? .449 : .498)
  s.box(0,18.487,edgeDepth,width-.664,.516,.322,ivory)
  s.box(0,18.793,edgeDepth,width-.326,.116,.612,bone)
  s.box(0,17.871,edgeDepth,width-.579,.211,.376,'#ccbeaa')
  s.box(0,18.108,edgeDepth,width-.579,.066,.131,'#af9d84')
  for(let i=0;i<=count;i++){
    const x=(i-count/2)*pitch
    s.box(x,18.394,edgeDepth+.044,.225,1.268,.632,bone)
  }
  const n=long?28:20,nose=long?19.102:25.998
  const edge=n*pitch/2,back=nose-1.574
  for(let i=0;i<=n;i++){
    const x=i*pitch-edge
    arcadePier(s,x,pitch,17.777,20.48,back-.056,nose-.817,nose,near,true)
    s.box(x,20.756,nose-.212,.246,.586,.564,bone)
    if(i<n)scallop(s,x+pitch/2,pitch,nose-.739,nose,.197,20.48,20.843,near)
  }
  s.face(-edge,edge,17.764,20.551,back,'#464a46',GLASS,n)
  if(near)s.box(0,19.94,back+.019,2*edge,.058,.074,'#554943')
}

export function langsonLibrary(g:Batch,text?:Inscriptions,film?:Batch){
  const near=!!text,s=plazaFrame(g).turn(langson.u,langson.v,langson.angle)
  const b=s.box
  b(-.452,1.126,0,w-4.024,7.721,d-3.12,'#766c5f')
  b(0,5.184,0,w+1.691,.342,d+1.733,'#c1b29b')
  decking(g,s.at(0,galleryY,0),s.grid.angle,bw,bd)
  b(0,7.221,0,w-7.074,2.633,d-7.068,'#242723')
  b(0,soffit-.2005,0,w-.292,.401,d-.292,ivory)
  b(0,13.287,0,w-1.62,8.79,d-1.62,'#474038')
  b(0,top-.114,0,w+1.181,.231,d+1.183,bone)
  b(0,top+.018,0,w-.244,.041,d-.244,'#b2957e',TILES)
  for(const sign of [-1,1])for(const other of [-1,1]){
    b(sign*(w/2-.338),13.337,other*(d/2-.338),.682,8.642,.682,ivory)
    const angle=Math.atan2(other,sign)-Math.PI/4
    galleryCorner(s.turn(sign*w/2,other*d/2,angle),near)
  }
  for(let i=0;i<4;i++){
    const long=i%2===0,z=(long?d:w)/2
    const n=long?langson.along:langson.across,outer=(long?bd:bw)/2
    const a=s.turn(0,0,i*Math.PI/2)
    const glass=film?new Section(film,a.grid):undefined
    ground(a,glass,i,n,z,outer,near)
    gallery(a,glass,i,n,z,long?bw:bd,outer,near,text)
    langsonPanels(a,glass,i,z,n,near)
    roofGallery(a,n,z,long?w:d,long,near)
  }
  langsonRoof(g,s.at,b)
  langsonAccess(g,near)
}
