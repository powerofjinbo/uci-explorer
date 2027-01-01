import type {XY} from './surveySites'
import type {Section} from './construction'
import {ALUMINUM,GLASS,LOUVER,MEMBRANE,PLINTH_BLOCK,SANDED} from './mesh'
import {fan} from './roofFan'
import {raked} from './phoenixSteel'
import {bronze,buff,coping,endWall,frame,highWing,joint,lowWest,metal,paint,plantEnd,rear,
  reveal,roofSheet,serviceBack,silver,steel,stucco,threshold,wingEdge,yardEdge,zinc} from './phoenixPlan'

// Tapered insulation rises in both directions from the two drain
// valleys. There is a separate cricket at the high end of the skylight.
export function membrane(u:number,v:number){
  if(u>=joint)return 8.755+.045*(u-joint)
  if(u>6.02)return Math.max(8.765,9.052-.037*(u-6.02))
  const valley=8.744+.053*Math.abs(u-.454)-.052*Math.max(0,Math.min(1,(u-2)/2,(-v-4)/2))
  const ridge=9.045-.083*Math.abs(u+.99-.538*(v-1.17))-.046*Math.max(0,Math.abs(v-3.085)-1.73)
  return Math.min(9.054,Math.max(valley,ridge,8.778+.073*(v-11.094),8.819-.048*(v+8.335)))
}
const slot=(v:number)=>-1.008+.538*(v-1.478)
const first=1.423,last=6.619

// One opening through both faces of the roof. Follow the raked skylight
// frame with the edges of the mesh so the transom casts light into the hall.
function deck(s:Section){
  const {at,g}=s
  type Edge=[XY,XY]
  const unpaired=new Map<string,Edge>()
  const top=([u,v]:XY)=>at(u,membrane(u,v),v)
  const foot=([u,v]:XY)=>at(u,threshold,v)
  function patch(a:XY,b:XY,c:XY,d:XY){
    g.quad(top(a),top(b),top(c),top(d),roofSheet,MEMBRANE)
    g.quad(foot(d),foot(c),foot(b),foot(a),paint)
    // Matching both ends at every break in the fall prevents slivers
    // between membrane strips. Only perimeter and well edges need fascias.
    for(const [p,q] of [[a,b],[b,c],[c,d],[d,a]]){
      if(!unpaired.delete(q+'|'+p))unpaired.set(p+'|'+q,[p,q])
    }
  }
  const end=yardEdge(highWing),returnLine=5.566
  const cuts=[plantEnd,rear,-8.32,serviceBack,-3,.09,first,2.928,4.918,last,end,8.994,11.081,12.292]
  const east=[highWing,9.722,12.49,joint,16.131,endWall]
  const columns=(v:number)=>{
    const x=slot(Math.max(first,Math.min(last,v)))
    return [lowWest,-3.723,x-1.634,x-.472,x+.472,x+1.755,returnLine,6.02,highWing]
  }
  for(let i=1;i<cuts.length;i++){
    const l=cuts[i-1],r=cuts[i],a=columns(l),b=columns(r)
    const after=l>=end?returnLine:highWing
    for(let j=0;j+1<a.length;j++){
      if(a[j]>=after||l>=first&&r<=last&&j===3)continue
      const x=a[j],u=a[j+1],z=b[j],v=b[j+1]
      if(l<rear&&u<=-.955)continue
      if(l<first&&j===3){
        if(l>=rear)patch([x,l],[z,r],[-.955,r],[-.955,l])
        patch([-.955,l],[-.955,r],[v,r],[u,l])
      }else patch([x,l],[z,r],[v,r],[u,l])
    }
    if(l<serviceBack||r>end)continue
    const on=(x:number,v:number):XY=>{
      if(x===highWing||v===serviceBack)return [x,v]
      return [x,serviceBack+(yardEdge(x)-serviceBack)*(v-serviceBack)/(end-serviceBack)]
    }
    for(let j=1;j<east.length;j++){
      const x=east[j-1],u=east[j]
      patch(on(x,l),on(x,r),on(u,r),on(u,l))
    }
  }
  const xs=columns(last),base=cuts[cuts.length-1]
  for(let i=1;xs[i]<=returnLine;i++){
    const a=xs[i-1],b=xs[i]
    patch([a,base],[a,wingEdge(a)],[b,wingEdge(b)],[b,base])
  }
  for(let i=4;i<east.length;i++){
    const a=east[i-1],b=east[i]
    patch([a,-9.812],[a,serviceBack],[b,serviceBack],[b,-9.812])
  }
  for(const [a,b] of unpaired.values())g.quad(foot(a),foot(b),top(b),top(a),coping,SANDED)
}

