import type {Batch} from './mesh'
import {ALUMINUM,GLASS,LOUVER,PLINTH_BLOCK,SANDED,TILE_BASE} from './mesh'
import type {Inscriptions} from './craft'
import {Section} from './construction'
import {phoenixGrid} from './surveySites'
import {phoenixGlass} from './phoenixGlass'
import {phoenixShed,raked} from './phoenixSteel'
import {phoenixRoof} from './phoenixRoof'
import {phoenixRoom} from './phoenixRoom'
import {beamAngle,beamLine,bronze,buff,coping,corner,curtainBack,endWall,floor,frame,highWing,joint,
  lowGlass,lowWest,paint,roofSheet,plantEnd,portalBack,rear,reveal,serviceBack,shed,silver,steel,
  stucco,threshold,west,yardEdge,zinc} from './phoenixPlan'

// The return to the park is a re-entrant corner. The conspicuous high
// end pier sits in front of the glazed doors with a recess for bins.
function arrival(s:Section,detail:boolean){
  s.block(-19.47,west,3.992,11.608,rear,curtainBack,buff,PLINTH_BLOCK)
  s.block(-19.493,west+.018,11.608,11.669,rear-.028,curtainBack+.026,coping,SANDED)
  s.block(-19.547,-19.313,3.962,8.981,-13.732,-11.258,buff,PLINTH_BLOCK)
  s.block(-19.47,west,3.921,9.026,-10.136,rear,buff,PLINTH_BLOCK)
  s.block(-19.569,-19.29,8.981,9.043,-13.759,-11.232,coping)
  // The lower wing slips behind a free-standing, stepped concrete header.
  s.block(-5.346,lowGlass,3.869,9.977,6.119,8.047,buff,PLINTH_BLOCK)
  s.block(-5.346,lowGlass,8.019,9.586,3.091,6.129,buff,PLINTH_BLOCK)
  s.block(-5.373,-3.972,9.977,10.043,6.089,8.07,coping,SANDED)
  // A narrow rising blade stands parallel to the transverse steel.
  // Seen edge on from the terrace, just its near end clears the portal.
  const upper=s.turn(0,4.696,beamAngle)
  const l=-5.039/Math.cos(beamAngle),r=-1.702/Math.cos(beamAngle)
  upper.block(l,r,8.857,11.137,-.165,.165,buff,PLINTH_BLOCK)
  raked(upper,l,r,11.302,12.258,0,.356,1.138,buff,PLINTH_BLOCK)
  s.block(-5.343,-5.119,3.071,9.481,13.835,15.962,buff,PLINTH_BLOCK)
  s.block(-5.119,-3.374,3.046,9.438,14.864,15.088,buff,PLINTH_BLOCK)
  s.block(-6.821,lowGlass,3.73,11.574,corner-.04,portalBack,buff,PLINTH_BLOCK)
  const wall=s.turn(-5.013,0,Math.PI/2)
  raked(wall,rear,beamLine(-5.013),shed(rear)-.154,shed(beamLine(-5.013))-.154,
    0,.181,4.242,bronze,ALUMINUM)
  s.block(-6.158,-4.718,3.926,11.645,rear,-9.274,buff,PLINTH_BLOCK)
  const eave=s.turn(lowWest,0,Math.PI/2)
  eave.block(8.036,13.873,8.322,9.038,-.067,.096,steel,ALUMINUM)
  eave.block(8.036,13.873,9.038,9.121,-.088,.116,silver,ALUMINUM)
  if(!detail)return
  for(const v of [8.592,9.809,11.026,12.243,13.46])
    s.box(-4.535,8.492,v,1.25,.174,.099,paint,ALUMINUM)
  for(const h of [5.076,7.998])s.box(-5.354,h,7.119,.027,.03,1.833,'#967e65')
}

