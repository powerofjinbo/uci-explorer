import {ShapeUtils,Vector2} from 'three'
import type {Section} from './construction'
import type {Inscriptions} from './craft'
import {ALUMINUM} from './mesh'

const enamel='#14275a',paper='#f4f3eb',gold='#f3c541'
type Point=[number,number]

// Both marks are cut vinyl on flat metal, one on the web of the steel
// gateway and one on the blue panel. Use the same plane for all strokes.
function lettering(e:Section,x:number,y:number,z:number,w:number,h:number){
  return (outline:Point[],color=paper)=>{
    const path=outline.map(([u,v])=>new Vector2(x+u*w,y+v*h))
    for(const [a,b,c] of ShapeUtils.triangulateShape(path,[])){
      const p=(i:number)=>e.at(path[i].x,path[i].y,z)
      e.g.tri(p(a),p(b),p(c),color)
    }
  }
}
function hill(s:Section,x:number,y:number,z:number,w:number,h:number,beam=false){
  const draw=lettering(s,x,y,z,w,h)
  draw([[0,0],[.118,0],[.118,.41],[.196,.41],[.196,0],[.315,0],[.315,1],
    [.196,1],[.196,.6],[.118,.6],[.118,1],[0,1]])
  draw([[.375,0],[.493,0],[.493,beam?1:.786],[.375,beam?1:.786]])
  if(!beam)draw([[.375,.805],[.493,1],[.375,1]],gold)
  for(const u of [.553,.811]){
    if(beam){
      draw([[u,1],[u,.31],[u+.01,.187],[u+.04,.083],[u+.091,.018],[u+.151,0],
        [u+.223,0],[u+.223,.216],[u+.162,.216],[u+.134,.236],[u+.12,.319],[u+.12,1]])
    }else draw([[u,1],[u,0],[u+.201,0],[u+.201,.187],[u+.12,.187],[u+.12,1]])
  }
}

function initials(e:Section,x:number,y:number,z:number){
  const draw=lettering(e,x,y,z,.855,.356)
  draw([[0,1],[0,.416],[.009,.239],[.037,.105],[.104,.017],[.171,0],[.258,.022],
    [.312,.119],[.343,.253],[.352,.416],[.352,1],[.245,1],[.245,.394],[.23,.301],
    [.209,.258],[.17,.24],[.138,.257],[.113,.32],[.105,.398],[.105,1]],gold)
  const curve:Point[]=[]
  for(const k of [0,1])for(let j=0;j<=14;j++){
    const a=.615+(.5*Math.PI-.3075)*2*(k?14-j:j)/7
    curve.push([.612+(.199-k*.103)*Math.cos(a),.501+(.5-k*.229)*Math.sin(a)])
  }
  draw(curve,gold)
  draw([[.869,0],[.982,0],[.982,1],[.869,1]],gold)
}

export function hillPlate(e:Section,center:number,text?:Inscriptions){
  // The yellow backing shows on the right and below, with the blue
  // plaque projecting forward to cover the other two edges.
  e.box(center+.05,2.986,.054,3.218,.841,.145,gold,ALUMINUM)
  e.box(center,3.045,.151,3.154,.767,.081,enamel,ALUMINUM)
  if(!text)return
  const z=.197
  const at=(u:number,y:number)=>e.at(center+u,y,z)
  text.put(at(-1.105,3.05),e.grid.angle,'T H E',.591,.205,paper,0,Math.PI/2)
  hill(e,center-.923,2.766,z,1.385,.553)
  text.put(at(1.029,3.245),e.grid.angle,'EVERYTHING',.863,.198,gold)
  initials(e,center+.603,2.766,z)
}

export function hillWeb(s:Section,text:Inscriptions){
  const z=.031
  const book=lettering(s,-1.792,3.344,z,.84,.235)
  book([[0,0],[.132,.322],[.256,.584],[.408,.792],[.555,.887],[.656,.885],[.724,.849],
    [.695,.609],[.632,.631],[.488,.625],[.336,.541],[.187,.362]])
  book([[.697,.384],[.769,1],[.824,.941],[.906,.787],[.961,.617],[1,.413],
    [.929,.552],[.845,.574],[.764,.496]])
  book([[.716,.302],[.8,.356],[.876,.354],[.93,.281],[.876,.018]])
  text.put(s.at(-.866,3.451,z),s.grid.angle,'the',.269,.156,paper,0,Math.PI/2)
  hill(s,-.764,3.334,z,.644,.251,true)
  text.put(s.at(.852,3.38,z),s.grid.angle,'books... EVERYTHING UCI + MORE.',1.806,.117,paper)
}
