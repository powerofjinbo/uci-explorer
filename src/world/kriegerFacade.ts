import { channelLetters } from './studentLetters'
import { Section } from './construction'
import { ALUMINUM, GLASS, LIGHT, SANDSTONE, SMOKED_GLASS, type Batch, type XYZ } from './mesh'
import { ash, bronze, floors, iron, ivory, length, lower, pane, shell, sill, span, unit, walk } from './kriegerPlan'

// The precast panel is five feet wide. Its perimeter returns to the
// structural grid, while the rounded lip projects into the light.
// The office glass sits near the mouth. Only the open stair and the
// galleries have a full-depth reveal, clearly seen from the plaza.
const setback=.207,throat=-.049
type Ring={half:number,bottom:number,top:number,r:number,depth:number}
function contour(s:Section,r:Ring,detail:boolean,door:boolean){
  const {half,bottom,top,depth}=r
  const pts:XYZ[]=[]
  for(let j=0;j<4;j++){
    const left=j===0||j===3,low=j<2
    const radius=!detail||(door&&low)?0:r.r
    const x=(left?-1:1)*(half-radius),y=low?bottom+radius:top-radius
    const corner=s.at(x,y,depth)
    for(let k=0;k<=(detail?2:0);k++){
      const a=Math.PI+(j+k*.5)*Math.PI/2
      pts.push(radius?s.at(x+radius*Math.cos(a),y+radius*Math.sin(a),depth):corner)
    }
  }
  return pts
}
function connect(s:Section,a:XYZ[],b:XYZ[],color:string,door:boolean){
  const base=a.length/4-1
  for(let i=0;i<a.length;i++){
    if(door&&i===base)continue
    const j=(i+1)%a.length
    if(a[i]===a[j]){
      if(b[i]!==b[j])s.g.tri(a[i],b[j],b[i],color,SANDSTONE)
    }else s.g.quad(a[i],a[j],b[j],b[i],color,SANDSTONE)
  }
}
function coffer(s:Section,y:number,h:number,w:number,d:number,detail:boolean,door:boolean,open:boolean){
  const loop=(half:number,bottom:number,top:number,r:number,depth:number)=>
    contour(s,{half,bottom:y+(door?0:bottom),top:y+h-top,r,depth},detail,door)
  const edge=loop(w,.008,.008,0,0)
  const lip=loop(w-.233,.979,.809,.147,d)
  const glass=loop(w-.353,open?1.236:1.112,open?.974:.936,.073,open?throat:d-setback)
  connect(s,edge,lip,ivory,door)
  if(detail){
    const mouth=loop(w-.308,1.063,.894,.107,d+.001)
    connect(s,lip,mouth,'#faf5e9',door)
    connect(s,mouth,glass,sill,door)
  }else connect(s,lip,glass,sill,door)
  // A shadow joint separates the adjacent castings.
  if(!door)s.face(-w,w,y-.008,y+.008,-.003,'#958e83')
}

function glazing(s:Section,y:number,w:number,bays:number,detail:boolean,film?:Batch){
  const u=w-.348,high=y+2.886,low=y+1.095
  const glass=(bays>1&&film)?new Section(film,s.grid):s
  if(glass!==s){
    s.face(-u-.055,u+.055,low-.064,high+.064,-.447,'#635f58')
    for(const k of [-1,1])s.box(k*(u+.022),.5*(high+low),-.248,.049,high-low,.398,bronze)
    s.block(-u,u,low-.048,low,-.451,-.048,bronze)
    s.block(-u,u,high,high+.043,-.451,-.048,bronze)
    // The reflected windows across the courtyard share a dark frame
    // with the vertical blinds visible in the broad office bays.
    const n=Math.ceil(2*u/.111)
    for(let i=0;i<n;i++){
      const a=-u+2*u*i/n
      if((i+Math.round(y*7))%n<n*.768){
        const end=a+2*u/n
        s.g.quad(s.at(end,low,-.322),s.at(end,high,-.322),s.at(a,high,-.26),s.at(a,low,-.26),
          '#b6aa94')
      }
    }
  }
  glass.face(-u,u,low,high,-.053,pane,glass===s?GLASS:SMOKED_GLASS,bays)
  if(!detail)return
  s.face(-u,u,low,low+.082,-.046,iron,ALUMINUM)
  s.face(-u,u,high-.209,high,-.046,iron,ALUMINUM)
  for(let i=0;i<=bays;i++){
    const p=-u+2*u*i/bays
    s.face(p-.026,p+.026,low+.081,high-.207,-.043,bronze,ALUMINUM)
  }
  s.lid(-u+.022,u-.022,-.044,.024,low+.084,'#84817b',ALUMINUM)
  s.face(-u+.022,u-.022,low+.063,low+.084,.024,bronze,ALUMINUM)
}

