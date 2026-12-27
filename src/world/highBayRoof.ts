import type {Section} from './construction'
import {ALUMINUM,LOUVER,MEMBRANE,PERFORATED_STEEL,SANDED} from './mesh'
import {east,highBayOutline,north,returnU,returnV,rim,south,west} from './highBayPlan'

const gravel='#a38b89',pad='#a45a53',zinc='#c7c7be',base='#6f6865',trim='#a67465'

// The roof falls to a point just inside the north-west parapet. Three
// planes fitted to the scan meet here. A single horizontal lid would
// bury the low drain and cut through the sheets along the opposite edge.
const drainU=1.05,drainV=-10.85,low=19.629
const across=(u:number)=>Math.max(.0248*(drainU-u),.022*(u-drainU))
export const roofY=(u:number,v:number)=>low+Math.max(across(u),.022*(v-drainV))
const crease=(u:number)=>drainV+across(u)/.022

function membrane(s:Section){
  const p=(u:number,v:number)=>s.at(u,roofY(u,v),v)
  const sheet=(a:number,b:number,v0:number,v1:number,d0:number,d1:number)=>{
    s.g.quad(p(a,v0),p(a,d0),p(b,d1),p(b,v1),gravel,MEMBRANE)
    s.g.mapUV(a,v0,a,d0,b,d1,b,v1)
  }
  const l=crease(west),r=crease(east),k=crease(returnU)
  sheet(west,drainU,north,north,l,drainV)
  sheet(drainU,returnU,north,north,drainV,k)
  sheet(returnU,east,returnV,returnV,k,r)
  sheet(west,drainU,l,drainV,south,south)
  sheet(drainU,east,drainV,r,south,south)
}

// Brick-red strips visible in both surveys. Follow the roof pitch on
// either side of each valley and stop short of the parapet flashing.
function walkPads(s:Section){
  const draw=(a:number,b:number,v:number,d:number)=>{
    const nu=Math.ceil(b-a),nv=Math.ceil(d-v)
    const p=(u:number,z:number)=>s.at(u,roofY(u,z)+.014,z)
    for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){
      const l=a+(b-a)*i/nu,r=a+(b-a)*(i+1)/nu
      const z=v+(d-v)*j/nv,q=v+(d-v)*(j+1)/nv
      s.g.quad(p(l,z),p(l,q),p(r,q),p(r,z),pad,MEMBRANE)
      s.g.mapUV(z,l,q,l,q,r,z,r)
    }
  }
  draw(-8.55,10.13,1.81,2.56)
  draw(-6.16,-5.4,.34,1.81)
  draw(-6.16,-5.4,2.56,3.84)
  draw(9.01,13.88,1.07,1.81)
  draw(10.13,11.83,1.81,2.21)
  draw(9.01,9.78,2.56,7.4)
  draw(4.72,9.78,7.4,8.14)
  draw(.27,5.72,-9.56,-8.81)
  draw(4.96,5.72,-8.81,-.86)
  draw(3.69,5.72,-.86,-.14)
  draw(5.72,11.99,-4.56,-3.77)
  draw(11.23,11.99,-5.71,-4.56)
  draw(11.23,11.99,-3.77,1.07)
  draw(7.6,8.37,-3.77,-1.34)
  draw(6.91,8.37,-1.34,-.54)
  draw(6.91,7.66,-.54,1.81)
}

function coping(s:Section,detail:boolean){
  s.edges(highBayOutline,(t,i,w)=>{
    const fold=i%2*.005
    // Separate inner flashing and folded cap. The outside masonry runs
    // straight up past the membrane and stops at the cap's drip edge.
    t.block(0,w,19.51,rim-.07,-.31,-.018,'#88746f',SANDED)
    t.box(w/2,rim-.045+fold,-.132,w+.084,.09,.384,trim,ALUMINUM)
    if(!detail)return
    t.box(w/2,rim-.113,.015,w,.052,.054,'#714738',ALUMINUM)
    const n=Math.ceil(w/3.65)
    for(let j=1;j<n;j++)t.box(j*w/n,rim-.008,-.132,.023,.036,.388,'#946254',ALUMINUM)
  })
}

