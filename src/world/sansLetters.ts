import {ShapeUtils,Vector2} from 'three'
import type {Section} from './construction'
import {ALUMINUM,shade} from './mesh'

// Rectangular capitals on a 100-unit grid for campus signs and building names.
type Path=[number,number][]
const arc=(x:number,y:number,a:number,b:number,from:number,to:number,n=12):Path=>
  Array.from({length:n+1},(_,i)=>{
    const t=(from+(to-from)*i/n)*Math.PI/180
    return [x+a*Math.cos(t),y+b*Math.sin(t)]
  })
// The S follows one centre line, offset to both sides.
const spine:Path=[...arc(33,72,25.5,21.5,28,270,13),...arc(33,28.5,26,22,90,-152,13).slice(1)]
const both=(k:number)=>spine.map(([x,y],i):[number,number]=>{
  const [a,b]=spine[Math.max(0,i-1)],[c,d]=spine[Math.min(spine.length-1,i+1)],l=Math.hypot(c-a,d-b)
  return [x-k*(d-b)/l,y+k*(c-a)/l]
})
const letters:Record<string,Path[]>={
  A:[[[0,0],[33,100],[50,100],[83,0],[67,0],[59,25],[24,25],[16,0]],[[29,39],[54,39],[41.5,78]]],
  B:[[[0,0],[0,100],[38,100],...arc(38,74,30,26,90,-58).slice(1),[51,51],
    ...arc(39,27,33,27,64,-90).slice(1)],
    [[15,57],[15,86],[37,86],...arc(37,71.5,16,14.5,90,-90).slice(1)],
    [[15,14],[15,43],[39,43],...arc(39,28.5,17,14.5,90,-90).slice(1)]],
  K:[[[0,0],[0,100],[15,100],[15,54],[56,100],[77,100],[41,60],[79,0],[60,0],
    [30,48],[15,32],[15,0]]],
  C:[[...arc(45,50,45,51,46,314,20),...arc(45,50,30,37,314,46,20)]],
  D:[[[0,0],[0,100],[34,100],...arc(34,50,44,50,90,-90).slice(1)],[[15,14],[15,86],[34,86],...arc(34,50,29,36,90,-90).slice(1)]],
  E:[[[0,0],[0,100],[64,100],[64,86],[15,86],[15,57],[58,57],[58,43],[15,43],[15,14],[65,14],[65,0]]],
  F:[[[0,0],[0,100],[62,100],[62,86],[15,86],[15,57],[55,57],[55,43],[15,43],[15,0]]],
  H:[[[0,0],[0,100],[15,100],[15,57],[57,57],[57,100],[72,100],[72,0],[57,0],[57,43],[15,43],[15,0]]],
  I:[[[0,0],[0,100],[15,100],[15,0]]],
  L:[[[0,0],[0,100],[15,100],[15,14],[60,14],[60,0]]],
  M:[[[0,0],[0,100],[20,100],[43,38],[66,100],[86,100],[86,0],[71,0],[71,68],[50,12],[36,12],[15,68],[15,0]]],
  N:[[[0,0],[0,100],[17,100],[57,30],[57,100],[72,100],[72,0],[55,0],[15,70],[15,0]]],
  O:[arc(45,50,45,51,0,345,23),arc(45,50,30,37,0,345,23)],
  P:[[[0,0],[0,100],[38,100],...arc(38,71,31,29,90,-90).slice(1),[15,42],[15,0]],
    [[15,56],[15,86],[38,86],...arc(38,71,16,15,90,-90).slice(1)]],
  R:[[[0,0],[0,100],[38,100],...arc(38,71,31,29,90,-60).slice(1),[74,0],[57,0],[36,42],[15,42],[15,0]],
    [[15,56],[15,86],[38,86],...arc(38,71,16,15,90,-90).slice(1)]],
  S:[[...both(7.5),...both(-7.5).reverse()]],
  T:[[[27,0],[27,86],[0,86],[0,100],[69,100],[69,86],[42,86],[42,0]]],
  U:[[[0,100],[15,100],[15,36],...arc(38,36,23,22,180,360).slice(1),[61,100],[76,100],[76,36],...arc(38,36,38,37,0,-180).slice(1,-1),[0,36]]],
  V:[[[0,100],[16,100],[41,22],[66,100],[82,100],[49,0],[33,0]]],
  Y:[[[0,100],[17,100],[39,60],[61,100],[78,100],[46.5,45],[46.5,0],[31.5,0],[31.5,45]]],
}
const font=Object.fromEntries(Object.entries(letters).map(([name,paths])=>{
  const rings=paths.map((p,i)=>{
    const ring=p.map(q=>new Vector2(...q))
    if(ShapeUtils.isClockWise(ring)===(i===0))ring.reverse()
    return ring
  })
  return [name,{rings,points:rings.flat(),faces:ShapeUtils.triangulateShape(rings[0],rings.slice(1)),
    w:Math.max(...rings[0].map(p=>p.x))}]
}))

export const sansWidth=(text:string,tracking=14)=>Array.from(text).reduce((sum,c)=>sum+(font[c]?.w??22)+tracking,-tracking)

// x and y give the lower left corner of a row on the finished wall face.
export function sansLetters(s:Section,text:string,x:number,y:number,height:number,c='#5b3335',depth=.035,gap=.018,tracking=14,finish=ALUMINUM){
  const k=height/100
  let shift=0
  for(const name of text){
    const g=font[name]
    if(!g){shift+=22+tracking;continue}
    const at=(p:Vector2,v:number)=>s.at(x+(p.x+shift)*k,y+p.y*k,v)
    for(const [a,b,d] of g.faces)s.g.tri(at(g.points[a],gap+depth),at(g.points[b],gap+depth),at(g.points[d],gap+depth),c,finish)
    for(const r of g.rings)for(let i=0;i<r.length;i++){
      const a=r[i],b=r[(i+1)%r.length]
      s.g.quad(at(a,gap),at(b,gap),at(b,gap+depth),at(a,gap+depth),shade(c,.8),ALUMINUM)
    }
    shift+=g.w+tracking
  }
}
