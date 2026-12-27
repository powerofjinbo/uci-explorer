import { Section } from './construction'
import { ALUMINUM, GLASS, LIGHT, SANDSTONE, SMOKED_GLASS, type Batch, type XYZ } from './mesh'
import { ash, bronze, floors, iron, ivory, length, lower, pane, shell, sill, span, unit, walk } from './kriegerPlan'

// The precast panel is five feet wide. Its perimeter returns to the
// structural grid, while the rounded lip projects into the light.
// The glass sits behind the tapered throat, in the plane of the wall.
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
function coffer(s:Section,y:number,h:number,w:number,d:number,detail:boolean,door:boolean){
  const loop=(half:number,bottom:number,top:number,r:number,depth:number)=>
    contour(s,{half,bottom:y+(door?0:bottom),top:y+h-top,r,depth},detail,door)
  const edge=loop(w,.008,.008,0,0)
  const lip=loop(w-.233,.979,.809,.147,d)
  const glass=loop(w-.372,1.236,.974,.067,-.049)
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
  const u=w-.367,high=y+2.877,low=y+1.197
  const glass=(bays>1&&film)?new Section(film,s.grid):s
  if(glass!==s){
    s.face(-u-.12,u+.12,low-.12,high+.12,-.447,'#635f58')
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
  s.face(-u,u,low,low+.091,-.046,iron,ALUMINUM)
  s.face(-u,u,high-.238,high,-.046,iron,ALUMINUM)
  for(let i=0;i<=bays;i++){
    const p=-u+2*u*i/bays
    s.face(p-.026,p+.026,low+.089,high-.237,-.043,bronze,ALUMINUM)
  }
  s.lid(-u+.022,u-.022,-.044,.081,low+.093,'#84817b',ALUMINUM)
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
      s.box(x,y+1.531,back+.066,.276,.293,.024,'#645e51')
      s.face(x-.103,x+.103,y+1.423,y+1.641,back+.081,'#a9aa96')
    }
    if(detail)s.box(1.077,y+1.425,back+.04,.146,.23,.072,iron)
  }else{
    for(const k of end?[-1,1]:[0]){
      const x=k*1.079
      s.face(x-.442,x+.442,low+.017,y+2.124,back+.028,bronze)
      s.face(x-.398,x+.398,low+.045,y+2.075,back+.034,pane,GLASS)
    }
  }
  if(detail)s.post(0,y+h-1.068,back*.523,.122,.079,'#ede3c8',9,.121,LIGHT)
}

// A return stair is visible through five narrow openings just to the
// right of the paired landing. The balcony windows here have no blinds.
function stair(s:Section,level:number,detail:boolean){
  const y=floors[level],h=floors[level+1]-y
  s.face(-.1,5*unit+.1,y,y+h,-1.708,'#807767')
  s.block(0,5*unit,y-.146,y,-1.714,-.052,ash)
  for(const u of [0,5*unit])s.box(u,y+h/2,-.85,.13,h,1.68,ash)
  const at=(x:number,Y:number,v:number)=>s.at(x,y+Y,v)
  for(const k of [0,1]){
    const run=3.191,a=k?4.338:.808,b=a+run
    const low=k*h/2,high=(k+1)*h/2
    const span=k?-.914:-.249
    s.g.quad(at(a,low-.146,span),at(b,high-.146,span),at(b,high,span),at(a,low,span),ash)
    s.pipe([a,y+low+.922,span],[b,y+high+.922,span],.031,'#7b7772')
    if(!detail)continue
    for(let j=0;j<11;j++){
      const t=j/11,step=low+(high-low)*(j+1)/11
      s.box(a+run*(t+.5/11),y+step-.108,span-.314,run/11,.219,.675,'#a49887')
      if(j%3===0)s.post(a+run*t,y+step-.17,span,.021,.958,iron,5)
    }
  }
  s.block(3.936,4.443,y+h/2-.14,y+h/2,-1.55,-.068,sill)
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
    coffer(a,y,h,w,.859,detail,door)
    if(landing)vestibule(a,y,w,h,door,detail,false)
    else if(sign!==1||i< -7||i>=-2)glazing(a,y,w,n,detail,film)
    i+=n
  }
  if(sign===1)stair(t.turn(-7*unit),level,detail)
}

function end(s:Section,sign:number,level:number,detail:boolean,film?:Batch){
  const y=floors[level],h=floors[level+1]-y
  const t=s.turn(sign*length,0,-sign*Math.PI/2)
  for(const k of [-4,-3,-2,0,2,3,4]){
    const n=k===0?3:1,w=n*unit/2,a=t.turn(k*unit)
    coffer(a,y,h,w,1.132,detail,false)
    if(sign>0&&k===0)vestibule(a,y,w,h,false,detail,true)
    else glazing(a,y,w,n,detail,film)
  }
}

export function kriegerFacade(s:Section,detail:boolean,film?:Batch){
  s.block(-length+1.215,length-1.215,lower-.287,walk-.093,-span+1.784,span-1.784,ash)
  for(let level=0;level<4;level++)for(const sign of [-1,1]){
    side(s,sign,level,detail,film)
    end(s,sign,level,detail,film)
  }
}
