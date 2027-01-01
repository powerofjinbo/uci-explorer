import {Section} from './construction'
import {ALUMINUM,CONCRETE,EXPOSED,SANDED,type XYZ,type Batch} from './mesh'
import {uciGreenhouseGrid as grid} from './surveySites'
import {courtPaving} from './highBayPaving'
import {access,ghApron,pitch} from './greenhouseGrade'
import {coolers,hall,landing,northShade,southShade,tanks,yard} from './uciGreenhousePlan'

const tube='#666d72',bright='#abb4b8',pipe='#879194'
function rail(s:Section,a:XYZ,b:XYZ,count:number){
  const at=(q:number,h:number):XYZ=>[a[0]+(b[0]-a[0])*q,a[1]+(b[1]-a[1])*q+h,a[2]+(b[2]-a[2])*q]
  for(const y of [.457,.971])s.pipe(at(0,y),at(1,y),y>.8?.024:.017,tube,7)
  for(let i=0;i<=count;i++){
    const [x,y,z]=at(i/count,0)
    s.post(x,y-.093,z,.022,1.071,tube,6,.022,ALUMINUM)
    s.post(x,y-.029,z,.063,.05,bright,8,.056,ALUMINUM)
  }
}

// A small retaining wall holds the pair of tanks above the rear yard.
// Beside it a steel guard descends at the grade of the southern walk.
function plinth(s:Section){
  s.block(-7.012,-6.854,-1.38,-.057,yard.south,11.604,'#8e8172',EXPOSED)
  s.block(-6.982,-2.388,-1.164,-.182,11.433,11.632,'#a79785',EXPOSED)
  s.box(-4.719,-.137,11.532,4.514,.091,.242,'#cec0aa',SANDED)
  rail(s,[-6.892,-.08,11.527],[-2.513,-.08,11.527],3)
  const high=(x:number)=>access(x)+.014
  const q=[-9.857,-6.079,-2.854,.091]
  for(let i=1;i<q.length;i++){
    const a=q[i-1],b=q[i]
    rail(s,[a,high(a),12.638],[b-.041,high(b),12.638],2)
  }

  const y=tanks.floor+.21,v=tanks.v+tanks.r+.213
  s.pipe([-5.32,y,v],[-1.137,y,v],.036,pipe,8)
  for(const u of tanks.u){
    // Service valves and coupling sleeves. Main pipe follows the tank feet.
    s.pipe([u-.082,y,v],[u+.072,y,v],.068,bright,8)
    s.pipe([u,y,v],[u,y+.18,v],.021,tube)
    s.pipe([u-.09,y+.18,v],[u+.092,y+.18,v],.017,'#994839',6)
    s.post(u,tanks.top-.031,tanks.v,.184,.078,'#a8a69d',12,.175)
  }
  s.pipe([-1.139,y,v],[-1.139,y,9.499],.036,pipe,8)
  for(let i=0;i<3;i++){
    const u=-2.13+i*.692
    s.box(u,.513,9.765,.549,.665,.533,'#989d9a',ALUMINUM)
    s.box(u,.855,9.765,.611,.052,.574,'#c2c1b9',ALUMINUM)
    s.pipe([u,y,9.989],[u,.261,9.989],.023,bright)
    s.pipe([u,.519,9.96],[u,.519,10.054],.206,'#4f5453',12)
    for(let j=0;j<8;j++){
      const a=j*Math.PI*.25,dx=.203*Math.cos(a),dy=.203*Math.sin(a)
      s.pipe([u,.519,10.064],[u+dx,.519+dy,10.064],.007,bright,4)
    }
    s.pipe([u,.519,10.061],[u,.519,10.081],.045,'#a2a299',8)
    s.box(u,.12,9.729,.042,.133,.388,tube,ALUMINUM)
  }
}

