import type {Section} from './construction'
import type {Inscriptions} from './craft'
import {polar, radial} from './arcs'
import {ROSE_STONE, CERAMIC, SANDSTONE, GLASS, LIGHT, ALUMINUM, GRANITE, WOOD} from './mesh'
import {inner,glassRadius,chord,courtAngle,sill,join,roof,angles,halfPi,tau,heights,
  tile,cap,plum,earth,slate,green,zinc,ink,ivory} from './sciencePlan'

const entryAngle=Math.asin(3.302/inner)
const lamp='#3d3c41',glass='#425961',alum='#bfc4bd',shade='#a69884'
function strip(s:Section,a:number,b:number,y:number,top:number){
  const n=Math.ceil((b-a)*inner/.777)
  for(let k=0;k<n;k++){
    const l=a+(b-a)*k/n,r=a+(b-a)*(k+1)/n
    const point=(angle:number,h:number)=>radial(s,inner,angle,h)
    s.g.quad(point(r,y),point(r,top),point(l,top),point(l,y),earth,ROSE_STONE)
    s.g.mapUV(r*inner,y+.487,r*inner,top+.487,l*inner,top+.487,l*inner,y+.487)
  }
}
function fixture(s:Section,a:number){
  const q=s.turn(...polar(inner,a),a+halfPi)
  q.pipe([0,7.163,-.042],[0,7.163,.069],.214,lamp,14,.206)
  q.pipe([0,7.158,.059],[0,7.141,.224],.205,'#555054',14,.109)
  q.post(0,7.017,.146,.094,.114,'#f4e5cd',12,.121,LIGHT)
  q.post(0,7.127,.148,.145,.035,lamp,12)
}
function sideWindow(s:Section,a:number,film:Section|undefined){
  const w=.658,b=Math.asin(w/inner),z=inner*Math.cos(b)
  const y=4.645,h=5.996
  strip(s,a-b,a+b,2.617,y)
  strip(s,a-b,a+b,h,sill)
  const q=s.turn(...polar(z,a),a+halfPi)
  for(const side of [-1,1])q.box(side*(w+.113),.5*(y+h),-.197,.229,h-y,.396,plum,GRANITE)
  q.box(0,y-.045,-.218,w*2+.051,.091,.482,'#926850',GRANITE)
  q.box(0,h+.025,-.219,2*w,.055,.463,plum,GRANITE)
  q.face(-w,w,y,h,-.387,'#34444b',GLASS)
  if(film){
    q.box(0,y+.031,-.351,w*2,.063,.086,slate)
    for(const side of [-1,1])q.box(side*(w-.028),(h+y)/2,-.366,.052,h-y,.091,ink)
    q.box(0,h-.056,-.349,w*2,.106,.082,ink)
    fixture(s,a)
  }
  return b
}

