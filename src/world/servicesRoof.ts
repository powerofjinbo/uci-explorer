import type {Section} from './construction'
import {ALUMINUM,COATED_GLASS,MEMBRANE,SANDED} from './mesh'
import type {XY} from './surveySites'
import {metric,plan,rect} from './surveySites'
import {
  blockRoof,courtRoof,eastRim,eastRoof,hallRoof,northRoof,officeRim,
  officeTurn,titleRoof,westRoof,whiteTop,
} from './servicesPlan'
import {garden,lantern,offices,plant,terracotta} from './servicesFalls'
import {bone,cream,offwhite,plaster,redMetal,roofMetal,silver,stone,trim} from './servicesFabric'
import {membrane,membraneY} from './roofSurface'
import {plantBank,type Plant} from './plantBank'
import {exhaust} from './roofWorks'

// Fan curb centres traced separately on both white membranes. The large
// diagonal array follows the office grid, including the white roof patches.
export const officeUnits:Plant[]=[
  [-40.717,2.018,1.37,1.369,9.531,0],[-38.048,-.199,1.427,1.407,9.238,0],
  [-28.552,-3.143,1.398,1.362,9.147,0],[-26.019,-4.73,1.398,1.394,9.329,0],
  [-20.613,-1.934,1.338,1.351,9.559,0],[-24.243,.576,1.374,1.322,9.595,0],
  [-25.596,2.963,1.375,1.388,9.436,0],[-18.668,-7.214,1.405,1.374,9.472,0],
]
export const westUnits:Plant[]=[
  [-43.663,13.981,1.507,1.52,9.648,0],[-38.23,14.205,1.58,1.392,9.648,0],
]
const red='#a55a50'
function shortRoof(s:Section,ring:XY[],h:number,color:string){
  const net={x:[-53,7],z:[-20,30],mm:[[h,h],[h,h]]}
  membrane(s,net,ring,color)
}

// The membrane projects 22–24 cm beyond the recessed fascia at each
// splayed window band. Return it underneath so no raw roof triangle
// is exposed when looking up from the shaded pavement.
function flashing(s:Section,t:Section,w:number,d:number,net:typeof offices){
  const n=Math.ceil(w/.62)
  const edge=(i:number)=>{
    const x=i*w/n,h=membraneY(net,...metric(s.grid,...plan(t.grid,x,0)))
    return [t.at(x,h+.002,0),t.at(x,h-.075,0),t.at(x,h-.075,d-.012)]
  }
  let [a,b,c]=edge(0)
  t.g.tri(a,c,b,offwhite,ALUMINUM)
  for(let i=1;i<=n;i++){
    const [p,q,r]=edge(i)
    t.g.quad(b,q,p,a,offwhite,ALUMINUM)
    t.g.quad(c,r,q,b,stone,SANDED)
    a=p
    b=q
    c=r
  }
  t.g.tri(a,b,c,offwhite,ALUMINUM)
}

function rim(s:Section,path:XY[],edges:number[],h:number,lo:number,out:number,wall:string,
    net?:typeof offices){
  s.edges(path,(t,k,w)=>{
    if(!edges.includes(k))return
    if(net)flashing(s,t,w,out,net)
    t.block(-.031,w+.031,lo,h-.054,out-.202,out,wall,SANDED)
    t.block(-.037,w+.037,h-.054,h,out-.228,out+.032,offwhite,ALUMINUM)
  })
}

function skylight(s:Section,x:number,z:number,detail:boolean){
  const t=s.turn(x,z)
  const a=1.035,b=.773
  const h=8.224,u=8.453
  t.box(0,8.087,0,2.184,.276,2.186,'#90736b',ALUMINUM)
  t.box(0,h,0,2.203,.056,2.216,roofMetal,ALUMINUM)
  for(let k=0;k<4;k++){
    const e=t.turn(0,0,k*Math.PI/2)
    e.g.quad(e.at(-a,h,a),e.at(a,h,a),e.at(b,u,b),e.at(-b,u,b),'#c6cdc7',COATED_GLASS,1,1)
    if(detail){
      e.pipe([a,h,a],[b,u,b],.021,cream)
      e.box(0,h+.028,a+.024,2.155,.063,.062,stone,ALUMINUM)
    }
  }
  t.lid(-b,b,-b,b,u,'#b5c2c1',COATED_GLASS)
}

