// Survey of the two residence towers above the Brandywine commons.
// Plan positions are fitted to laser returns on the walls and roofs. Bay
// edges and window lines come from a joint fit of six street photographs
// against the same returns. Heights are metres on the terrain datum.
import {axis,metric,plan,type Axis,type XY} from './surveySites'

export type Span=[number,number]
export type GridName='a'|'b'

// Zero-rotation frame at the centre of the surveyed footprint.
export const towerOrigin:Axis=axis(335.18,44.62,0)
// The towers fold about a common 20 degree bend. The north-west and
// south-east wings follow grid a, the other two follow grid b.
export const towerBend=Math.PI/9
export const gridA:Axis=axis(335.18,44.62,.2133)
export const gridB:Axis=axis(335.18,44.62,.2133-towerBend)
export const towerGrids:Record<GridName,Axis>={a:gridA,b:gridB}
// Convert wing coordinates to the zero-rotation frame and to each other.
export const towerPlan=(grid:GridName,a:number,b:number):XY=>metric(towerOrigin,...plan(towerGrids[grid],a,b))
export const towerWing=(grid:GridName,u:number,v:number):XY=>metric(towerGrids[grid],...plan(towerOrigin,u,v))
export const towerSwap=(from:GridName,a:number,b:number):XY=>
  metric(towerGrids[from==='a'?'b':'a'],...plan(towerGrids[from],a,b))

export const terrace=15.55
export const pavilionTop=19.55
export const towerUnder=19.8
export const storey=3.245
export const storeys=5
// Centre line of each spandrel band, one per residence floor.
export const bands=Array.from({length:storeys},(_,i)=>19.84+storey*i)
export const bayTop=36.5
export const bayRoof=36.41
export const deck=36.33
export const linkRoof=36.28
export const parapet=37.69
export const parapetDepth=.46
// Precast lifts share this joint spacing with the narrow strip windows.
export const joints=Array.from({length:storeys+1},(_,i)=>19.415+storey*i)

// Heights of the curtain-wall members above a band centre.
export const cell={glass:.2,rail:1,head:2.6,top:3.075}
export const fascia=35.9

export type Side='n'|'s'|'e'|'w'
export type Wall={
  name:string,grid:GridName,side:Side,plane:number,span:Span
  // Most walls run from the terrace to the parapet.
  y?:number,top?:number
}
// Laser returns stop at this height below the south-east wing's end, which
// cantilevers over the street lobby. The north-east end runs to the ground.
export const cantilever=18.6
// Visible faces of the precast shells. `plane` is the finished face.
export const walls:Wall[]=[
  {name:'nw-north',grid:'a',side:'n',plane:-27.686,span:[-25.2,16.49]},
  {name:'nw-south',grid:'a',side:'s',plane:-11.889,span:[-32.938,5.69]},
  {name:'nw-end',grid:'a',side:'w',plane:-32.938,span:[-19.24,-11.889]},
  {name:'nw-return',grid:'a',side:'n',plane:-19.24,span:[-32.938,-25.2]},
  {name:'nw-recess',grid:'a',side:'w',plane:-25.2,span:[-27.686,-19.24]},
  {name:'ne-north',grid:'b',side:'n',plane:-21.656,span:[24.95,42.688]},
  {name:'ne-jog',grid:'b',side:'w',plane:24.95,span:[-21.656,-20.37]},
  {name:'ne-south',grid:'b',side:'s',plane:-5.916,span:[21.4,39.928]},
  {name:'ne-end',grid:'b',side:'e',plane:42.688,span:[-21.656,-15.3]},
  {name:'ne-step',grid:'b',side:'e',plane:39.928,span:[-15.3,-5.916]},
  {name:'ne-notch',grid:'b',side:'s',plane:-15.3,span:[39.928,42.688]},
  {name:'sw-north',grid:'b',side:'n',plane:4.091,span:[-29.942,9.08]},
  {name:'sw-south',grid:'b',side:'s',plane:19.945,span:[-29.942,10.9]},
  {name:'sw-end',grid:'b',side:'w',plane:-29.942,span:[4.091,19.945]},
  {name:'se-north',grid:'a',side:'n',plane:2.44,span:[19.45,38.005]},
  {name:'se-south',grid:'a',side:'s',plane:18.198,span:[16.95,34.489]},
  {name:'se-end',grid:'a',side:'e',plane:38.005,span:[2.44,8.755],y:cantilever},
  {name:'se-step',grid:'a',side:'e',plane:34.489,span:[2.44,18.198]},
  {name:'se-notch',grid:'a',side:'s',plane:8.755,span:[34.489,38.005],y:cantilever},
  {name:'se-bend',grid:'a',side:'w',plane:16.95,span:[15.03,18.198]},
  // Terrace walls on both sides of the passage below the link.
  {name:'nw-passage',grid:'a',side:'s',plane:-11.889,span:[5.69,13.3],top:towerUnder},
  {name:'nw-pier',grid:'a',side:'e',plane:13.3,span:[-14.4,-11.889],top:towerUnder},
  {name:'sw-passage',grid:'b',side:'n',plane:4.091,span:[9.08,11.7],top:towerUnder},
  {name:'sw-pier',grid:'b',side:'e',plane:11.7,span:[4.091,6.855],top:towerUnder},
  {name:'se-passage',grid:'a',side:'n',plane:2.44,span:[13.34,19.45],top:towerUnder},
]
export const wall=(name:string)=>walls.find(w=>w.name===name)!