// A narrow keyhole cuts through the profiled metal wall on the hill side.
function north(s:Section,film:Section|undefined,detail:boolean){
  const u=-11.43,v=rear+.12
  const e=s.turn(u,v,Math.PI),f=film?.turn(u,v,Math.PI)??e
  const bottom=floor+.152,neck=7.754,crown=8.921,top=shed(rear)-.126
  const small=.448,large=1.052
  e.block(-5.388,3.961,4.004,bottom,-.218,.122,buff,PLINTH_BLOCK)
  e.block(-5.388,3.961,crown,top,-.218,.122,bronze,ALUMINUM)
  for(const d of [-1,1]){
    const side=d<0?-5.388:3.961
    e.block(Math.min(side,d*small),Math.max(side,d*small),bottom,neck,-.218,.122,bronze,ALUMINUM)
    const x=d*large,a=d*small
    e.block(Math.min(side,x),Math.max(side,x),neck,crown,-.218,.122,bronze,ALUMINUM)
    const p=e.at
    const wedge=(z:number)=>[p(a,neck,z),p(x,neck,z),p(x,crown,z)]
    const [l,m,b]=wedge(.122),[r,n,c]=wedge(-.218)
    if(d>0){
      e.g.tri(l,m,b,bronze,ALUMINUM)
      e.g.tri(r,c,n,bronze,ALUMINUM)
      e.g.quad(l,b,c,r,bronze,ALUMINUM)
    }else{
      e.g.tri(l,b,m,bronze,ALUMINUM)
      e.g.tri(r,n,c,bronze,ALUMINUM)
      e.g.quad(r,c,b,l,bronze,ALUMINUM)
    }
    e.pipe([a,neck,.125],[x,crown,.125],.029,silver)
    e.box(a,(bottom+neck)/2,.125,.058,neck-bottom,.062,silver,ALUMINUM)
  }
  f.face(-small,small,bottom,neck,.031,frame,GLASS)
  const p=f.at,a=p(-small,neck,.031),b=p(small,neck,.031)
  const c=p(large,crown,.031),d=p(-large,crown,.031)
  f.g.quad(a,b,c,d,frame,GLASS)
  if(film){
    f.face(small,-small,bottom,neck,.031,frame,GLASS)
    f.g.quad(d,c,b,a,frame,GLASS)
  }
  for(const y of [neck,crown])e.box(0,y,.122,y===neck?small*2:large*2,.059,.076,silver,ALUMINUM)
  if(!detail)return
  for(let i=-15;i<=11;i++){
    const x=i*.337
    const h=Math.abs(x)>large?bottom:crown
    e.box(x,(top+h)/2,.141,.039,top-h,.045,'#71665a',ALUMINUM)
  }
  e.box(-3.554,5.867,.261,.837,2.046,.278,'#948574',ALUMINUM)
  e.face(-3.913,-3.182,5.361,6.683,.407,'#796a5b',LOUVER,8)
}

// The tilted blade at the other end has two sloped edges. Model the
// inclined face as a solid so its top and ends read from the service road.
function southernBlade(s:Section){
  const {g,at}=s
  const back=6.917
  const row=(z:number,y:number,x:number)=>at(x,y,z)
  const section=(z:number,y:number)=>[row(z,3.035,5.774),row(z,3.035,highWing),
    row(z,y,highWing),row(z,y,5.021)]
  const a=section(back,9.713),b=section(15.028,11.593)
  // The top of the projecting end leans back into the wing.
  b[2]=row(13.961,11.349,highWing)
  b[3]=row(13.961,11.349,5.021)
  for(let i=0;i<4;i++){
    const j=(i+1)%4
    g.quad(a[i],a[j],b[j],b[i],i===2?coping:'#68645d',i===2?SANDED:TILE_BASE)
  }
  g.quad(a[3],a[2],a[1],a[0],stucco,SANDED)
  g.quad(b[0],b[1],b[2],b[3],'#71685e',TILE_BASE)
  const door=s.turn(highWing,11.822,-Math.PI/2)
  door.block(0,1.177,4.258,6.737,-.086,.026,'#877d6d',ALUMINUM)
  door.box(.102,5.205,.061,.088,.092,.103,silver,ALUMINUM)
  door.box(.547,6.97,.127,.338,.16,.276,zinc,ALUMINUM)
}