// Both entrances are recessed in the base of the drum. The glazed doors
// have a transverse rail, separate kick plate, jambs and cylindrical pulls.
function doors(s:Section,a:number,film:Section|undefined,text:Inscriptions|undefined,main:boolean){
  const b=.192, d=inner*Math.cos(b),w=inner*Math.sin(b),y=4.441,h=7.397
  const q=s.turn(...polar(d,a),a+halfPi)
  const f=film?.turn(...polar(d,a),a+halfPi)
  strip(s,a-b,a+b,h,sill)
  for(const side of [-1,1]){
    q.box(side*(w+.183),5.684,-.796,.369,3.433,1.588,ivory,SANDSTONE)
    q.box(side*(w-.154),5.81,-1.574,.319,3.258,.317,slate)
    q.box(side*(w-.564),5.81,-1.594,.518,3.107,.169,shade)
  }
  q.box(0,7.428,-.845,2*w,.069,1.793,ivory,SANDSTONE)
  q.box(0,y-.099,-.461,w*2,.213,2.321,'#baaa97',GRANITE)
  q.box(0,y-.006,-1.06,w*1.526,.043,.768,slate)
  if(f){
    q.face(-w,w,y,h,-4.117,'#645c52')
    q.box(0,h-.084,-2.581,2*w,.131,3.677,ivory)
    q.box(0,y-.018,-2.541,2*w,.063,3.691,'#958475')
    for(const side of [-1,1])q.box(side*w,5.905,-2.683,.143,3.094,2.928,shade)
    f.face(-1.955,1.955,y,h,-1.467,glass,GLASS,4)
    q.box(0,7.258,-2.633,2.636,.096,.163,'#ffe8cc',LIGHT)
    q.box(-1.378,4.841,-3.192,2.794,.793,.963,'#987654',WOOD)
    q.box(-1.378,5.288,-3.192,2.811,.081,1.026,tile)
    for(let j=-2;j<=2;j++){
      const x=j*.977
      q.box(x,(y+h)/2,-1.418,.087,h-y,.132,zinc,ALUMINUM)
      if(Math.abs(j)===2)continue
      q.box(x+.226,y+.575,-1.434,.365,.22,.053,'#d6d5c4')
    }
    for(const l of [0,1.009,2.198,2.872])q.box(0,y+l,-1.411,3.983,.094,.11,zinc,ALUMINUM)
    q.box(0,y+.123,-1.457,3.887,.231,.055,zinc,ALUMINUM)
    for(const x of [-.193,.193]){
      q.pipe([x,5.146,-1.241],[x,5.929,-1.241],.023,cap,8)
      for(const h of [5.21,5.85])q.pipe([x,h,-1.246],[x,h,-1.421],.022,cap)
    }
    for(const x of [-1.629,1.629]){
      q.box(x,7.378,-.754,.211,.062,.211,slate)
      q.box(x,7.351,-.754,.157,.032,.157,'#f8eede',LIGHT)
    }
  }else q.ribbon(-1.953,1.953,y,h,-1.461,4,glass,ink,.086,y+2.2)
  if(main)text?.put(q.at(0,7.758,.339),q.grid.angle,'LIBRARY',1.367,.256,'#251f20')
  else{
    const title=['MULTIMEDIA','RESOURCES','CENTER']
    for(let j=0;j<3;j++){
      const r=a+(j-1)*.124, l=s.turn(...polar(inner-.028,r),r+halfPi)
      text?.put(l.at(0,7.75,.032),l.grid.angle,title[j],j===2?1.122:1.633,.206,'#2c2120')
    }
  }
}

// Sills track the sloping approach while the horizontal courses in the
// sandstone remain level. Their phase is arc length, including the gaps.
function baseWalls(s:Section,text?:Inscriptions,f?:Section){
  for(let j=0;j<2;j++){
    const a=j*Math.PI
    strip(s,a-entryAngle,a+entryAngle,7.19,sill)
    let t=entryAngle
    for(const angle of [.447,.685,.924,1.163,Math.PI-1.163,Math.PI-.924,Math.PI-.685,Math.PI-.447]){
      const width=.658,jamb=Math.asin(width/inner)
      if(t<halfPi&&angle>halfPi){
        strip(s,a+t,a+halfPi-.192,2.613,sill)
        doors(s,a+halfPi,f,text,j===0)
        t=halfPi+.192
      }
      strip(s,a+t,a+angle-jamb,2.613,sill)
      sideWindow(s,a+angle,f)
      t=angle+jamb
    }
    strip(s,a+t,a+Math.PI-entryAngle,2.613,sill)
    for(const c of [a-entryAngle,a+entryAngle]){
      const b=s.turn(...polar(inner+.078,c),c+halfPi)
      b.box(0,5.455,-.213,.227,3.481,.623,ivory,SANDSTONE)
    }
  }
}