// Projecting bays, measured along the wing. `out` points to the end of
// the wing, where a short bay has its single window.
export type Bay={
  name:string,wall:string,span:Span,long:boolean,out:1|-1
  // A window in the return faces a strip-lit gap. Other returns are solid.
  low:'window'|'panel'|'none',high:'window'|'panel'|'none'
  // The run carries on as a plain panel to the link or the stair.
  fill?:number,shade?:boolean
}
export const bayProjection=.99
export const bays:Bay[]=[
  {name:'n1',wall:'sw-north',span:[-25.75,-21.59],long:false,out:-1,low:'panel',high:'window'},
  {name:'n2',wall:'sw-north',span:[-18.48,-10.45],long:true,out:-1,low:'window',high:'window'},
  {name:'n3',wall:'sw-north',span:[-7.3,.77],long:true,out:-1,low:'window',high:'window'},
  {name:'n4',wall:'sw-north',span:[4.09,8.6],long:false,out:1,low:'window',high:'none',fill:9.08},
  {name:'s1',wall:'sw-south',span:[-29.77,-25.59],long:false,out:-1,low:'panel',high:'window',shade:true},
  {name:'s2',wall:'sw-south',span:[-22.46,-14.37],long:true,out:-1,low:'window',high:'window',shade:true},
  {name:'s3',wall:'sw-south',span:[-11.25,-3.02],long:true,out:-1,low:'window',high:'window',shade:true},
  {name:'s4',wall:'sw-south',span:[.04,4.21],long:false,out:1,low:'window',high:'panel',shade:true},
  {name:'m1',wall:'nw-north',span:[-18.11,-10.05],long:true,out:-1,low:'window',high:'window'},
  {name:'m2',wall:'nw-north',span:[-7,1.2],long:true,out:-1,low:'window',high:'window'},
  {name:'m3',wall:'nw-north',span:[4.25,8.5],long:false,out:1,low:'window',high:'panel'},
  {name:'k1',wall:'nw-south',span:[-29.46,-25.24],long:false,out:-1,low:'panel',high:'window',shade:true},
  {name:'k2',wall:'nw-south',span:[-22.03,-13.97],long:true,out:-1,low:'window',high:'window',shade:true},
  {name:'k3',wall:'nw-south',span:[-11.03,-2.8],long:true,out:-1,low:'window',high:'window',shade:true},
  {name:'k4',wall:'nw-south',span:[.33,4.5],long:false,out:1,low:'window',high:'none',fill:5.69,shade:true},
  {name:'q1',wall:'ne-north',span:[26.52,34.6],long:true,out:1,low:'panel',high:'window'},
  {name:'q2',wall:'ne-north',span:[38.26,42.5],long:false,out:1,low:'window',high:'panel'},
  {name:'r1',wall:'ne-south',span:[28.35,32.51],long:false,out:-1,low:'none',high:'window'},
  {name:'r2',wall:'ne-south',span:[35.59,39.78],long:false,out:1,low:'window',high:'panel'},
  {name:'e3',wall:'se-north',span:[26.6,30.7],long:false,out:-1,low:'none',high:'window'},
  {name:'e4',wall:'se-north',span:[33.53,37.75],long:false,out:1,low:'window',high:'panel'},
  {name:'e1',wall:'se-south',span:[18.04,26.42],long:true,out:1,low:'window',high:'window',shade:true},
  {name:'e2',wall:'se-south',span:[30.08,34.34],long:false,out:1,low:'window',high:'panel',shade:true},
]
export const bay=(name:string)=>bays.find(b=>b.name===name)!

