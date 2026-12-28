import {ASPHALT,MOWN,shade,type Tint,type XYZ} from './mesh'
import type {JaoField} from './jaoGarden'
import {jaoSites,jaoBases,jaoIsland} from './jaoPlan'

// The first two points are the actual corners of the asphalt at the end
// of the bridge approach (v=47). Its cut is oblique to the campus grid.
const c=Math.cos(.10005),s=Math.sin(.10005)
const station=(x:number,z:number)=>s*(x+21.986)+c*(z+254.87)-47
type Profile=[number,number][]
function profile(rows:Profile){
  return (z:number)=>{
    for(let j=1;j<rows.length;j++){
      const [b,y]=rows[j]
      if(z>b)continue
      const [a,x]=rows[j-1]
      return x+(y-x)*Math.max(0,(z-a)/(b-a))
    }
    return rows[rows.length-1][1]
  }
}

// The dark ground returns separate the approach from both the eastern
// lawn and the lighter paving of the overlook. The paths diverge
// at the curved outer edge of the fork.
const left=profile([
  [-208.053899,-17.800931],[-207,-17.51],[-204,-17.063],[-202,-16.505],
  [-201,-16.209],[-198,-15.212],[-195,-14.39],[-192,-13.368],[-190,-13.21],
  [-188,-13.094],[-186,-13.204],[-184,-13.55],[-181,-14.051],[-179,-14.32],
  [-177,-14.486],[-175,-14.392],[-172,-14.024],[-169,-13.354],[-167,-12.93],
  [-165,-12.135],[-163,-10.854],
])
const right=profile([
  [-208.366933,-14.682603],[-207,-14.434],[-205,-13.89],[-202,-12.902],[-199,-11.993],
  [-196,-11.071],[-193,-10.079],[-189,-8.78],[-186,-7.79],[-184,-7.263],[-181,-6.511],
  [-178,-5.851],[-175,-5.136],[-172,-4.623],[-171,-3.881],[-170,-3.815],[-169,-4.009],
  [-167,-4.59],[-165,-5.694],[-163,-7.05],
])
const split=profile(jaoIsland.map(([z,x])=>[z,x-.053]))
const join=profile(jaoIsland.map(([z,,x])=>[z,x+.053]))

// Shaded banks between Krieger Hall and the stone swale in the UDisc
// and New University photographs. Stop below the hard terrace at the top.
const bank=profile([
  [-217,-38],[-215,-44],[-212,-52],[-208,-54],[-203,-54.56],
  [-195,-52.023],[-189,-50.42],[-183,-48.203],[-177,-46.004],
  [-171,-43.04],[-166,-40.684],[-160,-38.412],[-155,-35.735],[-152,-32.8],
])
// The upper end coincides with the bridge verge's western edge from
// v=36 to v=47. The planted slope ends there to avoid doubled turf.
const toe=profile([
  [-217.628892,-32.547054],[-207.210785,-26.199719],[-206,-26.609],[-202,-26.755],
  [-199,-27.801],[-195,-29.53],[-192,-27.907],[-189,-27.025],
  [-185,-25.028],[-181,-26.18],[-178,-26.414],[-175,-26.173],
  [-171,-26.342],[-167,-25.741],[-162,-24.38],[-158,-22.873],[-154,-29.712],[-152,-32.8],
])
type Distance=(x:number,z:number)=>number
function clip(poly:XYZ[],distance:Distance){
  const q:XYZ[]=[]
  for(let i=0;i<poly.length;i++){
    const a=poly[i],b=poly[(i+1)%poly.length]
    const da=distance(a[0],a[2]),db=distance(b[0],b[2])
    if(da>=0)q.push(a)
    if(da*db<0){
      const t=da/(da-db)
      q.push([a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1]),a[2]+t*(b[2]-a[2])])
    }
  }
  return q
}

export function jaoGround({g,ground}:JaoField){
  // Split the original metre triangles along each boundary. Interpolate
  // the shared posts on the original diagonal, including the steep bank.
  function render(p:XYZ[],color:Tint,m=MOWN){
    for(let j=2;j<p.length;j++){
      const [x,,z]=p[0],b=p[j-1],d=p[j]
      if((b[2]-z)*(d[0]-x)-(b[0]-x)*(d[2]-z)>1e-6)g.tri(p[0],b,d,color,m)
    }
  }
  function cover(west:number,east:number,north:number,south:number,y:number,paint:(p:XYZ[])=>void){
    const vertex=(x:number,z:number):XYZ=>[x,ground(x,z)+y,z]
    for(let x=west;x<east;x++){
      let a=vertex(x,north),b=vertex(x+1,north)
      for(let z=north+1;z<=south;z++){
        const d=vertex(x,z),e=vertex(x+1,z)
        paint([a,d,b])
        paint([d,e,b])
        a=d;b=e
      }
    }
  }
  const inner:Distance=(x,z)=>x-left(z)
  const outer:Distance=(x,z)=>right(z)-x
  const island:Distance=(x,z)=>Math.min(z-jaoIsland[0][0],jaoIsland[jaoIsland.length-1][0]-z,x-split(z),join(z)-x)
  // Continue the two turf shoulders at the bridge cut. Release the
  // eastern shoulder where the side walk joins the road near z=-171.
  // The same turf continues up to the dry wash. A second, wider
  // outline here used to expose strips of the old lawn along the
  // path and underneath Li Bai. Tuck the south end into the fork.
  const lawn=(z:number)=>toe(z)+Math.max(0,(z+170)/7)**2*(-12.594-toe(z))
  const shoulder=profile([[-208.912095,-9.251898],[-205,-9.635],[-204,-9.395],[-199,-7.738],
    [-192,-5.489],[-187,-3.835],[-182,-2.22],[-176,-2.033],[-173,-2.51],[-172,-3.459],[-171,-3.881]])
  // Exclude the bed interiors in both passes, including the places
  // where a disk crosses the survey line.
  function outsideBeds(p:XYZ[]){
    for(const site of jaoSites){
      const r=jaoBases[site.id].bed
      if(p.length&&Math.abs(p[0][0]-site.x)<r+1.1&&Math.abs(p[0][2]-site.z)<r+1.1)
        p=clip(p,(x,z)=>Math.hypot(x-site.x,z-site.z)-r+.056)
    }
    return p
  }
  cover(-31,-2,-210,-163,.017,triangle=>{
    const p=clip(triangle,station)
    if(!p.length)return
    const verge=clip(p,(x,z)=>x-lawn(z))
    const field=clip(verge,(x,z)=>(z< -171?shoulder(z):right(z))-x)
    if(!field.length)return
    render(outsideBeds(clip(field,(x,z)=>-inner(x,z))),'#76904a')
    render(clip(field,(x,z)=>-outer(x,z)),'#678134')
    const road=clip(clip(field,inner),outer)
    render(clip(road,(x,z)=>-island(x,z)),'#5c5a5a',ASPHALT)
    render(clip(road,island),'#53692c')
  })
  cover(-55,-22,-217,-152,.012,triangle=>{
    const [x,,z]=triangle[0]
    if(x<bank(z)-3||x>toe(z)+3)return
    const p=outsideBeds(clip(clip(triangle,(x,z)=>x-bank(z)),(x,z)=>toe(z)-x))
    if(!p.length)return
    const k=.98+.071*Math.sin(.707*x+.32*z)+.085*Math.cos(.34*x-.618*z)
    render(p,shade('#526f37',k))
  })
}
