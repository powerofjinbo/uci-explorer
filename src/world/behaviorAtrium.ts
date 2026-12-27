import {ALUMINUM,GLASS,LIGHT,POLISHED,SANDED,TERRAZZO,type Batch} from './mesh'
import {Section} from './construction'
import {outlineAt,type XY} from './surveySites'
import {court,bridge,corner,glassStart,se,ivory,bronze,white,almond,
  shadow,gold,zinc,clay,glazing,pearl} from './behaviorPlan'

function hardware(t:Section,side:number){
  const z=.179
  t.box(0,court+1.12,z,.912,.082,.102,zinc,ALUMINUM)
  t.box(0,court+.13,z,.951,.222,.081,bronze,ALUMINUM)
  for(const u of [.481,-.481])t.box(u,court+1.176,z,.066,2.353,.092,ivory,ALUMINUM)
  for(const y of [.833,1.418])t.pipe([side*.333,court+y,.203],[side*.333,court+y,.343],.016,zinc)
  t.pipe([side*.333,court+.788,.343],[side*.333,court+1.462,.343],.019,zinc,9)
  t.box(-.153*side,court+2.258,.174,.38,.064,.147,bronze)
}

function curtain(s:Section,film:Batch|undefined,points:XY[],detail:boolean){
  for(let i=1;i<points.length;i++){
    const [x,v]=points[i-1],[a,b]=points[i]
    const len=Math.hypot(a-x,b-v),m=len*.5
    const t=s.turn(x,v,Math.atan2(b-v,a-x))
    if(!film){
      t.ribbon(0,len,court,bridge,0,Math.round(len/1.248),glazing,pearl,.079,court+2.463)
      continue
    }
    const glass=new Section(film,t.grid)
    glass.face(0,len,court,bridge,-.038,'#9dbcc4',GLASS)
    const n=Math.max(1,Math.round(len/1.352))
    for(let k=0;k<=n;k++)t.box(len*k/n,(court+bridge)*.5,.008,.066,bridge-court,.181,ivory,ALUMINUM)
    for(const y of [court+.079,court+2.406,9.777,10.639,12.716,bridge-.038])
      t.box(m,y,.029,len,.074,.132,white,ALUMINUM)
    t.box(m,court+.017,.004,len,.055,.545,zinc,ALUMINUM)
    if(i===2&&detail){
      hardware(t.turn(m-.519,0),1)
      hardware(t.turn(m+.519,0),-1)
      t.box(m,court+2.384,.117,2.187,.087,.25,white,ALUMINUM)
      t.box(m,court+2.513,.151,.633,.128,.219,bronze)
    }
  }
}
function lounge(s:Section){
  s.g.cap(outlineAt(s.grid,[[corner,-4.426],[glassStart,-4.426],[glassStart,se],
    [1.414,5.401],[-3.392,8.067],[corner,8.067]]),[],5.924,'#b6a18e',TERRAZZO)
  for(let i=0;i<4;i++){
    const x=1.512*i-2.541
    s.lid(x,x+1.459,-3.354,4.731,5.93,i%2?'#957465':'#657477',POLISHED)
    s.box(x+.624,14.146,2.433,.041,.113,6.769,pearl)
    for(const z of [.638,3.416])s.box(x+.614,14.071,z,.153,.026,1.035,'#fff0cf',LIGHT)
  }
  // The upper walkway around the two-storey lobby is visible through
  // the curtain wall. Its slab is set back from the glazing.
  s.box(-.013,10.493,-2.165,10.617,.361,4.555,almond,SANDED)
  s.box(0,11.685,.078,10.375,.083,.14,zinc,ALUMINUM)
  for(let i=-4;i<5;i++)s.box(i*1.179,11.158,.059,.043,1.103,.067,zinc,ALUMINUM)
  for(const x of [-3.173,2.686]){
    s.box(x,10.023,1.674,.759,8.295,.834,gold,SANDED)
    for(const y of [6.718,7.24,10.133,12.589])s.box(x,y,1.674,.773,.037,.849,shadow)
  }
  s.face(-5.559,5.59,court,bridge,-4.457,clay,SANDED)
  s.ribbon(-4.667,4.627,court,9.151,-4.219,7,'#565049',bronze,.079,8.293)
  s.ribbon(-4.557,4.933,10.667,13.417,-4.289,6,'#2a3844',bronze,.068,12.888)
  for(const dir of [-1,1]){
    s.box(dir*5.841,10.114,1.228,.583,8.398,10.539,'#796b61',SANDED)
    const t=s.turn(dir*4.599,2.604,dir*Math.PI*.5)
    for(const x of [-1.213,.029,1.271]){
      t.box(x,6.322,0,1.116,.272,.648,'#54473d')
      t.box(x,6.522,-.343,1.149,.668,.298,'#816d56')
      for(const a of [-.389,.389])t.box(x+a,6.066,.211,.058,.315,.059,zinc,ALUMINUM)
    }
  }
}
export function behaviorAtrium(s:Section,film:Batch|undefined,detail:boolean){
  curtain(s,film,[[corner,8.067],[-3.392,8.067],[1.414,5.401],[glassStart,se]],detail)
  if(film)lounge(s)
  const t=s.turn(glassStart,0,Math.PI/2)
  t.face(5.284,se,court,bridge,.01,gold,SANDED)
  t.box(7.192,11.816,.124,3.467,4.687,.214,almond,SANDED)
  s.box(.273,bridge+.136,5.104,10.104,.281,7.623,pearl,SANDED)
  for(const x of [-3.948,-1.556,.836,3.228]){
    s.box(x,bridge-.009,6.672,.029,.019,4.41,almond)
    if(detail)s.box(x+.732,bridge-.036,7.566,.298,.027,.139,'#fff2d7',LIGHT)
  }
  s.box(.214,14.219,se-.067,10.004,.083,.184,pearl,ALUMINUM)
  // Bronze return and shade at the inside of the tower.
  s.box(corner-.014,10.064,11.133,.182,8.306,6.187,clay,SANDED)
  s.face(corner,-3.437,8.167,8.304,8.112,white,GLASS)
}