// Window order along an elevation. f fixed, r fixed over a rail, p metal
// panel, o opening light. Letters i and j share the opening light of one
// pair, which changes side from floor to floor.
export type Cell='f'|'r'|'p'|'o'|'v'|'i'|'j'
export type Column={kind:Cell,a:number,b:number}
// Floors 1 and 4 open on one side of a pair, floors 2, 3 and 5 on the other.
export const swap=[true,false,false,true,false]
export function kindOn(c:Cell,floor:number):Cell{
  return c==='i'?swap[floor]?'o':'f':c==='j'?swap[floor]?'f':'o':c
}
export function bayColumns(b:Bay):Column[]{
  const [lo,hi]=b.span,w=hi-lo
  const make=(widths:number[],kinds:Cell[]):Column[]=>{
    const k=(w-.36)/widths.reduce((s,q)=>s+q,0)
    let q=lo+.18
    return kinds.map((kind,i)=>({kind,a:q,b:q+=widths[i]*k}))
  }
  if(b.long)return make([.93,.93,1.12,.9,.9,1.12,.93,.93],['i','j','p','o','o','p','i','j'])
  const side=make([.9,.93,1.17,.84],['i','j','p','o'])
  if(b.out>0)return side
  return side.map(c=>({kind:c.kind,a:lo+hi-c.b,b:lo+hi-c.a})).reverse()
}
// Perforated awnings follow the single light, the middle pair and each pair.
export function bayShades(b:Bay):Span[]{
  if(!b.shade)return []
  const c=bayColumns(b)
  const over=(i:number,j:number):Span=>[c[i].a-.05,c[j].b+.05]
  if(b.long)return [over(0,1),over(3,4),over(6,7)]
  return b.out>0?[over(0,1),over(3,3)]:[over(0,0),over(2,3)]
}

// Glass boxes over the two west corners. `front` is the west face; `fins`
// are roots of perforated blades standing square to it.
export type Box={
  name:string,grid:GridName,front:number,north:number,south:number,back:number,shell:number
  canopy:number,west:Column[],fins:number[],side:Column[],flank:Column[]
}
const run=(cuts:number[],kinds:string):Column[]=>[...kinds].map((kind,i)=>({kind:kind as Cell,a:cuts[i],b:cuts[i+1]}))
export const southBox:Box={
  name:'south-box',grid:'b',front:-33.38,north:3.3,south:13.717,back:-28.9,shell:-29.942,canopy:-34.53,
  west:run([3.6,4.6,5.5,6.8,7.72,8.68,10,10.98,12.55,13.52],'ijpijporv'),
  fins:[5.5,8.68,10.98,13.52],
  side:run([-33.2,-32.2,-31.2,-30.1,-29.05],'fopo'),
  flank:run([-33.2,-32.15,-31.15,-30.12],'ijr'),
}
export const northBox:Box={
  name:'north-box',grid:'a',front:-31.5,north:-28.7,south:-19.24,back:-21.35,shell:-25.2,canopy:-32.6,
  west:run([-28.38,-27.45,-26.41,-25.45,-24.45,-23.31,-22.43,-21.29,-20.1,-19.42],'ijpijpofo'),
  fins:[-26.41,-23.31,-21.29,-20.1],
  side:run([-31.32,-30.45,-29.5,-28.52,-27.6,-26.65,-25.62,-24.6,-23.6,-22.6,-21.53],'jiopfoopji'),
  flank:[],
}
export const boxes=[southBox,northBox]
export const finDepth=.62
export const awningDepth=.64
export const canopyDrop=.56

