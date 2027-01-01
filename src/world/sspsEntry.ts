import type {Section} from './construction'
import type {Inscriptions} from './craft'
import {ALUMINUM,ASPHALT,CONCRETE,FORMED,GLASS,LIGHT,SANDED,type XYZ} from './mesh'
import type {GradeField} from './studentGradeField'
import type {XY} from './surveySites'
import {
  apron,driver,eastEnd,eastHalf,eastLanding,eastLip,eastWalk,landing,lanes,lower,passenger,
  roadV,spanEdge,spanHalf,spanTail,station,upper,westLip,westWalk,
} from './sspsCourt'
import {beam,cast,concrete,coping,navy,rail,white} from './sspsFrame'
import {
  e,east,firstStep,flightX,kiosk,lastStep,left,level,mouth,right,roadY,spanX,spanY,stairBase,street,w,west,
} from './sspsPlan'

const yellow='#dfac47',asphalt='#737271',walk='#d4c3ae'
type Line=XYZ[]
function pavement(s:Section,field:GradeField,t=0){
  const p=s.at,g=s.g
  for(const {a,b,c,finish} of field.faces){
    const road=finish==='road',earth=finish==='earth',drive=finish==='stone'
    g.tri(p(...a),p(...b),p(...c),road?asphalt:earth?'#7c7a56':drive?concrete:walk,road?ASPHALT:earth?0:CONCRETE)
    if(t)g.tri(p(a[0],a[1]-t,a[2]),p(c[0],c[1]-t,c[2]),p(b[0],b[1]-t,b[2]),beam)
    if(finish==='step'){
      const [x,y,z]=a
      if(a[2]===b[2]||a[2]===c[2]){
        const d=a[2]===b[2]?b:c
        if(d[0]>x)g.quad(p(x,y-.53,z),p(x,y,z),p(d[0],y,z),p(d[0],y-.53,z),cast)
      }
    }
  }
  for(const {a,b,drop} of field.edges){
    const A=p(...a),B=p(...b),C=p(b[0],b[1]-drop,b[2]),D=p(a[0],a[1]-drop,a[2])
    g.quad(A,B,C,D,cast)
    g.quad(D,C,B,A,cast)
  }
}
function line(s:Section,trace:Line,width:number,color:string){
  const p=s.at
  for(let i=1;i<trace.length;i++){
    const [x,y,z]=trace[i-1],[a,b,c]=trace[i],k=width*.5/Math.hypot(a-x,c-z),u=(z-c)*k,v=(a-x)*k
    s.g.quad(p(x-u,y,z-v),p(x+u,y,z+v),p(a+u,b,c+v),p(a-u,b,c-v),color)
  }
}
function railings(s:Section,points:Line,near:boolean,height=1.032){
  for(let j=1;j<points.length;j++){
    const [u,y,v]=points[j-1],[a,h,b]=points[j]
    const n=near?Math.max(1,Math.round(Math.hypot(a-u,b-v)/1.736)):1
    for(const d of near?[.137,.583,height]:[height]){
      s.pipe([u,y+d,v],[a,h+d,b],.037,rail,4)
    }
    for(let i=j===1?0:1;i<=n;i++){
      const x=u+(a-u)*i/n,z=v+(b-v)*i/n,t=y+(h-y)*i/n
      s.box(x,t+height*.5-.033,z,.058,height+.063,.058,rail,ALUMINUM)
    }
  }
}

