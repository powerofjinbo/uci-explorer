import {ALUMINUM,FORMED,SANDED} from './mesh'
import type {Section} from './construction'
import {
  back,bays,east,end,front,innerEast,innerWest,levels,north,south,start,upperWest,west,
} from './scpsPlan'
import {bronze,cast,navy,rail,sand,white} from './scpsFrame'

// Cast spandrels with a separate, slightly recessed, warm metal handrail.
// The high parapets have no rail. All three west faces end at a lower deck.
function courses(t:Section,left:number,right:number,z:number,top:number,openings:number[][],near:boolean){
  const run=(i:number,a:number,b:number)=>{
    if(a>=b)return
    const y=levels[i]-(top<4&&i===top?.11:0)
    const cap=i===top
    const h=cap?(top===4?5.086:top===3?1.84:-1.257):y+.894
    t.block(a,b,y-.318,h,z-.322,z-.011,cast,FORMED)
    if(!cap){
      t.block(a,b,h+.106,h+.251,z-.298,z-.14,bronze)
      if(near){
        for(let u=a+.231;u<b-.13;u+=5.55)t.box(u,h+.059,z-.22,.057,.13,.057,rail,ALUMINUM)
      }
    }
  }
  for(let i=0;i<=top;i++){
    let x=left
    for(const [a,b,f] of openings)if(i===f||f<0&&i>0){
      run(i,x,a)
      x=b
    }
    run(i,x,right)
  }
}

function frontAndBack(s:Section,near:boolean){
  const rear=s.turn(0,0,Math.PI),w=s.turn(0,0,Math.PI/2),e=s.turn(0,0,-Math.PI/2)
  for(const [a,b,n] of [[innerWest,upperWest,2],[upperWest,innerEast,4]]){
    const gates=[[-37.68,-34.77,0],[7.65,9.59,1],[10.27,26.42,1],[27.1,30.14,1],[30.14,33.09,-1]]
    courses(s,a,b,south,n,gates.filter(([x])=>x>a&&x<b),near)
    courses(rear,-b,-a,-north,n,n===4?[[34.77,37.68,0]]:[],near)
  }
  for(const [a,b] of [[west,innerWest],[innerEast,east]]){
    const top=a===west?2:4
    courses(s,a,b,front,top,[],near)
    courses(rear,-b,-a,-back,top,[],near)
  }
  for(const [a,b] of [[north,back],[front,south]]){
    courses(w,a,b,-innerWest,2,[],near)
    courses(e,-b,-a,innerEast,4,[],near)
  }
  courses(w,back,front,-west,2,[],near)

  // The blank western panel returns at the first open bay. At drive level
  // the transfer beam is visibly deeper than the parking bay lintels.
  s.block(-17.52,4.32,-8.716,5.053,south-.36,south,white,SANDED)
  s.block(10.235,26.434,-3.194,-1.164,south-.723,south,white,SANDED)
  s.block(7.65,9.59,-2.763,-2.122,south-.581,south-.061,cast)
  s.block(27.1,33.09,-2.632,-2.108,south-.566,south-.04,cast)
  for(const [a,b] of [[innerWest,-37.68],[-34.77,-17.52],[4.32,7.65],[9.59,26.42],[26.42,innerEast]])
    s.block(a,b,-8.81,-5.689,south-.267,south-.042,cast,FORMED)
  for(const h of levels.slice(2))s.block(30.14,33.09,h-.386,h-.066,south-.582,south-.028,cast)
  // The north screen hides four sloping decks and meets the flat terminal
  // bays at full-height joints. It folds into the high east shear wall.
  rear.block(-end,-start,-8.929,5.081,-north-.354,-north,white,SANDED)
  rear.block(-innerEast,-end,-8.929,5.055,-north-.342,-north,cast,SANDED)
  if(near){
    for(const t of [s,rear]){
      const a=t===s?-17.52:-innerEast,b=t===s?4.32:-start,z=t===s?south:-north
      for(const y of [-5.191,-2.114,.941,3.991])t.face(a,b,y-.013,y+.013,z+.006,'#a9a797')
      for(const q of bays){
        const u=t===s?q:-q
        if(u>a&&u<b)t.face(u-.013,u+.013,-7.43,5.041,z+.007,'#b6b2aa')
      }
    }
    s.face(10.27,26.42,-2.516,-2.493,south+.012,'#b5b4a9')
  }
  // The outside corners return further than the last structural columns.
  for(const [a,b] of [[west,innerWest],[innerEast,east]])for(const v of [back,front-.628])
    s.block(a,b,-9.04,-5.751,v,v+.628,cast)
  for(const v of [back,front-.626])s.block(east-.626,east,-8.97,5.045,v,v+.626,white)
}

