import {ShapeUtils,Vector2} from 'three'
import type {Section} from './construction'
import {ALUMINUM,BUFF_BLOCK,GLASS,SANDED,shade,type Batch,type Tint} from './mesh'
import {instructionalGrid,outlineAt} from './surveySites'
import {axes,arc,corners,coping,deck,east,eastLoggia,eastTurn,floors,gallery,narrow,
  parkArc,parkPortal,plazaArc,rows,west,westLoggia,westTurn,wide,wing,type P} from './instructionalPlan'
import {Wall,buff,clay,frame,groove,lights,mitre,opening,pane,site,taupe,type Hole,type Light} from './instructionalWall'

export const foot=4.12
const crown=coping-.19

// The eight walls of the four-storey block, in one mitred ring.
export function upperWalls(g:Batch,detail:boolean){
  const s=site(g)
  const eastOuter=Wall.flat(s,corners.plazaEast,corners.eastEnd[0],detail)
  const eastEnd=Wall.flat(s,corners.eastEnd[0],corners.eastEnd[1],detail)
  const eastInner=Wall.flat(s,corners.eastEnd[1],corners.parkEast,detail)
  const park=Wall.bow(s,arc.park,parkArc[1],parkArc[0],detail)
  const westInner=Wall.flat(s,corners.parkWest,corners.westEnd[1],detail)
  const westEnd=Wall.flat(s,corners.westEnd[1],corners.westEnd[0],detail)
  const westOuter=Wall.flat(s,corners.westEnd[0],corners.plazaWest,detail)
  const plaza=Wall.bow(s,arc.plaza,plazaArc[0],plazaArc[1],detail)
  mitre([eastOuter,eastEnd,eastInner,park,westInner,westEnd,westOuter,plaza],true)
  return {eastOuter,eastEnd,eastInner,park,westInner,westEnd,westOuter,plaza}
}
export type Upper=ReturnType<typeof upperWalls>
export const ringOf=(w:Upper)=>[w.eastOuter,w.eastEnd,w.eastInner,w.park,w.westInner,w.westEnd,w.westOuter,w.plaza]

// Downward triangles beneath a slab. Batch.cap supplies the upper side.
export function soffit(g:Batch,ring:P[],y:number,c:Tint,m=0,holes:P[][]=[]){
  const flat=(r:P[])=>{
    const q=outlineAt(instructionalGrid,r)
    return r.map((_,i)=>new Vector2(q[2*i],q[2*i+1]))
  }
  const outer=flat(ring),inner=holes.map(flat),p=[...outer,...inner.flat()]
  for(const [a,b,d] of ShapeUtils.triangulateShape(outer,inner))
    g.tri([p[a].x,y,p[a].y],[p[b].x,y,p[b].y],[p[d].x,y,p[d].y],c,m)
}
export const floor=(g:Batch,ring:P[],y:number,c:Tint,m=0,holes:P[][]=[])=>
  g.cap(outlineAt(instructionalGrid,ring),holes.map(h=>outlineAt(instructionalGrid,h)),y,c,m)

// Joints and belts above the base. Each is interrupted by the windows.
export function belts(w:Wall,holes:Hole[],a=0,b=w.length,top=crown){
  if(top>11.8)w.course(11.63,11.76,.06,taupe,holes,SANDED,a,b)
  w.course(11.2,11.42,.022,taupe,holes,SANDED,a,b)
  if(top>14.7)w.course(14.56,14.78,.022,taupe,holes,SANDED,a,b)
  if(!w.detail)return
  for(const y of [4.65,5.87,7.09,8.31,9.53,10.7,14.4])if(y<top)w.line(y,.034,groove,holes,.004,a,b)
}

function elevation(w:Wall,set:{second:Light[],third:Light[],top:Light[],narrow:Light[]},more:Hole[]=[]){
  const all=[...set.second,...set.third,...set.top,...set.narrow],holes=[...all.map(opening),...more]
  w.masonry(0,w.length,foot,crown,holes,buff)
  belts(w,holes)
  for(const l of all)w.window(l,buff,0,l.head<11)
  // Orange brick ribs stand between the narrow top-floor lights.
  const us=set.narrow.map(l=>l.u).sort((a,b)=>a-b)
  for(let i=1;i<us.length;i++){
    const d=us[i]-us[i-1]
    if(d>2)continue
    const s=w.turn((us[i]+us[i-1])/2)
    if(w.detail)s.box(0,12.81,.02,.36,2.1,.07,clay,BUFF_BLOCK)
    else s.face(-.18,.18,11.76,13.86,.01,clay,BUFF_BLOCK)
  }
}

