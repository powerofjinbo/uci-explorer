import type {Section} from './construction'
import {LIGHT,type Tint} from './mesh'
import {bay,floor,grey,light,shades,towerRoof} from './socialPlan'

// Social Science Tower, second survey. Heights and wall planes come from
// individual returns in socialGrid; openings come from three photographs
// whose cameras were solved against those walls. +v faces outwards.
export type Rib=[height:number,front:number]

// Every precast panel, on the long walls and across the end galleries,
// starts this far above a hood and leans back towards the next window.
export const panelFoot=.62
export const course={
  // Thin hood falling outwards over a level soffit. Returns smear past its
  // edge by as much as they do at the core rims, so the edge is from a photo.
  lip:10.34,lipTop:-.06,lipFoot:-.25,
  crown:.045,crownAt:9.55,back:8.86,rise:.2,
  foot:9.36,head:9.14,ledge:-2,           // the leaning spandrel
  // No return reaches the glass. Three photographs put it .69, .71 and .80
  // behind the blades, level with the head of the panel below.
  sill:-1.65,glass:9.11,apron:9.135,
  fin:9.85,finFoot:-2.04,finWidth:.12,finBase:.075,finTop:.17,
  rib:.3,ribFoot:-.31,ribBack:9.66,       // flat T under the hood, over each blade
  pier:9.37,pierBase:.39,pierTop:.32,
  // The end cheeks stand in the notches of the cores and stop the hoods.
  end:27.58,cheek:27.78,cheekFoot:-2.24,cheekTop:.51,cheekFront:9.88,
}
// The lowest panel hangs over the deck colonnade behind a shadow gap.
export const beam={foot:shades[0]-3.81+panelFoot,lip:14.86,soffit:14.72,front:9.34,gap:9.03}
export const colonnade={wall:7.06,rib:7.31,ribWidth:.15,window:.8,sill:floor+.41,head:13.84,glass:6.93}
// The wide north opening is eighteen bays from the west core: the centre line.
// It takes the place of the two windows on either side of the middle rib.
export const deckDoor={u:0,half:bay/2,head:13.84}

// Outside and inside of the roof parapet, measured from the main slab.
export const parapetLine:Rib[]=[[shades[4]+panelFoot,9.37],[35.42,9.33],[35.47,9.19],[36.02,9],
  [36.22,8.84],[36.38,8.45],[36.31,8.42],[36.29,8.6],[towerRoof-.03,8.58]]

// Every outer corner of a core is cut back square; returns alone could not
// tell this from a bevel, the four shaded bands in the deck photograph can.
// The coping climbs from edge to top over a band of width slope.
export const core={u:30.488,v:6.115,ru:3.078,rv:3.095,cutU:.47,cutV:.39,edge:38.15,top:38.39,slope:.52,wall:.78,cap:38.19}
export const outerCore=core.u+core.ru
// Open galleries tie the pairs of cores together at five levels.
export const gallery={back:25.6,half:core.v-core.rv,foot:29.93,fold:15.3,soffit:14.72,
  floors:[0,1,2,3,4].map(k=>16.16+3.81*k),guard:1.1,inner:29.02}
export const galleryLine:Rib[]=[[15.3,29.93],[15.7,29.85],[16.3,29.6],[16.93,29.3]]

export const flight={foot:32.92,head:29.47,low:13.886,high:16.16,near:1.28,far:2.93,risers:13}
export const landingEdge=33.535

export const vent={u:-28.93,v:6.08,r:.8,top:39.48}
export const hip={u:26.07,v:5.18,eave:35.94,run:2.8,rise:2.73}

// Sweep a height and depth profile along u. Read outwards from the lower
// inside edge, over the top and down the back, so every face looks out.
export function sweep(s:Section,a:number,b:number,line:readonly Rib[],tint:Tint,mode=0,tints?:Tint[]){
  const p=s.at
  for(let i=1;i<line.length;i++){
    const [y,v]=line[i-1],[h,d]=line[i]
    s.g.quad(p(b,y,v),p(b,h,d),p(a,h,d),p(a,y,v),tints?.[i-1]??tint,mode)
  }
}
// Round ceiling light. Cylinders have no lower face, and these are only
// ever seen from below, so the lens is a fan that looks down.
export function lamp(s:Section,u:number,y:number,v:number){
  const p=s.at,foot=y-.1,n=12
  s.post(u,foot,v,.165,.1,grey,n)
  for(let i=0;i<n;i++){
    const [a,b]=[i,i+1].map(k=>k*Math.PI*2/n)
    const rim=(r:number,k:number)=>p(u+r*Math.cos(k),foot,v+r*Math.sin(k))
    s.g.quad(rim(.12,a),rim(.165,a),rim(.165,b),rim(.12,b),grey)
    s.g.tri(p(u,foot,v),rim(.12,a),rim(.12,b),light,LIGHT)
  }
}
// Close a sweep with its section. The profile must be convex from its
// first point, which holds for the panels, hoods and flights here.
export function endCap(s:Section,u:number,line:readonly Rib[],side:number,tint:Tint,mode=0){
  const p=s.at
  for(let i=2;i<line.length;i++){
    const [a,b,c]=[line[0],line[i-1],line[i]].map(([y,v])=>p(u,y,v))
    if(side>0)s.g.tri(a,c,b,tint,mode)
    else s.g.tri(a,b,c,tint,mode)
  }
}