// Glazed corners in the notches at the east ends of both towers.
export type Corner={
  name:string,grid:GridName,back:number,front:number,near:number,far:number
  south:Column[],east:Column[]
}
export const corners:Corner[]=[
  {name:'south-corner',grid:'a',back:34.489,front:37.85,near:8.755,far:12.05,
    south:run([34.6,35.32,36.1,37.74],'orr'),east:run([8.92,9.82,11.94],'vr')},
  {name:'north-corner',grid:'b',back:39.928,front:42.75,near:-15.3,far:-11.85,
    south:run([40.04,40.78,41.5,42.64],'orr'),east:run([-15.14,-14.22,-11.96],'vr')},
]
// Study rooms in the inner bend of the south tower.
export const bendStack={grid:'a' as GridName,west:13.6,east:16.95,front:18.1,
  columns:run([13.72,16.02,16.88],'rv')}

// Five glazed floors between the towers, with the passage left open below.
export type LinkFace={grid:GridName,side:Side,plane:number,ends:Span,cuts:number[],open:number[][],rails:number[][]}
// Opening lights and rails count panes from the north, first for the
// lowest floor and then for the four floors above it.
export const linkFaces:LinkFace[]=[
  {grid:'b',side:'w',plane:9.08,ends:[-8.32,3.12],cuts:[-8.25,-7.2,-6.2,-5.2,-4.2,-3.2,-2,-1,0,1,1.95,2.95],
    open:[[1,4,6,9],[1,3,7,9]],rails:[[2,3,7,8],[4,5,6]]},
  // The east front is not photographed; it repeats the west front's rhythm.
  {grid:'a',side:'e',plane:19.45,ends:[-10.2,-.93],cuts:[-9.98,-8.99,-8,-7.01,-6.02,-5.03,-4.04,-3.05,-2.06,-1.17],
    open:[[1,3,6,8],[1,4,6]],rails:[[2,4,7],[2,5,7,8]]},
]
export const linkKinds=(f:LinkFace,floor:number):Cell[]=>f.cuts.slice(1).map((_,i)=>
  f.open[floor?1:0].includes(i)?'o':f.rails[floor?1:0].includes(i)?'r':'f')
export const linkRing=[['b',9.08,-9.35],['a',19.45,-13.37],['a',19.45,2.44],['b',9.08,5.9]] as [GridName,number,number][]
export const linkBeam=19.18
// Two beams carry the link along its columns, from wall to wall on the west
// side and from the south wall to the stair screen on the east side.
export const linkBeams:{grid:GridName,a:Span,b:Span}[]=[
  {grid:'b',a:[9.61,10.55],b:[-9.1,4.1]},{grid:'a',a:[17.01,17.95],b:[-12.65,2.45]},
]
// Round concrete columns under the link: zero-rotation centre and radius.
export const towerColumns:{u:number,v:number,r:number,base:number,top:number}[]=
  ([[10.08,-6.64],[10.08,1.5],[17.2,3.85]] as XY[]).map(p=>towerPlan('b',...p))
    .map(([u,v])=>({u,v,r:.3,base:terrace,top:linkBeam}))

// Stair bays hang over the terrace on the east side of the link. Their
// single-pitch roofs rise away from the main deck.
export type Stair={
  name:string,grid:GridName,span:Span,inner:number,outer:number,face:Side
  // Roof height at b: h+k*b.
  h:number,k:number
}
export const stairs:Stair[]=[
  {name:'north-stair',grid:'b',span:[21.05,28.35],inner:-6.9,outer:-2.85,face:'s',h:40.21,k:.1786},
  {name:'south-stair',grid:'a',span:[19,26.6],inner:3.2,outer:-1.05,face:'n',h:39.533,k:-.179},
]
export const stairRoof=(s:Stair,b:number)=>s.h+s.k*b

