import {Section} from './construction'
import {type Batch,AGGREGATE,ALUMINUM,MULCH,TILES,LIGHT,CONCRETE} from './mesh'
import {brenGrid} from './surveySites'
import {brenSteps,entryAxis,laneY} from './brenSite'
import {type flight} from './plazas'
import {cafe,umbrella} from './terraceFurniture'
import {bins} from './fixtures'
import {TAU} from './campus'

const clay='#ad7765',sand='#d1bfaa',cream='#e1d8c6',stone='#bdb1a2',dark='#52504b'

function paved(s:Section,x:number,r:number,a:number,b:number,
  y:number,h:number,tint=clay,mode=TILES,depth=.617) {
  const p=s.at
  const q=[p(x,y,a),p(x,h,b),p(r,h,b),p(r,y,a)]
  s.g.quad(q[0],q[1],q[2],q[3],tint,mode,r-x,b-a)
  if(!depth)return
  for(let i=0;i<4;i++){
    const l=q[i],r=q[(i+1)%4]
    s.g.quad(l,[l[0],l[1]-depth,l[2]],[r[0],r[1]-depth,r[2]],r,stone,AGGREGATE)
  }
}
function postLamp(s:Section,u:number,y:number,v:number){
  s.post(u,y,v,.123,3.36,'#9e9585',10,.078)
  for(const h of [3.174,3.293,4.186])s.post(u,y+h,v,.197,.056,dark,8)
  s.post(u,y+3.304,v,.151,.912,'#f3edd7',8,.151,LIGHT)
  for(let j=0;j<4;j++){
    const f=TAU*j/4
    s.box(u+.157*Math.sin(f),y+3.791,v+.157*Math.cos(f),.021,1.086,.029,dark,ALUMINUM)
  }
}

function plaza(s:Section){
  // Level paved rondel in the slope between the two computing buildings.
  const y=11.483,c=s.turn(22.367,-16.571)
  c.post(0,10.68,0,6.434,.784,stone,56)
  for(let i=0;i<56;i++){
    const a=TAU*i/56,b=TAU*(i+1)/56
    const p=(r:number,t:number,h=y)=>c.at(Math.sin(t)*r,h,Math.cos(t)*r)
    const d=6.426
    c.g.tri(c.at(0,y,0),p(6.211,a),p(6.211,b),'#be9e8c',CONCRETE)
    c.g.quad(p(6.201,a),p(d,a),p(d,b),p(6.201,b),sand,AGGREGATE)
    if(i%7===0){
      const p0=p(6.412,a),p1=p(6.412,a+TAU/8)
      c.g.rod([p0[0],y+.003,p0[2]],[p1[0],y+.003,p1[2]],.018,'#a39983',5)
    }
  }
  for(const [u,v,t] of [[-2.141,1.853,.391],[1.433,3.001,.917],[3.191,-1.671,-.129],[-.93,-2.362,1.03]]){
    cafe(c,u,y,v,t)
    if(v>0)umbrella(c,u,y,v,1.809,t,'#b55c40',0)
  }
}
export function brenPlaza(g:Batch,stairs:typeof flight){
  const s=new Section(g,brenGrid)
  const [a,b,,,n,width]=brenSteps
  const t=s.turn(entryAxis,0,Math.PI/2)
  stairs(g,t.at,[...brenSteps],width,[-2.173,.064,2.177],false,'#828488')
  for(const [lo,hi]of [[-35.059,-29.054],[-29.054,a],[b,-4.725]]){
    const y=laneY(lo),h=laneY(hi)
    const left=lo< -29.1?2.723:2.69
    paved(s,left,10.67,lo,hi,y,h)
    for(const x of [5.17,10.422])paved(s,x-.169,x+.169,lo,hi,y+.006,h+.006,cream,AGGREGATE,0)
    if(lo>=-29.06)for(const x of [-28.347,-22.872,-16.872,-11.918,-5.172]){
      if(x-.137<lo||x+.137>hi)continue
      paved(s,5.342,10.257,x-.123,x+.123,laneY(x)+.007,laneY(x)+.007,cream,AGGREGATE,0)
    }
  }
  paved(s,2.722,5.934,a,b,10.795,11.515,clay)
  for(let j=0;j<n;j++){
    const x=a+(b-a)*j/n
    s.box(4.171,laneY(x+.023)-.151,x+.175,2.91,.277,.351,stone)
  }
  const cross=s.turn(0,0,-Math.PI*.5)
  paved(cross,-1.937,4.84,10.67,29.666,11.516,11.446)
  paved(cross,-1.937,4.84,29.666,40.462,11.446,11.446)
  for(const u of [12.089,18.346,24.357,30.453,36.332]){
    const y=11.524-.0037*Math.min(19,u-10.67)
    s.lid(u-.093,u+.093,-4.792,.242,y,cream,AGGREGATE)
  }
  paved(s,10.67,17.986,b,-4.84,11.513,11.513)
  paved(s,-23.777,-12.188,-33.664,-29.038,10.471,10.471,'#ac7964')
  // Low red aggregate planter and a sloping return by the fire stair.
  s.block(-12.137,2.722,9.776,10.918,-33.479,-29.039,'#bd9c88',AGGREGATE)
  s.lid(-12.018,2.584,-33.311,-29.105,10.926,'#4a3828',MULCH)
  s.box(-4.717,10.936,-33.438,14.919,.118,.182,sand)
  for(const u of [-12.035,2.592]){
    s.box(u,11.023,-31.32,.192,.227,4.416,sand)
    paved(s,u-.128,u+.128,-32.338,-30.079,11.132,11.801,'#c5ab96',AGGREGATE,.484)
    s.box(u,11.421,-29.616,.256,.763,1.014,'#c5ab96')
  }
  for(const x of [2.842,3.213]){
    for(const v of [-30.732,-29.121])s.post(x,10.715,v,.024,.932,'#918e8a',6)
    for(const y of [11.319,11.624])s.pipe([x,y,-30.736],[x,y,-29.104],.026,'#978f88')
  }
  bins(g,s.at(3.571,10.671,-32.869),s.grid.angle+.5*Math.PI)
  bins(g,s.at(10.119,10.782,-18.562),s.grid.angle-.5*Math.PI)
  for(const [u,v,y] of [[11.868,-20.62,10.702],[13.844,-13.346,11.12],[27.319,-6.761,11.39]]){
    s.post(u,y,v,.071,3.824,dark,7,.049)
    s.box(u+.208,y+3.736,v,.499,.089,.071,dark)
    s.post(u+.456,y+3.454,v,.265,.297,'#414243',12)
    s.post(u+.456,y+3.441,v,.215,.024,'#f8e5c2',10,.211,LIGHT)
  }
  postLamp(s,.79,10.89,-32.721)
  postLamp(s,-19.164,10.466,-33.461)
  postLamp(s,21.489,11.457,-5.435)
  // The strip planting screen is interrupted at the upper side path.
  s.box(10.713,10.652,-22.731,.322,.723,21.831,sand,AGGREGATE)
  s.box(10.754,10.975,-22.742,.353,.099,21.829,cream)
  s.box(28.926,11.425,-5.199,21.778,.603,.458,sand,AGGREGATE)
  s.box(28.925,11.748,-5.203,21.824,.098,.499,cream)
  plaza(s)
}

