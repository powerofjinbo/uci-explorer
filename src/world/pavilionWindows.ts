import type {Section} from './construction'
import type {Inscriptions} from './craft'
import {ALUMINUM,FORMED,GLASS,LIGHT,LOUVER,MASONRY,SANDSTONE,TERRAZZO,WOOD,type XYZ} from './mesh'
import {back,front,first,second,third,west,stop,westCut,levels,bend,east,left,point,halfPi,
  stone,ash,wall,concrete,steel,ink,silver,light,timber,glass,smoke,plinth,iron} from './pavilionPlan'

const umber='#947456',ivory='#dfd9cc',capHeight=16.38
function backs(s:Section,w:number,n:number,detail:boolean,end=false){
  const span=w/n
  s.face(0,w,-.756,first+.049,0,plinth,SANDSTONE)
  for(let i=0;i<n;i++){
    const x=i*span
    const a=x+.292,b=x+span-.292
    const riser=!end&&(i===4||i===5)
    for(let j=0;j<3;j++){
      const h=levels[j],y=j===2?capHeight:levels[j+1]
      const sill=j===0?5.108:j===1?10.094:third+.542
      const edge=y-(j===2?.363:.295)
      const vent=!end&&j===0&&i>=n-3
      if(j<2)s.face(a,b,h,sill,-.112,'#dbd8d1',MASONRY)
      else s.face(a,b,h,sill,-.112,umber,FORMED)
      if(riser||vent){
        s.face(a,b,sill,edge,-.156,vent?iron:wall,vent?LOUVER:MASONRY)
        if(vent)for(let l=0;l<4;l++)s.box(a+(b-a)*l/4,(edge+sill)*.5,-.083,.069,edge-sill,.176,steel)
      }else{
        const frame=detail?.059:.046
        s.ribbon(a,b,sill,edge,-.177,j===2&&end?5:6,j===2?glass:smoke,iron,frame,j===2?edge-.892:undefined)
        if(j===2){
          s.box((a+b)/2,sill+.687,-.139,b-a,.066,.148,steel)
          s.face(a,b,edge-.842,edge,-.147,'#53646e',GLASS,5)
        }
      }
      s.box((a+b)/2,y-.015,-.147,span-.401,.573,.383,umber,FORMED)
    }
    if(detail)for(const k of [first,second,third,capHeight]){
      s.box((a+b)/2,k+.229,.047,b-a+.057,.015,.017,'#705746')
    }
  }
  for(let i=0;i<=n;i++){
    const x=i*span
    s.box(x,9.034,-.124,.631,14.684,.433,umber,FORMED)
    if(detail)for(const h of [first,second,third,16.028]){
      s.box(x,h,.092,.634,.024,.022,'#574331')
    }
  }
}

