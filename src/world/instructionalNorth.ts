import {ALUMINUM,BUFF_BLOCK,CONCRETE,LIGHT,PLINTH_BLOCK,ROOF,SANDED,type Batch} from './mesh'
import {arc,bay,bearing,north,northCoping,northPier,northPlan,northRoof,park,parkStair,plaza,portal,rows,
  westTurn,wing,type P} from './instructionalPlan'
import {Wall,block,buff,cast,clay,frame,groove,lights,mitre,opening,pale,site,steel,stripes,type Light} from './instructionalWall'
import {banister,flight} from './instructionalGallery'
import {sconce} from './instructionalBase'
import {floor} from './instructionalUpper'
import {smallCaps} from './instructionalLetters'

const w=(s:number,v:number)=>wing(westTurn,s,v)

// The pavilion at the foot of the garden is part of 610: the campus floor
// plan places it on the same grid, and its north arc shares the one centre.
export function northPavilion(g:Batch,detail:boolean){
  const s=site(g),[so,...rest]=northPlan,si=rest[rest.length-1],no=rest[0],ni=rest[rest.length-2]
  const street=Wall.flat(s,no,so,detail),gable=Wall.flat(s,so,si,detail),inner=Wall.flat(s,si,ni,detail)
  const round=Wall.bow(s,arc.north,bearing(ni),bearing(no),detail)
  mitre([street,gable,inner,round],true)
  const north6=Array.from({length:6},(_,k)=>round.bearing(-105.66-1.85*k))
  const streets:Light[]=lights(Array.from({length:6},(_,k)=>street.on(w(-44.975-bay*k,north.outer))),1.5,rows.street)
  const rounds=[...lights(north6,1.14,rows.ground),...lights(north6,1.14,{panel:-3.8,glass:-3.18,rail:-2.03,head:-1.41})]
  for(const [wall,list,lo] of [[street,streets,-6],[gable,[],-4.6],[inner,[],-8],[round,rounds,-8]] as [Wall,Light[],number][]){
    const holes=list.map(opening),foot=wall===street?.5:wall===gable?-.3:-4.9
    wall.masonry(0,wall.length,lo,northCoping-.12,holes,clay)
    wall.course(lo,foot,.035,block,holes,PLINTH_BLOCK)
    stripes(wall,foot,3.85,holes)
    wall.course(3.91,4.05,.02,pale,[],SANDED)
    wall.coping(northCoping-.13,northCoping,northRoof-.12,northRoof)
    for(const l of list)wall.window(l,clay)
  }
  for(let k=0;k<6;k++){
    const u=street.on(w(northPier-bay*k,north.outer))
    if(u<.5||u>street.length-.5)continue
    const p=street.turn(u)
    p.box(0,1.4,.13,.75,4.2,.26,clay,BUFF_BLOCK)
    p.box(0,3.46,.145,.79,.09,.31,cast,SANDED)
    if(detail)for(let y=3.2;y>.6;y-=.732)for(const q of [y,y-.2])p.box(0,q,.142,.79,.1,.284,pale,BUFF_BLOCK)
  }
  floor(g,northPlan,northRoof,'#75605a',ROOF)
  // Three condensing units, set out from the point cloud.
  for(const [u,v,y,d] of [[-48.66,-34.73,4.36,1.2],[-47.47,-32.12,4.54,1.1],[-42.4,-35.25,4.02,.8]]){
    const p=s.turn(u,v,westTurn)
    p.box(0,(northRoof+y)/2,0,d,y-northRoof,d,'#bfc3bd',ALUMINUM)
    if(detail)p.post(0,y,0,d*.36,.03,'#6d7472',14,d*.36,ALUMINUM)
  }
  if(detail){
    const p=round.turn(.2)
    smallCaps(p,'610',.42,3.56,.2,.2,.004)
  }
}

