import type {Section} from './construction'
import {ALUMINUM,PLINTH_BLOCK,SANDED} from './mesh'
import {bottom,entrance,lower,middle,parkviewDoors as doors,rear,upper,wings,type Wing} from './parkviewPlan'
import {brown,canopy,doorHole,lantern,paint,schoolDoor,schoolWindow,stone} from './parkviewOpenings'

const halfTurn=Math.PI,quarter=Math.PI/2
const strip='#c4afa0',course=.2032
type Hole={a:number,b:number,y:number,h:number}

// The two diagonal runs cross every seven courses. Their two-colour
// repeat measures 7 stretcher lengths horizontally and 14 courses high.
// Use the same 8 by 16 inch grid as PLINTH_BLOCK, including the alternating
// half block. The colour changes at the mortar, also beside the jambs.
function diamonds(t:Section,w:Wing,hole:Hole){
  const end=w.left-w.right,cap=w.cap-.05
  const yAt=(j:number)=>(j-.036)*course
  const first=Math.floor((w.sill-.64)/course)
  const origin=w===lower?68:64
  const fill=(a:number,b:number,y:number,h:number,accent=false)=>{
    if(b-a<.0001||h-y<.0001)return
    const p=t.at
    t.g.quad(p(b,y,0),p(b,h,0),p(a,h,0),p(a,y,0),accent?brown:stone,PLINTH_BLOCK,b-a,h-y,.985)
  }
  fill(0,end,bottom,yAt(first))
  for(let j=first;yAt(j)<cap;j++){
    const low=yAt(j),high=Math.min(cap,yAt(j+1))
    const cuts=[low,high]
    for(const h of [hole.y,hole.h])if(h>low&&h<high)cuts.push(h)
    cuts.sort((a,b)=>a-b)
    const row=(x0:number,x1:number,y:number,h:number)=>{
      let start=x0
      for(let k=j%2;k*course<end+course;k+=2){
        if((k+j-origin)%14!==0&&(k-j+origin)%14!==0)continue
        const a=Math.max(x0,(k-1)*course),b=Math.min(x1,(k+1)*course)
        if(b<=a)continue
        fill(start,a,y,h)
        fill(a,b,y,h,true)
        start=b
      }
      fill(start,x1,y,h)
    }
    for(let i=1;i<cuts.length;i++){
      const y=cuts[i-1],h=cuts[i]
      if(y>=hole.y&&h<=hole.h){
        row(0,hole.a,y,h)
        row(hole.b,end,y,h)
      }else row(0,end,y,h)
    }
  }
}

function screen(s:Section,w:Wing,detail:boolean){
  const t=s.turn(w.left,w.front,halfTurn),width=w.left-w.right
  const window={a:w.left-w.glass[1],b:w.left-w.glass[0],y:w.sill,h:w.head}
  diamonds(t,w,window)
  schoolWindow(t,window,w===lower?2:1,detail,stone,PLINTH_BLOCK)
  const d=w===lower?entrance.v:w.v
  s.turn(w.left,0,-quarter).face(-d,-w.front,bottom,w.cap-.044,0,stone,PLINTH_BLOCK)
  s.turn(w.right,0,quarter).face(w.front,w.v,bottom,w.cap-.044,0,stone,PLINTH_BLOCK)
  s.turn(0,w.v).face(w.right,w.a,bottom,w.cap-.044,0,stone,PLINTH_BLOCK)
  s.box((w.left+w.right)/2,w.cap-.022,(w.front+w.v)/2,width+.051,.055,w.v-w.front+.074,
    '#d2c2a8',SANDED)
  if(!detail)return
  t.box(width/2,w.cap-.081,.014,width+.01,.014,.038,'#806749',ALUMINUM)
  for(let i=1;i<width/2.45;i++)t.face(i*2.45-.006,i*2.45+.006,w.cap-.046,w.cap,.04,'#8a7f70')
}

// Thin pale control strips divide the red panels. Terminate them at
// every opening so a diagonal view still reads the depth of the reveal.
function panels(t:Section,l:number,r:number,y:number,top:number,posts:number[],detail:boolean,holes:Hole[]=[]){
  const skin=(a:number,b:number,lo:number,hi:number)=>{
    if(b-a<.001||hi-lo<.001)return
    t.face(a,b,lo,hi,0,paint,SANDED)
    if(!detail)return
    for(const x of posts)if(x>=a&&x<b)t.face(x-.009,x+.009,lo,hi,.006,strip,ALUMINUM)
    for(let h=14.062;h>lo+.02;h-=1.016)if(h<hi-.02)t.face(a,b,h-.008,h+.008,.004,strip,ALUMINUM)
  }
  let last=l
  for(const hole of holes){
    skin(last,hole.a,y,top)
    skin(hole.a,hole.b,y,hole.y)
    skin(hole.a,hole.b,hole.h,top)
    last=hole.b
  }
  skin(last,r,y,top)
}