// Three structural bays on the diagonal wall. The deep aluminium blades
// are outside the glass on projecting angles. The pressure plates follow
// all 15 vertical joints, including the transom below each slab.
export function arrayWall(s:Section,film:Section|undefined,w:number,bays:number,perBay:number,exposed=true){
  const n=bays*perBay
  s.face(0,w,-.541,first,0,concrete,FORMED)
  for(let j=0;j<3;j++){
    const y=levels[j],top=j===2?16.372:levels[j+1]
    const sill=y+.058,head=top-.293
    if(film){
      film.face(0,w,sill,head,-.087,glass,GLASS,n)
      for(let i=1;i<n;i++){
        if(i%perBay===0)continue
        s.box(i*w/n,.5*(head+sill),-.056,.059,head-sill,.143,iron,ALUMINUM)
        s.box(i*w/n,.5*(head+sill),.019,.038,head-sill,.028,steel,ALUMINUM)
      }
      for(const h of [sill,head,head-.643,head-1.29,head-1.914]){
        s.box(w/2,h,-.071,w,.06,.162,steel,ALUMINUM)
      }
    }else s.face(0,w,sill,head,-.067,glass,GLASS,n)
    s.box(w*.5,head+.168,-.16,w,.356,.339,'#839095',ALUMINUM)
    s.box(w*.5,head+.302,.014,w,.056,.061,silver,ALUMINUM)
    s.box(w*.5,head+.061,.021,w,.071,.098,ink,ALUMINUM)
    if(!exposed)continue
    const count=j===0?4:3
    for(let k=1;k<=count;k++){
      const z=head-k*(j===0?.567:.546)
      s.box(.5*w,z,.254,w-.054,.111,.534,steel,ALUMINUM)
      if(film){
        s.box(w*.5,z+.023,.514,w-.034,.096,.051,'#a7abab',ALUMINUM)
        s.box(w*.5,z-.052,.275,w-.045,.041,.487,iron)
      }
    }
    if(film)for(let i=0;i<=n;i++){
      const x=i*w/n
      if(i%perBay&&!((i%perBay)%2===0))continue
      s.box(x,head-1.283,.207,.043,2.547,.066,iron,ALUMINUM)
      for(const h of [head-.186,head-2.47])s.box(x,h,.124,.053,.075,.313,ink)
    }
  }
  for(let i=0;i<=bays;i++){
    const x=i*w/bays
    s.box(x,9.061,-.016,.474,14.716,.524,'#b6b9b5',ALUMINUM)
    s.box(x,9.061,.251,.386,14.716,.023,'#ced0c8',ALUMINUM)
    if(film)for(const h of [second,third])s.box(x,h,.127,.507,.037,.297,iron)
  }
}

function table(s:Section,u:number,v:number,y:number,heading:number,small:boolean){
  const a=s.turn(u,v,heading)
  const w=small?.413:.822
  a.post(0,y+.681,0,w,.081,'#c0a886',12,w,WOOD)
  a.post(0,y,0,.061,.697,iron,7)
  a.post(0,y,0,.257,.055,steel,8)
  const n=small?2:4
  for(let j=0;j<n;j++){
    const q=a.turn(0,0,j*2*Math.PI/n)
    const z=w+.277
    q.box(0,y+.45,z,.541,.084,.483,j%2?iron:'#9c744f')
    q.box(0,y+.766,z+.196,.584,.601,.094,j%2?iron:'#b67743')
    for(const x of [-.207,.207])q.box(x,y+.216,z,.044,.431,.341,ink)
  }
}

function interior(s:Section){
  const start=30.818
  const end=point-.405
  const at=(u:number,v:number,y:number):XYZ=>s.at(u,y,v)
  for(let i=0;i<3;i++){
    const floor=levels[i],h=i===2?16.327:levels[i+1]-.322
    const q=(u:number,v:number)=>at(u,v,floor)
    const cap=(u:number,v:number)=>at(u,v,h)
    s.g.quad(q(start,bend),q(start,front),q(end,front),q(east-.385,bend),ash,TERRAZZO)
    s.g.mapUV(start,bend,start,front,end,front,east-.385,bend)
    s.g.quad(cap(start,bend),cap(east-.362,bend),cap(end,front),cap(start,front),ivory,FORMED)
    s.box(start,.5*(h+floor),-13.448,.274,h-floor,19.183,ash,FORMED)
    s.box(31.446,.5*(h+floor),bend+.184,5.19,h-floor,.324,wall)
    for(let k=0;k<4;k++){
      const x=32.442+2.183*k,z=-18.638+4.788*k
      const y=h-.917-(i===2?.225:0)
      s.post(x,y+.022,z,.018,h-y-.024,iron,6)
      s.post(x,y-.085,z,.411,.19,wall,15,.402,ALUMINUM)
      s.post(x,y-.105,z,.387,.036,light,15,.388,LIGHT)
      // The lower diffuser is visible through the high part of the glass.
      for(let j=0;j<12;j++){
        const p=(a:number)=>at(x+.384*Math.cos(a),z+.384*Math.sin(a),y-.113)
        s.g.tri(at(x,z,y-.113),p(j*Math.PI/6),p((j+1)*Math.PI/6),light,LIGHT)
      }
      if(i===2&&k<3){
        s.box(start+1.16,(floor+h)*.5,z,1.914,h-floor,3.175,timber,WOOD)
      }else table(s,x,z,floor,k*1.137,k===0)
      const rib=h-.194
      s.box(x,rib,z-1.625,1.732,.094,.131,light,LIGHT)
      s.box(x,rib+.055,z-1.625,1.805,.106,.137,steel)
    }
    for(let k=0;k<3;k++){
      const x=33.038+k*3.42
      s.box(x,floor+.415,-2.194,2.644,.843,.919,'#936e54',WOOD)
      s.box(x,floor+.853,-2.194,2.67,.064,.941,'#bf9972')
      for(const d of [-1,1]){
        s.box(x+d*.619,floor+1.195,-2.321,.651,.408,.065,'#475459')
        s.box(x+d*.619,floor+.94,-2.33,.078,.231,.155,ink)
      }
    }
  }
}

