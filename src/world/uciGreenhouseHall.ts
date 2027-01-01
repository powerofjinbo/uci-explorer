import type {Section} from './construction'
import {ALUMINUM,EXPOSED,GLASS,LIGHT,LOUVER,PANTILES,SAIL,SANDED} from './mesh'
import {gallery,hall,hoods,kiosk,landing,linkDoor,links,tanks,tileY,tiles,yard} from './uciGreenhousePlan'
import {bar,extrude,tone,type Cut} from './uciGreenhouseShape'

const stucco='#c0a27a',shadow='#a98d68',band='#8d8b86',cap='#cbc8be',clay='#a9604b',ridge='#96533f'
const white='#d3d2c8',steel='#8a8d8a',concrete='#96928a',dark='#3f4242',siding='#c4c3b7'

// Four planes meet in a single apex. Tile courses are measured from each
// eave, so the hips cut through them as on the real roof.
function tileRoof(s:Section,detail:boolean){
  const {west,east,north,south,eave,apex:[x,z,top]}=tiles
  const faces:[Section,number,number,number,number][]=[
    [s.turn(0,south),west,east,x,south-z],
    [s.turn(0,north,Math.PI),-east,-west,-x,z-north],
    [s.turn(east,0,-Math.PI/2),-south,-north,-z,east-x],
    [s.turn(west,0,Math.PI/2),north,south,z,x-west],
  ]
  for(const [i,[t,a,b,mid,run]] of faces.entries()){
    s.g.tri(t.at(a,eave,0),t.at(b,eave,0),t.at(mid,top,-run),['#b0654f','#a65d49','#a9604b','#a35c4a'][i],PANTILES)
    s.g.mapUV(0,0,b-a,0,mid-a,Math.hypot(run,top-eave))
    t.face(a,b,eave-.09,eave,0,ridge,SANDED)
    s.pipe([i<2?west:east,eave+.02,i%2?north:south],[x,top+.02,z],.075,ridge,detail?8:5)
    if(!detail)continue
    // The last course shows a row of rounded tile ends above the coping.
    const n=Math.round((b-a)/.46)
    for(let j=0;j<n;j++)t.box(a+(b-a)*(j+.5)/n,eave-.012,.018,.2,.05,.05,clay,SANDED)
  }
  s.post(x,top-.02,z,.13,.09,ridge,detail?10:6,.09)
  // Small caps on the west slope in both aerials, too low for the scan.
  for(const [i,v] of [-.9,.3,1.3].entries()){
    const y=tileY(0,v)
    s.box(0,y+.055,v,i?.3:.36,.12,i?.34:.36,i?'#5d4a43':'#d0cdc3',ALUMINUM)
  }
}

// The weathered concrete band projects past the wall and carries a pale
// coping. Its top is a shallow walkway around the tiles.
function rim(s:Section,detail:boolean){
  const {west,east,north,south,band:low,rim:top}=hall
  s.edges([[west,north],[east,north],[east,south],[west,south]],(t,i,w)=>{
    t.block(-.05,w+.05,low,top-.05,-.24,.05,tone(band,i),SANDED)
    t.box(w/2,top-.025,-.11,w+.16,.05,.36,cap,SANDED)
    t.lid(0,w,-.36,-.2,top-.03,'#77736c',SANDED)
    if(!detail)return
    t.box(w/2,low-.012,.02,w+.06,.024,.05,'#5e5a53',SANDED)
    const n=Math.round(w/3.1)
    for(let j=1;j<n;j++)t.face(j*w/n-.006,j*w/n+.006,low,top-.05,.053,'#63605a')
    // Rain streaks gather below the joints of the coping.
    for(let j=0;j<n*2;j++)t.face((j+.3)*w/n/2,(j+.62)*w/n/2,low+.03*(j%3),top-.05,.0515,tone('#85837e',j,i),SANDED)
  })
}