function bridges(s:Section,near:boolean){
  const p=s.at,g=s.g
  pavement(s,lower)
  pavement(s,upper,.228)
  for(const sign of [-1,1]){
    const side=sign*spanHalf
    const point=(v:number):XYZ=>[spanX(v)+side,spanY(v),v]
    const bridge:Line=[point(mouth),point(38),point(spanTail)]
    if(sign<0)bridge.push([flightX+1.06,landing(flightX),spanTail])
    else bridge.push([spanEdge,spanY(spanTail),45.52])
    railings(s,bridge,near)
    const u=flightX+1.06*sign
    const stair:Line=[[u,stairBase,firstStep-.38],[u,stairBase,firstStep],[u,street,lastStep],[u,street,spanTail]]
    railings(s,stair,near,.912)
    // Closed cheeks retain the bank along the fourteen risers.
    const a=u-.108,b=u+.108,y=stairBase+.14,h=street+.148
    for(const x of [a,b]){
      const A=p(x,stairBase-.68,firstStep),B=p(x,stairBase-.68,lastStep),C=p(x,h,lastStep),D=p(x,y,firstStep)
      if(x===a)g.quad(A,B,C,D,beam)
      else g.quad(D,C,B,A,beam)
    }
    g.quad(p(a,y,firstStep),p(a,h,lastStep),p(b,h,lastStep),p(b,y,firstStep),coping)
    const edge=sign<0?driver:passenger
    for(let j=1;j<roadV.length-1;j++){
      const c=roadV[j-1],d=roadV[j],x=edge(c),z=edge(d)
      const l=x-sign*.195,r=z-sign*.195,y=roadY(c),t=roadY(d)
      const cap=(v:number)=>1.014*Math.min(1,(45.25-v)/4.27)+.116
      const h=y+cap(c),k=t+cap(d)
      const A=p(x,h,c),B=p(z,k,d),C=p(r,k,d),D=p(l,h,c)
      if(sign<0){
        g.quad(A,B,C,D,coping)
        g.quad(A,p(x,y-.245,c),p(z,t-.245,d),B,cast,FORMED)
        g.quad(D,C,p(r,t,d),p(l,y,c),cast,FORMED)
      }else{
        g.quad(D,C,B,A,coping)
        g.quad(B,p(z,t-.245,d),p(x,y-.245,c),A,cast,FORMED)
        g.quad(C,D,p(l,y,c),p(r,t,d),cast,FORMED)
      }
    }
  }
  // The east-west footpath is clear between the two abutments.
  for(const [a,b] of [[left,right],[spanX(39.43)-spanHalf,spanX(39.43)+spanHalf]]){
    const drive=a===left
    s.block(a,b,3.12,drive?6.721:6.635,39.336,39.74,beam,FORMED)
    const x=drive?a:spanX(34)-spanHalf
    s.block(x,x+b-a,1.713,drive?6.91:6.942,34.28,34.616,beam,FORMED)
    if(near){
      const u=(a+b)*.5,z=37.12,h=(drive?roadY(z):spanY(z))-.272
      g.quad(p(u-.596,h,z-.075),p(u+.596,h,z-.075),p(u+.596,h,z+.075),p(u-.596,h,z+.075),white,LIGHT)
    }
  }
  // The small equipment returns sit on a narrow island. Keep the
  // two adjacent traffic lanes clear for access from Pereira.
  const median:Line=[[1.56,roadY(31.98),31.98],[1.61,roadY(33.36),33.36],
    [1.87,roadY(36.32),36.32],[2.01,roadY(37.65),37.65]]
  for(let i=1;i<median.length;i++){
    const [x,y,a]=median[i-1],[u,h,b]=median[i]
    const l=i===1?.129:.379,r=i===3?.137:.379
    const A=p(x-l,y+.148,a),B=p(u-r,h+.148,b),C=p(u+r,h+.148,b),D=p(x+l,y+.148,a)
    g.quad(A,B,C,D,coping,SANDED)
    g.quad(A,p(x-l,y,a),p(u-r,h,b),B,cast)
    g.quad(C,p(u+r,h,b),p(x+l,y,a),D,cast)
  }
  for(const [u,v] of [[1.501,33.47],[2.077,36.98]]){
    const y=roadY(v)
    s.box(u,y+.649,v,.312,1.06,.383,rail,ALUMINUM)
    if(near){
      s.box(u,y+1.108,v,.352,.201,.411,navy)
      s.box(u,y+.982,v,.354,.046,.414,yellow)
      s.box(u,y+1.24,v,.371,.074,.426,coping)
    }
  }
  if(!near)return
  for(const delta of [-.071,.071]){
    line(s,[37.62,39.42,40.98,42.56,43.92,45.25].map(v=>[2.01+delta,roadY(v)+.017,v]),.082,yellow)
  }
  for(const [l,r,v] of [[left,2.01,43.41],[left,right,39.78],[left,right,40.015]]){
    const h=roadY(v)+.02
    s.lid(l,r,v-.072,v+.072,h,white)
  }
}

function booth(s:Section,text?:Inscriptions){
  const [a,b,c,d]=kiosk,y=level[0],x=(a+b)/2,z=(c+d)/2
  s.block(a-.48,b+.47,y-.169,y+.153,c-.077,d+.077,cast,FORMED)
  s.block(a,b,y+.15,y+.965,c,d,'#b9b5a9',SANDED)
  s.block(a+.03,b-.03,y+.96,y+2.119,c+.03,d-.03,'#48616d',GLASS)
  s.block(a-.312,b+.316,y+2.112,y+2.295,c-.21,d+.21,navy)
  if(!text)return
  for(const u of [a,x,b])for(const v of [c,d])s.box(u,y+1.572,v,.072,1.189,.067,rail,ALUMINUM)
  s.box(x,y+.978,d+.119,b-a+.073,.07,.283,coping)
  s.box(a-.397,y+.563,c+.063,.154,.98,.154,yellow)
  s.box(a-.397,y+1.091,c+.063,.152,.091,.145,white)
  const n=s.turn(0,0,Math.PI/2)
  n.face(c+.113,d-.115,y+.367,y+.819,-a+.014,navy)
  text.put(n.at(z,y+.593,-a+.029),n.grid.angle,'PARKING',.97,.179,white)
  const outside=-west+.137
  n.block(-.793,5.38,4.485,5.372,outside-.203,outside,navy)
  n.face(-.792,5.38,4.503,4.559,outside+.003,yellow)
  text.put(n.at(2.294,4.961,outside+.011),n.grid.angle,'Social Science Parking Structure',5.75,.369,white)
  for(const [v,h] of [[3.28,3.77],[8.24,3.77],[13.74,3.77]]){
    n.box(v,h,outside-.339,3.098,.102,.092,yellow)
    for(const j of [-1,1])n.box(v+j*1.184,h+.244,outside-.339,.022,.499,.022,rail)
  }
}

