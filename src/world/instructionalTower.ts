import {ALUMINUM,BUFF_BLOCK,CONCRETE,LIGHT,ROOF,SANDED,shade,type Batch} from './mesh'
import {arc,bearing,corners,east,eastLoggia,eastLoggiaPlan,eastTurn,floors,landings,loggiaFloor,loggiaRoof,
  park,plaza,polar,west,westLoggia,westLoggiaPlan,westTurn,wing,type P} from './instructionalPlan'
import {Wall,buff,concrete,groove,metal,mitre,railing,site,steel,taupe,type Hole} from './instructionalWall'
import {belts,floor,soffit} from './instructionalUpper'
import {banister,flight} from './instructionalGallery'

export const shell=.35,tall={y:4.2,top:10.08}
export const slab={under:14.55,seam:14.74,top:loggiaRoof}

// Both ends of the building are open stair towers with a colonnade on top.
interface Tower {
  turn:number
  end:1|-1
  gable:number
  // Sides of the tower across the wing. Half landings are on the first.
  sides:[number,number]
  walls:Wall[]
  holes:Hole[][]
  // Steel edges behind each wall's openings.
  levels:number[][]
  // Loggia columns and rails in wall coordinates.
  columns:[number,number][]
  rails:[number,number,number][]
  shafts:P[]
  ring:P[]
  under:number
}

export function towers(g:Batch,detail:boolean):Tower[]{
  const s=site(g),[ei,eo]=corners.eastTip,[wo,wi]=corners.westTip,deg=180/Math.PI
  const e=[Wall.flat(s,corners.eastEnd[0],eo,detail),Wall.bow(s,arc.eastTip,bearing(eo),bearing(ei),detail),
    Wall.flat(s,ei,wing(eastTurn,east.end,eastLoggia),detail)]
  const w=[Wall.flat(s,corners.westEnd[1],wi,detail),Wall.bow(s,arc.westTip,bearing(wi),bearing(wo),detail),
    Wall.flat(s,wo,wing(westTurn,west.end,westLoggia),detail)]
  mitre(e);mitre(w)
  const a=e[0].length,b=e[1].length,c=w[1].length,d=w[2].length
  return [{
    turn:eastTurn,end:1,gable:east.end,sides:[east.outer,eastLoggia],walls:e,ring:eastLoggiaPlan,under:3.32,
    holes:[[{a:.09,b:2.15,...tall}],[{a:2.35,b:5.5,...tall}],[]],levels:[landings,[],[]],
    columns:[[0,.27],[0,2.4],[0,a-.36],[1,.33+(b-.68)/3],[1,.33+(b-.68)*2/3],[1,b-.35]],
    rails:[[1,b*.36,b-.1],[2,.1,e[2].length-.05]],
    shafts:[wing(eastTurn,east.end+.42,20.72),polar(arc.eastTip-.35,bearing(eo)-2.75/arc.eastTip*deg)],
  },{
    turn:westTurn,end:-1,gable:west.end,sides:[west.inner,westLoggia],walls:w,ring:westLoggiaPlan,under:3.62,
    holes:[[],[{a:c-6.3,b:c-3.4,...tall}],[{a:d-2.1,b:d-.09,...tall}]],levels:[[],[],[floors[1]]],
    columns:[[2,d-.27],[2,d-2.4],[2,.36],[1,c-.33-(c-.68)/3],[1,c-.33-(c-.68)*2/3],[1,.35]],
    rails:[[2,.1,d-.05]],
    shafts:[polar(arc.westTip-.35,bearing(wo)+5.95/arc.westTip*deg)],
  }]
}

function shellOf(g:Batch,t:Tower,detail:boolean){
  const top=loggiaFloor
  for(const [i,w] of t.walls.entries()){
    const holes=t.holes[i]
    w.masonry(0,w.length,t.under,top-.04,holes,buff)
    belts(w,holes,0,w.length,top)
    w.bar(0,w.length,top-.26,top,-shell-.02,.05,taupe,SANDED,true)
    for(const h of holes)w.reveals(h,-shell,buff)
    w.masonry(0,w.length,t.under,top-.2,holes,buff,-shell,BUFF_BLOCK,true)
    // Concrete beam, sheet-metal edge and a slim shadow gap.
    w.bar(0,w.length,slab.under,slab.seam,-.62,.03,concrete,SANDED,true)
    w.bar(0,w.length,slab.seam,slab.top+.05,-.3,.11,metal,ALUMINUM,true)
    if(!detail)continue
    w.line(slab.seam-.03,.03,'#403a34',[],.034)
    for(const h of holes)for(const y of t.levels[i]){
      w.bar(h.a,h.b,y-.3,y,-shell-.12,-shell+.12,steel,ALUMINUM)
      railing(w,h.a+.06,h.b-.06,y,-shell+.06,1.07,6,steel)
    }
  }
  floor(g,t.ring,slab.top,'#75605a',ROOF)
  soffit(g,t.ring,slab.under+.02,shade(concrete,.86),SANDED)
  soffit(g,t.ring,t.under,shade(concrete,.84),SANDED)
  floor(g,t.ring,floors[0],concrete,CONCRETE)
}