function windowBay(s:Section,c:number,detail:boolean){
  const {front,lip,lipY,foot,half,inner,outer}=hoods,x=hall.east,top=hall.band
  const cheek:Cut[]=[[x,hall.foot],[front,hall.foot],[front,foot],[lip,lipY],[front-.02,top],[x,top]]
  extrude(s,cheek,c-half,c-outer,stucco)
  extrude(s,cheek,c-inner,c+inner,stucco)
  extrude(s,cheek,c+outer,c+half,stucco)
  for(const d of [-1,1]){
    const a=c+(d<0?-outer:inner),b=c+(d<0?-inner:outer),p=s.at
    // A cast hood sits just below the edges of the cheeks.
    extrude(s,[[lip-.15,lipY+.03],[lip-.07,lipY+.09],[front-.19,top],[front-.29,top]],a,b,'#a5a196')
    if(detail)for(const v of [a+.03,b-.03])bar(s,[lip-.07,lipY+.09],[front-.19,top],v,.045,.03,'#bdb8ab')
    // The pane leans back towards the foot, deep in shade below the hood.
    const u0=front-.12,u1=lip-.16
    s.g.quad(p(u0,foot+.12,a),p(u1,lipY+.03,a),p(u1,lipY+.03,b),p(u0,foot+.12,b),'#3a474b',GLASS,detail?2:1,2)
    const line=(k:number):Cut=>[u0+(u1-u0)*k,foot+.12+(lipY-foot-.09)*k]
    extrude(s,[[x,foot-.3],[front-.03,foot-.3],[front-.03,foot+.1],[u0-.04,foot+.14],[x,foot+.14]],a,b,concrete,EXPOSED)
    if(!detail)continue
    for(const k of [.015,.5,.985]){
      const [u,y]=line(k)
      s.box(u+.012,y,(a+b)/2,.06,.055,b-a,dark,ALUMINUM)
    }
    for(const v of [a+.03,(a+b)/2,b-.03]){
      const [u,y]=line(.5),r=Math.hypot(u1-u0,lipY-foot-.09)
      s.pipe([u-(u1-u0)/2+.015,y-(lipY-foot-.09)/2,v],[u+(u1-u0)/2+.015,y+(lipY-foot-.09)/2,v],r*.012,dark,4)
    }
  }
}

function walls(s:Section,detail:boolean){
  const {west,east,north,south,foot,band:top}=hall
  const lawn=s.turn(east,0,-Math.PI/2)
  let from=-south
  for(const c of hoods.centers.slice().reverse()){
    lawn.face(from,-c-hoods.half,foot,top,0,stucco,SANDED)
    from=-c+hoods.half
  }
  lawn.face(from,-north,foot,top,0,stucco,SANDED)
  s.turn(west,0,Math.PI/2).face(north,south,foot,top,0,shadow,SANDED)
  for(const c of hoods.centers)windowBay(s,c,detail)

  // Lane doors stand below the two flat covers. They are hidden in every
  // image and follow the line of the covers.
  for(const [t,turn] of [[s.turn(0,north,Math.PI),true],[s.turn(0,south),false]] as const){
    const k=(u:number)=>turn?-u:u
    const [l,r]=[k(west),k(east)].sort((i,j)=>i-j)
    const [a,b]=[k(linkDoor.west),k(linkDoor.east)].sort((i,j)=>i-j)
    const head=1.94,floor=hall.floor+.06,back=-.22,p=t.at
    t.face(l,a,foot,top,0,stucco,SANDED)
    t.face(b,r,foot,top,0,stucco,SANDED)
    t.face(a,b,head,top,0,stucco,SANDED)
    t.face(a,b,foot,floor,0,concrete,EXPOSED)
    t.lid(a,b,back,.02,floor,'#a5a095',EXPOSED)
    t.g.quad(p(a,floor,back),p(a,head,back),p(a,head,0),p(a,floor,0),shadow,SANDED)
    t.g.quad(p(b,floor,0),p(b,head,0),p(b,head,back),p(b,floor,back),shadow,SANDED)
    t.g.quad(p(a,head,0),p(a,head,back),p(b,head,back),p(b,head,0),shadow,SANDED)
    t.face(a,b,floor,head,back,'#7c7265',ALUMINUM)
    t.box((a+b)/2,(floor+head)/2,back+.012,.02,head-floor,.03,dark,ALUMINUM)
    if(!detail)continue
    for(const u of [a+.03,b-.03])t.box(u,(floor+head)/2,back+.03,.06,head-floor,.07,'#5d564c',ALUMINUM)
    t.box((a+b)/2,head-.03,back+.03,b-a,.06,.07,'#5d564c',ALUMINUM)
    for(const d of [-1,1])t.box((a+b)/2+d*.09,floor+1.02,back+.05,.03,.24,.05,'#b9b6aa',ALUMINUM)
    t.box((a+b)/2,head+.2,.07,.34,.13,.14,'#5a5850',ALUMINUM)
    t.box((a+b)/2,head+.128,.075,.28,.018,.1,'#fff0d4',LIGHT)
  }
  if(!detail)return
  // Vertical joints beside the bays and near the north-east corner.
  for(const c of hoods.centers)for(const d of [-1,1]){
    const v=c+d*(hoods.half+.012)
    lawn.face(-v-.008,-v+.008,foot,top,.004,'#6f5b43')
  }
  for(const u of [-north-.17,-north-.03])lawn.face(u-.007,u+.007,foot,top,.004,'#6f5b43')
  const lane=s.turn(0,north,Math.PI)
  for(const u of [-east+.14,-east+4.4,2.4-west-2.4])lane.face(u-.007,u+.007,foot,top,.004,'#6f5b43')
  // The dark twin fitting on the band is the only edge light in the photo.
  for(const v of [-8.42,-8.2]){
    const u=hall.east+.05
    s.box(u+.07,3.78,v,.13,.12,.13,'#33383b',ALUMINUM)
    s.box(u+.139,3.77,v,.012,.085,.095,'#f4ead2',LIGHT)
  }
}

