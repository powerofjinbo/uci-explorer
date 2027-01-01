// The plaza has its own U,V datum. Angle is the small residual rotation
// between each building's structural grid and the centreline of Gateway.
export const langson = {
  u: 198.6215,
  v: 42.2716,
  angle: .00520215,
  w: 63.456,
  d: 42.73,
  bw: 69.46,
  bd: 49,
  along: 36,
  across: 24,
  pitch: 1.7272,
  soffit: 9.067,
  top: 17.746,
  glassOffset: 1.318,
}
export const studyHall = {
  u: 189.30656,
  v: -30.29683,
  angle: .006184073,
  w: 44.012,
  d: 25.736,
  bw: 49.31,
  bd: 31.036,
  along: 28,
  across: 16,
  pitch: 1.524,
  soffit: 12.952,
  top: 13.244,
  glassOffset: .845,
}
type Point = [number,number]
type Library = typeof langson
export const galleryY = 5.86
// The first four-bay opening toward the lower plaza has paired doors.
// Their plane and centre differ from the four doors on the gallery.
export const lowerEntry={
  x:-12*studyHall.pitch,
  z:studyHall.d/2-1.252,
  half:1.171,
  y:1.882,
}

export function libraryPlace(q:Library,x:number,z:number):Point {
  const c=Math.cos(q.angle),s=Math.sin(q.angle)
  return [q.u+c*x-s*z,q.v+s*x+c*z]
}
export function libraryLocal(q:Library,u:number,v:number):Point {
  const c=Math.cos(q.angle),s=Math.sin(q.angle)
  return [(u-q.u)*c+(v-q.v)*s,(v-q.v)*c-(u-q.u)*s]
}

export function libraryFootprint(big:boolean):Point[] {
  const q=big?langson:studyHall
  const offset=big ? .142 : 0
  const a=q.w/2-offset,b=q.d/2-offset
  const throat=q.d/2-q.glassOffset+.087
  const outline:Point[]=[]
  // Follow each door recess to the outer stile, leaving the full-height
  // pier between adjacent doors. Distances are in structural bays.
  for(const side of [-1,1]){
    const portals=big
      ?side<0?[-4.5,-3.5,3.5,4.5]:[-1.5,-.5,.5,1.5]
      :side>0?[-3.5,-2.5,-1.5,-.5]:[]
    outline.push([side*a,side*b])
    for(const centre of portals){
      const half=q.pitch/2-.126
      const x=-side*(centre*q.pitch-half),u=-side*(centre*q.pitch+half)
      outline.push([x,side*b],[x,side*throat],[u,side*throat],[u,side*b])
    }
    if(!big&&side>0){
      const {x,z,half}=lowerEntry
      outline.push([x+half,b],[x+half,z+.087],[x-half,z+.087],[x-half,b])
    }
    outline.push([-side*a,side*b])
  }
  return outline.map(([x,z])=>libraryPlace(q,x,z))
}

// The gaps in the front guard follow the bay centres, while the treads
// are perpendicular to the plaza. The upper landings absorb the skew.
export const langsonEntries=[-1,1].map(sign=>{
  const [u,v]=libraryPlace(langson,sign*4*langson.pitch,-langson.bd/2)
  return {u,sign:1,width:6.46,start:v-4.315,end:v-.394,landing:v+.176}
})
export const studyEntries=[
  {u:192.263,sign:-1,width:6.102,start:10.16,end:14.015,landing:14.972},
]
export const libraryEntries=[...langsonEntries,...studyEntries]
export const entryRail=(e:(typeof libraryEntries)[number])=>e.width*.243

// Split the upper window line from the low entrance. The rails begin
// above the cart lane, which runs beneath both of Langson's flights.
export function libraryBarrier(u:number,v:number,y:number,r:number){
  if(y<4.23||y>7||u<167||u>211||v< -20||v>19)return false
  if(v< -15&&u<175){
    const [x,z]=libraryLocal(studyHall,u,v)
    return Math.abs(x-lowerEntry.x)<=lowerEntry.half+r&&z>=lowerEntry.z-r&&z<studyHall.d/2+r
  }
  for(const e of libraryEntries){
    const z=v*e.sign
    if(z<e.start-.133-r||z>e.landing+r)continue
    const x=Math.abs(u-e.u)
    if(z<=e.end+.094+r&&Math.abs(x-entryRail(e))<r+.03)return true
    if(x>e.width*.5-r-.133&&x<e.width*.5+.256+r)return true
  }
  return false
}

// Dogleg from the upper loading terrace to the garden. Each cross-section
// gives the two inner corners of the parapet and the common walking level.
// Where the path turns, the two boundaries travel different distances.
type Cut = [number,number,number,number,number]
export const langsonSlope:Cut[]=[
  [206.66,68.08,208.39,68.08,5.86],
  [206.66,73.18,208.39,73.18,5.314],
  [206.66,75.04,208.39,73.18,5.314],
  [208.55,75.04,208.39,73.18,5.314],
  [214.86,77.71,215.54,76.135,4.882],
  [222.12,80.77,222.8,79.19,4.45],
]
export type Landing = [number,number,number]
export const slopeFaces:Landing[][]=[]
for(let i=1;i<langsonSlope.length;i++){
  const [a,b,c,d,h]=langsonSlope[i-1],[x,z,u,v,y]=langsonSlope[i]
  if(a!==x||b!==z)slopeFaces.push([[a,b,h],[x,z,y],[u,v,y]])
  if(c!==u||d!==v)slopeFaces.push([[a,b,h],[u,v,y],[c,d,h]])
}
// The east gap in the gallery aligns with an independent straight ramp
// to the upper plaza, beside the service lane at the foot of the building.
export const studySlope={start:213.785,end:228.58,v0:-25.66,v1:-23.338,low:4.69}
export function studySlopeY(u:number){
  const {start,end,low}=studySlope
  return galleryY+(low-galleryY)*Math.max(0,Math.min(1,(u-start)/(end-start)))
}
export function libraryUpper(u:number,v:number) {
  if(u>=studySlope.start-1e-6&&u<=studySlope.end+1e-6&&v>=studySlope.v0-1e-6&&v<=studySlope.v1+1e-6)
    return studySlopeY(u)
  if(v>66.4&&v<=80.8){
    if(u>=188.19&&u<=208.39&&v<=68.08)return galleryY
    if(u>=206.66&&u<222.81){
      for(const [[a,b,h],[x,z,y],[c,d,k]] of slopeFaces){
        const area=(x-a)*(d-b)-(z-b)*(c-a)
        const p=((u-a)*(d-b)-(v-b)*(c-a))/area
        const q=((v-b)*(x-a)-(u-a)*(z-b))/area
        if(p>=-1e-7&&q>=-1e-7&&p+q<=1.0000001)return h+(y-h)*p+(k-h)*q
      }
    }
  }
  const q=v>0?langson:studyHall
  const [x,z]=libraryLocal(q,u,v)
  if(Math.abs(x)>q.bw*.5+.035||Math.abs(z)>q.bd*.5+.035)return
  if(Math.abs(x)>=q.w*.5-q.glassOffset||Math.abs(z)>=q.d*.5-q.glassOffset)return galleryY
}

export function libraryLevel(u:number,v:number,previous?:number,ceiling?:number){
  if(u<163||u>234||v<-48||v>81)return
  const y=libraryUpper(u,v)
  if(y===undefined||previous!==undefined&&previous<y-.44||ceiling!==undefined&&y>ceiling)return
  return y
}