function panelFronts(s:Section,detail:boolean){
  for(const w of wings){
    const t=s.turn(0,w.v,halfTurn),posts:number[]=[]
    for(let u=-w.b+1.51;u< -w.a;u+=2.4384)posts.push(u)
    panels(t,-w.left,-w.a,w.cap-.05,w.rim-.036,posts,detail)
    if(w===lower){
      const x=-entrance.b,soffit=8.898
      panels(t,-w.b,x,bottom,w.rim-.036,posts,detail)
      panels(t,x,-w.left,soffit,w.rim-.036,posts,detail)
      const back=s.turn(0,entrance.v,halfTurn),hole=doorHole(-doors[0].u,doors[0])
      panels(back,x,-w.left,bottom,soffit,[],detail,[hole])
      schoolDoor(back,hole,'main',detail)
      s.turn(entrance.b,0,quarter).face(w.v,entrance.v,bottom,soffit,0,paint,SANDED)
      canopy(s,entrance.a-.02,w.b+.06,w.front-.059,entrance.v+.007,9.034,detail)
      if(detail)lantern(t,-16.88,7.279)
    }else{
      const door=w===middle?doors[2]:doors[4]
      const hole=doorHole(-door.u,door)
      panels(t,-w.b,-w.left,bottom,w.rim-.036,[],detail,[hole])
      schoolDoor(t,hole,'single',detail)
    }
  }
}

function returns(s:Section,detail:boolean){
  const t=s.turn(lower.a,0,quarter),pair=doorHole(doors[1].v,doors[1])
  const side={a:-8.72,b:-7.505,y:5.949,h:8.093}
  panels(t,lower.v,middle.v,bottom,lower.rim-.036,[-12.33,-10.4,-8.72,-7.505],detail,[pair,side])
  schoolDoor(t,pair,'side',detail)
  schoolWindow(t,side,1,detail,paint,SANDED)
  const mid=s.turn(middle.a,0,quarter),single=doorHole(doors[3].v,doors[3])
  panels(mid,middle.v,upper.v,bottom,middle.rim-.036,[-4.045],detail,[single])
  schoolDoor(mid,single,'single',detail)

  // The third door is in the tan return by the narrow stair.
  const end=s.turn(upper.a,0,quarter),last=doorHole(doors[5].v,doors[5])
  const block=(a:number,b:number,y:number,h:number)=>end.face(a,b,y,h,0,stone,PLINTH_BLOCK)
  block(upper.v,last.a,bottom,upper.rim-.036)
  block(last.a,last.b,bottom,last.y)
  block(last.a,last.b,last.h,upper.rim-.036)
  block(last.b,rear,bottom,upper.rim-.036)
  schoolDoor(end,last,'single',detail,stone,PLINTH_BLOCK)
  if(!detail)return
  lantern(t,-12.551,8.431)
  lantern(t,-7.137,8.375)
  lantern(mid,-2.962,9.194)
  lantern(end,.025,10.026)
  end.box(1.978,10.211,.055,.181,.17,.105,'#932326',ALUMINUM)
  for(const [wall,x,y] of [[t,-9.721,7.315],[mid,-4.422,7.992],[end,-1.615,8.622]] as const){
    wall.box(x,y,.011,.202,.097,.018,'#c0afa0',ALUMINUM)
  }
}

export function parkviewFacade(s:Section,detail:boolean){
  for(const w of wings){
    screen(s,w,detail)
    const {a,b,v,d,y}=w.canopy
    canopy(s,a,b,v,d,y,detail)
  }
  panelFronts(s,detail)
  returns(s,detail)

  // The east flank falls from the red parapet to the block rear wall
  // at the same depth as the first return. No openings are resolved
  // behind the two large pine crowns or on the narrow uphill lane.
  const east=s.turn(lower.b,0,-quarter),back=s.turn(0,rear)
  panels(east,-middle.v,-lower.v,bottom,lower.rim-.036,[6.92,9.36,11.8],detail)
  east.face(-rear,-middle.v,bottom,lower.cap-.036,0,stone,PLINTH_BLOCK)
  back.face(upper.a,lower.a,bottom,upper.rim-.036,0,stone,PLINTH_BLOCK)
  back.face(lower.a,lower.b,bottom,lower.cap-.036,0,stone,PLINTH_BLOCK)
  if(detail)for(let u=upper.a+4.883;u<lower.b;u+=4.883)
    back.face(u-.01,u+.01,8.75,(u<lower.a?upper.rim:lower.cap)-.09,.004,'#806f55')
}