// Corrugated sheets cover the yard behind the tiled hall. The south-west
// corner is an open mesh in the aerials and in the scan.
function coveredYard(s:Section,detail:boolean){
  const {west,edge,north,south,roof,mesh,ground}=yard,inner=hall.west
  const out=s.turn(west,0,Math.PI/2),{north:d0,south:d1,y:floor}=landing
  const door={a:d0+.12,b:d1-.12,head:1.9}
  const low=ground-.35
  for(const [a,b] of [[north+.05,door.a],[door.b,south-.05]]){
    out.face(a,b,low,floor,.03,concrete,EXPOSED)
    const n=detail?Math.max(1,Math.round((b-a)/1.22)):1
    for(let i=0;i<n;i++)out.face(a+(b-a)*i/n,a+(b-a)*(i+1)/n,floor,roof-.1,0,detail?tone(siding,i):siding,SANDED)
    if(detail)for(let i=1;i<n;i++)out.box(a+(b-a)*i/n,(floor+roof)/2-.05,.012,.045,roof-floor-.1,.03,'#a9a89d',ALUMINUM)
  }
  out.face(door.a,door.b,door.head,roof-.1,0,siding,SANDED)
  out.face(door.a,door.b,low,floor,0,concrete,EXPOSED)
  out.face(door.a,door.b,floor,door.head,-.16,'#7f7a6d',ALUMINUM)
  out.lid(door.a,door.b,-.177,.023,floor,'#b7ad9d',EXPOSED)
  if(detail){
    for(let i=0;i<9;i++)out.box((door.a+door.b)/2,floor+.258+.044*i,-.144,.718,.024,.052,steel,ALUMINUM)
    out.block(door.a+.087,door.b-.087,door.head-.504,door.head-.127,-.16,-.13,'#464d55',ALUMINUM)
    out.face(door.a+.129,door.b-.129,door.head-.463,door.head-.173,-.124,'#778783',GLASS)
    out.box(door.a+.327,1.806,-.112,.331,.054,.071,'#a1a5a6',ALUMINUM)
  }
  for(const u of [door.a,door.b])out.block(u-.045,u+.045,floor,door.head,-.17,.03,dark,ALUMINUM)
  out.block(door.a,door.b,door.head-.05,door.head+.03,-.17,.04,dark,ALUMINUM)
  if(detail)out.box(door.b-.17,floor+1,-.1,.04,.2,.07,'#c1beb2',ALUMINUM)
  for(const [t,a,b] of [[s.turn(0,north+.05,Math.PI),-inner,-west],[s.turn(0,south-.05),west,inner]] as const){
    t.face(a,b,low,floor,.02,concrete,EXPOSED)
    t.face(a,b,floor,roof-.1,0,siding,SANDED)
    if(detail)for(let i=1;i<4;i++)t.box(a+(b-a)*i/4,(floor+roof)/2-.05,.012,.045,roof-floor-.1,.03,'#a9a89d',ALUMINUM)
  }
  // Main sheets, a yellowed run beside the edge and the mesh corner.
  const split=-5.6,n=detail?7:1,step=(mesh-north)/n,wear=3.2
  for(let i=0;i<n;i++){
    const a=north+step*i,b=a+step
    s.block(split,inner,roof-.05,roof-(i%2)*.012,a,b,detail?tone(white,i):white,SANDED)
    const old=(a+b)/2<wear
    s.block(edge,split,roof-.055,roof-.006-(i%2)*.01,a,b,detail?tone(old?'#d8cd90':white,i,2):'#d6cf9f',SANDED)
    if(detail&&i)s.box((edge+inner)/2,roof+.005,a,inner-edge,.02,.06,'#aaa9a0',ALUMINUM)
  }
  const y=roof-.05,k=detail?13:5
  for(const u of [edge+.03,(edge+inner)/2,inner-.04])s.box(u,y-.03,(mesh+south)/2,.06,.08,south-mesh,steel,ALUMINUM)
  for(const v of [mesh+.03,(mesh+south)/2,south-.03])s.box((edge+inner)/2,y-.04,v,inner-edge,.08,.06,steel,ALUMINUM)
  for(let i=1;i<k;i++)s.box(edge+(inner-edge)*i/k,y+.012,(mesh+south)/2,detail?.25:.66,.016,south-mesh,'#73756c',SAIL)
  // Seen between the slats, the level floor and the inner side of the yard.
  s.lid(west,inner,mesh,south,floor,'#8a867d',EXPOSED)
  s.turn(west+.03,0,-Math.PI/2).face(-south,-mesh,floor,roof-.1,0,'#a5a396',SANDED)
  s.turn(0,south-.08,Math.PI).face(-inner,-west,floor,roof-.1,0,'#a5a396',SANDED)
  s.turn(0,mesh).face(west,inner,floor,roof-.055,0,'#8f8b80',SANDED)
  s.box(edge+.01,roof-.085,(north+south)/2,.05,.13,south-north,cap,ALUMINUM)
}