export type Array15={name:string,grid:GridName,h:number,k:number,a:Span[],b:Span,rows:number}
export const solar:Array15[]=[
  {name:'north-solar',grid:'a',h:32.66,k:-.268,a:[[-22.32,-7.3],[-6.25,-1.05]],b:[-23.93,-16.01],rows:5},
  {name:'south-solar',grid:'b',h:41.149,k:-.2664,a:[[-26.43,-4.8]],b:[7.81,15.81],rows:5},
]
export type Unit={name:string,grid:GridName,a:Span,b:Span,top:number,kind:'lift'|'unit'|'fan'}
export const units:Unit[]=[
  {name:'north-lift',grid:'b',a:[22.3,25.9],b:[-12.8,-9.6],top:38.16,kind:'lift'},
  {name:'south-lift',grid:'a',a:[20.6,24.2],b:[5.9,9.5],top:38.13,kind:'lift'},
  {name:'north-plant',grid:'a',a:[6.75,9.5],b:[-17.9,-16.72],top:37.95,kind:'unit'},
  {name:'north-stack',grid:'a',a:[5.15,6.65],b:[-17.85,-17],top:38.36,kind:'unit'},
  {name:'north-coil',grid:'a',a:[6.2,7.7],b:[-16.6,-15.4],top:38.3,kind:'unit'},
  {name:'north-small',grid:'b',a:[14.78,15.72],b:[-14.92,-14.38],top:37.45,kind:'unit'},
  {name:'north-fans',grid:'b',a:[15.6,17],b:[-19,-17.1],top:38.2,kind:'fan'},
  {name:'north-east',grid:'b',a:[36.55,37.8],b:[-9.8,-7.95],top:37.83,kind:'unit'},
  // The south units stand square to the south-west wing.
  {name:'south-plant',grid:'b',a:[5.95,9.35],b:[12.8,14.35],top:38.2,kind:'fan'},
  {name:'south-fan',grid:'b',a:[7.9,9.45],b:[10.3,12.15],top:38.27,kind:'fan'},
  {name:'south-pump',grid:'b',a:[10.1,10.9],b:[10.9,11.7],top:37.45,kind:'unit'},
  {name:'south-small',grid:'a',a:[18.7,20.1],b:[7.7,8.6],top:38.36,kind:'fan'},
]
// The silver duct climbs to a level run and falls into the south fan.
export const duct={grid:'b' as GridName,a:8.75,b:[5.35,6.15,7.95,10.3],r:.46,high:39.12,low:38.2}
// Two light booms carry aerials above the east parapets.
export const booms:{grid:GridName,from:XY,to:XY,y:number}[]=[
  {grid:'b',from:[36.8,-6],to:[39.1,-6.6],y:40.14},
  {grid:'a',from:[35.3,4.4],to:[37.42,3],y:40.13},
]

// Raised roof edges, listed as runs on the shell planes. The link has none.
export type Rim={grid:GridName,side:Side,plane:number,span:Span}
export const rims:Rim[]=[
  {grid:'a',side:'n',plane:-27.686,span:[-25.2,16.49]},
  {grid:'a',side:'s',plane:-11.889,span:[-32.938,14.2]},
  {grid:'a',side:'w',plane:-32.938,span:[-19.24,-11.889]},
  {grid:'a',side:'n',plane:-19.24,span:[-32.938,-25.2]},
  {grid:'a',side:'w',plane:-25.2,span:[-27.686,-19.24]},
  {grid:'b',side:'n',plane:-21.656,span:[24.95,42.688]},
  {grid:'b',side:'w',plane:24.95,span:[-21.656,-20.37]},
  {grid:'b',side:'s',plane:-5.916,span:[19.9,21.2]},
  {grid:'b',side:'s',plane:-5.916,span:[28.2,39.928]},
  {grid:'b',side:'e',plane:42.688,span:[-21.656,-15.3]},
  {grid:'b',side:'s',plane:-15.3,span:[39.928,42.688]},
  {grid:'b',side:'e',plane:39.928,span:[-15.3,-5.916]},
  {grid:'b',side:'n',plane:4.091,span:[-29.942,14.1]},
  {grid:'b',side:'s',plane:19.945,span:[-29.942,11.4]},
  {grid:'b',side:'w',plane:-29.942,span:[4.091,19.945]},
  {grid:'a',side:'n',plane:-1.05,span:[16.1,19]},
  {grid:'a',side:'n',plane:2.44,span:[26.6,38.005]},
  {grid:'a',side:'s',plane:18.198,span:[16.95,34.489]},
  {grid:'a',side:'e',plane:38.005,span:[2.44,8.755]},
  {grid:'a',side:'s',plane:8.755,span:[34.489,38.005]},
  {grid:'a',side:'e',plane:34.489,span:[8.755,18.198]},
  {grid:'a',side:'w',plane:16.95,span:[14.5,18.198]},
]

