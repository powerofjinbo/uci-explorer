import {jaoBases, jaoSites} from './jaoPlan'
import type {Area} from './campus'

// Reflectance sections resolve the contrasting surfaces below the tree
// canopy. Each row records z, west and east edges in campus metres.
export type Section=[number,number,number]
const creek:Section[]=[
  [-208.59,-25.46,-24.83],[-207.88,-25.88,-24.603],[-206.96,-26.123,-24.536],
  [-205.12,-26.526,-24.678],[-203.28,-26.704,-25.002],[-201.65,-26.801,-25.302],
  [-200.36,-26.992,-25.314],[-198.68,-27.98,-25.13],[-197.33,-28.777,-24.82],
  [-196.12,-29.48,-24.51],[-195.36,-29.735,-24.284],[-194.58,-28.817,-24.055],[-192.77,-28.037,-23.424],
  [-191.32,-27.613,-23.566],[-189.35,-27.06,-23.49],[-187.99,-26.102,-23.555],
  [-186.19,-25.126,-23.805],[-184.85,-25.05,-23.852],[-183.34,-25.787,-23.767],
  [-181.47,-26.094,-23.608],[-179.58,-26.328,-23.358],[-178.19,-26.408,-23.456],
  [-176.28,-26.238,-23.975],[-174.24,-26.005,-24.393],[-172.78,-25.695,-24.688],
  [-171.87,-25.45,-24.952],
]
const bay:Section[]=[
  [-204.16,-17.49,-16.247],[-202.937,-18.019,-15.975],[-201.667,-18.591,-15.601],
  [-200.211,-18.988,-15.191],[-198.544,-19.266,-14.667],[-197.04,-19.228,-14.345],
  [-195.43,-18.843,-13.81],[-193.974,-18.407,-13.502],[-192.44,-17.619,-13.112],
  [-191.29,-16.671,-12.776],[-190.032,-15.543,-12.628],[-188.872,-14.53,-12.389],
  [-187.849,-13.274,-12.143],
]

// Match the sampled lawn at both edges. Intermediate stations keep the
// curved bands close to the two terrain triangles of each metre square.
function stations(row:Section[],ds:number){
  const line:Section[]=[]
  for(let i=0;i<row.length-1;i++){
    const p=row[i],q=row[i+1],n=Math.ceil((q[0]-p[0])/ds)
    const before=row[Math.max(i-1,0)],after=row[Math.min(i+2,row.length-1)]
    for(let j=0;j<n;j++){
      const t=j/n
      const edge=(k:number)=>{
        const a=(q[k]-before[k])*(q[0]-p[0])/(q[0]-before[0])
        const b=(after[k]-p[k])*(q[0]-p[0])/(after[0]-p[0])
        return p[k]+(q[k]-p[k])*t*t*(3-2*t)+a*t*(1-t)**2-b*t*t*(1-t)
      }
      line.push([p[0]+(q[0]-p[0])*t,edge(1),edge(2)])
    }
  }
  line.push(row[row.length-1])
  return line
}

export function jaoChannel(){
  const rows=stations(creek,.327)
  for(const row of rows)for(const s of jaoSites){
    const dz=row[0]-s.z,r=jaoBases[s.id].bed-.038
    if(Math.abs(dz)>=r)continue
    const dx=Math.sqrt(r*r-dz*dz)
    if(s.x<(row[1]+row[2])*.5)row[1]=Math.max(row[1],s.x+dx)
    else row[2]=Math.min(row[2],s.x-dx)
  }
  return rows
}

export const jaoBay=stations(bay,.377)

// The old four-corner paved area extends up the ivy slope and across Lao
// Zi's bed. Leave its surveyed rough and lawn layers exposed. The four
// older narrow garden footprints also sit roughly 1.4 m west of the rims.
export function supersededJaoArea({k,p}:Area){
  if(k==='plaza')return p.length===8&&p[0]===-34&&p[1]===-238&&p.includes(-182)
  if(k!=='garden')return false
  const x=p[0],z=p[1]
  if(x< -36||x> -21||z< -203||z> -176)return false
  return jaoSites.some(s=>{
    const r=jaoBases[s.id].bed
    for(let j=0;j<p.length;j+=2){
      const d=Math.hypot(p[j]-s.x+1.41,p[j+1]-s.z+.214)
      if(Math.abs(d-r)>.84)return false
    }
    return true
  })
}

// Redraw the four rings and wash on the atlas. In the subsoil pass the
// inset non-green paint keeps lawn blades from growing through river rock.
export function drawJaoMap(c:CanvasRenderingContext2D,chart:boolean,soil:boolean){
  const band=(line:Section[],color:string)=>{
    c.beginPath()
    c.moveTo(line[0][1],line[0][0])
    for(const [z,l] of line)c.lineTo(l,z)
    for(let j=line.length-1;j>=0;j--)c.lineTo(line[j][2],line[j][0])
    c.closePath()
    c.fillStyle=color
    c.fill()
  }
  c.save()
  band(jaoChannel(),soil?'#827363':chart?'#c1ae96':'#aa9d8c')
  band(jaoBay,chart?'#f6edd8':'#ccbea7')
  for(const s of jaoSites){
    const {bed,rim}=jaoBases[s.id]
    const disk=(r:number,tint:string)=>{
      c.beginPath()
      c.arc(s.x,s.z,r,0,2*Math.PI)
      c.fillStyle=tint
      c.fill()
    }
    if(soil){
      disk(bed-.071,'#78634d')
      continue
    }
    disk(bed,'#d9cbb1')
    disk(bed-rim,s.id==='liBai'?'#988879':s.id==='maGu'?'#66793b':'#879353')
    disk(chart?.62:.51,'#e9e6df')
  }
  c.restore()
}