const flatSet=(w:Wall,turn:number,v:number,a:{wide:number[],top:number[],narrow:number[]})=>{
  const at=(q:number[])=>q.map(s=>w.on(wing(turn,s,v)))
  return {second:lights(at(a.wide),wide,rows.second),third:lights(at(a.wide),wide,rows.third),
    top:lights(at(a.top),wide,rows.fourth),narrow:lights(at(a.narrow),narrow,rows.fourth)}
}

// A framed exterior door in blue-green steel with one tall vision light.
export function door(w:Wall|Section,u:number,y:number,width:number,h=2.13,v=0,detail=true,c:Tint='#3f6470'){
  const s=w instanceof Wall?w.turn(u):w.turn(u,0),d=width/2
  s.face(-d,d,y,y+h,v+.03,c,ALUMINUM)
  if(!detail)return
  for(const k of [-1,1])s.box(k*(d+.03),y+h/2,v+.045,.07,h+.07,.11,frame,ALUMINUM)
  s.box(0,y+h+.035,v+.045,width+.13,.07,.11,frame,ALUMINUM)
  const n=width>1.5?2:1,leaf=width/n
  for(let i=0;i<n;i++){
    const x=-d+leaf*(i+.5),side=n===2?(i?-1:1):1
    s.face(x-leaf*.3,x+leaf*.3,y+.95,y+h-.16,v+.034,pane,GLASS)
    s.box(x,y+.12,v+.036,leaf*.86,.2,.012,'#9aa3a2',ALUMINUM)
    s.box(x+side*leaf*.38,y+1,v+.075,.035,.32,.05,'#c1c4c1',ALUMINUM)
    if(i)s.box(-d+leaf*i,y+h/2,v+.036,.014,h,.012,shade(c,.5))
  }
  s.box(0,y+.01,v+.08,width,.02,.2,'#a6a79f',ALUMINUM)
}

export function upper(walls:Upper,detail:boolean){
  const {eastOuter,eastEnd,eastInner,park,westInner,westEnd,westOuter,plaza}=walls
  elevation(eastOuter,flatSet(eastOuter,eastTurn,east.outer,axes.eastOuter))
  elevation(eastInner,flatSet(eastInner,eastTurn,east.inner,axes.eastInner))
  elevation(westOuter,flatSet(westOuter,westTurn,west.outer,axes.westOuter))
  elevation(westInner,flatSet(westInner,westTurn,west.inner,axes.westInner))

  // The park arc. Two second-floor bays give way to the head of the portal.
  const at=(q:number[])=>q.map(t=>park.bearing(t)),{from,to,head}=parkPortal
  const mouth:Hole={a:park.bearing(to),b:park.bearing(from),y:foot-1,top:head}
  elevation(park,{second:lights(at(axes.park.wide.filter(t=>t<from-1||t>to+1)),wide,rows.second),
    third:lights(at(axes.park.wide),wide,rows.third),top:[],
    narrow:lights(at(axes.park.narrow),narrow,rows.fourth)},[mouth])

  // The gable walls run on behind the open loggias at both ends.
  for(const [w,turn,s,q,doorAt] of [[eastEnd,eastTurn,east.end,eastLoggia,17.1],[westEnd,westTurn,west.end,westLoggia,23.1]] as const){
    w.masonry(0,w.length,3.2,crown,[],buff)
    belts(w,[],w.on(wing(turn,s,q)),w.length)
    w.course(14.94,15.02,.02,taupe,[],SANDED)
    if(detail)for(const y of floors)door(w,w.on(wing(turn,s,doorAt)),y===floors[2]?11.43:y+.01,1.02,2.13,0,true)
    else door(w,w.on(wing(turn,s,doorAt)),11.43,1.02,2.13,0,false)
  }

  // Three open galleries face the plaza between two solid ends.
  const l=plaza.bearing(gallery.from),r=plaza.bearing(gallery.to)
  const cut:Hole={a:l,b:r,y:foot-1,top:gallery.head}
  const slots=[-58.9,-56.6].map(t=>({u:plaza.bearing(t),w:.6,...rows.fourth}))
  const small:Light={u:plaza.bearing(-58.9),w:.6,...rows.third}
  const holes=[cut,...[...slots,small].map(opening)]
  plaza.masonry(0,plaza.length,foot,crown,holes,buff)
  belts(plaza,holes)
  for(const q of [...slots,small])plaza.window(q,buff,0,q===small)
  plaza.shelf(l,r,-.5,0,gallery.head,shade(taupe,.8),SANDED,false)
  plaza.sheet(l,r,gallery.head,14.6,-.5,buff,BUFF_BLOCK,true)
  for(const [u,right] of [[l,true],[r,false]] as const)plaza.cheek(u,foot-.7,gallery.head,-3.1,0,buff,BUFF_BLOCK,right)

  for(const w of ringOf(walls))w.coping(coping-.19,coping,deck-.12,deck+.07)
}
