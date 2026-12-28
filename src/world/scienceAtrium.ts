import type {Section} from './construction'
import {polar, radial} from './arcs'
import {channelLetters} from './studentLetters'
import {ROSE_STONE, CERAMIC, SANDSTONE, GLASS, LIGHT, ALUMINUM, GRANITE, WOOD, type XYZ} from './mesh'
import {inner,glassRadius,chord,courtAngle,angles,halfPi,tau,heights,
  tile,cap,plum,earth,slate,green,zinc,ink,ivory} from './sciencePlan'
import {court,downlight,facing,gutter,headLine,panes,stoneTop} from './scienceLibraryPlan'

const lamp='#3d3c41',glass='#425961',alum='#bfc4bd',shade='#a69884',white='#e4e1d8'
const foot=2.613,rim=28.62,ceramic=[panes.datum,28.3] as const,soffit=15.53
function strip(s:Section,a:number,b:number,y:number,top:number){
  const n=Math.max(1,Math.ceil((b-a)*inner/.777))
  for(let k=0;k<n;k++){
    const l=a+(b-a)*k/n,r=a+(b-a)*(k+1)/n
    const point=(angle:number,h:number)=>radial(s,inner,angle,h)
    s.g.quad(point(r,y),point(r,top),point(l,top),point(l,y),earth,ROSE_STONE)
    s.g.mapUV(r*inner,y+.487,r*inner,top+.487,l*inner,top+.487,l*inner,y+.487)
  }
}
function fixture(s:Section,a:number,y=8.2){
  const q=s.turn(...polar(inner,a),a+halfPi)
  q.pipe([0,y,-.042],[0,y,.069],.214,lamp,14,.206)
  q.pipe([0,y-.005,.059],[0,y-.022,.224],.205,'#555054',14,.109)
  q.post(0,y-.146,.146,.094,.114,'#f4e5cd',12,.121,LIGHT)
  q.post(0,y-.036,.148,.145,.035,lamp,12)
}
const lightHalf=.58,opening=Math.asin(lightHalf/inner)
function sideWindow(s:Section,a:number,detail:boolean){
  const w=lightHalf,z=inner*Math.cos(opening),y=5.02,h=6.2
  strip(s,a-opening,a+opening,foot,y)
  strip(s,a-opening,a+opening,h,stoneTop)
  const q=s.turn(...polar(z,a),a+halfPi)
  for(const side of [-1,1])q.box(side*(w+.113),.5*(y+h),-.197,.229,h-y,.396,plum,GRANITE)
  q.box(0,y-.045,-.218,w*2+.051,.091,.482,'#926850',GRANITE)
  q.box(0,h+.025,-.219,2*w,.055,.463,plum,GRANITE)
  q.face(-w,w,y,h,-.387,'#34444b',GLASS)
  if(!detail)return
  q.box(0,y+.031,-.351,w*2,.063,.086,'#8d9391',ALUMINUM)
  for(const side of [-1,1])q.box(side*(w-.028),(h+y)/2,-.366,.052,h-y,.091,'#8d9391',ALUMINUM)
  q.box(0,h-.056,-.349,w*2,.106,.082,ink)
  fixture(s,a)
}