// Terrace storey. Shopfronts are openings in the shell between the sill
// and head heights; `east` rooms drop to street level below this model.
export const shopHead=18.65
// Doors stand level with the podium paving at 15.586 m.
export const threshold=15.59
export type Shop={wall:string,span:Span,y:number,top:number,n:number,doors?:number[],back?:number}
export const shops:Shop[]=[
  {wall:'se-south',span:[17.45,30.05],y:terrace+.3,top:shopHead,n:9,doors:[6]},
  {wall:'sw-south',span:[-22.4,-3.1],y:terrace+.3,top:18.55,n:13},
  {wall:'nw-south',span:[-22,5.4],y:terrace+.1,top:shopHead,n:19,doors:[2,15]},
  {wall:'sw-north',span:[-22.9,8.9],y:terrace+.1,top:shopHead,n:21,doors:[4,18]},
  {wall:'ne-south',span:[28.4,35.4],y:terrace+.1,top:shopHead,n:5},
  {wall:'se-north',span:[26.7,29.9],y:terrace+.1,top:shopHead,n:2},
  {wall:'nw-passage',span:[6.1,11.5],y:terrace+.1,top:shopHead-.25,n:4},
  {wall:'se-passage',span:[14.2,18.9],y:terrace+.1,top:shopHead-.25,n:3},
  // The street lobby below the cantilever. Its glass runs on down to grade
  // near 13 m, below this model.
  {wall:'se-step',span:[2.8,12.05],y:terrace,top:18.5,n:7,doors:[3],back:.25},
  // A gap in the wall returns between 16 and 18.3 m marks this window.
  {wall:'ne-step',span:[-11.4,-6.3],y:16,top:18.3,n:4},
]
// Door panes [from, to] of a glazed front, and the lengths between them.
export const doorways=(span:Span,n:number,doors:number[]=[]):Span[]=>[...doors].sort((p,q)=>p-q)
  .map(i=>[span[0]+(span[1]-span[0])*i/n,span[0]+(span[1]-span[0])*(i+1)/n])
export function besideDoors(span:Span,n:number,doors?:number[]):Span[]{
  const cuts=[span[0],...doorways(span,n,doors).flat(),span[1]],out:Span[]=[]
  for(let i=0;i<cuts.length;i+=2)if(cuts[i+1]-cuts[i]>.01)out.push([cuts[i],cuts[i+1]])
  return out
}
// Set-back rooms under the two west boxes: a metal band over tall glass.
export type BoxRoom={name:string,grid:GridName,a:Span,b:Span,n:[west:number,side:number]}
export const boxRooms:BoxRoom[]=[
  {name:'south-room',grid:'b',a:[-32.4,-29.942],b:[4.8,13.55],n:[6,2]},
  {name:'north-room',grid:'a',a:[-28.8,-25.2],b:[-27.1,-19.24],n:[5,3]},
]
export const boxRoomHead=18.72
export const terraceDoor={wall:'sw-north',a:-28,b:-27.15,y:terrace,top:18.05}

