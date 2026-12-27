import type {Campus} from './campus'
import {Section} from './construction'
import {Batch,ALUMINUM,BUFF_BLOCK,EXPOSED,MULCH,TERRACE_PAVING,SANDED,GLAZED_TILE} from './mesh'
import {studentGrid,outlineAt,type XY} from './surveySites'
import {upper,stageL,stageR,stageY,stageArc,stairR,studentPlanters,northBank,westReturn,westEnd} from './studentSite'
import {terraceY as y,westY,deep,offsetA,offsetB} from './studentSouthPlan'
import {westDining} from './studentWestTables'
import {studentTables} from './studentTables'
import {diningSails,ballroomSails} from './studentShades'
import {anteaterSteps} from './studentSteps'
import {straw,capstone,graphite,ink,baseboard,pale,check,sconce,steelRail} from './studentDetails'
import {shopfront} from './studentStorefront'

const rose='#bd8f7d',beige='#bdab97',light='#d9cbb7',paint='#796e62'
function deck(s:Section){
  const points=outlineAt(s.grid,upper)
  s.g.cap(points,[],y,rose,TERRACE_PAVING)
  s.edges(upper,(e,i,w)=>{
    const inside=i<=12||i===14||i===15
    const ground=i===13?-.756:westY-.206
    if(i===21)return
    // The west gallery has open doors behind the lower arcade.
    if(i<18)e.face(0,w,ground,y,inside?-.022:-.073,capstone,BUFF_BLOCK,w,y-ground)
    e.box(.5*w,y-.126,-.138,w,.248,.29,beige,EXPOSED)
  })
  // Expansion strip at the Ring Mall threshold.
  for(const u of [7.308,78.198,80.627]){
    const w=u<10?11.122:7.55
    s.lid(u-.067,u+.067,-w,w-.482,y+.006,'#caa78b',EXPOSED)
  }
  const low:XY[]=[
    [westEnd,westReturn-3.109],[northBank-westReturn-1.205,westReturn-3.109],
    [northBank-23.196-2.998,19.798],[.511,19.798],[.511,23.196],[.511,22.644],[stairR,22.644],
    [stairR,23.196],[10.174,23.196],[10.174,36.812],[15.967,36.812],
    [15.967,42.341],[78.192,42.341],[78.192,49.428],[15.936,49.428],[15.936,51.918],
    [westEnd,51.918],
  ]
  s.g.cap(outlineAt(s.grid,low),[],westY-.034,'#bbac95',TERRACE_PAVING)
  s.edges(low,(e,_i,w)=>e.face(0,w,westY-2.226,westY-.034,-.054,beige,EXPOSED))
}

function pots(s:Section,world:Campus){
  for(const [u,v] of studentPlanters){
    const t=s.turn(u,v)
    const [x,,z]=t.at(0,0,0)
    const base=u>80.94?world.surface(x,z):y
    const radius=u<15?.697:.594
    const foot=radius*.654
    t.post(0,base-.022,0,foot,.076,paint,16)
    const body='#805948'
    let r=foot
    for(const [a,b,f] of [[.054,.129,.712],[.129,.335,.837],[.335,.623,.953],[.623,.832,1]]){
      t.post(0,base+a,0,r,b-a,body,24,radius*f,SANDED)
      r=radius*f
    }
    t.post(0,base+.832,0,radius+.005,.039,'#966d58',24,radius+.009,SANDED)
    t.post(0,base+.862,0,radius-.055,.019,'#735e44',21,radius-.056,MULCH)
    t.post(0,base+.869,0,radius-.093,.036,'#68743f',18,radius-.141)
    for(let j=0;j<16;j++){
      const q=t.turn(0,0,j*Math.PI/8)
      const a=.057*Math.sin(u*4.6+j*2.282)
      const r=radius-.165
      q.post(r,base+.872,0,.102,.083+a,'#475234',6,.077)
      for(let k=0;k<3;k++){
        const f=q.turn(r,0,1.58*(k-1)+a)
        const root=f.at(0,base+.911,0)
        const out=f.at(.2+a,base+.936+a,.031)
        const p=f.at(.081,base+1.018+a,.058),b=f.at(.109,base+1.023+a,-.058)
        f.g.quad(root,p,out,b,j%3===1?'#66733a':'#4e6535')
        if(j%3===2)f.post(.173,base+.974+a,.064,.028,.035,'#a9764b',5,.047)
      }
    }
  }
}

function stage(s:Section){
  const z=deep+.043
  const c='#b59d83'
  const edge:XY[]=[]
  for(let j=0;j<=30;j++){
    const u=stageL+(stageR-stageL)*j/30
    edge.push([u,stageArc(u)])
  }
  edge.push([stageR,z],[stageL,z])
  s.g.cap(outlineAt(s.grid,edge),[],stageY,beige,EXPOSED)
  s.edges(edge,(e,i,w)=>{
    e.face(0,w,y-.105,stageY,0,c,SANDED)
    e.face(0,w,stageY-.083,stageY,.021,light,EXPOSED)
    if(i<30){
      e.box(w/2,y+.042,.015,w+.002,.071,.044,paint)
      if(i%6===2)e.box(w/2,stageY-.243,.025,.116,.093,.065,ink)
    }
  })
  const run=3
  for(const [u,d] of [[stageL,-1],[stageR,1]]){
    const v=stageArc(stageL)
    const step=s.turn(u,v,d===1?0:Math.PI)
    for(let j=0;j<run;j++){
      const low=(stageY-y)*(2-j)/run+y
      s.box(u+d*(.185+j*.354),(low+y)/2-.082,v+.848,.356,low-y+.164,1.711,c,EXPOSED)
      s.box(u+d*(.318+j*.354),low+.005,v+.848,.063,.01,1.717,paint)
    }
    const h=stageY+.919
    for(const a of [.081,1.582]){
      const w=step.turn(0,d*a)
      w.post(.018,stageY-.283,0,.024,1.198,graphite,7)
      w.post(1.08,y-.048,0,.024,.971,graphite,7)
      w.pipe([.017,h,0],[1.079,h+y-stageY,0],.03,graphite,7)
    }
    s.box(u+d*1.237,y+.276,9.08,2.466,.544,2.335,capstone)
  }
  const f=s.turn(offsetB,deep,Math.PI)
  f.block(.208,2.903,stageY,3.678,0,.197,straw,BUFF_BLOCK)
  shopfront(f,.572,2.537,stageY,2.508,.233,2,true,0)
  check(f,.516,2.603,2.583,.202)
  const elevator=offsetB-offsetA-1.519
  f.box(elevator,1.337,.118,2.214,2.782,.278,baseboard,GLAZED_TILE)
  for(const sign of [1,-1])f.box(elevator+sign*.458,1.156,.266,.898,2.312,.058,pale,ALUMINUM)
  f.box(elevator-.035,2.539,.302,.344,.108,.036,ink)
  f.box(elevator-1.22,1.108,.137,.103,.35,.29,graphite)
  for(const u of [3.403,13.649])sconce(f,u,2.463)
  for(const x of [stageL,stageR])steelRail(s.turn(x,8.097,Math.PI/2),2.777,stageY)
}
export function studentCourt(g:Batch,world:Campus){
  const s=new Section(g,studentGrid)
  deck(s)
  anteaterSteps(s)
  stage(s)
  pots(s,world)
  studentTables(s)
  westDining(s)
  diningSails(s)
  ballroomSails(s)
}
