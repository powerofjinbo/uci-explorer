import {ALUMINUM,BOND,TIED_PANEL} from './mesh'
import type {Section} from './construction'
import type {Inscriptions} from './craft'
import {group,pane,plate,pilaster,level,type Opening} from './behaviorWindows'
import {west,east,nw,sw,ne,se,meet,corner,glassStart,post,piers,westHigh,eastHigh,diningEnd,diningX,eastSteps,westSteps,
  bridge,head,shoulder,slab,sills,white,gold,clay,pearl,honey,reveal,moduleWidth} from './behaviorPlan'

const upper=[0,1,2,3]
function coursing(s:Section,a:number,b:number,k:number){
  const y=k===3?26.883:sills[k]-.869
  s.face(a,b,y-.012,y+.019,.004,reveal)
  s.box((a+b)*.5,y-.019,.014,b-a,.014,.036,k===3?white:gold,ALUMINUM)
}
// In the eastern bar, a pier on alternate ground-floor axes runs up
// through all the spandrels. The silver strips stop at the clerestory.
function eastBar(s:Section,south:boolean,text?:Inscriptions){
  const sign=south?1:-1
  const start=south?glassStart:meet
  const t=s.turn(0,south?se:ne,south?0:Math.PI)
  const axes=[piers[0]-moduleWidth,...piers.filter((_,i)=>i%2===0)]
  for(const k of upper){
    const top=k===3
    const holes:Opening[]=[]
    const to=top?eastHigh:east
    if(south){
      if(k>=1){
        const u=Math.min(glassStart,post-.679)
        const window=top?[pane(-2.863,2.593,2),pane(1.934,4.305,3)]:[
          pane(-2.847,2.103),pane(-.007,2.045),pane(3.112,2.237)]
        level(t,corner,u,k,window,!!text,pearl,64,k===1?bridge:undefined)
      }
    }else{
      holes.push(...(top?[pane(-1.058,8.357,5)]:group(meet,axes[0],true)))
    }
    for(let i=0;i<axes.length-1;i++){
      const a=axes[i],b=axes[i+1]
      if(south&&i===0){
        holes.push(...(top?[pane(8.87,6.067,4)]:[pane(8.256,2.851,2),pane(11.301,1.839)]))
      }else if(top)holes.push(pane((a+b)/2,7.616,4))
      else holes.push(...group(a,b,true))
    }
    if(!top)holes.push(pane(42.081,1.738))
    const row=south?holes:holes.reverse().map(q=>({...q,a:-q.b,b:-q.a}))
    const a=south?start:-to,b=south?to:-start
    level(t,a,b,k,row,!!text,k===3?gold:k===0?clay:honey,south?18:57)
    if(text){
      coursing(t,a,b,k)
      if(south&&k===1){
        text.put(t.at(8.256,15.249,.041),t.grid.angle,'SOCIAL  AND  BEHAVIORAL',2.733,.211,'#35281e')
        text.put(t.at(8.256,14.986,.041),t.grid.angle,'SCIENCES  GATEWAY',2.253,.215,'#35281e')
      }
    }
  }
  for(const x of south?[post,...axes.slice(1)]:axes){
    const u=sign*x
    pilaster(t,u,!!text,!south||x!==post,x!==post)
  }
}
function westBar(s:Section,south:boolean,detail:boolean){
  const t=s.turn(0,south?sw:nw,south?0:Math.PI)
  const end=south?corner:meet
  const axes=[-42.174,-33.03,-23.886,-14.742]
  for(const k of upper){
    const a=k===3?westHigh:west
    const windows:Opening[]=[]
    if(k!==3)windows.push(pane(-44.026,2.068))
    for(const [i,x] of axes.entries()){
      const b=i===axes.length-1?end:axes[i+1]
      if(k===3)windows.push(pane((x+b)*.5,b-x-1.563,4))
      else windows.push(...group(x,b,true))
    }
    const A=south?a:-end,B=south?end:-a
    level(t,A,B,k,south?windows:windows.reverse().map(q=>({...q,a:-q.b,b:-q.a})),detail,
      k===0?clay:gold,south?13:47)
    if(detail)coursing(t,A,B,k)
  }
  for(const x of axes)pilaster(t,south?x:-x,detail,false)
}
// The ground-level shade and the setback terrace have the same curved
// edge as the window wall. Split only on the jambs, so a glass opening
// always remains plane and its head, reveal and sill stay square.
function diningFront(s:Section,detail:boolean){
  const panes=[pane(-6.462,2.512,2),pane(-3.359,1.551),pane(-.607,1.539),
    pane(2.201,1.548),pane(4.864,1.614)]
  const {at,g}=s
  function bay(a:number,b:number,n:number,id:number){
    const x=diningX(-a),end=diningX(-b)
    const l=Math.hypot(b-a,end-x)
    const t=s.turn(x,-a,Math.atan2(a-b,end-x))
    const holes=n?[{a:0,b:l,n}]:[]
    for(const k of [0,1,2]){
      level(t,0,l,k,holes,detail,honey,65+id,undefined,.358)
      if(detail)coursing(t,0,l,k)
    }
    plate(t,0,l,sills[2]+2.087,shoulder,honey,2)
    t.box(l/2,shoulder+.005,-.121,l+.021,.065,.289,white,ALUMINUM)
    t.face(0,l,slab[3]+.064,shoulder,-.19,clay,TIED_PANEL)
    if(end-east<.0001)return
    const p=at(east,head,-a),q=at(east,head,-b),r=at(end,head,-b)
    if(x-east<.0001)g.tri(p,q,r,honey)
    else g.quad(p,q,r,at(x,head,-a),honey)
    const y=23.233
    if(x-east<.0001)g.tri(at(east,y,-a),at(end,y,-b),at(east,y,-b),'#b9b6ae')
    else g.quad(at(east,y,-a),at(x,y,-a),at(end,y,-b),at(east,y,-b),'#b9b6ae')
  }
  let a=-se
  for(const [i,p] of panes.entries()){
    bay(a,p.a,0,i)
    bay(p.a,p.b,p.n,i)
    a=p.b
  }
  bay(a,-diningEnd,0,panes.length)
}
function ends(s:Section,e:boolean,detail:boolean){
  const x=e?east:west
  const hi=e?eastHigh:westHigh
  const angle=e?-Math.PI/2:Math.PI/2
  const u=e?-se:nw,v=e?-ne:sw
  const t=s.turn(x,0,angle)
  if(e)diningFront(s,detail)
  const from=e?-diningEnd:u
  const openings=e?[pane(10.717,1.675)]:[pane(-5.266,2.574,2),pane(-2.264,1.286),
    pane(9.955,1.651),pane(12.645,1.533)]
  for(const k of [0,1,2]){
    level(t,from,v,k,openings,detail,honey,e?70:77)
    if(detail)coursing(t,from,v,k)
  }
  // Stop the parapet, its inner face and coping at both thresholds.
  const stair=e?eastSteps:westSteps
  const exit=(e?-1:1)*stair.front-(stair.landing+stair.end)*.5
  const left=exit-stair.half,right=exit+stair.half
  plate(t,left,right,sills[2]+2.087,slab[3],honey,2)
  for(const [start,end] of [[from,left],[right,v]]){
    plate(t,start,end,sills[2]+2.087,shoulder,honey,2)
    t.box(.5*(start+end),shoulder+.005,-.121,end-start+.021,.065,.289,white,ALUMINUM)
    t.face(start,end,slab[3]+.064,shoulder,-.19,clay,TIED_PANEL,Math.max(1,Math.round((end-start)/1.5)))
  }
  const pent=s.turn(hi,0,angle)
  const windows=e?[pane(-5.013,4.784,3),pane(1.815,6.155,4),pane(10.138,3.041,2)]:
    [pane(-4.846,4.842,3),pane(2.258,5.721,4),pane(10.293,5.906,4)]
  level(pent,u,v,3,windows,detail,pearl,e?54:53,23.177)
  for(const j of [u+.642,v-.642])pent.box(j,25.345,.023,1.279,3.297,.109,gold,BOND)
  const o=e?[-v,-u]:[u,v]
  // Turn the end parapet onto the long faces, below the set-back storey.
  for(const sign of [-1,1]){
    const f=s.turn(0,o[sign===1?1:0],sign===1?0:Math.PI)
    const a=sign*hi,b=sign*x
    plate(f,Math.min(a,b),Math.max(a,b),sills[2]+2.087,shoulder,honey,2)
    f.box(.5*(a+b),shoulder+.009,-.108,Math.abs(b-a),.05,.285,white,ALUMINUM)
  }
  const x0=Math.min(x,hi),x1=Math.max(x,hi)
  s.lid(x0,x1,o[0]+.073,o[1]-.073,23.233,'#b9b6ae')
}
export function elevations(s:Section,text?:Inscriptions){
  eastBar(s,true,text)
  eastBar(s,false,text)
  westBar(s,false,!!text)
  westBar(s,true,!!text)
  ends(s,true,!!text)
  ends(s,false,!!text)
  // End returns at the dogleg. Only the south wall continues down to
  // the pavement. The other starts above the covered north entrance.
  const w=s.turn(meet,0,Math.PI/2),e=s.turn(corner,0,-Math.PI/2)
  plate(w,ne,nw,head,27.173,clay,17)
  plate(e,-sw,-se,bridge,27.173,gold,13)
  for(const y of slab.slice(1)){
    e.box(-(sw+se)/2,y-.168,.032,sw-se,.189,.19,pearl,ALUMINUM)
  }
}