function drive(s:Section,text?:Inscriptions){
  const n=s.turn(0,0,w.turn)
  pavement(n,apron)
  // A low retaining wall separates the downhill entry from the higher
  // approach to the first stair landing. Follow the measured curb return.
  const p=n.at
  for(let i=9;i<lanes.length;i++){
    const [u,h,v]=station(i-1,0),[x,y,z]=station(i,0)
    const a=h+(i===9?.22:i===10?.716:1.24),b=y+(i===9?.716:i===10?1.24:1.193)
    n.g.quad(p(u,h-.157,v),p(u,a,v),p(x,b,z),p(x,y-.157,z),cast,FORMED)
    n.g.quad(p(u,a,v),p(u,a,v+.251),p(x,b,z+.251),p(x,b,z),coping)
  }
  booth(n,text)
  if(!text)return
  const at=(x:number,z:number):XYZ=>[x,(apron.level(x,z)??1.03)+.022,z]
  for(const offset of [-.098,.098]){
    line(n,lanes.slice(3).map((_,j)=>{
      const [u,y,v]=station(j+3,1,.023)
      return [u+offset*.6,y,v-offset*.8]
    }),.091,yellow)
  }
  for(const j of [0,2]){
    const path:Line=lanes.map(row=>at((row[j][0]+row[j+1][0])/2,(row[j][1]+row[j+1][1])/2))
    line(n,path,.122,white)
  }
  const throat:XY[]=[[-69.36,4.91],[-75.67,4.12],[-77.71,3.83],[-78,4.12],
    [-77.86,4.42],[-76.6,4.98],[-73.68,5.94],[-69.41,6.87]]
  line(n,throat.map(([u,v])=>at(u,v)),.104,white)
  for(const v of [2.2,10.42,11.88]){
    line(n,[-73.51,-72.52,-71.28,-70.7,-69.36].map(u=>at(u,v+.151*(u-west))),.092,v===2.2?yellow:white)
  }
  for(const [v,k] of [[-.21,-1],[3.75,1],[8.27,1],[13.69,1]]){
    const [x,y]=[-65,level[0]+.022]
    n.lid(x-1.15,x+1.15,v-.081,v+.081,y,white)
    n.g.tri(n.at(x+1.666*k,y,v),n.at(x+.597*k,y,v-.414*k),n.at(x+.597*k,y,v+.414*k),white)
  }
}

function sideWalks(s:Section,near:boolean){
  const n=s.turn(0,0,w.turn),m=s.turn(0,0,e.turn)
  pavement(n,westWalk,.221)
  pavement(m,eastWalk)
  n.block(-70.38,-68.37,1.69,westLip(-70.56)-.204,28.41,28.79,cast,FORMED)
  m.block(72.31,eastLanding,4.87,eastHalf-.113,eastLip[0]+.037,eastLip[1]-.037,cast,FORMED)
  railings(n,[[-76.3,westLip(-76.3),24.82],[-70.56,westLip(-70.56),24.82],[-68.27,westLip(-68.27),24.82]],near)
  railings(n,[[-76.3,westLip(-76.3),26.53],[-70.56,westLip(-70.56),26.53],
    [-70.56,westLip(-70.56),29.93],[-68.27,westLip(-68.27),29.93]],near)
  for(const v of eastLip)railings(m,[[east,eastHalf,v],[eastLanding,eastHalf,v],[eastEnd,5.176,v]],near,.923)
  for(const {a,b,c,finish} of eastWalk.faces)if(finish==='step'){
    if(c[0]!==b[0])continue
    const p=m.at,u=c[0],y=a[1]
    m.g.quad(p(u,y,c[2]),p(u,y,b[2]),p(u,y-.417,b[2]),p(u,y-.417,c[2]),cast)
  }
}

export function sspsEntry(s:Section,text?:Inscriptions){
  bridges(s,!!text)
  drive(s,text)
  sideWalks(s,!!text)
}