function vestibule(s:Section,y:number,w:number,h:number,door:boolean,detail:boolean,end:boolean){
  const u=w-.336,back=end?-.916:-1.128,low=y+(door?0:1.155)
  s.block(-u-.125,u+.125,low-.16,low,back,door?.897:.012,shell,SANDSTONE)
  s.block(-u-.125,u+.125,y+h-1.018,y+h-.742,back,.014,ash)
  for(const k of [-1,1])s.box(k*(u+.053),y+h*.46,back*.5,.167,h*.913,-back+.072,shell,SANDSTONE)
  s.face(-u-.075,u+.075,low-.03,y+h-.97,back,'#9b9283')
  if(door){
    s.face(-.961,.961,y,y+2.235,back+.035,iron)
    for(const k of [-1,1]){
      const x=k*.458
      s.face(x-.448,x+.448,y+.032,y+2.176,back+.048,'#aa9c82',ALUMINUM)
      if(!detail)continue
      s.face(x-.427,x+.427,y+.033,y+.248,back+.056,'#817d71',ALUMINUM)
      s.box(.101*k,y+1.126,back+.103,.039,.381,.047,bronze,ALUMINUM)
      s.face(.193*k-.067,.193*k+.067,y+1.151,y+1.557,back+.053,iron)
      s.face(.193*k-.048,.193*k+.048,y+1.185,y+1.526,back+.057,pane,GLASS)
      s.box(x,y+1.401,back+.066,.262,.313,.024,'#645e51')
      s.face(x-.103,x+.103,y+1.298,y+1.531,back+.081,'#a9aa96')
      for(let j=0;j<3;j++)s.face(x-.074,x+.064,y+1.412+j*.033,y+1.417+j*.033,back+.084,bronze)
      s.box(.105*k,y+.975,back+.082,.083,.167,.046,iron,ALUMINUM)
    }
    if(detail)s.box(1.077,y+1.425,back+.04,.146,.23,.072,iron)
  }else{
    for(const k of end?[-1,1]:[0]){
      const x=k*1.079
      s.face(x-.442,x+.442,low+.017,y+2.124,back+.028,bronze)
      s.face(x-.398,x+.398,low+.045,y+2.075,back+.034,pane,GLASS)
    }
  }
  if(detail)s.post(0,y+h-1.083,back*.523,.148,.089,'#ede3c8',9,.121,LIGHT)
}

