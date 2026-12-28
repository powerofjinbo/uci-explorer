import {bar,wing} from './athleticsPlan'
import {between,join,moved,type Garden,type Stake} from './athleticsGardenGrade'
import {hydrantRim,islandFoot,padCorner,padEnd,verge} from './athleticsGardenStreet'
import {atPlaza,northLine,southLine} from './athleticsGardenWalks'

// The island is highest immediately under the multi-stem trees and
// almost level beside the hydrant. These sections follow the shrubs,
// not the canopy in the filtered terrain.
function island(g:Garden){
  const toe:Stake=[37.63,20.67,-2.123],mouth:Stake=[37.52,18.32,-2.077]
  const a=southLine[0],b=southLine[1],c=hydrantRim[0]
  g.fan('earth',mouth,...islandFoot.slice(0,3),toe)
  g.fan('earth',toe,...islandFoot.slice(2))
  g.fan('earth',mouth,islandFoot[0],atPlaza(17),a,b)
  const lip:Stake[]=[mouth,[39.76,18.35,-1.744],[41.5,18.35,-1.764],[43.8,18.35,-1.663],
    [46.55,18.35,-1.389],[48.37,18.22,-1.366],[50.68,17.44,-1.31],[52.61,15.4,-1.138],[53.67,13.99,-1.036]]
  const line:Stake[]=[toe,[39.76,20.67,-1.767],[41.5,20.52,-1.752],[43.8,20.27,-1.848],
    [46.55,20.16,-1.783],[48.37,19.84,-1.698],[50.68,18.87,-1.489],[52.61,17.75,-1.42],[53.67,17.24,-1.313]]
  const tail:Stake[]=[c,[39.76,22.75,-2.145],[41.5,22.58,-2.188],[43.8,22.12,-2.088],
    [46.55,21.33,-1.91],...hydrantRim.slice(5)]
  g.stitch('earth',southLine.slice(1,9),lip.slice(1))
  g.panel('earth',mouth,b,lip[1])
  g.stitch('earth',lip,line)
  g.stitch('earth',line,tail)
  g.stitch('earth',tail.slice(0,6),hydrantRim.slice(0,6))
  g.lip('earth',.34,southLine[8],lip[8],line[8],tail[8])
}

// The bank rises from a drainage hollow at the windows, then rolls down to
// the lane. Each row runs from that hollow to the curb at the same u.
const windowRows=[
  // at wall or west stair, then v = 10.609, 12, 14 and 16.66
  [-2.285,-1.97,-1.88,-1.744,-1.583],[-2.835,-2.477,-2.08,-1.732,-1.383],
  [-3.472,-2.966,-2.411,-1.864,-1.226],[-3.496,-3.021,-2.734,-2.041,-1.293],
  [-3.498,-3.075,-2.727,-2.115,-1.26],[-3.502,-3.114,-2.797,-1.98,-1.143],
  [-3.49,-3.129,-2.683,-1.881,-1.248],[-3.535,-3.327,-2.82,-2.107,-1.306],
  [-3.565,-3.57,-3.08,-2.207,-1.374],[-3.533,-3.595,-3.23,-2.071,-1.38],
  [0,-3.567,-3.331,-2.037,-1.614],[0,-3.535,-3.176,-1.963,-1.754],
  [0,-3.516,-3.226,-1.991,-1.779],[0,-3.521,-3.238,-2.401,-1.74],
  [0,-3.555,-3.292,-2.317,-2.015],[0,-3.565,-3.319,-2.375,-2.274],
]
function windows(g:Garden){
  const sections=windowRows.map(([y,h,j,k,l],i):Stake[]=>{
    const end=verge[i],u=end[0],p:Stake=[u,bar.d,h]
    const start:Stake=!y?p:[u,i<=2?8.1:wing.d,y]
    // The bottom is nearly level for the first two metres from the
    // windows, with a shallow swale centred one metre off the glass.
    const sill:Stake=i>2&&i<=9?[u,7.2,[-3.65,-3.65,-3.63,-3.59,-3.6,-3.6,-3.53][i-3]]:start
    const toe:Stake=i>2&&i<=9?[u,8.64,[-3.425,-3.452,-3.418,-3.409,-3.492,-3.645,-3.43][i-3]]:start
    const flat:Stake=i>1&&i<15?[u,11.45,[-2.63,-2.95,-3.03,-2.89,-2.87,-3.07,-3.43,
      -3.57,-3.55,-3.46,-3.51,-3.52,-3.56][i-2]]:p
    const rise:Stake=[u,14,k]
    const crest:Stake=i>1&&i<15?[u,15.4,[-1.46,-1.71,-1.45,-1.52,-1.26,-1.36,-1.47,
      -1.63,-1.58,-1.6,-1.74,-2.01,-2.01][i-2]]:rise
    return [start,sill,toe,p,flat,[u,12,j],rise,crest,i===15?padEnd:[u,16.66,l],end]
  })
  const corner:Stake=[-25.65,wing.d,-3.49]
  g.panel('earth',corner,sections[2][0],sections[3][0])
  for(let i=1;i<sections.length;i++){
    const p=sections[i-1],q=sections[i]
    g.stitch('earth',i===10?p.slice(3):p,i===10?q.slice(3):q)
  }
  g.lip('earth',.63,...sections[0])
  const s=sections[15],t:Stake[]=[[24.112,bar.d,-3.558],[24.112,12,-3.436],[24.112,14,-2.345],[24.112,15.43,-2.291]]
  const face:Stake=[26.706,bar.d,-3.466]
  const r:Stake[]=[face,join('verge 1',3),join('verge 2',3),padCorner]
  g.stitch('earth',[s[3],s[5],s[6],s[8]],t)
  g.stitch('earth',t,r)
  g.panel('earth',face,join('verge 0',0),join('verge 0',3),r[1])
  g.panel('earth',r[2],r[3],join('verge 3',3))
}

