import type {Section} from './construction'
import type {Tint} from './mesh'
import {bay,floor,shades,towerRoof} from './socialPlan'

// Social Science Tower, second survey. Heights and wall planes come from
// individual returns in socialGrid; openings come from three photographs
// whose cameras were solved against those walls. +v faces outwards.
export type Rib=[height:number,front:number]

// Every precast panel, on the long walls and across the end galleries,
// starts this far above a hood and leans back towards the next window.
export const panelFoot=.62
export const course={
  lip:10.49,lipTop:-.12,lipFoot:-.31,     // hood edge, falling outwards
  crown:.045,crownAt:9.55,back:8.86,rise:.2,
  foot:9.36,head:9.14,ledge:-2,           // the leaning spandrel
  sill:-1.65,glass:8.97,apron:9.02,
  fin:9.83,finFoot:-2.04,finWidth:.12,flare:.36,flareFoot:-.95,flareFront:10.03,
  pier:9.37,pierBase:.39,pierTop:.32,
  end:27.26,cheek:27.78,cheekFoot:-2.24,cheekTop:.51,cheekFront:9.85,
}
// The lowest panel hangs over the deck colonnade behind a shadow gap.
export const beam={foot:shades[0]-3.81+panelFoot,lip:14.86,soffit:14.72,front:9.34,gap:9.03}
export const colonnade={wall:7.06,rib:7.31,ribWidth:.15,window:.72,sill:floor+.41,head:13.72,glass:6.93}
// The wide north opening is eighteen bays from the west core: the centre line.
// It takes the place of the two windows on either side of the middle rib.
export const deckDoor={u:0,half:bay/2,head:13.72}

// Outside and inside of the roof parapet, measured from the main slab.
export const parapetLine:Rib[]=[[shades[4]+panelFoot,9.37],[35.38,9.33],[35.57,9.16],[36.1,8.97],
  [36.24,8.8],[36.38,8.45],[36.31,8.42],[36.29,8.6],[towerRoof-.03,8.58]]

export const core={u:30.488,v:6.115,ru:3.078,rv:3.095,bevel:.27,return:.2,top:38.25,wall:.78,cap:38.19}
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
