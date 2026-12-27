import type {Section} from './construction'
import type {XY} from './surveySites'
import {ALUMINUM,BUFF_BLOCK,EXPOSED,FORMED,MULCH,SANDED,type XYZ} from './mesh'
import {bookFlights,nosing,planter,stepHeight,vestibuleY,type BookFlight} from './studentBookApproach'
import {bookstoreSurface,wallX,terracePaving,terraceGround} from './studentLaneGrade'
import {turnWall,turnHeight} from './studentCafeReturn'
import {divisions} from './studentGradeField'

const metal='#464a47',rim='#c6ae8c',base='#a98f73',tan='#bdab91',shade='#574e42'
function rail(t:Section,f:BookFlight,v:number,detail:boolean){
  const {high,low,top,n}=f
  const run=high-low,rise=top-vestibuleY
  const slope=rise/(run*(1+1/(n-1)))
  const y=(x:number)=>vestibuleY+rise/n+slope*(x-low)
  const cap=.879,ext=.269
  const pipe=(a:XYZ,b:XYZ,w=.024)=>t.pipe(a,b,w,metal,detail?9:5)
  const stops=run>2.39?3:2
  for(let i=0;i<=stops;i++){
    const x=low+.096+i*(run-.191)/stops
    const k=1+Math.floor((x-low)*(n-1)/run)
    const h=stepHeight(f,k)
    pipe([x,h-.012,v],[x,y(x)+cap,v],.025)
    if(detail){
      t.post(x,h-.005,v,.064,.013,metal,9,.061,ALUMINUM)
      t.post(x,h+.006,v,.055,.028,metal,9,.032,ALUMINUM)
    }
  }
  for(const height of [cap,.531]){
    pipe([low,y(low)+height,v],[high,y(high)+height,v])
    for(const [x,side] of [[low,-1],[high,1]]){
      const r=y(x)+height
      pipe([x,r,v],[x+ext*side,r,v])
      if(height!==cap)continue
      const end=x+side*ext,radius=.081
      const bent=(a:number,y:number):XYZ=>[end+side*radius*Math.sin(a),y+radius*Math.cos(a),v]
      const bottom=y(x)+.531
      const pieces=detail?5:2
      for(let j=0;j<pieces;j++){
        const a=Math.PI*.5*j/pieces,b=Math.PI*.5*(j+1)/pieces
        pipe(bent(a-.067,r-radius),bent(b+.067,r-radius))
        pipe(bent(a+Math.PI*.5-.067,bottom+radius),bent(b+Math.PI*.5+.067,bottom+radius))
      }
      pipe([end+side*radius,r-radius+.004,v],[end+side*radius,bottom+radius-.004,v])
    }
  }
}

function stairs(t:Section,f:BookFlight,detail:boolean){
  const s=t.turn(f.x,f.z,f.a),w=f.r-f.l
  for(let i=1;i<f.n;i++){
    const x=nosing(f,i-1),y=stepHeight(f,i)
    s.box(x+.015,y-.012,f.l+w*.5,.051,.029,w-.008,rim,SANDED)
    if(detail){
      s.lid(x+.032,x+.067,f.l+.027,f.r-.027,y+.0027,shade,EXPOSED)
      s.box(x-.004,y-.04,f.l+w/2,.011,.017,w-.033,base)
    }
  }
  const x=f.high
  s.block(x,x+.163,f.top-.216,f.top,f.l,f.r,rim,SANDED)
  if(detail)s.lid(x+.022,x+.065,f.l+.027,f.r-.027,f.top+.003,shade,EXPOSED)
  for(const v of [f.l+.136,f.r-.136])rail(s,f,v,detail)
  if(w>3.1)rail(s,f,f.l+w*.5,detail)
}