// Both libraries open below a hanging room, directly behind its column.
// A freestanding pier divides the recess into two pairs of glazed doors.
function doors(s:Section,a:number,film:Section|undefined,detail:boolean,main:boolean){
  const b=court.doorHalf,d=inner*Math.cos(b),w=inner*Math.sin(b),y=4.441,h=7.3
  const q=s.turn(...polar(d,a),a+halfPi)
  const f=film?.turn(...polar(d,a),a+halfPi)
  strip(s,a-b,a+b,h,stoneTop)
  for(const side of [-1,1]){
    q.box(side*(w+.183),5.684,-.796,.369,3.433,1.588,ivory,SANDSTONE)
    q.box(side*(w-.154),5.81,-1.574,.319,3.258,.317,slate)
  }
  q.box(0,h+.031,-.845,2*w,.069,1.793,ivory,SANDSTONE)
  q.box(0,y-.099,-.461,w*2,.213,2.321,'#baaa97',GRANITE)
  q.box(0,y-.006,-1.06,w*1.526,.043,.768,slate)
  q.post(0,y,-.72,.3,h-y,ivory,detail?20:10,.3,SANDSTONE)
  if(f){
    q.face(-w,w,y,h,-4.117,'#645c52')
    q.box(0,h-.084,-2.581,2*w,.131,3.677,ivory)
    q.box(0,y-.018,-2.541,2*w,.063,3.691,'#958475')
    for(const side of [-1,1])q.box(side*w,5.905,-2.683,.143,3.094,2.928,shade)
    f.face(-1.955,1.955,y,h,-1.467,glass,GLASS,4)
    q.box(0,7.16,-2.633,2.636,.096,.163,'#ffe8cc',LIGHT)
    q.box(-1.02,4.841,-3.192,2.1,.793,.963,'#987654',WOOD)
    q.box(-1.02,5.288,-3.192,2.12,.081,1.026,tile)
    for(let j=-2;j<=2;j++){
      const x=j*.977
      q.box(x,(y+h)/2,-1.418,.087,h-y,.132,zinc,ALUMINUM)
      if(Math.abs(j)===2)continue
      q.box(x+.226,y+.575,-1.434,.365,.22,.053,'#d6d5c4')
    }
    for(const l of [0,1.009,2.198,2.79])q.box(0,y+l,-1.411,3.983,.094,.11,zinc,ALUMINUM)
    q.box(0,y+.123,-1.457,3.887,.231,.055,zinc,ALUMINUM)
    for(const c of [-.977,.977])for(const e of [-.193,.193]){
      const x=c+e
      q.pipe([x,5.146,-1.241],[x,5.929,-1.241],.023,cap,8)
      for(const h of [5.21,5.85])q.pipe([x,h,-1.246],[x,h,-1.421],.022,cap)
    }
    for(const x of [-1.629,1.629]){
      q.box(x,h-.019,-.754,.211,.062,.211,slate)
      q.box(x,h-.046,-.754,.157,.032,.157,'#f8eede',LIGHT)
    }
  }else q.ribbon(-1.953,1.953,y,h,-1.461,4,glass,ink,.086,y+2.2)
  if(!detail)return
  const words:[string,number,number][]=main?[['LIBRARY',0,1.24]]:
    [['MULTIMEDIA',-1.29,1.66],['RESOURCES',.35,1.42],['CENTER',1.64,.96]]
  for(const [word,x,length] of words){
    const t=a+x/inner,l=s.turn(...polar(inner-.012,t),t+halfPi)
    channelLetters(l,word,length,7.6,.2,0,'#352b2a','#241d1d','#191515',.028)
  }
}