export function outerClassrooms(s:Section,f:Section|undefined,text?:Inscriptions){
  backs(s.turn(31.394,back,Math.PI),31.394-west,8,!!f)
  backs(s.turn(west,back,halfPi),stop-back,2,!!f,true)
  s.block(31.116,31.618,-.376,capHeight,back,bend,stone,FORMED)
  s.block(31.377,east,-.376,capHeight,bend-.089,bend+.164,stone,FORMED)
  const dz=bend-front,du=east-point
  const ang=Math.atan2(dz,du)
  const width=Math.hypot(dz,du)
  const prow=s.turn(point,front,ang)
  arrayWall(prow,f?.turn(point,front,ang),width,3,5)
  arrayWall(s.turn(36.271,front),f?.turn(36.271,front),point-36.271,1,6)
  const ux=westCut(stop),side=Math.atan2(front-stop,left-ux)
  const short=Math.hypot(front-stop,left-ux)
  s.block(west,ux+.017,-.341,capHeight,stop-.164,stop,stone,FORMED)
  arrayWall(s.turn(ux,stop,side),f?.turn(ux,stop,side),short,1,5)
  const out=s.turn(left,front)
  arrayWall(out,f?.turn(left,front),-21.612-left,1,6)
  if(!f)return
  interior(s)
  const q=s.turn(-30.661,-8.136)
  q.block(-3.488,9.126,-.078,16.392,-.458,0,concrete,FORMED)
  // Clip both slab and ceiling to the raked wall. A rectangular deck
  // would project more than two metres through its front corner.
  function westPlate(y:number,t:number,c:string){
    const a=-8.317,b=front-.153,r=-21.592
    const w=westCut(a)+.171,x=westCut(b)+.171
    const p=(u:number,h:number,v:number)=>s.at(u,h,v)
    s.g.quad(p(w,t,a),p(x,t,b),p(r,t,b),p(r,t,a),c,FORMED)
    s.g.quad(p(w,y,a),p(r,y,a),p(r,y,b),p(x,y,b),wall,FORMED)
    s.g.quad(p(w,y,a),p(x,y,b),p(x,t,b),p(w,t,a),c,FORMED)
    s.g.quad(p(x,y,b),p(r,y,b),p(r,t,b),p(x,t,b),c,FORMED)
  }
  for(let j=0;j<3;j++){
    const h=levels[j],t=levels[j+1]-.403
    westPlate(h-.302,h-.003,ash)
    westPlate(t-.308,t+.109,wall)
    q.ribbon(-.715,5.117,h+.116,h+3.136,.036,5,smoke,steel,.064,h+2.1)
    for(const u of [.138,2.648,5.486])q.box(u,t-.469,3.276,.163,.098,4.168,light,LIGHT)
    table(q,2.512,3.938,h,j*.567,false)
  }
  text?.put(prow.at(.021,4.044,.289),prow.grid.angle,'605',.526,.242,'#14293d')
  text?.put(out.at(.087,4.044,.286),out.grid.angle,'605',.427,.208,'#172c42')
}