function ring(t:Section,detail:boolean){
  const {x,z,r}=planter
  const low=vestibuleY-.122,h=-1.053,top=h+.075
  const n=40
  const p=(j:number,d:number,y:number)=>{
    const angle=Math.PI*2*j/n
    return t.at(x+d*Math.cos(angle),y,z+d*Math.sin(angle))
  }
  for(let j=0;j<n;j++){
    const face=(d:number,a:number,b:number,c:string,m:number)=>{
      t.g.quad(p(j,d,a),p(j,d,b),p(j+1,d,b),p(j+1,d,a),c,m)
    }
    const edge=r+.014,inside=r-.22
    face(edge,low,h,base,BUFF_BLOCK)
    face(edge+.026,h,top,rim,EXPOSED)
    face(inside,top,h-.34,tan,SANDED)
    t.g.quad(p(j,inside,top),p(j+1,inside,top),p(j+1,edge+.026,top),p(j,edge+.026,top),rim,EXPOSED)
    if(detail&&j%2===0)t.g.rod(p(j,inside,top),p(j,edge+.03,top),.006,shade,4)
  }
  t.post(x,h-.361,z,r-.173,.244,'#70543f',n,r-.176,MULCH)
  // The light and its foundation are centred in the circular bed.
  t.post(x,h-.261,z,.258,.348,'#978c77',14,.207,FORMED)
  t.post(x,h+.057,z,.166,.149,metal,10,.156,ALUMINUM)
  t.post(x,h+.182,z,.073,3.968,metal,10,.041,ALUMINUM)
  for(const k of [-1,1]){
    t.box(x,h+3.846,z+.317*k,.085,.112,.71,metal)
    t.box(x,h+3.875,z+.592*k,.33,.124,.615,'#465157',ALUMINUM)
    t.box(x,h+3.808,z+.598*k,.292,.027,.511,'#efdcaa')
  }
  if(detail)for(let i=0;i<4;i++){
    const a=Math.PI*(i+.5)*.5
    t.post(x+.116*Math.cos(a),h+.203,z+.116*Math.sin(a),.013,.032,'#7f837e',6)
  }
}

// Sweep one closed profile around each bed. Intersect both offset lines
// at every bend so the blockwork, the overhang and the top share mitres.
function wall(t:Section,line:XY[],height:(x:number,z:number)=>number,w:number,depth:number){
  const normals=line.slice(1).map(([u,v],i)=>{
    const [x,z]=line[i],length=Math.hypot(u-x,v-z)
    if(length<.001)throw RangeError('Coincident planter stations')
    return [(z-v)/length,(u-x)/length]
  })
  const r=w*.5,d=r+.025
  const profiles=line.map(([x,z],i)=>{
    const [a,b]=normals[Math.max(0,i-1)],[u,v]=normals[Math.min(i,normals.length-1)]
    const k=1+a*u+b*v,y=height(x,z)
    if(k<.25)throw RangeError('Planter corner too sharp for a mitre')
    const p=(q:number,h:number)=>t.at(x+(a+u)*q/k,y+h,z+(b+v)*q/k)
    return [p(-r,-depth),p(r,-depth),p(r,-.086),p(d,-.086),p(d,0),p(-d,0),p(-d,-.086),p(-r,-.086)]
  })
  for(let i=1;i<profiles.length;i++){
    const a=profiles[i-1],b=profiles[i]
    for(let j=0;j<8;j++){
      const k=(j+1)%8,body=j<2||j===7
      t.g.quad(a[j],b[j],b[k],a[k],body?base:rim,body?BUFF_BLOCK:j===4?EXPOSED:SANDED)
    }
  }
  for(const [p,last] of [[profiles[0],false],[profiles[profiles.length-1],true]] as const){
    const pt=(i:number)=>p[last?[1,0,7,6,5,4,3,2][i]:i]
    t.g.quad(pt(0),pt(1),pt(2),pt(7),base,BUFF_BLOCK)
    t.g.quad(pt(2),pt(4),pt(5),pt(7),rim,SANDED)
    t.g.tri(pt(2),pt(3),pt(4),rim,SANDED)
    t.g.tri(pt(5),pt(6),pt(7),rim,SANDED)
  }
}

export function shopSteps(t:Section,detail:boolean){
  for(const f of bookFlights)stairs(t,f,detail)
  ring(t,detail)
  bookWalls(t)
}

export function bookWalls(t:Section){
  const line=(a:number,b:number,x:number,space:number):XY[]=>divisions(a,b,space).map(z=>[x,z])
  const y=(x:number,z:number)=>bookstoreSurface(x,z)??vestibuleY
  wall(t,line(-40.997,-36.137,61.311,.534),(x,z)=>Math.max(-1.483,y(x,z)+.148),.188,1.651)
  wall(t,line(-30.34,-24.116,68.939,.53),(x,z)=>y(x-.043,z)+.171,.142,.679)
  wall(t,line(6.245,16.795,70.446,1.652),()=>-.385,.166,.444)
  const terrace:XY[]=divisions(29.031,turnWall[0][1],1.045,[38.52,39.41,51.041,51.481])
    .map(z=>[wallX(z)+.016,z])
  const end=turnWall[0][1]
  wall(t,[...terrace,...turnWall.slice(1)],(x,z)=>z>=end?turnHeight(x,z):
    Math.max(terracePaving(x,z)+.312,terraceGround(x,z)+.122),.201,1.116)
}