function galleryRun(s:Section){
  // The landing fills the gap in the canopy. All five nosings sit
  // slightly behind the front of their risers.
  const {west,north,south}=landing
  for(let j=1;j<landing.steps;j++){
    const a=west-j*pitch+.027
    s.box(a,ghApron.level(a,-4.4)!+.002,(north+south)/2,.04,.006,south-north-.074,'#686963')
  }
  for(const v of [north+.05,south-.05]){
    s.pipe([west,.25,v],[yard.west-.271,.25,v],.017,tube,6)
    for(const u of [west,yard.west-.296])s.post(u,-.214,v,.061,.037,bright,8,.055,ALUMINUM)
  }
  s.block(-7.034,-6.891,-1.435,-.193,-11.932,-9.052,'#988e7d',CONCRETE)
  s.block(-7.067,-6.859,-.207,-.15,-11.953,-9.045,'#cfc2af',SANDED)
  s.block(-7.031,-2.497,-1.367,-.314,-11.961,-11.803,'#908575',EXPOSED)
  s.block(-6.211,-6.026,-1.39,-.556,-16.56,-13.338,'#a99d91',EXPOSED)
  rail(s,[-6.954,-.157,-11.826],[-6.954,-.157,-9.225],2)
  rail(s,[-6.096,-.555,-13.296],[-3.069,-.381,-13.072],2)
}

function drains(s:Section){
  for(const v of [-37.213,-25.961]){
    const x=-1.956,y=ghApron.level(x,v)!
    s.box(x,y,v,1.085,.148,.717,'#a99f91',CONCRETE)
    s.box(x,y+.077,v,.828,.038,.511,'#484848')
    for(let i=-5;i<=5;i++)s.box(x+i*.071,y+.103,v,.018,.018,.505,tube,ALUMINUM)
  }
  // Each condenser in the two service lanes has a shallow pad. Its
  // concrete extends behind the feet, without bridging the access gap.
  for(const bank of [coolers.north,coolers.south]){
    const x=(bank.west+bank.east)*.5
    for(const v of bank.v){
      const y=ghApron.level(bank.east,v)!
      s.box(x,y-.139,v,bank.east-bank.west+.263,.394,1.456,'#b0a89c',CONCRETE)
    }
  }
}
export function greenhouseCourt(g:Batch){
  const s=new Section(g,grid)
  const mark=courtPaving(s,ghApron)
  for(const u of [13.282,14.819])
    s.box(u,-.044,-.116,.076,.315,18.341,'#61533d',EXPOSED)
  galleryRun(s)
  plinth(s)
  drains(s)
  for(const u of [-1.62,.57,3.42,5.768,7.992,10.943]){
    mark([u,hall.north-.044],[u,-11.81])
    mark([u,hall.south+.041],[u,11.872])
  }
  for(const x of [11.972,14.273,16.639,18.885]){
    mark([x,-11.359],[x,-9.982])
    mark([x,9.963],[x,11.748])
  }
  for(const v of [-8.793,-6.164,-2.391,.256,2.932,5.551,8.323])
    mark([-10.466,v],[-6.941,v])
  for(const x of [-13.236,-10.575,-8.864,-7.151,-5.44,-3.735,-2.024,-.314])mark([x,12.597],[x,13.928])
  for(const v of [-14.608,-11.932,-9.233,-5.814,-3.195,-.677,1.91,4.445,6.996,9.475,12.201])
    mark([-16.113,v],[-10.595,v],.074,'#d2cdc1',.009)
  for(const v of [-5.754,4.548]){
    for(let k=0;k<7;k++){
      const x=-16.037+k*.725
      mark([x,v],[x+1.023,v+2.339],.061,'#c8bb99',.01)
    }
  }
  // Caps at the vehicle-facing sides of the two shade houses.
  for(const h of [northShade,southShade]){
    const x=h.flap[0]-.39
    for(const v of h.vents){
      s.post(x,h.floor-.422,v,.094,.492,'#948781',8,.091,EXPOSED)
      s.post(x,h.floor+.069,v,.034,.065,bright,7,.034,ALUMINUM)
    }
  }
}
