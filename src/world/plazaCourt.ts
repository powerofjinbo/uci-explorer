import {planting} from './plazaGarden'
import {schonfeld} from './plazaBasin'
import {slope} from './plazaRails'
import {Section} from './construction'
import {ALUMINUM,EXPOSED,CONCRETE,PLAZA_PAVING,HALL_PAVING,type Batch} from './mesh'
import {outlineAt,plazaGrid,socialLectureGrid} from './surveySites'
import {course,lectureGrades,plazaGrade,lowerLevel,underBridge,upperLevel,type GradePatch,sidewalk,slopeOfHall,incline,slopeLevel,westRetaining,westStep,pavers} from './plazaSite'

function layer(s:Section,p:GradePatch){
  const {path,top,base,rim}=p
  const colour=p.kind===2?'#b8ac9b':p.kind===1?'#c1ac96':'#b9a58a'
  s.g.cap(outlineAt(s.grid,path),[],top,colour,p.kind===2?HALL_PAVING:PLAZA_PAVING)
  s.edges(path,(t,i,len)=>{
    t.face(0,len,base,top,0,'#ae9f8c',EXPOSED)
    if(i>=rim)return
    t.face(0,len,top-.068,top-.041,.004,'#8d7d6e')
    t.box(len/2,top-.019,-.027,len,.034,.072,'#caba9f',ALUMINUM)
    for(let x=2.412;x<len-.172;x+=2.433){
      t.face(x-.006,x+.006,Math.max(base,top-.171),top,.009,'#8b7c6f')
    }
  })
}

function approach(s:Section){
  const [a,b,v,z]=sidewalk
  const {at,g}=s
  const crown=(slopeOfHall(b)-4.886)/.0615
  for(const [x,r] of [[a,crown],[crown,b]]){
    const y=slopeOfHall(x),k=slopeOfHall(r)
    g.quad(at(x,y,v),at(x,y,z),at(r,k,z),at(r,k,v),'#999489',HALL_PAVING)
    g.quad(at(r,k-.527,z),at(r,k,z),at(x,y,z),at(x,y-.527,z),'#a99c86',EXPOSED)
    g.quad(at(x,y-.527,v),at(x,y,v),at(r,k,v),at(r,k-.527,v),'#a99c86',EXPOSED)
  }
  for(const x of [a,b]){
    const t=s.turn(x,0,x<0?Math.PI/2:-Math.PI/2)
    t.face(x<0?v:-z,x<0?z:-v,slopeOfHall(x)-.574,slopeOfHall(x),0,'#aa9581',EXPOSED)
  }
}
function accessible(s:Section){
  const {u,v,r,angle,length}=incline
  const t=s.turn(u,v,angle),{at,g}=t
  const y=slopeLevel(0),h=slopeLevel(length)
  g.quad(at(-r,y,0),at(-r,h,length),at(r,h,length),at(r,y,0),'#b3a392',PLAZA_PAVING)
  const q=t.turn(0,0,Math.PI*.5)
  for(const k of [-1,1]){
    slope(q,0,length,y+1.137,h+1.137,k*r,.417,1.58,'#c6ad94')
    slope(q,-.037,length+.037,y+1.178,h+1.178,k*r,.469,.055,'#d4bfa8')
    for(const a of [0,length]){
      const f=t.turn(-k*r,a,a===0?Math.PI:0)
      f.face(-.211,.211,slopeLevel(a)-.36,slopeLevel(a)+1.147,.012,'#c4ad95',CONCRETE)
    }
    for(const height of [.667,.914])
      t.pipe([k*(r-.307),y+height,.037],[k*(r-.307),h+height,length-.036],.025,'#696662',8)
    for(let i=0;i<=6;i++){
      const a=.122+i*(length-.281)/6
      const z=k*(r-.307)
      t.pipe([z,slopeLevel(a)+.579,a],[z,slopeLevel(a)+.918,a],.025,'#726962',8)
      t.pipe([z,slopeLevel(a)+.574,a],[k*(r-.172),slopeLevel(a)+.574,a],.023,'#686460',7)
    }
  }
  t.box(0,h-.386,length,r*2,.77,.037,'#b19f86',EXPOSED)
}

function flightRails(s:Section){
  function bar(a:number,b:number,u:number,v:number,h:number,y:number){
    const n=Math.max(1,Math.ceil(Math.hypot(u-a,v-b)/1.342))
    const angle=Math.atan2(v-b,u-a),span=Math.hypot(u-a,v-b)
    const t=s.turn(a,b,angle)
    const dy=(y-h)/span
    const c='#736d66'
    t.pipe([-.309,h+.917,0],[0,h+.917,0],.026,c,8)
    t.pipe([0,h+.917,0],[span,y+.917,0],.026,c,8)
    t.pipe([span,y+.917,0],[span+.307,y+.917,0],.026,c,8)
    for(let i=0;i<=n;i++){
      const x=i===0?-.309:i===n?span+.307:span*i/n
      const k=h+Math.max(0,Math.min(x,span))*dy
      const floor=plazaGrade(a+x*Math.cos(angle),b+x*Math.sin(angle))??k
      t.post(x,floor-.016,0,.026,k+.933-floor,c,8)
      t.post(x,floor-.009,0,.068,.027,c,9,.063,ALUMINUM)
    }
  }
  const {right,first,run,tail,top}=westStep
  const start=first+tail-.146
  bar(right-.204,start,right-.204,start+7*run,pavers,top)
  for(const {outline,top:y} of westRetaining){
    const [[x,z],,[a,b]]=outline
    s.block(x,a,4.916,y-.032,z,b,'#b3a593',EXPOSED)
    s.block(x,a,y-.045,y,z,b,'#cabaa5',EXPOSED)
  }
  // End the sloping runs on the actual first and last stair nosings.
  bar(16.187,32.601,18.346,31.047,upperLevel,lowerLevel)
  bar(18.49,35.897,20.74,34.276,upperLevel,lowerLevel)
  for(const u of [20.941,22.102])bar(u,18.66,u,17.391,lowerLevel,underBridge)
}
export function plazaCourt(g:Batch){
  const s=new Section(g,plazaGrid),hall=new Section(g,socialLectureGrid)
  for(const p of course)layer(s,p)
  approach(hall)
  for(const p of lectureGrades)layer(hall,p)
  schonfeld(s)
  planting(s,hall)
  accessible(s)
  flightRails(s)
}