function lantern(s:Section,film:Section|undefined,detail:boolean){
  const panel=film??s
  const top=9.872,step=(last-first)/7
  for(let i=0;i<7;i++){
    const v=first+step*i,w=v+step
    const rim=(z:number,d:number)=>panel.at(slot(z)+d,top-.044,z)
    const a=rim(v,-.473),b=rim(w,-.473),c=rim(w,.473),d=rim(v,.473)
    panel.g.quad(a,b,c,d,'#615e53',GLASS)
    if(film)panel.g.quad(d,c,b,a,'#615e53',GLASS)
  }
  for(const sign of [-1,1]){
    const a=slot(first)+sign*.474,b=slot(last)+sign*.474
    s.run(a,first,b,last,(threshold+top)/2,.106,top-threshold,coping,SANDED)
    s.run(a,first,b,last,top,.128,.068,zinc,ALUMINUM)
    if(detail)s.run(a-sign*.104,first,b-sign*.104,last,top-.055,.033,.061,frame,ALUMINUM)
  }
  for(const v of [first,last]){
    const x=slot(v)
    s.block(x-.513,x+.513,threshold,top,v-.051,v+.051,coping,SANDED)
  }
  for(let i=0;i<=7;i++){
    const v=first+i*step
    s.box(slot(v),top-.025,v,1.067,.089,.051,silver,ALUMINUM)
  }
}

// The square monitor is rotated independently of the service walls.
function monitor(s:Section,detail:boolean){
  const e=s.turn(7.158,.334,-.31)
  const r=3.41
  const height=(x:number,z:number)=>11.01+.0033*x-.0152*z
  e.block(-r,r,8.652,9.468,-r,r,stucco,SANDED)
  e.block(-r+.133,r-.133,9.464,10.611,-r+.133,r-.133,reveal)
  for(let i=0;i<4;i++){
    const a=e.turn(0,0,i*Math.PI/2).turn(0,r)
    const h=(x:number)=>height(x*Math.cos(i*Math.PI/2)-r*Math.sin(i*Math.PI/2),
      x*Math.sin(i*Math.PI/2)+r*Math.cos(i*Math.PI/2))
    a.face(-r,r,9.463,10.599,-.077,'#584f45',GLASS,7)
    for(const x of [-r,r-.228])a.block(x,x+.228,9.328,10.61,-.229,0,stucco,SANDED)
    if(detail){
      for(let j=1;j<7;j++)a.box(-r+2*r*j/7,10.033,-.051,.063,1.171,.098,silver,ALUMINUM)
      a.box(0,9.485,.012,2*r,.082,.095,tanStone,ALUMINUM)
    }
    a.g.quad(a.at(-r,10.571,0),a.at(r,10.571,0),a.at(r,h(r),0),a.at(-r,h(-r),0),stucco,SANDED)
    raked(a,-r-.024,r+.024,h(-r)+.012,h(r)+.012,-.062,.178,.056,coping,ALUMINUM)
  }
  const p=(x:number,z:number)=>e.at(x,height(x,z),z)
  e.g.quad(p(-r,-r),p(-r,r),p(r,r),p(r,-r),'#e1dfd6',MEMBRANE)
}
const tanStone='#a7a195'