function eastPlant(s:Section,detail:boolean){
  const l=-3.562,r=1.258,a=7.099,b=20.25
  const surround=rect(l,a,r,b)
  membrane(s,plant,surround,red)
  s.edges(surround,(t,k,w)=>{
    t.block(0,w,7.916,9.975,-.21,0,k%2?redMetal:stone,SANDED)
    t.block(-.024,w+.024,9.975,10.042,-.235,.031,offwhite,ALUMINUM)
    if(detail){
      t.box(w/2,8.241,.071,w,.207,.171,'#814e46',ALUMINUM)
      t.box(w/2,9.667,.009,w,.019,.024,'#a5877f',ALUMINUM)
    }
  })
  for(const x of [-9.107,-5.428])for(const z of [14.26,17.93])skylight(s,x,z,detail)
  plantBank(s,terracotta,[
    [-6.915,26.634,2.93,1.441,9.071,-1],[-16.736,21.525,1.362,1.792,9.252,0],
  ],detail)
  if(!detail)return
  const runs=[[-6.739,25.915,-6.739,22.434],[-6.739,22.434,-1.489,22.434],[-1.489,22.434,-1.489,20.261],
    [-16.736,20.994,-16.736,21.985],[-16.736,21.985,-1.793,21.985]]
  for(const k of [-1,1]){
    for(const [x,z,a,b] of runs){
      const d=x===a?k*.073:0,v=z===b?k*.073:0
      s.pipe([x+d,8.314,z+v],[a+d,8.314,b+v],.043,silver)
    }
  }
  for(const [x,z] of [[-1.47,21.217],[-4.143,22.412],[-12.66,21.98],[-9.619,21.98],[-6.739,24.317]])
    s.box(x,8.192,z,.446,.172,.218,trim)
  for(const [x,z,r] of [[4.192,11.446,.305],[4.192,20.88,.268],[-11.945,8.903,.183],[-10.926,8.888,.17]]){
    exhaust(s,x,z,membraneY(terracotta,x,z)-.082,r,.44,silver)
  }
}

export function servicesRoof(s:Section,detail:boolean){
  membrane(s,garden,westRoof,'#cbbca5')
  membrane(s,lantern,hallRoof,'#ded6c6')
  membrane(s,offices,northRoof,'#d1c7b5')
  membrane(s,terracotta,eastRoof,red)
  rim(s,northRoof,[0,3,4,5,6,9],officeRim,7.43,-.012,plaster)
  rim(s,northRoof,[1,2],officeRim,7.497,-.24,plaster,offices)
  rim(s,westRoof,[0,3,4,5,6,7],whiteTop,7.658,-.021,plaster)
  rim(s,eastRoof,[0,2,4,6,8,9,10],eastRim,7.682,-.216,bone,terracotta)
  rim(s,eastRoof,[1,3,5,7,11],eastRim,7.665,-.012,bone)
  shortRoof(s,blockRoof,4316,'#a06055')
  shortRoof(s,titleRoof,3322,'#7e776d')
  shortRoof(s,courtRoof,4291,'#9a9184')
  // Sloped white patches cross the diagonal drainage planes. The
  // equipment curbs and pipe runs above them remain level.
  for(const [u,v,w,d] of [[-27.312,-3.91,7.412,3.556],[-24.931,1.52,3.951,2.933],
    [-20.649,-1.884,3.98,3.113],[-18.638,-7.15,3.666,3.281]]){
    const p=s.turn(u,v,officeTurn)
    const points:XY[]=rect(-w/2,-d/2,w/2,d/2).map(([x,z])=>[
      u+x*Math.cos(officeTurn)-z*Math.sin(officeTurn),
      v+x*Math.sin(officeTurn)+z*Math.cos(officeTurn),
    ])
    membrane(s,offices,points,'#eae4d9',[],.021)
    if(detail)p.box(0,membraneY(offices,u,v)+.089,0,w-.45,.058,.123,roofMetal,ALUMINUM)
  }
  plantBank(s,offices,officeUnits,detail,officeTurn)
  plantBank(s,garden,westUnits,detail)
  eastPlant(s,detail)
  if(!detail)return
  s.box(-48.592,3.495,15.665,1.723,.337,1.35,roofMetal,MEMBRANE)
  s.box(-48.589,3.746,15.661,.936,.199,.633,offwhite,ALUMINUM)
  for(const [x,z] of [[-23.13,5.781],[-31.222,-4.487],[-36.862,15.688],[-44.572,16.418]]){
    const r=z>11?garden:offices
    exhaust(s,x,z,membraneY(r,x,z)-.068,.149,.411,silver)
  }
}