// The stone wall opens wide around the east and west passages. A pair of
// round columns carries its lintel, with a dim porch on either side.
function porch(s:Section,a:number,depth:number,floor:number,detail:boolean){
  const q=facing(s,a),n=detail?18:8,edge=court.niche,gate=3.43
  const point=(t:number,y:number,push=0):XYZ=>q.at((inner+push)*Math.sin(t),y,(inner+push)*Math.cos(t))
  const back=(x:number,y:number):XYZ=>q.at(x,y,depth)
  const spread=court.side/(inner*Math.sin(edge))
  for(let i=0;i<n;i++){
    const l=-edge+2*edge*i/n,r=-edge+2*edge*(i+1)/n
    const [x,z]=[l,r].map(t=>inner*Math.sin(t)*spread)
    s.g.quad(point(r,headLine),back(z,headLine),back(x,headLine),point(l,headLine),'#d9ceb9',SANDSTONE)
  }
  strip(s,a-edge,a+edge,headLine,stoneTop)
  for(const side of [-1,1]){
    const x=side*court.side,t=side*edge,v=inner*Math.cos(edge)
    // Side cheek, rear wall and dark plinth of each porch.
    const lower=(h:number,top:number,out:number,c:string,m:number)=>{
      const near=q.at(inner*Math.sin(t)-side*out,h,v),high=q.at(inner*Math.sin(t)-side*out,top,v)
      const far=q.at(x-side*out,h,depth),over=q.at(x-side*out,top,depth)
      if(side>0)s.g.quad(near,far,over,high,c,m)
      else s.g.quad(far,near,high,over,c,m)
      const [l,r]=side>0?[3.302,x]:[x,-3.302]
      s.g.quad(q.at(l,h,depth-out),q.at(l,top,depth-out),q.at(r,top,depth-out),q.at(r,h,depth-out),c,m)
    }
    lower(foot,headLine,0,ivory,SANDSTONE)
    lower(floor,floor+.72,.012,plum,GRANITE)
    // Its floor stays level beside the gently falling public route.
    const g=side*gate,gt=Math.asin(gate/inner)*side
    const steps=detail?8:3
    for(let i=0;i<steps;i++){
      const p=gt+(t-gt)*i/steps,e=gt+(t-gt)*(i+1)/steps
      const xp=g+(x-g)*i/steps,xe=g+(x-g)*(i+1)/steps
      const pts=[point(p,floor,.1),back(xp,floor),back(xe,floor),point(e,floor,.1)] as const
      if(side>0)s.g.quad(pts[0],pts[1],pts[2],pts[3],'#c9b7a2',SANDSTONE)
      else s.g.quad(pts[0],pts[3],pts[2],pts[1],'#c9b7a2',SANDSTONE)
    }
    const z=inner*Math.cos(gt)
    const curb=[q.at(g,3.3,z),q.at(g,floor,z),q.at(g,floor,depth),q.at(g,3.3,depth)] as const
    if(side>0)s.g.quad(curb[3],curb[2],curb[1],curb[0],'#b39e88',SANDSTONE)
    else s.g.quad(curb[0],curb[1],curb[2],curb[3],'#b39e88',SANDSTONE)
    const [pv,px]=court.post
    q.post(side*px,floor-.4,pv,.335,headLine-floor+.4,'#e0c7aa',detail?24:10,.335,SANDSTONE)
    if(detail){
      q.box(side*5.35,headLine-.02,depth-1.5,.24,.04,.24,slate)
      q.box(side*5.35,headLine-.043,depth-1.5,.18,.016,.18,'#ffeed4',LIGHT)
    }
  }
}

// Openings follow around the circle from the south edge of the east porch.
function baseWalls(s:Section,detail:boolean,f?:Section){
  type Hole={at:number,half:number,draw:()=>void}
  const ports=(sign:number)=>court.ports.map((t):Hole=>{
    const at=sign>0?t:tau-t
    return {at,half:opening,draw:()=>sideWindow(s,at,detail)}
  })
  const holes:Hole[]=[...ports(1),
    {at:court.door,half:court.doorHalf,draw:()=>doors(s,court.door,f,detail,true)},
    {at:Math.PI,half:court.niche,draw:()=>porch(s,Math.PI,-court.west,4.42,detail)},
    {at:tau-court.door,half:court.doorHalf,draw:()=>doors(s,-court.door,f,detail,false)},
    ...ports(-1).reverse(),
    {at:tau,half:court.niche,draw:()=>porch(s,0,court.east,3.79,detail)}]
  let t=court.niche
  for(const h of holes){
    strip(s,t,h.at-h.half,foot,stoneTop)
    h.draw()
    t=h.at+h.half
  }
  if(detail)for(const k of [-1.5,-.5,.5,1.5])fixture(s,Math.PI+k*tau/24,8.29)
}