// The exposed plant well faces Social Sciences. One folded panel rises
// above the fan unit and changes direction over a bank of open louvers.
function plant(s:Section,detail:boolean){
  const crest=1.327,fold=.034,peak=12.37
  const height=(u:number)=>u<crest?9.405+(peak-9.405)*(u+.955)/(crest+.955):
    peak-(u-crest)*.511
  for(const v of [plantEnd,-5.554]){
    const e=s.turn(0,v)
    for(const [a,b] of [[-.955,crest],[crest,highWing]]){
      const edge=(x:number,z:number)=>e.at(x,height(x),z)
      for(const sign of [-1,1]){
        const l=sign<0?b:a,r=sign<0?a:b,k=sign*.098
        e.g.quad(e.at(l,8.805,k),e.at(r,8.805,k),edge(r,k),edge(l,k),bronze,ALUMINUM)
      }
      raked(e,a,b,height(a),height(b),0,.246,.066,zinc)
    }
  }
  if(detail){
    // The inclined seams run parallel to the long edge of the fold.
    // Clip both ends where the ribs meet the steeper rake and the base.
    const front=s.turn(0,plantEnd-.105),slope=(peak-9.405)/(crest+.955)
    for(let i=0;i<21;i++){
      const h=5.301+.372*i
      const a=Math.max(-.955,(h-9.405-.955*slope)/(slope+.511))
      const b=Math.min(highWing,(h-5.431)/.511)
      raked(front,a,b,h-.511*a,h-.511*b,0,.033,.026,'#685f58')
    }
  }
  s.block(-.955,-.777,8.775,9.409,plantEnd,-5.491,buff,PLINTH_BLOCK)
  s.block(highWing-.216,highWing,8.943,height(highWing),plantEnd,-5.461,steel,ALUMINUM)
  const slats=detail?15:6
  for(let j=0;j<slats;j++){
    const x=fold+(crest-fold)*(j+.5)/slats
    s.box(x,height(x)-.148,-8.817,detail?.094:.226,detail?.119:.286,6.511,metal,ALUMINUM)
  }
  for(const v of [plantEnd,-10.448,-8.766,-7.052,-5.554])
    raked(s.turn(0,v),fold,crest,height(fold),peak,.001,.072,.116,zinc)
  s.block(1.491,3.766,8.764,10.59,-10.914,-6.456,'#8d8f83',LOUVER)
  s.block(1.428,3.842,10.59,10.697,-10.969,-6.386,'#bbb5a7',ALUMINUM)
  s.box(2.638,10.718,-9.66,2.26,.039,1.453,'#ccc4b2',MEMBRANE)
  if(!detail)return
  for(const z of [-9.07,-7.56])s.box(2.635,10.702,z,2.261,.028,.034,frame)
  for(const u of [2.596,4.916]){
    s.box(u,7.754,plantEnd-.159,.491,.429,.087,frame)
    s.face(u+.206,u-.206,7.57,7.94,plantEnd-.209,zinc,LOUVER,5)
  }
}

function service(s:Section,detail:boolean){
  for(const u of [joint+.203,endWall-.205]){
    const z=yardEdge(u)
    s.block(u-.187,u+.187,8.737,10.412,-9.787,z,stucco,SANDED)
    s.block(u-.209,u+.209,10.412,10.479,-9.818,z+.014,coping,ALUMINUM)
  }
  s.block(joint,endWall,8.712,10.411,-9.814,-9.463,stucco,SANDED)
  s.block(joint,endWall,10.411,10.478,-9.835,-9.442,coping,ALUMINUM)
  const a=s.turn(highWing,yardEdge(highWing),Math.atan(-.309))
  const w=(joint-highWing)*Math.hypot(1,.309),d=(endWall-highWing)*Math.hypot(1,.309)
  for(const [l,r,h] of [[0,w,9.228],[w,d,10.316]]){
    a.block(l,r,8.642,h,-.131,.015,stucco,SANDED)
    a.block(l,r,h,h+.053,-.154,.037,coping,ALUMINUM)
  }
  for(const [u,v,w,d,h] of [
    [16.887,-6.227,2.061,2.171,10.523],[18.605,-7.166,1.265,1.272,10.217],
    [15.792,-3.237,1.824,.337,9.762],[17.286,-.195,1.309,.919,9.927],
    [15.14,-1.56,.817,.459,10.451],[15.544,1.429,.864,.487,9.569],
    [18.568,-5.634,1.146,1.529,10.093],[15.158,-6.018,.997,.487,10.24],
  ]){
    s.box(u,(8.76+h)/2,v,w,h-8.76,d,'#a9a79b',LOUVER)
    s.box(u,h-.037,v,w+.077,.079,d+.062,roofSheet,ALUMINUM)
    if(d>1.34)fan(s,u,v,h,.339,detail)
    if(detail)s.box(u,h-.295,v+d/2+.014,w*.72,.247,.035,'#5e6766',LOUVER)
  }
  if(detail){
    for(const x of [15.328,16.528,17.728]){
      s.post(x,8.791,-8.616,.134,.649,zinc,8,.125,ALUMINUM)
      s.post(x,9.434,-8.616,.172,.084,silver,8)
    }
    for(const z of [-2.416,-2.678]){
      s.pipe([15.45,9.474,z],[17.789,9.474,z],.077,zinc)
      s.pipe([17.789,9.474,z],[17.789,9.474,-1.144],.077,zinc)
    }
  }
}

export function phoenixRoof(s:Section,film:Section|undefined,detail:boolean){
  deck(s)
  lantern(s,film,detail)
  monitor(s,detail)
  plant(s,detail)
  service(s,detail)
}