// The bridge photographs show a floor plaque in the first narrow
// opening, a pair of opposing flights, then the half landing.
function stair(s:Section,level:number,detail:boolean){
  const y=floors[level],h=floors[level+1]-y
  const a=1.485,b=4.824,w=4*unit
  s.face(0,w,y,y+h,-2.546,'#807767')
  s.block(0,a,y-.146,y,-2.561,-.052,ash)
  s.block(b,w,y+h/2-.154,y+h/2,-2.56,-.068,sill)
  if(level===0){
    s.block(0,a,lower,walk,-2.546,-1.118,'#a39986')
    for(const u of [0,w])s.box(u,(lower+walk)/2,-1.293,.128,walk-lower,2.548,ash)
  }
  const mid=y+h/2
  for(const front of [true,false]){
    const v=front?-.249:-1.391,other=front?y+h:y
    s.g.quad(s.at(a,other-.146,v),s.at(b,mid-.146,v),s.at(b,mid,v),s.at(a,other,v),ash)
    for(const height of detail?[.339,.495,.651,.807,.943]:[.943]){
      s.pipe([a,other+height,v],[b,mid+height,v],height>.92?.03:.014,iron)
      if(front)s.pipe([b,mid+height,v],[w,mid+height,v],height>.92?.03:.014,iron)
    }
    if(!detail)continue
    const count=11,dx=(b-a)/count
    for(let j=0;j<count;j++){
      const t=(j+Number(!front))/count,step=other+(mid-other)*t
      s.box(a+dx*(j+.5),step-.093,v-.544,dx,.185,1.046,'#aa9f90')
      if(j%3===0)s.post(a+dx*j,other+(mid-other)*j/count-.146,v,.023,1.097,iron,5)
    }
    s.post(b,mid-.12,v,.023,1.057,iron,5)
  }
  if(detail){
    s.box(.76,y+1.432,-1.09,.364,.322,.066,bronze)
    channelLetters(s.turn(.76),String(level+1),level?.091:.067,y+1.389,.122,-1.05,
      '#d5caba',ash,bronze,.008)
    s.box(.76,y+1.228,-1.085,.356,.063,.063,'#625746')
  }
}

function side(s:Section,sign:number,level:number,detail:boolean,film?:Batch){
  const y=floors[level],h=floors[level+1]-y
  const t=sign===1?s.turn(0,span):s.turn(0,-span,Math.PI)
  // Two adjacent double modules line up with the axis of the bridge.
  // Count columns in the same direction on both elevations.
  for(let i=-21;i<21;){
    const pair=i===-11||i===-9
    const n=pair?2:1,w=n*unit/2,center=(i*unit+w)*sign
    const a=t.turn(center),landing=i===-9,door=landing&&level<=1
    const exposed=landing||(sign===1&&i>=-7&&i< -3)
    coffer(a,y,h,w,.859,detail,door,exposed)
    if(landing)vestibule(a,y,w,h,door,detail,false)
    else if(!exposed)glazing(a.turn(0,.859-setback-throat),y,w,n,detail,film)
    i+=n
  }
  if(sign===1)stair(t.turn(-7*unit),level,detail)
}

function end(s:Section,sign:number,level:number,detail:boolean,film?:Batch){
  const y=floors[level],h=floors[level+1]-y
  const t=s.turn(sign*length,0,-sign*Math.PI/2)
  for(const k of [-4,-3,-2,0,2,3,4]){
    const wide=k===0,open=sign>0&&wide
    // The opening on the short elevation spans two and a half
    // modules. The outer jamb meets the bevel at the building corner.
    const w=unit*(wide?1.25:.5),a=t.turn((k-.25*Math.sign(k))*unit)
    coffer(a,y,h,w,1.132,detail,false,open)
    if(open)vestibule(a,y,w,h,false,detail,true)
    else glazing(a.turn(0,1.132-setback-throat),y,w,wide?3:1,detail,film)
  }
}

export function kriegerFacade(s:Section,detail:boolean,film?:Batch){
  s.block(-length+1.215,length-1.215,lower-.287,walk-.093,-span+1.784,span-2.611,ash)
  for(const side of [-1,1])for(const sign of [-1,1]){
    s.box((length-.063)*sign,(walk+lower)/2,(span-.203)*side,.131,walk-lower,.411,ivory,SANDSTONE)
  }
  for(let level=0;level<4;level++)for(const sign of [-1,1]){
    side(s,sign,level,detail,film)
    end(s,sign,level,detail,film)
  }
}
