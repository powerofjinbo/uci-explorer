import {ShapeUtils,Vector2} from 'three'
import type {Section} from './construction'
import type {Inscriptions} from './craft'
import {ALUMINUM,LIGHT} from './mesh'
import type {XY} from './surveySites'
import {bevelLength,diningFloor,soffit} from './brandywinePlan'

// Outline coordinates are in units of cap height / 100. At ground level
// the round A, rounded E and three-stemmed W distinguish this sign even
// at the very oblique angle from Ring Road.
type Stroke=(XY|[number,number,number,number])[]
const letters:Record<string,Stroke[]>={
  B:[[[0,0],[36,0],[68,0,68,29],[68,43,53,51],[65,58,65,73],[65,100,34,100],[0,100]],
    [[16,15],[16,43],[35,43],[51,43,51,29],[51,15,35,15]],
    [[16,58],[16,85],[34,85],[49,85,49,72],[49,58,34,58]]],
  R:[[[0,0],[16,0],[16,39],[23,39],[43,9],[49,0,60,0],[69,0],[69,15],[63,15,57,21],
    [42,41],[64,44,64,70],[64,100,33,100],[0,100]],
    [[16,54],[16,85],[32,85],[48,85,48,70],[48,54,32,54]]],
  A:[[[0,0],[16,0],[16,33],[51,33],[51,0],[67,0],[67,66],[67,100,34,100],[0,100,0,66]],
    [[16,47],[16,67],[16,85,34,85],[51,85,51,67],[51,47]]],
  N:[[[0,0],[16,0],[16,66],[52,0],[68,0],[68,100],[52,100],[52,33],[16,100],[0,100]]],
  D:[[[0,0],[30,0],[68,0,68,49],[68,100,30,100],[0,100]],
    [[16,15],[16,85],[30,85],[51,85,51,49],[51,15,30,15]]],
  Y:[[[0,100],[0,70],[0,43,25,37],[25,0],[41,0],[41,37],[66,43,66,70],[66,100],
    [50,100],[50,70],[50,52,33,52],[16,52,16,70],[16,100]]],
  W:[[[0,100],[0,30],[0,0,29,0],[43,0,50,11],[57,0,71,0],[100,0,100,30],[100,100],
    [84,100],[84,30],[84,15,71,15],[58,15,58,30],[58,100],[42,100],[42,30],
    [42,15,29,15],[16,15,16,30],[16,100]]],
  I:[[[0,0],[16,0],[16,100],[0,100]]],
  E:[[[64,0],[64,15],[32,15],[16,15,16,28],[16,42,32,42],[55,42],[55,57],[32,57],
    [16,57,16,71],[16,85,32,85],[64,85],[64,100],[32,100],[0,100,0,72],[0,58,12,50],
    [0,42,0,28],[0,0,32,0]]],
}
function outline(stroke:Stroke,k:number,n:number) {
  const ring:Vector2[]=[]
  for(const p of stroke) {
    if(p.length===2)ring.push(new Vector2(...p))
    else {
      const a=ring[ring.length-1]
      for(let j=1;j<=n;j++) {
        const t=j/n,r=1-t
        ring.push(new Vector2(a.x*r*r+2*r*t*p[0]+t*t*p[2],a.y*r*r+2*r*t*p[1]+t*t*p[3]))
      }
    }
  }
  if(ShapeUtils.isClockWise(ring)!==(k>0))ring.reverse()
  return ring
}
export const brandLetters='BRANDYWINE'
export const brandWidth=4.927,brandRight=bevelLength+.427
export function logo(s:Section,detail:boolean) {
  const word=[...brandLetters].map(char=>letters[char].map((ring,i)=>outline(ring,i,detail?6:3)))
  const widths=word.map(([ring])=>Math.max(...ring.map(p=>p.x)))
  const scale=brandWidth/(widths.reduce((a,b)=>a+b,0)+21*(word.length-1))
  const y=soffit+.138
  let x=brandRight-brandWidth
  for(const h of [y+.044,y+.513])
    s.box(brandRight-.337,h,.032,.627,.025,.047,'#4b4843',ALUMINUM)
  word.forEach((rings,j)=>{
    const faces=ShapeUtils.triangulateShape(rings[0],rings.slice(1))
    const p=(v:number)=>rings.flat().map(a=>s.at(x+a.x*scale,y+a.y*.00551,v))
    const front=p(.159),back=p(.061)
    for(const [i,k,l] of faces) {
      s.g.tri(front[i],front[k],front[l],'#fff9ed',LIGHT)
      if(detail)s.g.tri(back[l],back[k],back[i],'#726c63',ALUMINUM)
    }
    let off=0
    for(const ring of rings) {
      for(let i=0;i<ring.length;i++) {
        const a=off+i,b=off+(i+1)%ring.length
        s.g.quad(back[a],back[b],front[b],front[a],'#e2dfd5',ALUMINUM)
      }
      off+=ring.length
    }
    if(detail&&j<word.length-1) {
      const t=x+(brandLetters[j]==='Y'?33:8)*scale
      s.box(t,y+.119,.033,.034,.071,.072,'#626362',ALUMINUM)
    }
    x+=(widths[j]+21)*scale
  })
}

// Tall narrow wayfinding blade between the market and the dining room.
export function directory(s:Section,text?:Inscriptions) {
  const y=diningFloor
  s.box(.46,(soffit+y)/2,0,.921,soffit-y,.412,'#343433',ALUMINUM)
  s.box(.435,y+1.118,.222,.775,2.209,.043,'#164e69',ALUMINUM)
  const white='#f3eee2'
  for(const h of [y+.099,y+.705,y+2.192])s.box(.435,h,.245,.761,.013,.011,'#14394a')
  for(const [word,h] of [['side-',1.456],['door',1.021]] as const)
    text?.put(s.at(.43,y+h,.247),s.grid.angle,word,.565,.458,white)
  s.box(.448,y+2.055,.251,.307,.033,.021,white)
  s.box(.588,y+1.916,.251,.033,.31,.021,white)
  for(const t of [-1,1])s.pipe([.312,y+2.055,.25],[.413,y+2.055+t*.089,.25],.019,white)
}