export function awning(t:Section,a:number,b:number,v:number,d:number,h:number,fall:number){
  const p=t.at,g=t.g
  const f=v+d,y=h-fall
  g.quad(p(a,h,v),p(a,y,f),p(b,y,f),p(b,h,v),navy)
  g.quad(p(a,h-.082,v),p(b,h-.082,v),p(b,y-.082,f),p(a,y-.082,f),'#243c58')
  t.face(a,b,y-.286,y,f,navy)
  for(const x of [a,b]){
    const l=p(x,h,v),q=p(x,y,f),j=p(x,y-.286,f),k=p(x,y-.286,v)
    if(x===a)g.quad(l,k,j,q,navy)
    else g.quad(l,q,j,k,navy)
  }
}

// The east wall has two ranks of square vents on each floor. Build the
// wall in strips so the recesses admit daylight all the way through.
function theatreSide(s:Section,near:boolean){
  const t=s.turn(0,0,-Math.PI/2),v=east,a=-front,b=-back
  const gaps=[[-14.24,-10.82],[-7.94,-4.53],[-1.59,1.74],[4.85,8.21],[12.92,23.91]]
  let x=a
  for(const [l,r] of [...gaps,[b,b]]){
    if(l>x)t.block(x,l,-5.991,-2.708,v-.291,v,l>=12.92?sand:white,SANDED)
    if(l<12.92){
      t.block(l,r,-5.82,-5.282,v-.237,v-.037,cast)
      t.block(l,r,-4.837,-4.766,v-.163,v-.097,bronze)
    }
    x=r
  }
  const vents=Array.from({length:15},(_,i)=>-20.97+i*3.122)
  const extra=[-19.41,-16.29,-3.80,-.68,11.81,14.93,18.05,21.17]
  const strip=(l:number,r:number,c:number,d:number,holes:number[]=[])=>{
    const tint=l>9?sand:white
    if(!near||!holes.length){
      t.block(l,r,c,d,v-.303,v,tint,SANDED)
      return
    }
    let left=l
    for(const u of holes)if(u>l+.21&&u<r-.21){
      t.block(left,u-.182,c,d,v-.303,v,tint,SANDED)
      left=u+.182
    }
    t.block(left,r,c,d,v-.303,v,tint,SANDED)
  }
  for(const [l,r] of [[a,10.45],[10.45,b]]){
    strip(l,r,-2.708,-1.502)
    strip(l,r,-1.502,-1.14,extra)
    strip(l,r,-1.14,-.249)
    strip(l,r,-.249,.113,vents)
    strip(l,r,.113,.593)
  }
  strip(a,b,.593,1.553)
  strip(a,b,1.553,1.915,extra)
  strip(a,b,1.915,2.896)
  strip(a,b,2.896,3.258,vents)
  strip(a,b,3.258,5.078)
  awning(t,12.51,24.39,east,2.206,-1.38,1.151)
  if(near){
    for(const u of [-21.78,-14.66,-2.19,10.45,16.61,23.11])t.face(u-.013,u+.013,-2.708,5.06,v+.008,'#b7b1a6')
    t.face(a,b,.573,.602,v+.008,'#b7b1a6')
    for(let j=0;j<4;j++){
      const u=-22.226+j*.203
      t.pipe([u,-5.62,v+.102],[u,4.83,v+.102],.063,rail)
      t.pipe([u,4.83,v+.102],[u,5.283,v-.048],.063,rail)
      t.pipe([u,5.283,v-.048],[u,5.596,v-.551],.063,rail)
    }
    for(const h of [-4.018,1.578,4.286])t.box(-21.93,h,v+.136,.858,.061,.104,bronze)
  }
  for(const [l,r] of [[38.97,43.8],[44.36,49.25]]){
    s.block(l,r,-5.889,-2.408,south-.36,south-.023,white,FORMED)
    awning(s,l,r,south,1.326,-3.242,.521)
  }
  s.block(innerEast,east-.312,-5.86,-2.359,front-.34,front-.014,white)
  awning(s,innerEast+.094,east-.326,front,1.318,-3.216,.53)
}
export function scpsFacade(s:Section,near:boolean){
  frontAndBack(s,near)
  theatreSide(s,near)
}