// A low cover runs along the car park below the yard wall. It breaks at the
// steps, where the scan returns the upper landing instead of the roof.
function westGallery(s:Section,detail:boolean){
  const {outer,low,high,north,south,gap}=gallery,inner=yard.west,g=yard.ground
  for(const [a,b] of [[north,gap[0]],[gap[1],south]]){
    const n=detail?Math.round((b-a)/1.7):1,step=(b-a)/n
    for(let i=0;i<n;i++){
      const l=a+step*i,r=l+step,t=detail?tone('#d7d6cd',i,3):'#d7d6cd'
      extrude(s,[[outer,low-.03],[inner,high-.03],[inner,high],[outer,low]],l,r,t,SANDED)
      if(detail&&i)bar(s,[outer,low],[inner,high],l,.05,.02,'#a9aaa2',ALUMINUM)
    }
    s.box(outer+.03,low-.07,(a+b)/2,.07,.1,b-a,steel,ALUMINUM)
    const m=Math.max(2,Math.round((b-a)/2.5))
    for(let i=0;i<=m;i++){
      const v=a+.06+(b-a-.12)*i/m
      s.box(outer+.05,(g-.2+low)/2-.05,v,.07,low-g+.1,.07,steel,ALUMINUM)
      if(detail)s.box((outer+inner)/2,high-.13,v,inner-outer,.07,.045,steel,ALUMINUM)
    }
  }
  const {west,east,north:a,south:b,y,foot,steps}=landing
  s.block(west,east,g-.35,y,a,b,'#a6a196',EXPOSED)
  const tread=(west-foot)/(steps-1),rise=(y-g)/steps
  for(let i=1;i<steps;i++)s.block(west-tread*i,west-tread*(i-1),g-.35,y-rise*i,a,b,'#a19c91',EXPOSED)
  // Slim rails on both sides meet the returns about one metre above the steps.
  for(const v of [a+.05,b-.05]){
    s.pipe([foot+.1,g+rise+.86,v],[west,y+.9,v],.024,'#6d7274',detail?8:5)
    s.pipe([west,y+.9,v],[east-.25,y+.9,v],.024,'#6d7274',detail?8:5)
    for(const [u,h] of [[foot+.1,g+rise-.05],[west,y],[east-.3,y]])s.pipe([u,h,v],[u,h+.92,v],.021,'#6d7274',detail?8:5)
    if(detail)s.pipe([foot+.1,g+rise+.42,v],[west,y+.45,v],.016,'#6d7274',6)
  }
}