function readingWing(s:Section,a:number,detail:boolean){
  const w=Math.sqrt(glassRadius*glassRadius-chord*chord),[low,high]=ceramic
  const q=s.turn(...polar(chord,a),a+halfPi)
  q.face(-w,w,low,high,0,'#e3e0d9',CERAMIC)
  // The shared ceramic finish repeats at 1.513 by 1.478 units. Stretch it to
  // the sixteen columns and six courses of this wall.
  q.g.mapUV(16*1.513,0,16*1.513,6*1.478,0,6*1.478,0,0)
  q.box(0,low-.055,-.138,2*w,.11,.292,slate,ALUMINUM)
  q.box(0,(soffit+low-.11)/2,-.147,2*w,low-.11-soffit,.253,alum,ALUMINUM)
  q.box(0,(high+rim)/2,-.17,2*w+.1,rim-high,.42,white,ALUMINUM)
  for(const end of [-w,w])q.box(end,(low+high)/2,-.027,.126,high-low,.169,cap,ALUMINUM)
  const b=soffit
  const n=detail?36:12
  // Close the curved underside at the intersection with the glass wall.
  for(let i=0;i<n;i++){
    const t=-courtAngle+i*2*courtAngle/n,d=t+2*courtAngle/n
    const at=(x:number)=>q.at(glassRadius*Math.sin(x),b,chord-glassRadius*Math.cos(x))
    q.g.tri(q.at(0,b,0),at(t),at(d),'#c5ac95',SANDSTONE)
  }
  if(detail){
    for(let i=1;i<16;i++)q.box(-w+2*w*i/16,(low+high)/2,.004,.042,high-low,.03,'#a3a8a3',ALUMINUM)
    for(let j=1;j<6;j++)q.box(0,low+(high-low)*j/6,.006,2*w,.042,.03,'#a3a8a3',ALUMINUM)
    for(let i=1;i<8;i++)q.box(-w+2*w*i/8,(soffit+low-.11)/2,-.018,.016,low-.11-soffit,.012,slate)
    for(let j=-3;j<=3;j++){
      const x=j*2.664,depth=Math.sqrt(glassRadius**2-x*x)-chord
      q.box(x,b-.005,-depth*.498,.018,.016,depth,shade)
      // Small round downlights sit in the middle of the soffit panels.
      if(j===3)continue
      const mid=x+1.332,far=chord-Math.sqrt(glassRadius**2-mid*mid)
      downlight(q,mid,b-.006,far*.45,.062,ink)
      downlight(q,mid,b-.012,far*.45,.043,'#f0e3cf',LIGHT)
    }
  }
  q.post(0,3.976,0,.56,11.05,'#dfbda3',detail?30:14,.56,SANDSTONE)
  q.post(0,15.026,0,.56,.05,'#e7c5a7',detail?30:14,.54,SANDSTONE)
  q.post(0,15.07,0,.275,soffit-15.07,alum,16,.275,ALUMINUM)
}