function kitchen(s:Section,detail:boolean){
  s.block(lowWest,highWing,3.518,threshold,-9.904,-9.644,stucco,SANDED)
  s.block(-.955,highWing,4.034,5.423,plantEnd-.1,-9.884,buff,PLINTH_BLOCK)
  s.block(-.955,highWing,5.423,8.821,plantEnd-.098,-9.884,bronze,ALUMINUM)
  s.block(6.419,highWing,3.851,threshold,-9.899,serviceBack,stucco,SANDED)
  s.block(highWing,joint,3.984,threshold,serviceBack,serviceBack+.229,stucco,SANDED)
  s.block(joint,endWall,3.014,threshold,-9.812,-9.528,stucco,SANDED)
  s.block(joint,joint+.207,3.574,threshold,-9.532,serviceBack+.131,stucco,SANDED)
  s.block(endWall-.189,endWall,2.816,threshold,-9.533,yardEdge(endWall),stucco,SANDED)
  const e=s.turn(highWing,yardEdge(highWing),Math.atan(-.309))
  const length=(endWall-highWing)*Math.hypot(1,.309)
  e.block(0,length,2.648,threshold,-.259,0,stucco,SANDED)
  for(const h of [4.742,6.838,8.499])e.box(length/2,h,.006,length,.027,.017,'#9d9385')
  for(let j=1;j<4;j++)e.box(length*j/4,6.238,.004,.016,4.768,.028,'#9e9387')
  const walk=s.turn(0,serviceBack,Math.PI)
  walk.block(-12.469,-8.762,4.482,7.227,-.076,2.817,'#bab5aa',ALUMINUM)
  walk.block(-12.502,-8.729,7.227,7.297,-.085,2.854,roofSheet,ALUMINUM)
  s.block(-2.483,-2.319,4.229,9.398,plantEnd,rear,buff,PLINTH_BLOCK)
  s.block(-2.321,-.937,4.298,9.398,plantEnd,plantEnd+.156,buff,PLINTH_BLOCK)
  if(!detail)return
  for(const x of [-12.152,-10.379,-9.079])walk.box(x,5.857,2.823,.047,2.593,.049,zinc,ALUMINUM)
  for(const x of [-8.024,-13.537]){
    walk.box(x,5.843,.031,1.148,2.368,.124,'#9e9785',ALUMINUM)
    walk.box(x+.412,5.757,.117,.163,.037,.056,reveal,ALUMINUM)
    walk.box(x,7.381,.13,.346,.141,.19,steel,ALUMINUM)
  }
  const ladder=s.turn(highWing,-9.327,-Math.PI/2)
  for(const x of [-.234,.234]){
    ladder.post(x,4.552,.217,.025,5.756,silver,6)
    for(const y of [5.313,6.725,8.111,9.28])ladder.pipe([x,y,.217],[x,y,-.042],.021,zinc,5)
    ladder.pipe([x,10.293,.217],[x,10.293,-.138],.025,silver)
  }
  for(let i=0;i<19;i++)ladder.box(0,4.921+i*.286,.217,.487,.026,.031,zinc,ALUMINUM)
}

export function phoenix(g:Batch,text?:Inscriptions,glass?:Batch){
  const s=new Section(g,phoenixGrid),film=glass&&new Section(glass,phoenixGrid)
  const detail=!!(glass||text)
  phoenixShed(s,detail)
  phoenixRoof(s,film,detail)
  arrival(s,detail)
  north(s,film,detail)
  southernBlade(s)
  kitchen(s,detail)
  phoenixGlass(s,film,text)
  if(detail)phoenixRoom(s,text)
}
