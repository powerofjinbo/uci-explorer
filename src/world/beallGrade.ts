import {CourtGrade,profile} from './highBayGrade'
import type {Ground,Finish} from './studentGradeField'
import type {XY} from './surveySites'

export const plaza=new CourtGrade()
export const fall=(a:number,b:number,t:number)=>a+(b-a)*Math.max(0,Math.min(1,t))
export const between=(x:number,a:number,b:number)=>(x-a)/(b-a)
export const cuts=(...a:number[])=>Array.from(new Set(a)).sort((x,z)=>x-z)

// The survey sections are in centimetres relative to the campus datum.
// Interpolate between successive sections before sampling the breaklines.
// Both the mesh and walking queries then use the same triangle planes.
export function sections(us:number[],vs:number[],heights:number[][]):Ground{
  const rows=heights.map(row=>profile(us.map((x,i)=>[x,row[i]/100])))
  return (x,z)=>{
    if(z<=vs[0])return rows[0](x)
    for(let i=1;i<vs.length;i++)
      if(z<=vs[i])return fall(rows[i-1](x),rows[i](x),between(z,vs[i-1],vs[i]))
    return rows[rows.length-1](x)
  }
}

export function tiles(us:number[],vs:number[],height:Ground,finish:(u:number,v:number)=>Finish|undefined){
  for(let i=1;i<us.length;i++)for(let j=1;j<vs.length;j++){
    const a=us[i-1],b=us[i],c=vs[j-1],d=vs[j]
    const tone=finish((a+b)/2,(c+d)/2)
    if(tone)plaza.pad([a,b],[c,d],height,tone,0)
  }
}

export const edgeV=14.728
const mainX=[-61.45,-57,-51,-45,-39,-35,-32,-30,-28,-25,-22,-20,-17,-14,-11,-8,-5,-2,1,4,7,10,12.2,15,18,21,24,27,30,33.4]
export const central=sections(mainX,[edgeV,15.74,16.68,19.705],[
  [-120,-117,-120,-118,-122,-130,-132,-132,-129,-125,-122,-123,-119,-113,-116,-111,-110,-109,-111,-122,-126,-123,-130,-138,-146,-153,-155,-158,-166,-175.9],
  [-119,-118,-124,-123,-125,-131,-132,-132,-131,-128,-124,-123,-120,-117,-114,-115,-119,-121,-125,-131,-131,-133,-137,-143,-148,-151,-154,-158,-166,-176.2],
  [-124,-120,-123,-122,-127,-130,-134,-133,-130,-128,-124,-120,-118,-116,-113,-113,-117,-122,-124,-125,-129,-132,-136,-141,-148,-150,-150,-151,-157,-171],
  [-122,-119,-123,-122,-126,-133,-137,-136,-133,-128,-123,-117,-114,-114,-112,-113,-118,-120,-122,-120,-130,-131,-132,-136,-142,-144,-146,-145,-144,-138.9],
])
// The Music and Media frontage starts at v=20.56. Preserve all of its
// joint stations as vertices, including the shallow trough by the café.
export const join:XY[]=[
  [-54,-1.206],[-49,-1.215],[-44,-1.228],[-40,-1.241],[-36,-1.294],[-32,-1.357],
  [-29,-1.318],[-25,-1.266],[-22,-1.213],[-20,-1.19],[-17,-1.148],[-14,-1.133],
  [-11,-1.112],[-8,-1.138],[-5,-1.177],[-2,-1.193],[1,-1.203],[4,-1.217],
  [7,-1.275],[10,-1.309],[12.2,-1.324],[13.19,-1.342],[15,-1.38],[18,-1.41],
  [21,-1.394],[24,-1.407],[27,-1.414],[30.88,-1.402],[33.4,-1.397],
]
export const southJoin=profile(join)
export const rampEdge=28.205
export const southRamp=12.466
export const lawns=[[-22.714,-5.781],[-2.335,17.992],[25.446,33.4]]
export const bridgeEdge=profile([[14,-1.759],[15.74,-1.762],[16.253,-1.599],[16.721,-1.414],[19.7,-1.389],[20.56,-1.397]])

export function mall(){
  const xs=cuts(...mainX,...join.map(x=>x[0]),...lawns.flat(),-56.92,-36.8,-28.879,-19.487,-16.78,-8.562,7.782,16.63,19.36,26.656,rampEdge,32.28,32.971)
  const h:Ground=(u,v)=>{
    if(u===33.4)return bridgeEdge(v)
    if(v>=19.705)return fall(central(u,19.705),southJoin(u),between(v,19.705,20.56))
    return central(u,v)
  }
  tiles(xs.filter(x=>x<=25.446),[edgeV,15.74,16.695,19.723,20.56],h,
    (x,z)=>z>16.695&&z<19.723&&lawns.some(([a,b])=>x>a&&x<b)?'red':'walk')
  // The last planted panel stands two low risers above the approach
  // to 714. The two treads on this side continue beneath its roof.
  const us=xs.filter(x=>x>=25.446)
  const high=profile([[25.446,-1.173],[27,-1.16],[30,-1.222],[33.4,-1.414]])
  for(const [a,b,n] of [[edgeV,15.74,0],[15.74,16.253,1],[16.253,16.721,2]]){
    const y=(x:number,z:number)=>n===0||x===25.446||x===33.4?h(x,z):fall(h(x,15.74),high(x),n/2)
    plaza.pad(us,[a,b],y,n===0?'walk':'step',0)
  }
  const turf:Ground=(x,z)=>x===33.4?bridgeEdge(z):fall(x===25.446?h(x,16.721):high(x),h(x,19.705),between(z,18.885,19.705))
  plaza.pad(us,[16.721,18.885,19.705],turf,'red',0)
  plaza.pad(us,[19.705,20.56],h,'walk',0)
}