function outbuildings(s:Section,detail:boolean){
  const {west,east,north,south,ridge:x,eave,crest}=kiosk,low=yard.ground-.35
  extrude(s,[[west,low],[east,low],[east,eave-.04],[x,crest-.04],[west,eave-.04]],north,south,'#a5a59b',SANDED)
  extrude(s,[[west-.08,eave-.07],[x,crest-.04],[east+.08,eave-.07],[east+.08,eave-.03],[x,crest],[west-.08,eave-.03]],
    north-.08,south+.08,'#93958d',SAIL)
  const front=s.turn(west,0,Math.PI/2),mid=(north+south)/2
  front.block(mid-.5,mid+.5,yard.ground,.82,-.02,.012,'#7f8179',ALUMINUM)
  if(detail){
    front.box(mid,.85,.02,1.1,.06,.05,steel,ALUMINUM)
    front.box(mid+.38,-.24,.03,.035,.16,.05,'#c4c2b7',ALUMINUM)
    front.face(mid-.32,mid+.32,.2,.62,.016,dark,LOUVER)
  }
  // Two white tanks beside the south wall, domed above the scanned rim.
  const n=detail?22:12
  for(const u of tanks.u){
    const {r,v,floor,top}=tanks,h=top-floor
    s.post(u,floor-.35,v,r+.08,.37,concrete,n,r+.08,EXPOSED)
    s.post(u,floor,v,r,h-.16,'#deded6',n)
    s.post(u,top-.16,v,r,.13,'#e4e4dc',n,r*.62)
    s.post(u,top-.03,v,r*.62,.03,'#e8e8e0',n,.18)
    if(!detail)continue
    for(const k of [.3,.62])s.post(u,floor+h*k,v,r+.012,.035,'#c5c6bf',n)
    s.pipe([u,floor+.22,v+r],[u,floor+.22,v+r+.24],.035,'#a6a8a3',8)
  }
}

function laneCovers(s:Section,detail:boolean){
  for(const {west,east,from,to,top,lip} of links){
    s.block(west,east,top-.07,top,from,to,'#a7a89f',SANDED)
    // One edge folds down towards the open court in the north and towards
    // the lawn in the south.
    const u=lip<0?west:east,x=u+lip*(lip<0?.98:.34),y=lip<0?2.02:1.9
    const cut:Cut[]=[[x,y-.04],[u,top-.07],[u,top],[x,y]]
    extrude(s,lip<0?cut:cut.reverse(),from+.05,to-.05,'#9da097',SANDED)
    for(const a of [west+.07,east-.07])for(const v of [from+.25,to-.25]){
      s.box(a,(top-.07-.5)/2,v,.08,top-.07+.5,.08,steel,ALUMINUM)
      if(detail)s.box(a,-.1,v,.2,.05,.2,'#777a76',ALUMINUM)
    }
    if(!detail)continue
    for(const v of [from+.25,to-.25])s.box((west+east)/2,top-.11,v,east-west,.08,.06,steel,ALUMINUM)
    for(let i=1;i<5;i++)s.box(west+(east-west)*i/5,top+.007,(from+to)/2,.03,.014,to-from,'#8e9088',ALUMINUM)
  }
}

export function uciGreenhouseHall(s:Section,detail:boolean){
  tileRoof(s,detail)
  rim(s,detail)
  walls(s,detail)
  coveredYard(s,detail)
  westGallery(s,detail)
  outbuildings(s,detail)
  laneCovers(s,detail)
}