function fittings(s:Section,detail:boolean){
  const cap=(u:number,v:number,r:number,h:number)=>{
    const y=roofY(u,v),n=detail?16:8
    s.post(u,y-.046,v,r*.92,.16,base,n,r*.86)
    s.post(u,y+.103,v,r*.64,h*.61,zinc,n,r*.67,ALUMINUM)
    s.post(u,y+h*.67,v,r*.71,h*.16,'#4b4946',n)
    s.post(u,y+h*.82,v,r,h*.18,zinc,n,r*.66,ALUMINUM)
    if(detail)s.post(u,y+h*.81,v,r*1.02,.039,'#dbdbd1',n,r*1.02,ALUMINUM)
  }
  cap(-8.08,.81,.82,1.23)
  cap(-7.36,3.55,.43,.72)
  cap(4.05,-3.01,.46,.83)
  cap(6.31,-9.25,.38,.75)
  cap(7.43,5.35,.4,.74)
  cap(13.74,3.05,.39,.63)

  // The rectangular unit has a tall narrow upper section and a lower
  // return that projects to the side, readily separated in the scan.
  s.block(9.19,10.48,19.82,20.14,-2.43,1.17,base)
  s.block(9.28,10.4,20.14,21.12,-2.36,1.11,'#a7a69f',LOUVER)
  s.box(9.84,21.155,-.625,1.22,.075,3.59,zinc,ALUMINUM)
  s.block(7.69,9.28,19.86,20.19,-.44,1.18,'#abab9f',ALUMINUM)
  s.block(9.57,10.88,19.85,20.48,-3.27,-2.36,'#b8b7ac',ALUMINUM)
  s.box(6.01,20.23,6.92,1.9,.52,1.59,'#918e84',LOUVER)
  s.box(6.01,20.508,6.92,1.99,.07,1.65,zinc,ALUMINUM)
  s.box(11.49,20.25,-5.39,.68,.69,.84,zinc,ALUMINUM)
  if(!detail)return
  for(const u of [9.25,10.42])for(const z of [-2.27,-1.13,-.1,1.01])
    s.box(u,20.64,z,.05,.99,.063,zinc,ALUMINUM)
  for(let j=0;j<4;j++)s.box(5.34+.44*j,20.55,6.92,.039,.041,1.63,'#95948d',ALUMINUM)
  for(let j=0;j<3;j++)s.box(7.16+.53*j,20.108,7.07,.47,.095,1.28,'#807775',PERFORATED_STEEL)
  // The open frame to the west of the hatch sits on four low feet.
  for(const u of [2.19,3.57])for(const v of [4.91,5.92])s.box(u,20.067,v,.087,.29,.084,base,ALUMINUM)
  for(const v of [4.91,5.92])s.box(2.88,20.22,v,1.53,.062,.072,zinc,ALUMINUM)
  for(const u of [2.19,2.88,3.57])s.box(u,20.229,5.4,.065,.065,1.14,zinc,ALUMINUM)
  const stud=(u:number,v:number)=>{
    const y=roofY(u,v)
    s.post(u,y-.009,v,.134,.041,base,7)
    s.post(u,y+.023,v,.073,.265,'#77716c',7,.073,ALUMINUM)
    s.post(u,y+.288,v,.087,.039,'#c8b9ac',7,.087,ALUMINUM)
  }
  for(let i=0;i<6;i++)stud(-7.13+3.51*i,-7.59)
  for(let i=0;i<5;i++)stud(-7.13+3.09*i,7.83)
  for(const u of [11.15,14.01,16.85,19.68]){
    stud(u,-2.72)
    stud(u,7.75)
  }
  for(const v of [-4.52,-1.43,4.68])stud(-7.13,v)
  for(const [u,v] of [[10.19,-5.15],[13.99,.43],[19.71,1.08],[13.99,1.96],[-9.89,1.3]])stud(u,v)
}

export function highBayRoof(s:Section,detail:boolean){
  membrane(s)
  coping(s,detail)
  if(detail)walkPads(s)
  fittings(s,detail)
}
