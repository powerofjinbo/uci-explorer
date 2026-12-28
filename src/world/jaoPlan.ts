// City of Irvine 2024/2026 orthophotos and 3DEP returns in campus metres.
// x,z are the centres of the stone supports. y is the top of the last
// plinth, where each carving begins. Local +v faces the viewer. Width,
// depth and height describe the carving alone, including hair and props.
export const jaoSites=[
  {id:'quYuan', x:-22.455,z:-191.25,y:-6.735,angle:-1.775,width:.75,depth:.68,height:1.87},
  {id:'liBai',  x:-22.48, z:-179.13,y:-6.394,angle:-2.18, width:.493,depth:.556,height:1.733},
  {id:'maGu',   x:-28.13, z:-185.21,y:-6.706,angle:-2.3,  width:1.06,depth:.696,height:1.62},
  {id:'laoZi',  x:-32.16, z:-197.31,y:-6.426,angle:-1.09, width:1.025,depth:.839,height:1.067},
] as const
export type JaoSite=typeof jaoSites[number]
export type JaoName=JaoSite['id']

// Drum and bed radii, concrete rim width, and height of the pale block
// below the feet. The seated carving already includes its own stone seat.
export const jaoBases={
  quYuan:{drum:.601,bed:2.338,rim:.291,block:.105},
  liBai: {drum:.535,bed:2.053,rim:.202,block:.179},
  maGu:  {drum:.516,bed:3.267,rim:.174,block:.091},
  laoZi: {drum:.689,bed:3.122,rim:.231,block:0},
} as const

// Low clipped hedge on the path side of the overlook. The break between
// the two surveyed clusters is how one steps into the viewing bay.
// Tuples are z, west, east, clipped top.
export type HedgeSection=[number,number,number,number]
export const overlookHedge:HedgeSection[][]=[
  [
    [-204.14,-17.36,-16.94,-6.113],[-203.65,-17.67,-16.59,-5.989],
    [-202.96,-17.88,-16.36,-5.824],[-201.85,-17.73,-15.96,-5.782],
    [-201.28,-17.51,-15.93,-5.742],[-201.04,-17.12,-16.08,-5.773],
  ],[
    [-197.91,-15.86,-15.05,-5.442],[-197.58,-16.16,-14.68,-5.305],
    [-196.57,-16.21,-14.25,-5.298],[-194.82,-15.88,-13.79,-5.276],
    [-193.36,-15.36,-13.33,-5.257],[-192.19,-14.78,-12.98,-5.259],
    [-191.67,-14.34,-12.83,-5.294],[-191.16,-15.06,-12.68,-5.309],
    [-190.47,-15.81,-12.58,-5.295],[-189.99,-15.62,-12.56,-5.296],
    [-189.24,-14.71,-12.55,-5.32],[-188.46,-14.26,-12.55,-5.42],
    [-187.99,-13.84,-12.81,-5.753],
  ],
]

// Clipped divider where the path forks opposite Li Bai. The hedge top
// follows the returns independently of the grade on either side.
export const jaoIsland:HedgeSection[]=[
  [-177.637,-9.894,-9.074,-5.49],[-177.288,-10.703,-8.884,-5.326],
  [-176.944,-11.012,-8.639,-5.268],[-176.315,-11.404,-8.467,-5.213],
  [-175.041,-11.405,-8.177,-5.157],[-174.015,-11.317,-8.265,-5.177],
  [-172.736,-11.042,-8.226,-5.176],[-171.597,-10.795,-7.893,-5.239],
  [-170.084,-10.455,-7.304,-5.191],[-169.459,-10.383,-7.143,-5.223],
  [-168.912,-10.22,-7.274,-5.237],[-168.363,-9.867,-7.687,-5.277],
  [-168.013,-9.406,-8.124,-5.391],[-167.846,-9.136,-8.622,-5.518],
]

// Low interpretive tablets along the curved western lip of the pavement.
// The survey resolves the stones better than their lettering or exact tilt.
export const jaoTablets=[
  {x:-18.97,z:-198.63,angle:-1.58,name:'Lao Zi'},
  {x:-18.75,z:-196.68,angle:-1.69,name:'Qu Yuan'},
  {x:-18.535,z:-195.038,angle:-1.859,name:'Jao Family Sculpture Garden'},
  {x:-17.64,z:-193.25,angle:-2.10,name:'Magu'},
  {x:-16.57,z:-191.96,angle:-2.32,name:'Li Bai'},
] as const

export function jaoObstacles() {
  const out:{p:number[],holes:number[][],top:number}[]=[]
  for(const s of jaoSites) {
    const b=jaoBases[s.id],p:number[]=[]
    const r=s.id==='maGu'?b.bed-b.rim-.086:b.drum
    for(let j=0;j<24;j++){
      const a=j*Math.PI/12
      p.push(s.x+r*Math.cos(a),s.z+r*Math.sin(a))
    }
    out.push({p,holes:[],top:s.y+s.height})
  }
  for(const row of [...overlookHedge,jaoIsland]){
    const p=row.flatMap(([z,x])=>[x,z])
    for(let j=row.length-1;j>=0;j--)p.push(row[j][2],row[j][0])
    out.push({p,holes:[],top:Math.max(...row.map(q=>q[3]))})
  }
  for(const q of jaoTablets){
    const w=q.name.length>12?.383:.302,a=Math.cos(q.angle),b=Math.sin(q.angle)
    const p=[[-w,-.24],[w,-.24],[w,.24],[-w,.24]].flatMap(([x,z])=>[q.x+x*a-z*b,q.z+z*a+x*b])
    out.push({p,holes:[],top:-5.78})
  }
  return out
}