function colonnade(g:Batch,t:Tower,detail:boolean){
  const s=site(g),n=detail?20:8,y=loggiaFloor,v=-.36
  // Round concrete columns with a cast joint and a flared head.
  for(const [i,u] of t.columns){
    const p=t.walls[i].turn(u)
    p.post(0,y-.01,v,.25,13.89-y,concrete,n,.25,SANDED)
    p.post(0,13.88,v,.25,.5,concrete,n,.36,SANDED)
    p.post(0,14.38,v,.37,slab.under-14.36,concrete,n,.37,SANDED)
    if(!detail)continue
    p.post(0,y+.08,v,.252,.022,groove,n,.252)
    p.post(0,13.865,v,.253,.018,shade(concrete,.62),n,.253)
  }
  for(const [u,v] of t.shafts)s.post(u,floors[0],v,.25,y-.3-floors[0],concrete,n,.25,SANDED)
  if(detail)for(const [i,a,b] of t.rails)railing(t.walls[i],a,b,y-.05,-.3,1.07,6)
}

// Dog-leg stairs climb through the tower. The half-landing and floor levels
// are measured through the openings; the width and going are inferred.
function stairs(g:Batch,t:Tower,detail:boolean){
  const s=site(g),[half,main]=t.sides,o=Math.sign(half-main),top=loggiaFloor-.05
  const q=(d:number,v:number)=>wing(t.turn,t.gable+t.end*d,v)
  const inside=half-o*1.9,flights=main+o*1.95,going=Math.abs(inside-flights)/11
  const deck=(d0:number,d1:number,v0:number,v1:number,h:number)=>{
    const ring=[q(d0,v0),q(d1,v0),q(d1,v1),q(d0,v1)]
    for(let k=0;k<4;k++){
      const w=Wall.flat(s,ring[k],ring[(k+1)%4],detail)
      w.sheet(0,w.length,h-.26,h,0,steel,ALUMINUM)
      w.sheet(0,w.length,h-.26,h,-.01,steel,ALUMINUM,true)
    }
    floor(g,ring,h,concrete,CONCRETE)
    soffit(g,ring,h-.26,shade(concrete,.8),SANDED)
  }
  const reach=2.3
  for(const h of landings)deck(.02,reach+.42,half-o*(shell+.02),inside,h)
  deck(.02,reach,main+o*(shell+.02),flights,floors[1])
  for(const [k,h] of [floors[0],landings[0],floors[1],landings[1]].entries()){
    const up=k%2===0,d=up?.72:2.04,from=q(d,up?flights:inside),to=q(d,up?inside:flights)
    const run=s.turn(from[0],from[1],Math.atan2(to[1]-from[1],to[0]-from[0])),rise=((k===3?top:h+1.83)-h)/11
    flight(run,h,11,going,rise,.6,'#9d9a92',detail,false)
    if(detail)for(const v of [-.56,.56])banister(run,h,11,going,rise,v,steel,3)
  }
  const well=[q(1.4,flights),q(2.68,flights),q(2.68,inside),q(1.4,inside)]
  floor(g,t.ring,top,concrete,CONCRETE,[well])
  soffit(g,t.ring,top-.28,shade(concrete,.8),SANDED,[well])
  for(let k=0;k<4;k++){
    const w=Wall.flat(s,well[k],well[(k+1)%4],detail)
    w.sheet(0,w.length,top-.28,top,0,concrete,SANDED)
    w.sheet(0,w.length,top-.28,top,0,concrete,SANDED,true)
    // The first edge is where the last flight arrives.
    if(detail&&k)railing(w,.05,w.length-.05,top,0,1.07,6)
  }
  if(!detail)return
  // Pendant cylinders under the loggia roof.
  for(const [d,v] of [[1.1,main+o*1.7],[1.1,half-o*2],[2.7,main+o*3.1],[2.7,half-o*3]]){
    const [x,z]=q(d,v)
    s.post(x,13.55,z,.125,.47,'#e4e1d3',16,.125,ALUMINUM)
    s.post(x,13.53,z,.11,.02,'#fff0cf',14,.11,LIGHT)
    s.post(x,14.02,z,.018,slab.under-14,'#8b8c86',6)
  }
}

// Six round columns carry the west tower over the open passage. Their
// positions come from the ground-floor map.
export const westFeet:[P,number][]=[
  [wing(westTurn,-35.4,26.55),plaza],[wing(westTurn,-37.13,26.55),plaza],[wing(westTurn,-39.29,26.55),plaza],
  [polar(73.3,-109.67),plaza],[polar(73.3,-107.87),park],[polar(73.3,-106.07),park],
]

export function loggias(g:Batch,detail:boolean){
  for(const t of towers(g,detail)){
    shellOf(g,t,detail)
    colonnade(g,t,detail)
    stairs(g,t,detail)
  }
  const s=site(g)
  for(const [[u,v],y] of westFeet)s.post(u,y-.2,v,.27,3.85-y,concrete,detail?18:8,.27,SANDED)
}
