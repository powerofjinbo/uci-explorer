import {Section} from './construction'
import {type XYZ,ALUMINUM,EXPOSED,PERFORATED_STEEL,TERRACE_PAVING} from './mesh'
import {outlineAt,studentMainGrid} from './surveySites'
import {northBank,westReturn,westEnd} from './studentSite'
import {terraceY as y} from './studentSouthPlan'
import {ink,graphite} from './studentDetails'

// The upper courtyard has square, four-sided seating distinct from
// the rows of picnic benches under the fabric at East Food Court.
// Positions use the 2026 orthophoto, not the earlier planter foliage.
const diagonal=Math.PI/4
export const westTables=[
  [-79.014,12.23,diagonal],[-77.362,10.841,diagonal],[-75.52,8.84,diagonal],
  [-76.53,13.98,diagonal],[-74.531,11.952,diagonal,true],
  [-69.737,13.157,diagonal,true],[-68.131,14.839,diagonal,true],
  [-73.49,19.218,0],[-70.827,19.229,0],[-66.201,19.216,0],
  [-61.624,19.226,0],[-57.77,19.253,0],[-52.482,19.234,0],[-46.309,20.402,diagonal],
] as const

// The powder-coated edges turn through a radius on both the wide tops
// and the short seats. Keep the grain and perforations off the rolled lip.
function rolledTop(e:Section,z:number,high:number,w:number,d:number,r:number,colour:string){
  const ring:XYZ[]=[]
  for(const [j,[sx,sz]] of [[1,1],[-1,1],[-1,-1],[1,-1]].entries()){
    for(let i=0;i<=3;i++){
      const a=(j+i/3)*Math.PI*.5
      ring.push(e.at((w*.5-r)*sx+Math.cos(a)*r,high,z+(d*.5-r)*sz+Math.sin(a)*r))
    }
  }
  const lower=ring.map(([x,y,v]):XYZ=>[x,y-.047,v])
  const center=e.at(0,high,z),low=e.at(0,high-.047,z)
  for(let i=0;i<ring.length;i++){
    const j=(i+1)%ring.length
    e.g.tri(center,ring[j],ring[i],colour,PERFORATED_STEEL)
    e.g.tri(low,lower[i],lower[j],colour)
    e.g.quad(ring[i],ring[j],lower[j],lower[i],colour,ALUMINUM)
  }
}

// One continuous bent tube under each end of the seat. The two sets
// nest at different heights at the centre of the table.
type Grade=(x:number,z:number)=>number|undefined
function sled(t:Section,x:number,b:number,open:boolean,high:boolean,grade?:Grade){
  let p:XYZ=[x,b+.69,.25]
  function to(h:number,v:number){
    // The soldered frame meets the sloping apron. Keep the tabletop
    // level and take up the difference in the upright tubes.
    let y=b
    if(grade&&h<.22){
      const [a,,d]=t.at(x,h,v)
      y=grade(a,d)??b
    }
    const q:XYZ=[x,y+h,v]
    t.pipe(p,q,.022,ink,6)
    p=q
  }
  const y=high?.068:.023,r=.081
  for(let i=0;i<=3;i++){
    const a=i*Math.PI/6
    to(y+r*(1-Math.sin(a)),.25+r*(1-Math.cos(a)))
  }
  if(open){to(y,.469);return}
  for(let i=0;i<=3;i++){
    const a=i*Math.PI/6
    to(y+r*(1-Math.cos(a)),.771-r*(1-Math.sin(a)))
  }
  to(.419,.771)
}

export function patioTable(e:Section,accessible=false,b=y+.012,grade?:Grade){
  const colour=accessible?'#f6bf27':'#204777'
  rolledTop(e,0,.766+b,1.049,1.049,.142,colour)
  for(const x of [-.253,.253])
    e.box(x,b+.687,0,.046,.086,.962,graphite,ALUMINUM)
  for(let i=0;i<4;i++){
    const t=e.turn(0,0,i*Math.PI*.5)
    const open=accessible&&i===3
    const offset=i%2?.319:.25
    for(const x of [-offset,offset])sled(t,x,b,open,i%2!==0,grade)
    if(open)continue
    rolledTop(t,.771,.459+b,.948,.278,.083,colour)
    t.box(0,b+.397,.771,.811,.039,.041,ink,ALUMINUM)
  }
}

export function westDining(s:Section){
  const x=-17.899,v=30.586
  const end=northBank-x
  const a=outlineAt(s.grid,[[westEnd,v],[x,v],[x,end],
    [northBank-westReturn,westReturn],[westEnd,westReturn]])
  s.g.cap(a,[],y+.011,'#c1b9a8',TERRACE_PAVING)
  s.lid(x-.093,x+.011,v,end,y+.016,'#ac9881',EXPOSED)
  const b=new Section(s.g,studentMainGrid)
  for(const [u,z,theta,ada] of westTables)patioTable(b.turn(u,z,theta),ada)
  // Two waste stations stay against the wide end piers of the railing.
  for(const x of [-75.091,-49.567]){
    const t=b.turn(x,19.566)
    for(const [j,p] of [-.297,.297].entries()){
      t.box(p,y+.435,0,.549,.879,.524,graphite,PERFORATED_STEEL)
      t.box(p,y+.849,0,.575,.102,.558,j?'#263b5a':ink,ALUMINUM)
      t.box(p,y+.904,0,.389,.013,.258,'#1a1e20')
    }
  }
}
