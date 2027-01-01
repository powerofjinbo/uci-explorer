import type { Section } from './construction'
import type { XY } from './surveySites'
import { ALUMINUM, FORMED, MEMBRANE, UPLIT, type Tint } from './mesh'
import { flyBack, flyEast, flyFront, flyWest, house, vents } from './barclayPlan'

const gravel='#856964',putty='#e0d7ca',lining='#9a8174'
const auditorium='#e0cabb',stage='#cfab9d',groove='#956f60'

// The centre of the house is nearly half a metre higher than the drains.
// The final two strips turn onto the short chamfers at the head of the foyer.
const hallU=[386.024,387.91,390.115,394.37,399.481,404.65,408.908,411.2,413.036]
const hallV=[flyFront,-72.04,-68.41,-63.84,-59.5,-57.51,-54.1,-50.193,-47.936,-46.432]
const hallY=[
  [16.827,16.71,16.594,16.693,16.762,16.787,16.683,16.628,16.807],
  [16.798,16.647,16.536,16.764,16.84,16.776,16.529,16.604,16.834],
  [16.845,16.748,16.779,16.85,16.926,16.83,16.774,16.796,16.876],
  [16.704,16.608,16.776,16.848,16.987,16.877,16.777,16.614,16.729],
  [16.811,16.783,16.796,16.862,16.99,16.866,16.774,16.752,16.801],
  [16.923,16.776,16.787,16.875,16.993,16.879,16.814,16.802,16.833],
  [16.774,16.585,16.799,16.891,17.007,16.893,16.789,16.562,16.603],
  [16.992,16.798,16.818,16.91,16.962,16.868,16.787,16.745,16.81],
  [16.869,16.861,16.847,16.841,16.668,16.758,16.785,16.821,16.833],
  [16.828,16.783,16.82],
]
const flyU=[flyWest,390.58,399.59,408.56,flyEast]
const flyV=[flyBack,-86.14,-82.88,-80.23,-76.56,flyFront]
const flyY=[
  [20.531,20.432,20.483,20.327,20.622],
  [20.391,20.253,20.415,20.303,20.454],
  [20.468,20.436,20.523,20.499,20.508],
  [20.477,20.391,20.455,20.413,20.472],
  [20.447,20.257,20.413,20.295,20.369],
  [20.617,20.349,20.494,20.337,20.467],
]
const tower:XY[]=[[flyWest,flyBack],[flyEast,flyBack],[flyEast,flyFront],[flyWest,flyFront]]
function roof(s:Section,high:boolean){
  const row=high?flyY:hallY
  const xs=high?flyU:hallU,zs=high?flyV:hallV
  const chamfer=[388.254,389.03,390.115,392.555,399.481,406.327,408.908,410.05,410.847]
  const nose=[394.113,399.481,404.795]
  const node=(i:number,j:number)=>{
    const x=j===9?nose[i-3]:j===8?chamfer[i]:xs[i]
    return s.at(x,row[j][j===9?i-3:i],zs[j])
  }
  for(let j=1;j<zs.length;j++){
    const l=j===9?3:0
    for(let i=l;i<xs.length-1-l;i++){
      const a=node(i,j-1),b=node(i,j),c=node(i+1,j),d=node(i+1,j-1)
      s.g.tri(a,b,c,gravel,MEMBRANE)
      s.g.tri(a,c,d,gravel,MEMBRANE)
    }
  }
}

function panels(s:Section,high:boolean,near:boolean){
  const tint=high?stage:auditorium,mat=high?FORMED:UPLIT
  const core=high?19.04:16.484,rim=high?21.282:17.621
  const walls=high?tower:house
  s.edges(walls,(e,i,w)=>{
    if(!high&&i===0)return
    const low=high?(i===0?4.31:i===1?.12:i===2?4.12:-4.51):i===1||i===9?4.01:5.174
    e.face(0,w,low,core,0,tint,mat)
    e.face(0,w,core,rim,0,tint,FORMED)
    // Two edges are visible in the scan. The return on the roof is
    // about 46 cm deep, while the metal lip projects past the face.
    const width=high?.439:.447
    const lip=high?(i===2?.154:.181):.188
    e.block(0,w,rim-1.313,rim,-width,-.021,lining)
    e.block(-.058,w+.058,rim-.078,rim+.009,-width-.014,lip,putty,ALUMINUM)
    if(!near)return
    for(let y=core;y>low+.117;y-=high?2.721:2.749){
      e.face(0,w,y-.035,y+.01,.012,groove)
      e.face(0,w,y+.01,y+.041,.012,'#f4e7cf')
      e.block(0,w,y+.007,y+.027,-.004,.038,putty)
    }
    const n=Math.max(1,Math.round(w/3.769))
    for(let j=1;j<n;j++)e.face(w*j/n-.01,w*j/n+.01,low,core,.006,high?'#b68f80':'#c8b1a2',mat)
    // The light-coloured returns at the chamfers are broad enough to
    // catch the facade wash even before the main wall turns away.
    if(!high&&i!==1&&i!==9){
      e.face(0,.049,7.03,core,.006,'#e9d6c6',UPLIT)
      e.face(w-.049,w,7.03,core,.006,'#e9d6c6',UPLIT)
    }
  })
}

function smokeVent(s:Section,u:number,near:boolean){
  const v=-82.973,y=20.873
  s.box(u,20.591,v,1.634,.538,2.883,lining,MEMBRANE)
  // A paired lid with a shallow ridge. The survey resolves all eight,
  // at unequal intervals across the full width of the fly loft.
  if(!near){
    s.box(u,y+.06,v,1.731,.176,2.921,'#b78371')
    return
  }
  const p=s.at
  for(const d of [-1,1]){
    const x=u+.824*d
    s.g.quad(p(x,y,v-d*1.404),p(u,21.023,v-d*1.404),p(u,21.023,v+d*1.404),
      p(x,y,v+d*1.404),'#b88573',ALUMINUM)
    s.box(x,y,v,.081,.116,2.955,putty,ALUMINUM)
    const z=v+d*1.439
    s.box(u,y,z,1.605,.118,.082,putty,ALUMINUM)
    s.g.tri(p(u-d*.834,y,z),p(u+d*.834,y,z),p(u,21.024,z),lining)
  }
  s.box(u,21.024,v,.048,.033,2.897,'#ddae8d')
}

export function barclayCrown(s:Section,near:boolean){
  for(const high of [false,true]){
    // The high walls diverge from the promenade by 0.36 degrees.
    // Keep the surveyed roof centres fixed as the two shells rotate.
    const u=high?399.635:399.52,v=high?-81.72:-62.18
    const shell=s.turn(u,v,.0063).turn(-u,-v)
    panels(shell,high,near)
    roof(shell,high)
  }
  for(const u of vents)smokeVent(s,u,near)
  // The short exhaust clears the coping and breaks the far skyline.
  s.post(413.023,20.283,-87.94,.363,1.513,'#b9afa4',near?10:6)
  s.post(413.023,21.781,-87.94,.504,.254,putty,near?10:6)
  if(!near)return
  const flashing:Tint='#c2b5a6'
  for(const [u,v,y] of [[386.99,-51.369,16.926],[390.85,-88.123,20.41]]){
    s.box(u,y+.163,v,1.255,.573,1.227,lining)
    s.box(u,y+.481,v,1.308,.072,1.282,flashing,ALUMINUM)
  }
  for(const u of [390.7,395.18,399.639,404.108,408.565]){
    s.post(u,16.513,-72.061,.092,.648,flashing,7)
    s.post(u,17.148,-72.061,.124,.065,putty,7)
  }
}