// A striped portal and a garden gate beam tie the pavilion to the main block.
export function links(g:Batch,detail:boolean){
  const s=site(g).turn(0,0,westTurn),{from,to,inner,outer,leg,soffit,top}=portal,mid=(inner+outer)/2,d=outer-inner
  for(const u of [from+leg/2,to-leg/2]){
    s.box(u,(plaza-.4+soffit)/2,mid,leg,soffit-plaza+.4,d,clay,BUFF_BLOCK)
    s.box(u,(plaza-.4+.5)/2,mid,leg+.07,.9-plaza,d+.07,block,PLINTH_BLOCK)
    for(let y=3.2+.732*2;y>.6;y-=.732)for(const q of [y,y-.2]){
      s.box(u,q,mid,leg+.04,.1,d+.04,pale,BUFF_BLOCK)
      if(detail)s.box(u,q-.061,mid,leg+.008,.022,d+.008,groove)
    }
  }
  s.box((from+to)/2,(soffit+top-.19)/2,mid,to-from,top-.19-soffit,d,buff,BUFF_BLOCK)
  s.box((from+to)/2,top-.08,mid,to-from+.16,.18,d+.16,'#7f9fa9',ALUMINUM)
  if(detail)s.box((from+to)/2,5.42,mid,to-from+.012,.034,d+.012,groove)

  // Gate beam on the garden side, on two short piers.
  s.box(-40.5,3.7,19.8,5.4,.72,1.16,clay,BUFF_BLOCK)
  s.box(-40.5,4.12,19.8,5.5,.12,1.28,'#7f9fa9',ALUMINUM)
  for(const u of [-42.78,-38.1])s.box(u,(park-.4+3.4)/2,19.8,.8,3.8-park,1.12,clay,BUFF_BLOCK)
  if(detail)for(const u of [-42.78,-38.1])for(let y=3.2;y>park+.5;y-=.732)for(const q of [y,y-.2])s.box(u,q,19.8,.84,.1,1.16,pale,BUFF_BLOCK)

  // The garden stair: eight risers, a landing and fourteen more.
  const {from:a,to:b,top:start,landing,foot,level}=parkStair,half=(b-a)/2,m=(a+b)/2
  const face=(v:number)=>s.turn(m,v,Math.PI/2)
  const lower=(landing[1]-foot)/14,upper=(start-landing[0])/8
  flight(face(landing[0]),level,8,upper,(plaza-level)/8,half,'#aaa294',detail,true)
  flight(face(foot),park,14,lower,(level-park)/14,half,'#aaa294',detail,true)
  const plate=(y:number,v0:number,v1:number)=>{
    floor(g,[w(a,v0),w(b,v0),w(b,v1),w(a,v1)] as P[],y,'#a79f92',CONCRETE)
  }
  plate(level,landing[1],landing[0])
  const front=s.turn(m,landing[1],0)
  front.face(-half,half,level-.3,level,.002,'#9c9486',SANDED)
  // Low side walls keep the banks back along both flights.
  for(const [u,t] of [[a-.13,.26],[b+.13,.26]]){
    const p=(y:number,v:number,k:number)=>s.at(u+k*t/2,y,v)
    const line:[number,number][]=[[start,plaza+.12],[landing[0],level+.12],[landing[1],level+.12],[foot,park+.12]]
    for(let i=1;i<line.length;i++){
      const [v0,y0]=line[i-1],[v1,y1]=line[i],lo=park-.4
      g.quad(p(lo,v0,-1),p(y0,v0,-1),p(y1,v1,-1),p(lo,v1,-1),clay,BUFF_BLOCK)
      g.quad(p(lo,v1,1),p(y1,v1,1),p(y0,v0,1),p(lo,v0,1),clay,BUFF_BLOCK)
      g.quad(p(y0,v0,-1),p(y0,v0,1),p(y1,v1,1),p(y1,v1,-1),cast,SANDED)
    }
    g.quad(p(park-.4,foot,-1),p(park+.12,foot,-1),p(park+.12,foot,1),p(park-.4,foot,1),clay,BUFF_BLOCK)
    g.quad(p(park-.4,start,1),p(plaza+.12,start,1),p(plaza+.12,start,-1),p(park-.4,start,-1),clay,BUFF_BLOCK)
  }
  // The tapered lantern on the street face of the portal's east leg, and a
  // half-round sconce on the side which faces the passage.
  const lamp=s.turn(to-leg/2,outer),q=lamp.at,ring=(y:number,k:number,d:number)=>[
    q(-k,y,.03),q(k,y,.03),q(k,y,.03+d),q(-k,y,.03+d)]
  const lo=ring(3.08,.38,.26),hi=ring(4.02,.52,.4)
  for(let i=0;i<4;i++){const j=(i+1)%4;g.quad(lo[i],hi[i],hi[j],lo[j],'#dfe0d8',LIGHT)}
  g.quad(lo[0],lo[1],lo[2],lo[3],'#dfe0d8',LIGHT)
  lamp.box(0,4.045,.23,1.1,.05,.46,frame,ALUMINUM)
  sconce(s.turn(to-leg,mid,Math.PI/2),detail)
  if(!detail)return
  for(const y of [3.09,3.39,3.7]){
    const k=(y-3.08)/.94
    lamp.box(0,y,.17+.07*k,.78+.28*k,.022,.29+.14*k,frame,ALUMINUM)
  }
  for(const v of [-half+.14,half-.14]){
    banister(face(landing[0]),level,8,upper,(plaza-level)/8,v,steel,3)
    banister(face(foot),park,14,lower,(level-park)/14,v,steel,3)
  }
}
