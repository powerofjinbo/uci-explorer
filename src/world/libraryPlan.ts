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
  u: 189.245,
  v: -30.302,
  angle: 0,
  w: 45.997,
  d: 27.834,
  bw: 48.942,
  bd: 30.5,
  along: 30,
  across: 18,
  pitch: 1.524,
  soffit: 13.188,
  top: 13.208,
  glassOffset: 1.499,
}
type Point = [number,number]
type Library = typeof langson
export const galleryY = 5.86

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
  const a=q.w/2-(big?.64:.22),b=q.d/2-(big?.64:1.212)
  return [[-a,-b],[a,-b],[a,b],[-a,b]].map(([x,z])=>libraryPlace(q,x,z))
}

// The gaps in the front guard follow the bay centres, while the treads
// are perpendicular to the plaza. The upper landings absorb the skew.
export const langsonEntries=[-1,1].map(sign=>{
  const [u,v]=libraryPlace(langson,sign*4*langson.pitch,-langson.bd/2)
  return {u,sign:1,width:6.46,start:v-4.315,end:v-.394}
})
export const studyEntries=[
  {u:193,sign:-1,width:6.48,start:11.84,end:-studyHall.v-studyHall.bd*.5+.015},
]
export const libraryEntries=[...langsonEntries,...studyEntries]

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
export function libraryUpper(u:number,v:number) {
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
