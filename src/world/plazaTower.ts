import type {Section} from './construction'
import {ALUMINUM,GLASS,LIGHT} from './mesh'
import {shaftRadius as r,stairRadius as a,turn,white,whiteSteel,sill,putty,coal} from './plazaPlan'
import {exitAxis,fireWall,middle,nose,postCorner,stairHeight,type Quarter,type Tower} from './plazaStairPlan'
import {slope} from './plazaRails'
import {penthouse} from './plazaStairs'

const span=a-r,flange=-a+.062

// Open channels and square steel pickets. Both ends of each picket are
// welded inside the rails, so only the four sides need triangles.
function guard(s:Section,start:number,end:number,low:number,high:number,v:number,detail:boolean,skipStart=false,skipEnd=false){
  const length=Math.abs(end-start)
  if(start>end){[start,end]=[end,start];[low,high]=[high,low];[skipStart,skipEnd]=[skipEnd,skipStart]}
  slope(s,start,end,low+1.039,high+1.039,v,.094,.079,white)
  if(!detail)return
  slope(s,start,end,low+.149,high+.149,v,.054,.059,whiteSteel)
  const count=Math.ceil(length/.126)
  const {at,g}=s
  for(let i=skipStart?1:0;i<=count-(skipEnd?1:0);i++){
    const x=start+length*i/count,y=low+(high-low)*i/count
    const post=i===0||i===count,w=post?.025:.0115
    const p=at(x-w,y+(post?-.045:.126),v-w),b=at(x+w,p[1],v-w)
    const c=at(x+w,p[1],v+w),d=at(x-w,p[1],v+w)
    for(const [u,k] of [[p,b],[b,c],[c,d],[d,p]])
      g.quad(u,[u[0],y+.987,u[2]],[k[0],y+.987,k[2]],k,whiteSteel,ALUMINUM)
  }
}

function landing(s:Section,q:Quarter,detail:boolean){
  const {dir,y,inner,bridge,last}=q
  const outer=bridge?postCorner:a
  const x=-dir*middle,z=-(outer+inner)/2
  s.box(x,y-.106,z,span,.212,outer-inner,whiteSteel,ALUMINUM)
  // The metal window bay fills the corner at the fire escape. Stop the
  // outer stringer at the bay and continue only the exit strip past it.
  if(bridge)s.box(-dir*exitAxis,y-.106,-(a+outer)/2,outer-r,.212,a-outer,whiteSteel,ALUMINUM)
  else guard(s,dir*flange,-dir*r,y,y,flange,detail,true)
  const side=s.turn(-dir*(a-.062),0,turn)
  guard(side,bridge?-outer:flange,-inner,y,y,0,detail)
  if(last)guard(s.turn(-dir*r,0,turn),-a,-inner,y,y,0,detail)
  if(!detail)return
  if(!bridge)s.box(x,y-.196,flange,span,.195,.139,white,ALUMINUM)
  s.box(-dir*(a-.062),y-.197,z,.139,.194,outer-inner,white,ALUMINUM)
  s.box(x,y-.248,-inner-.086,span,.157,.106,sill,ALUMINUM)
  s.box(x,y-.24,z,.102,.138,outer-inner-.118,whiteSteel,ALUMINUM)
  s.pipe([-dir*(r+.094),y-.227,-inner-.076],[-dir*(a-.071),y-.231,-outer+.074],.049,whiteSteel,5)
}

function flight(s:Section,q:Quarter,detail:boolean){
  const {y,h,dir}=q
  const i=dir>0?q.start:-q.end,j=dir>0?q.end:-q.start
  const left=dir>0?y:h,right=dir>0?h:y
  const rise=(q.h-q.y)/q.n
  slope(s,i,j,left+.126,right+.126,flange,.119,.366,white)
  slope(s,i,j,left+.07,right+.07,-r-.047,.093,.287,sill)
  // The landing posts already support both ends of the inclined rail.
  guard(s,i,j,left,right,flange,detail,!q.first||dir<0,!q.first||dir>0)
  if(!detail){
    slope(s,i,j,left+.085,right+.085,-middle,span-.077,.168,putty)
    return
  }
  for(let k=0;k<q.n;k++){
    const u=dir*nose(q,k),v=dir*nose(q,k+1),top=stairHeight(q,k+1)
    const x=Math.min(u,v),b=Math.max(u,v)
    // A folded riser closes the stair. The underside follows each step
    // between the inclined channels, visible from the fountain walk.
    s.block(x,b,top-rise-.035,top,-a+.101,-r+.004,sill,ALUMINUM)
    s.lid(Math.min(u,u+.039*dir),Math.max(u,u+.039*dir),-a+.145,-r-.129,top+.002,coal)
  }
  slope(s,i,j,left+.865,right+.865,-r-.101,.059,.047,whiteSteel)
  for(const x of [i+.086,j-.086])
    s.box(x,left+.824+(right-left)*(x-i)/(j-i),-r-.061,.04,.079,.124,putty,ALUMINUM)
}

// The next room is set behind a short transverse bridge. The adjacent
// glazed corner occupies the rest of the landing width. There is no
// transverse deck at the intermediate turn just above the ground.
function fireDoor(s:Section,q:Quarter,detail:boolean){
  const {dir,y,roof}=q
  const width=postCorner-r,x=-dir*exitAxis,z=-(a+fireWall)/2
  s.box(x,y-.112,z,width,.224,fireWall-a,sill,ALUMINUM)
  guard(s.turn(-dir*(r+.053),0,turn),-fireWall,-a,y,y,0,detail)
  if(roof){
    guard(s.turn(-dir*(postCorner-.048),0,turn),-fireWall,-a,y,y,0,detail)
    guard(s,-dir*postCorner,-dir*r,y,y,-fireWall+.067,detail)
    return
  }
  const t=s.turn(x,-fireWall+.077),l=width/2
  t.block(-l,l,y,y+2.858,-.08,.01,putty,ALUMINUM)
  t.face(.034-l,l-.034,y+.041,y+2.133,.02,'#e2ded1')
  t.face(.062-l,l-.062,y+2.235,y+2.694,.029,'#455a60',GLASS)
  t.face(-.31,.31,y+.538,y+1.982,.03,'#293b45',GLASS)
  if(!detail)return
  for(const h of [2.16,2.727])t.box(0,y+h,.042,width,.067,.062,sill,ALUMINUM)
  t.box(.396,y+1.049,.048,.068,.254,.026,coal,ALUMINUM)
  t.box(.396,y+1.015,.077,.035,.031,.059,sill,ALUMINUM)
  t.box(.344,y+1.015,.114,.124,.023,.027,sill,ALUMINUM)
  t.box(0,y+2.919,.124,width+.013,.094,.402,sill,ALUMINUM)
  t.box(dir*(l+.186),y+1.473,-.057,.219,.321,.047,'#273b55')
  t.post(0,y+2.811,.196,.149,.062,coal,10)
  t.post(0,y+2.801,.196,.118,.011,'#feebc6',10,.118,LIGHT)
}

export function plazaTower(s:Section,tower:Tower,detail:boolean){
  const {cfg,turns,entry}=tower
  const t=s.turn(cfg.x,cfg.z)
  penthouse(t.turn(0,0,cfg.theta),entry-1.576,turns[turns.length-1].y,detail)
  for(const q of turns){
    const face=t.turn(0,0,q.angle)
    if(!q.first)landing(face,q,detail)
    if(q.bridge)fireDoor(face,q,detail)
    if(!q.last)flight(face,q,detail)
  }
}