// The wall behind the pine and the bridge flight are skew to the office
// wing. Pick up the exact survey endpoints underneath both structures.
function hillside(g:Garden){
  const line=[join('bank 01',1),...Array.from({length:7},(_,i)=>join('bank '+i+'1',2))]
  const mid:Stake[]=[[32.46,-10.9,-.469],[33.55,-8.04,-.556],[34.67,-5.78,-.731],[35.03,-3.66,-.631],
    [35.28,-1.24,-.906],[35.86,1.05,-.709],[36.2,3.61,-.863],[36.68,4.99,-1.407]]
  const edge:Stake[]=[[36.11,-11.65,.243],[36.48,-8.66,.497],[37.16,-6.67,.647],[37.45,-3.89,.986],
    [37.82,-1.37,.994],[38.2,.99,.206],[38.53,3.39,-.347],[38.88,4.93,-.393]]
  g.stitch('earth',line,mid)
  g.stitch('earth',mid,edge)
  g.lip('earth',.49,...edge)
  const low:Stake=[33.23,6.33,-2.66],high:Stake=[35.65,6.2,-2.342],top:Stake=[37.34,6.7,-1.228]
  const left=join('plaza',4),right=join('plaza',5),end=join('plaza',6)
  g.panel('earth',join('bank 60',3),join('bank 60',2),line[7],low)
  g.panel('earth',low,line[7],high)
  g.panel('earth',high,line[7],mid[7],top)
  g.panel('earth',low,high,right,left)
  g.lip('earth',.44,join('bank 60',3),low,left)
  const bank:Stake[]=[edge[7],[40.3,6.29,-.727],[43.27,7.13,-.771],[46.9,7.73,-.84],
    [49.73,7.55,-.851],[50.29,6.61,-.816],[51.86,4.16,-.688]]
  g.panel('earth',mid[7],top,bank[0])
  const apron:Stake=[37.33,9.46,-2.152]
  g.panel('earth',high,top,apron,end)
  g.panel('earth',high,end,right)
  const elbow:Stake=[39.41,9.61,-.914]
  const mound:Stake=[38.12,9.4,-1.041]
  g.fan('earth',mound,apron,top,bank[0],elbow)
  g.panel('earth',bank[0],elbow,bank[1])
  const walk=northLine
  g.panel('earth',end,apron,walk[0],atPlaza(12.87))
  const hedge:Stake[]=[[37.97,11.57,-1.692],[39.76,11.63,-1.593],[41.5,11.53,-1.279],
    [43.8,11.53,-1.21],[46.55,11.37,-1.41],[47.93,11.18,-1.361],[48.92,10.88,-1.297]]
  g.panel('earth',apron,hedge[0],walk[0])
  g.stitch('earth',walk.slice(0,7),hedge)
  g.fan('earth',mound,elbow,hedge[1],hedge[0],apron)
  g.panel('earth',elbow,bank[1],hedge[2],hedge[1])
  g.panel('earth',bank[1],bank[2],hedge[3],hedge[2])
  g.panel('earth',bank[2],bank[3],hedge[4],hedge[3])
  g.panel('earth',bank[3],bank[4],hedge[5],hedge[4])
  g.fan('earth',bank[4],hedge[5],hedge[6],walk[6],walk[7],walk[8])
  g.panel('earth',bank[4],bank[5],walk[9],walk[8])
  g.panel('earth',bank[5],bank[6],walk[10],walk[9])
  g.panel('earth',bank[6],walk[11],walk[10])
  g.lip('earth',.43,...bank,walk[11])
}

export function banks(g:Garden){
  windows(g)
  island(g)
  hillside(g)
}

// Close the triangular threshold between the skewed lower walk and the
// rectangular canopy, as well as the pockets at both ends of the wall.
export function thresholds(g:Garden){
  const corner=join('middle',0)
  const a=join('lower',3),b=join('lower',2),c:Stake=[corner[0],corner[1],a[2]]
  g.panel('walk',a,b,c)
  g.lip('curb',.23,corner,join('middle',1))
  const toe=join('north ramp',1),earth=join('bank 00',0)
  const slope=join('north ramp',2)
  const here:Stake=[earth[0],earth[1],toe[2]]
  g.panel('walk',toe,here,between(here,[join('bank 00',3)[0],join('bank 00',3)[1],-3.977],.217),between(toe,slope,.067))
  g.lip('earth',.287,moved(earth,-.002,0,-.197),moved(join('bank 00',3),-.002,0,-.197))
  const base=join('bank 60',3),end=join('plaza',4)
  const edge:Stake=[33.23,6.33,-2.66],face:Stake=[33.148,6.312,-2.64]
  g.panel('earth',edge,end,face,base)
  g.lip('earth',.41,base,face,end)
  // The west landing has an open underside all the way to the cheek beam.
  const west:Stake=[-28.94,6.05,-3.105],high:Stake=[-28.94,8.1,-2.481]
  g.panel('earth',west,high,[-27.68,8.1,-2.835],[wing.a,6.05,-3.469])
  g.panel('earth',[-27.68,8.1,-2.835],[-25.65,8.1,-3.472],[-25.65,wing.d,-3.49],[wing.a,wing.d,-3.49])
  g.panel('earth',[wing.a,wing.d,-3.49],[-27.68,8.1,-2.835],[wing.a,6.05,-3.469])
}