// Single-storey rooms between the wings and the courtyard. They sit on the
// terrace, so the podium model may replace them with its own.
export type Pavilion={name:string,grid:GridName,ring:XY[],glass:boolean[],planted:boolean
  // Edges that pass below a bay keep their raised rim for this length only.
  rim?:Record<number,number>
}
export const pavilions:Pavilion[]=[
  {name:'south-pavilion',grid:'a',planted:false,
    ring:[[-23.35,5.5],[-5.85,5.5],towerSwap('b',-7.38,4.05),towerSwap('b',-26.32,4.05)],glass:[true,true,false,true]},
  {name:'north-pavilion',grid:'b',planted:true,rim:{0:16.1,1:0},
    ring:[[-8.94,-8.75],[8.9,-8.75],[8.9,-9.37],[-8.94,-15.86]],glass:[true,true,false,true]},
]
export const pavilionEave=18.7,pavilionRim=19.88
// A blade sign stands square to the court fascia of the south pavilion.
export const starSign={grid:'a' as GridName,a:-10.18,b:5.5,y:18.55,top:19.62,w:.26,t:.06}

// Interface for the podium. All plan values are in the zero-rotation
// frame of `towerOrigin`. Walls carry down to the terrace except around the
// cantilever, where the north wall is listed in two lengths.
export type Support={name:string,a:XY,b:XY,y:number,top:number}
export const towerSupports:Support[]=walls.flatMap(w=>{
  const at=(q:number):XY=>w.side==='n'||w.side==='s'?towerPlan(w.grid,q,w.plane):towerPlan(w.grid,w.plane,q)
  const run=(a:number,b:number,y=w.y??terrace):Support=>({name:w.name,a:at(a),b:at(b),y,top:w.top??parapet})
  return w.name==='se-north'?[run(w.span[0],34.489),run(34.489,w.span[1],cantilever)]:[run(...w.span)]
})
const ring=(points:[GridName,number,number][]):XY[]=>points.map(p=>towerPlan(...p))
export const northShell=ring([['a',-32.938,-11.889],['a',-32.938,-19.24],['a',-25.2,-19.24],['a',-25.2,-27.686],
  ['a',16.49,-27.686],['b',24.95,-21.656],['b',42.688,-21.656],['b',42.688,-15.3],['b',39.928,-15.3],
  ['b',39.928,-5.916],['b',18.5,-5.916]])
export const southShell=ring([['b',-29.942,4.091],['b',14.1,4.091],['a',16.1,-1.05],['a',19,-1.05],['a',19,2.44],['a',38.005,2.44],
  ['a',38.005,8.755],['a',34.489,8.755],['a',34.489,18.198],['a',16.95,18.198],['a',16.95,15.03],
  ['b',10.9,19.945],['b',-29.942,19.945]])
// Everything overhanging the terrace, with the height of its underside.
export type Overhang={name:string,ring:XY[],y:number}
export const towerOverhangs:Overhang[]=[
  ...bays.map(b=>{
    const w=wall(b.wall),d=w.side==='n'?-bayProjection:bayProjection,lo=b.span[0],hi=b.fill??b.span[1]
    return {name:b.name,y:towerUnder,ring:ring([[w.grid,lo,w.plane],[w.grid,hi,w.plane],[w.grid,hi,w.plane+d],[w.grid,lo,w.plane+d]])}
  }),
  ...boxes.map(b=>({name:b.name,y:towerUnder,ring:ring([[b.grid,b.front,b.north],[b.grid,b.back,b.north],[b.grid,b.back,b.south],[b.grid,b.front,b.south]])})),
  ...corners.map(c=>({name:c.name,y:towerUnder,ring:ring([[c.grid,c.back,c.near],[c.grid,c.front,c.near],[c.grid,c.front,c.far],[c.grid,c.back,c.far]])})),
  ...stairs.map(s=>({name:s.name,y:towerUnder,ring:ring([[s.grid,s.span[0],s.inner],[s.grid,s.span[1],s.inner],[s.grid,s.span[1],s.outer],[s.grid,s.span[0],s.outer]])})),
  {name:'link',y:linkBeam,ring:ring(linkRing)},
]
// The podium roof beside the north tower, from its laser edge. It is only
// listed here to help the join and is not built with the towers.
export const northPodiumEdge={y:19.53,ring:[[-7,-31.5],[34,-37],[35,-24]] as XY[]}
