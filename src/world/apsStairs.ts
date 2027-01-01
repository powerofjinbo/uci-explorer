import type { Section } from './construction'
import { ALUMINUM,CONCRETE } from './mesh'
import { cast,galvanized,shadow } from './apsFrame'
import { floorY,levels,shortCount,shortStair,shortY,stairs,steps } from './apsPlan'

const rail='#95a3a9',flange='#6e7d85'

// Steel stringer in a flight section. The two side webs close the
// triangular gaps under the nosings and run into the landing channels.
function stringer(s:Section,v:number,l:number,h:number,t:number){
  const p=s.at,g=s.g
  const a=v-.046,b=v+.046,y=-.227,d=.186
  g.quad(p(0,h+y,a),p(0,h+d,a),p(l,t+d,a),p(l,t+y,a),galvanized,ALUMINUM)
  g.quad(p(l,t+y,b),p(l,t+d,b),p(0,h+d,b),p(0,h+y,b),galvanized,ALUMINUM)
  g.quad(p(0,h+d,a),p(0,h+d,b),p(l,t+d,b),p(l,t+d,a),rail,ALUMINUM)
  g.quad(p(0,h+y,a),p(l,t+y,a),p(l,t+y,b),p(0,h+y,b),flange,ALUMINUM)
}

function balustrade(s:Section,v:number,l:number,h:number,t:number,detail:boolean){
  const cap=h===t?1.073:1.119
  s.pipe([0,h+cap,v],[l,t+cap,v],.041,rail,4)
  if(detail){
    s.pipe([0,h+.153,v],[l,t+.153,v],.028,galvanized,4)
    const count=Math.round(l/(h===t?.146:.192)),p=s.at
    for(let j=1;j<count;j++){
      const x=l*j/count,y=h+(t-h)*j/count
      const a=p(x-.011,y+.148,v),b=p(x-.011,y+cap,v),c=p(x+.011,y+cap,v),d=p(x+.011,y+.148,v)
      s.g.quad(a,b,c,d,rail,ALUMINUM)
      s.g.quad(d,c,b,a,rail,ALUMINUM)
    }
  }
  const posts=detail?Math.ceil(l/1.54):1
  for(let j=0;j<=posts;j++){
    const x=j===0?.032:j===posts?l-.032:l*j/posts,y=h+(t-h)*x/l
    s.pipe([x,y-.022,v],[x,y+cap,v],.047,galvanized,4)
  }
}

function flight(s:Section,l:number,w:number,h:number,t:number,n:number,detail:boolean){
  const p=s.at,g=s.g,a=-w/2,b=w/2
  const run=l/n,rise=(t-h)/n
  if(detail){
    for(let j=0;j<n;j++){
      const x=j*run,y=h+j*rise
      s.lid(x,x+run,a,b,y+rise,cast,CONCRETE)
      g.quad(p(x,y,a),p(x,y,b),p(x,y+rise,b),p(x,y+rise,a),shadow)
    }
  }else g.quad(p(0,h,a),p(0,h,b),p(l,t,b),p(l,t,a),cast)
  g.quad(p(0,h-.154,a),p(l,t-.154,a),p(l,t-.154,b),p(0,h-.154,b),shadow)
  for(const v of [a+.032,b-.032]){
    stringer(s,v,l,h,t)
    balustrade(s,v,l,h,t,detail)
    if(detail)s.pipe([0,h+.86,v*.904],[l,t+.86,v*.904],.029,rail,4)
  }
}

// The outer landing is carried by projecting channels under a transverse
// steel grid. The north stair also has a full landing beyond the facade.
function landing(s:Section,x:number,end:number,a:number,b:number,y:number,detail:boolean,half:boolean){
  const l=Math.min(x,end),r=Math.max(x,end)
  const t=half?.19:.24
  s.block(l,r,y-t,y,a,b,galvanized,ALUMINUM)
  s.lid(l+.06,r-.06,a+.06,b-.06,y+.005,cast,CONCRETE)
  for(const v of [a+.117,b-.117,(a+b)/2]){
    s.block(l-.018,r+.018,y-t-.229,y-t,v-.062,v+.062,shadow,ALUMINUM)
    if(detail)s.block(l-.036,r+.036,y-t-.254,y-t-.229,v-.12,v+.12,galvanized,ALUMINUM)
  }
  if(detail)for(let i=1;i<4;i++)s.box(l+(r-l)*i/4,y-t-.056,(a+b)/2,.104,.13,b-a-.13,flange)
  balustrade(s.turn(l,0),a+.048,r-l,y,y,detail)
  if(half)balustrade(s.turn(l,0),b-.048,r-l,y,y,detail)
  balustrade(s.turn(end-.055*Math.sign(end-x),a,Math.PI/2),0,b-a,y,y,detail)
}

export function parkingStairs(s:Section,detail:boolean){
  for(const stair of stairs){
    const {x,dir,turn,edge,back,front,entry}=stair
    const m=(back+front)/2,w=(front-back)/2,l=Math.abs(turn-x)
    const at=(out:boolean)=>s.turn(out?x:turn,m+dir*w*.5*(out?1:-1),out===(dir>0)?0:Math.PI)
    for(let i=0;i<levels.length;i++){
      const h=floorY(i,stair)
      if(dir>0)landing(s,x,entry,back,front,h,detail,false)
      else {
        // Exposed slab returns close the notch around the two flights.
        s.block(x,x+.142,h-.418,h-.021,back,front,cast)
        s.block(-49.93,x,h-.351,h-.035,back-.24,back,cast)
        s.block(-49.93,x,h-.351,h-.035,front,front+.24,cast)
        if(i===6)s.block(-49.93,x,h-.036,h+1.058,back-.224,back,cast)
      }
      if(i===0||i===6){
        const v=i===0&&dir>0||i===6&&dir<0?back:m
        balustrade(s.turn(x,v,Math.PI/2),0,w,h,h,detail)
      }
      if(i===6)break
      const t=floorY(i+1,stair),mid=(h+t)/2
      landing(s,turn,edge,back,front,mid,detail,true)
      if(dir<0)s.block(turn-.146,turn+.146,mid-.471,mid-.19,back-1.088,front+.411,galvanized,ALUMINUM)
      flight(at(true),l,w-.041,h,mid,steps(i),detail)
      flight(at(false),l,w-.041,mid,t,steps(i),detail)
    }
  }
  const [l,r,a,b]=shortStair
  flight(s.turn((l+r)/2,a,Math.PI/2),b-a,r-l,shortY(a),shortY(b),shortCount,detail)
}