function readingWing(s:Section,a:number,detail:boolean){
  const w=Math.sqrt(glassRadius*glassRadius-chord*chord)
  const q=s.turn(...polar(chord,a),a+halfPi)
  q.face(-w,w,join,roof,0,'#e3e0d9',CERAMIC)
  q.g.mapUV(2*w,0,2*w,roof-join,0,roof-join,0,0)
  q.box(0,join-.095,-.138,2*w,.217,.292,slate,ALUMINUM)
  q.box(0,join-.357,-.147,2*w,.327,.253,alum,ALUMINUM)
  q.box(0,join-.554,-.137,2*w,.068,.309,ink,ALUMINUM)
  q.box(0,roof-.018,-.167,2*w+.105,.114,.427,cap,ALUMINUM)
  for(const end of [-w,w])q.box(end,(join+roof)/2,-.027,.126,roof-join,.169,cap,ALUMINUM)
  const b=join-.484
  const n=detail?30:10
  // Close the curved underside at the intersection with the glass wall.
  for(let i=0;i<n;i++){
    const t=-courtAngle+i*2*courtAngle/n,d=t+2*courtAngle/n
    const at=(x:number)=>q.at(glassRadius*Math.sin(x),b,chord-glassRadius*Math.cos(x))
    q.g.tri(q.at(0,b,0),at(t),at(d),'#c5ac95',SANDSTONE)
  }
  if(detail){
    for(let j=-3;j<=3;j++){
      const x=j*2.784,depth=Math.sqrt(glassRadius**2-x*x)-chord
      q.box(x,b-.005,-depth*.498,.018,.016,depth,shade)
      if(j===0)continue
      q.box(x,b-.019,-depth*.488,.137,.047,.139,ink)
      q.box(x,b-.046,-depth*.488,.107,.033,.109,'#f0e3cf',LIGHT)
    }
  }
  q.post(0,3.976,0,.642,11.004,'#dfbda3',detail?28:14,.642,SANDSTONE)
  q.post(0,14.961,0,.639,.077,'#e7c5a7',detail?28:14,.61,SANDSTONE)
  q.post(0,15.022,0,.326,.792,alum,16,.326,ALUMINUM)
  q.post(0,15.49,0,.358,.177,slate,16,.371,ALUMINUM)
}

function glassWall(s:Section,f:Section|undefined,a:number,b:number,n:number,tall:boolean){
  const r=glassRadius,step=(b-a)/n,w=2*r*Math.sin(step/2)
  const y=sill,h=tall?roof:join
  for(let i=0;i<n;i++){
    const t=a+step*(i+.5),d=r*Math.cos(step/2)
    const q=s.turn(...polar(d,t),t+halfPi)
    const film=f?.turn(...polar(d,t),t+halfPi)
    const side=i===0||i===n-1
    if(film){
      film.face(-w*.5,w*.5,y,h,0,green,GLASS,1,tall?5:2)
      const outer=1+3.851/d
      q.face(-w*outer*.505,w*outer*.505,y,h,-3.779,side?'#8b7a68':'#998d76')
      for(let j=1;j<(tall?6:3);j++){
        const z=heights[j],top=heights[j+1]
        q.box(0,z-.114,-2.377,w*outer,.269,3.163,'#a7a18d')
        q.box(0,top-.267,-2.12,w*outer,.087,3.284,'#e6dfd0')
        if(i%3===0)q.post(.134,z,-2.718,.246,top-z,ivory,10,.246,SANDSTONE)
        if((i+j)%2===0){
          q.box(-.047,top-.58,-1.923,.104,.068,1.833,'#ffebc7',LIGHT)
          q.box(0,z+.794,-2.401,w*.869,.112,.776,'#bb976d',WOOD)
          q.box(.306,z+.567,-2.761,.534,1.134,.296,'#73594f')
        }
        if(i%3===1)q.box(0,z+1.527,-3.478,1.408,2.179,.256,'#ac9c89')
        q.box(0,z+.021,-.786,w*1.079,.319,.155,'#a69e90')
        const k=(i*17+13*j+Math.round(a*42))%27
        if(k<5){
          const drop=.781+.424*k
          q.box(0,top-.373-drop*.5,-.251,w-.056,drop,.078,'#c4c0b2')
          q.box(0,top-.377-drop,-.242,w-.031,.053,.081,slate)
        }
      }
      for(let j=1;j<(tall?10:4);j++){
        const z=y+j*(h-y)/(tall?10:4)
        q.box(0,z,-.027,w+.032,.051,.154,alum,ALUMINUM)
      }
    }else q.face(-w*.5,w*.5,y,h,0,green,GLASS,1,tall?5:2)
    q.box(-w*.5,(y+h)*.5,-.015,.063,h-y,.173,alum,ALUMINUM)
    q.box(0,h-.069,-.109,w+.076,.139,.343,tile,ALUMINUM)
    q.box(0,y-.039,.283,w+.066,.102,.752,'#956a5d',GRANITE)
  }
}

export function scienceAtrium(s:Section,text?:Inscriptions,film?:Section){
  baseWalls(s,text,film)
  for(const a of angles){
    glassWall(s,film,a-courtAngle,a+courtAngle,15,false)
    glassWall(s,film,a+courtAngle,a+tau/3-courtAngle,5,true)
    readingWing(s,a,!!text)
  }
}
