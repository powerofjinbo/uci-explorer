import {ShapeUtils,Vector2} from 'three'
import {Section} from './construction'
import {type Inscriptions,type Placement} from './craft'
import {ALUMINUM,BRONZE,BURNISHED,LIGHT} from './mesh'
import {channelLetters} from './studentLetters'
import {slab,steel} from './isebPlan'

// The same two-line name is fixed vertically to the last precast
// screen and horizontally to the fascia in front of the third floor.
class Baseline extends Section {
  constructor(s:Section,private place:Placement){super(s.g,s.grid)}
  override readonly at:Placement=(x,y,v)=>this.place(x,y,v)
}

const ampersand=[
  [[97,12],[99,7],[93,2],[85,0],[77,0],[69,3],[61,9],[52,4],[44,1],[32,0],
    [21,1],[10,6],[4,13],[1,21],[1,32],[4,40],[10,47],[23,55],[18,63],[15,72],
    [16,82],[19,89],[25,95],[33,99],[43,100],[52,99],[60,95],[65,88],[66,80],[64,72],
    [58,65],[43,55],[66,29],[72,40],[75,51],[74,55],[66,58],[66,62],[97,62],
    [97,58],[88,55],[81,38],[72,23],[80,15],[86,11],[92,10]],
  [[27,49],[21,43],[18,36],[18,26],[22,18],[29,12],[37,9],[46,9],[56,14]],
  [[39,61],[46,66],[51,73],[53,80],[52,87],[49,91],[44,93],[39,93],[34,91],[31,86],[31,78],[34,69]],
].map((p,i)=>{
  const ring=p.map(([x,y])=>new Vector2(x,y))
  return ShapeUtils.isClockWise(ring)!==(i>0)?ring.reverse():ring
})
const facets=ShapeUtils.triangulateShape(ampersand[0],ampersand.slice(1))

export function samueli(s:Section,text:Inscriptions,x:number,y:number,w:number,vertical=false){
  const h=w*.0526,thick=vertical?.087:.059
  const face=vertical?'#393b40':'#e5ddc9',side=vertical?'#282a31':'#8a7c6a'
  const point:Placement=(u,k,v)=>vertical?s.at(x+k,y-u,v):s.at(x+u,y+k,v)
  const cast=(name:string,a:number,b:number)=>{
    const label=new Baseline(s,(u,h,v)=>point((.5*(a+b)-.5)*w+u,h,v))
    channelLetters(label,name,(b-a)*w,0,h,.013,face,side,side,thick,0,true,vertical?6:13)
  }
  cast('SUSAN',0,.259)
  cast('HENRY SAMUELI',.368,1)
  const at=(p:Vector2,z:number)=>point(w*(-.216+.00057*p.x),p.y*.01*h,z+.013)
  const outline=ampersand.flat(),front=outline.map(p=>at(p,thick)),back=outline.map(p=>at(p,0))
  for(const [a,b,c] of facets){
    s.g.tri(front[a],front[b],front[c],face,BURNISHED)
    s.g.tri(back[c],back[b],back[a],side)
  }
  for(const ring of ampersand)for(const [i,p] of ring.entries()){
    const q=ring[(i+1)%ring.length]
    s.g.quad(at(p,0),at(q,0),at(q,thick),at(p,thick),side,BRONZE)
  }
  text.put(point(-.006*w,-.41*h,.047),s.grid.angle,
    'Interdisciplinary Science and Engineering',w*.986,h*.934,face,0,vertical?-Math.PI/2:0)
}

export function emergencyPhone(p:Section,text:Inscriptions){
  const blue='#184a86'
  p.block(-.186,.186,slab-.095,17.597,-.17,.149,blue,ALUMINUM)
  p.block(-.199,.199,slab-.036,slab+.141,-.183,.165,'#353d42')
  p.block(-.167,.167,17.597,17.831,-.159,.143,'#4b9cff',LIGHT)
  p.box(0,17.856,-.004,.391,.056,.355,blue,ALUMINUM)
  p.box(0,15.302,.158,.244,.439,.022,steel,ALUMINUM)
  p.box(0,15.196,.176,.073,.061,.019,'#bb3931')
  for(const [i,c] of Array.from('EMERGENCY').entries()){
    text.put(p.at(0,17.393-i*.17,.155),p.grid.angle,c,.143,.192,'#f9f8ef')
  }
}