// All 72 lights share a five degree module. Their transoms continue the
// courses of the hanging walls, so only the bottom row is cut short.
function glassWall(s:Section,f:Section|undefined,a:number,b:number,n:number,tall:boolean){
  const r=glassRadius,step=(b-a)/n,w=2*r*Math.sin(step/2)
  const y=f?gutter.y:stoneTop,h=tall?ceramic[1]:soffit
  const courses=Array.from({length:12},(_,k)=>panes.datum+panes.row*(k-4)).filter(v=>v>y+.3&&v<h-.3)
  for(let i=0;i<n;i++){
    const t=a+step*(i+.5),d=r*Math.cos(step/2)
    const q=s.turn(...polar(d,t),t+halfPi)
    const film=f?.turn(...polar(d,t),t+halfPi)
    const side=i===0||i===n-1
    // The stone parapet has a level top. Near the viewer its back drops into
    // the gutter at the foot of the glass, which the far model bridges over.
    const from=(radius:number,x:number,height:number)=>q.at(x*w*radius/r/2,height,(r-radius)*Math.cos(step/2))
    const level=(a:number,b:number,ya:number,yb:number,c:string)=>
      s.g.quad(from(b,1,yb),from(b,-1,yb),from(a,-1,ya),from(a,1,ya),c,GRANITE)
    if(!film)level(inner,r+.05,stoneTop,stoneTop,'#956a5d')
    if(film){
      level(inner+.015,gutter.inside,stoneTop,stoneTop,'#956a5d')
      level(gutter.inside,r+.05,y,y,'#8d8378')
      s.g.quad(from(gutter.inside,1,y),from(gutter.inside,-1,y),from(gutter.inside,-1,stoneTop),from(gutter.inside,1,stoneTop),earth,ROSE_STONE)
      film.face(-w*.5,w*.5,y,h,0,green,GLASS,1,tall?5:2)
      const outer=1+3.851/d
      q.face(-w*outer*.505,w*outer*.505,y,tall?h:heights[3]-.2,-3.779,side?'#8b7a68':'#998d76')
      for(let j=1;j<(tall?6:3);j++){
        const z=heights[j],top=heights[j+1],last=j===5
        q.box(0,z-.114,-2.377,w*outer,.269,3.163,'#a7a18d')
        q.box(0,top-.267,last?-1.93:-2.12,w*outer,.087,last?3.68:3.284,'#e6dfd0')
        if(i%3===0)q.post(.134,z,-2.718,.246,top-z,ivory,10,.246,SANDSTONE)
        if((i+j)%2===0){
          // Bell lamps hang in the lowest rooms, with strip lights above.
          if(j===1)for(const [x,drop,v] of [[-.31,.41,-1.27],[.34,.56,-2.16]]){
            q.post(x,top-.31-drop,v,.012,drop,slate,4)
            q.post(x,top-.31-drop,v,.062,.045,slate,8)
            q.post(x,top-.58-drop,v,.125,.27,'#ffe2ab',10,.088,LIGHT)
            downlight(q,x,top-.575-drop,v,.12,'#fff0cf',LIGHT)
          }else q.box(-.047,top-.58,-1.923,.104,.068,1.833,'#ffebc7',LIGHT)
          q.box(0,z+.794,-2.401,w*.869,.112,.776,'#bb976d',WOOD)
          q.box(.306,z+.567,-2.761,.534,1.134,.296,'#73594f')
        }
        if(i%3===1)q.box(0,z+1.527,-3.478,1.208,2.179,.256,'#ac9c89')
        q.box(0,z+.021,-.786,w*1.079,.319,.155,'#a69e90')
        // Positive for every bay: a negative drop would turn a blind inside out.
        const k=((i*17+13*j+Math.round(a*42))%27+27)%27
        if(k<5){
          const drop=.781+.424*k
          q.box(0,top-.373-drop*.5,-.251,w-.056,drop,.078,'#c4c0b2')
          q.box(0,top-.377-drop,-.242,w-.031,.053,.081,slate)
        }
      }
      for(const z of courses)q.box(0,z,-.027,w+.032,.051,.154,alum,ALUMINUM)
      q.box(0,y+.05,-.03,w+.03,.1,.16,alum,ALUMINUM)
      if(tall)q.box(0,h-.24,-.15,w+.02,.48,.08,slate)
      else q.box(0,h-.04,-.05,w+.03,.08,.2,alum,ALUMINUM)
    }else q.face(-w*.5,w*.5,y,h,0,green,GLASS,1,tall?5:2)
    q.box(-w*.5,(y+h)*.5,-.015,.063,h-y,.173,alum,ALUMINUM)
    if(tall)q.box(0,(h+rim)/2,-.13,w+.04,rim-h,.42,white,ALUMINUM)
  }
  if(!f||!tall)return
  // Partitions divide the tall bays from the rooms behind the hanging walls.
  for(const [angle,p,q] of [[a,r-.06,r+3.86],[b,r+3.86,r-.06]]){
    const at=(radius:number,height:number)=>radial(s,radius,angle,height)
    s.g.quad(at(p,15.95),at(q,15.95),at(q,h),at(p,h),'#b3a68f',SANDSTONE)
  }
}

export function scienceAtrium(s:Section,detail:boolean,film?:Section){
  baseWalls(s,detail,film)
  for(const a of angles){
    glassWall(s,film,a-courtAngle,a+courtAngle,panes.wing,false)
    glassWall(s,film,a+courtAngle,a+tau/3-courtAngle,panes.tall,true)
    readingWing(s,a,detail)
  }
}
