import {Section} from './construction'
import {ALUMINUM,EXPOSED,MOWN,PERFORATED_STEEL,type Batch,type XYZ} from './mesh'
import {courtPaving} from './highBayPaving'
import {mstbGrid} from './surveySites'
import {backEdge,centreLine,frontEdge,rampEdge,wallLine} from './mstbApproach'
import {mstbField as field} from './mstbSite'
import {mstbStems} from './mstbVines'

const level=(u:number,v:number)=>field.level(u,v)!
const black='#343a38'

// Small ring-and-post bicycle stands parallel to the west end of
// the front walk. Their loops are perpendicular to the building.
function stand(s:Section,u:number,v:number){
  const y=level(u,v)
  s.post(u,y-.035,v,.041,.983,black,8,.041,ALUMINUM)
  s.post(u,y+.932,v,.046,.056,'#404544',8,.031,ALUMINUM)
  s.post(u,y-.013,v,.098,.026,black,8,.094,ALUMINUM)
  const q=(i:number):XYZ=>{
    const a=i*Math.PI/8
    return [u,y+.566+.253*Math.cos(a),v+.253*Math.sin(a)]
  }
  for(let j=0;j<16;j++)s.pipe(q(j),q(j+1),.019,black,5)
}

function bin(s:Section,u:number,v:number,blue:boolean){
  const h=level(u,v),metal=blue?'#436e91':'#87847d'
  s.post(u,h-.051,v,.324,.186,'#68665d',12,.353,ALUMINUM)
  s.post(u,h+.114,v,.351,.717,'#bab4a5',12,.368,PERFORATED_STEEL)
  s.post(u,h+.814,v,.385,.073,metal,12,.387,ALUMINUM)
  s.post(u,h+.878,v,.387,.115,metal,12,.288,ALUMINUM)
  s.post(u,h+.99,v,.184,.009,'#373a39',12)
}

// Pale precast furniture in the two cutouts along the cycle path.
// The seat and table supports share the same plinth beneath the top.
function westSeats(s:Section){
  const white='#d8cdbb',shadow='#ae9f89'
  for(const [x,z] of [[-44.526,-13.193],[-44.397,-7.839]]){
    const y=level(x,z)
    for(const k of [-1,1]){
      s.box(x,y+.094,z+k*.312,1.423,.218,.155,shadow,EXPOSED)
      s.box(x,y+.408,z+k*.312,.288,.569,.155,'#b3a58c',EXPOSED)
      s.box(x+k*.644,y+.253,z,.186,.284,.537,shadow,EXPOSED)
      s.box(x+k*.644,y+.407,z,.302,.091,.965,white,EXPOSED)
    }
    s.box(x,y+.708,z,.702,.107,1.062,white,EXPOSED)
  }
}

export function mstbCourt(g:Batch){
  const s=new Section(g,mstbGrid),mark=courtPaving(s,field)
  const p=([x,y,z]:XYZ)=>s.at(x,y,z)
  for(const {a,b,c,finish} of field.faces)if(finish==='step')
    g.tri(p(a),p(b),p(c),'#829653',MOWN)

  // Pavement saw cuts align with the ten-foot module under both
  // colonnades. End the joints at the planting pockets.
  for(let i=-15;i<=14;i++){
    const x=i*3.048
    mark([x,frontEdge+.022],[x,backEdge-.022],.015,'#938a7f')
  }
  mark([-46.797,centreLine],[45.479,centreLine],.012,'#a19888')
  for(const x of [-3.155,-1.526,0,1.526,3.155])
    mark([x,backEdge+.044],[x,-18.114])
  for(const z of [-21.468,-19.841])mark([-3.219,z],[3.219,z])
  for(let i=0;i<13;i++){
    const z=-21.404+i*3.048
    mark([43.488,z],[45.415,z])
  }
  mark([45.476,backEdge+.026],[45.476,18.289],.023)
  for(const z of [-3.277,-1.526,0,1.526,3.277]){
    mark([-46.8,z],[-40.529,z])
    mark([40.524,z],[43.444,z])
  }
  for(const x of [-44.094,-42.188,42.148])mark([x,-3.298],[x,3.296])
  for(const x of [-17.854,-15.134,-12.414,-9.694,-6.974]){
    const z=wallLine(x)-.036
    mark([x,z],[x+2.422,z-4.269],.014)
  }
  for(const [x,end] of [[-4.54,-2.41],[1.99,4.189]]){
    for(const z of [-36.334,-34.559,-32.763,-30.981]){
      if(z<rampEdge(x))mark([x+.017,z],[end-.024,z])
    }
  }
  for(const [x,d,z] of [[13.12,14.871,-34.315],[25.607,27.467,-30.177]])
    for(let v=z;v<frontEdge;v+=1.914)mark([x+.024,v],[d-.019,v])

  for(let j=0;j<14;j++)stand(s,-36.619+j*.938,-24.239)
  bin(s,-16.284,-35.337,true)
  bin(s,-15.536,-34.925,false)
  westSeats(s)
  mstbStems(s)
}
