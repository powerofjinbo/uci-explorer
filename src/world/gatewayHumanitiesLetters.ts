import {ShapeUtils,Vector2} from 'three'
import type {Section} from './construction'
import {ALUMINUM,BRONZE} from './mesh'
import {channelLetters} from './studentLetters'
import {GatewayLine,GatewayShell} from './gatewayHumanitiesShell'
import {belt} from './gatewayHumanitiesStone'
import {lobbySide,plazaFace,southCorner} from './gatewayHumanitiesPlan'

// Raised lettering seen in the photographs: the name on the plaza belt, the
// building number on the south belt and the school above its display boards.
// Glyphs missing from the shared Roman capitals are drawn here on the same
// hundred-unit body. Four-number entries are quadratic curves.
type Stroke=[number,number]|[number,number,number,number]
const extra:Record<string,Stroke[][]>={
  M:[[[0,0],[0,4],[9,7],[13,93],[3,96],[3,100],[29,100],[57,30],[85,100],[110,100],[110,96],[100,93],
    [104,7],[113,4],[113,0],[77,0],[77,4],[87,7],[84,80],[54,3],[51,3],[20,80],[17,7],[28,4],[28,0]]],
  G:[[[80,75],[76,75],[71,94,52,94],[18,94,18,50],[18,6,52,6],[62,6,67,11],[67,36],[56,40],[56,44],[93,44],
    [93,40],[83,37],[83,7],[70,-2,50,-2],[1,-2,1,49],[1,101,51,101],[68,101,79,96]]],
  W:[[[0,100],[36,100],[36,96],[26,92],[46,28],[64,78],[60,92],[50,96],[50,100],[88,100],[88,96],[77,92],
    [97,28],[116,92],[105,96],[105,100],[134,100],[134,96],[125,92],[96,-1],[90,-1],[69,62],[45,-1],[39,-1],[9,92],[0,96]]],
  Y:[[[0,100],[37,100],[37,96],[27,93],[50,52],[73,93],[63,96],[63,100],[93,100],[93,96],[84,93],[54,44],
    [54,7],[66,4],[66,0],[26,0],[26,4],[38,7],[38,43],[9,93],[0,96]]],
  '6':[[[65,32],[65,-1,34,-1],[0,-1,0,42],[0,86,58,101],[60,96],[24,84,18,56],[26,64,38,64],[65,64,65,32]],
    [[17,40],[17,5,35,5],[49,5,49,30],[49,56,33,56],[24,56,17,48]]],
}
// Set widths of the shared glyphs used here, on the same body.
const shared:Record<string,number>={A:96,C:83,E:72,F:70,H:98,I:36,L:72,N:97,O:93,S:65,T:80,U:91,'1':52}
const space=38,tracking=10

function outline(path:Stroke[],hole:boolean){
  const out:Vector2[]=[]
  for(const q of path){
    if(q.length===2)out.push(new Vector2(q[0],q[1]))
    else{
      const a=out[out.length-1]
      for(let i=1;i<=6;i++){
        const t=i/6,r=1-t
        out.push(new Vector2(r*r*a.x+2*t*r*q[0]+t*t*q[2],r*r*a.y+2*t*r*q[1]+t*t*q[3]))
      }
    }
  }
  if(out[0].distanceTo(out[out.length-1])<1e-6)out.pop()
  if(ShapeUtils.isClockWise(out)!==hole)out.reverse()
  return out
}
const drawn=Object.fromEntries(Object.entries(extra).map(([k,paths])=>{
  const rings=paths.map((q,i)=>outline(q,i>0)),points=rings.flat()
  return [k,{rings,points,triangles:ShapeUtils.triangulateShape(rings[0],rings.slice(1)),w:Math.max(...points.map(q=>q.x))}]
}))
const widthOf=(k:string)=>drawn[k]?.w??shared[k]
// Width of a line on the hundred-unit body.
export function gatewayTextWidth(title:string){
  const w=Array.from(title,k=>k===' '?space:widthOf(k)+tracking)
  if(w.some(x=>!Number.isFinite(x)))throw RangeError('No glyph for part of '+title)
  return w.reduce((a,b)=>a+b,-tracking)
}

type Finish={face:string,side:string,back:string,depth:number}
function capital(s:Section,k:string,width:number,y:number,height:number,q:Finish){
  const g=drawn[k]
  if(!g){
    channelLetters(s,k,width,y,height,0,q.face,q.side,q.back,q.depth)
    return
  }
  const at=(p:Vector2,d:number)=>s.at(width*(p.x/g.w-.5),y+p.y*.01*height,d)
  for(const [a,b,c] of g.triangles){
    const [i,j,l]=[g.points[a],g.points[b],g.points[c]]
    s.g.tri(at(i,q.depth),at(j,q.depth),at(l,q.depth),q.face,BRONZE)
    s.g.tri(at(l,0),at(j,0),at(i,0),q.back)
  }
  for(const loop of g.rings)for(const [i,a] of loop.entries()){
    const b=loop[(i+1)%loop.length]
    s.g.quad(at(a,0),at(b,0),at(b,q.depth),at(a,q.depth),q.side,BRONZE)
  }
}
// Every letter has its own station, so a line can follow a curved wall.
function write(e:GatewayShell,title:string,from:number,length:number,y:number,height:number,off:number,q:Finish){
  const k=length/gatewayTextWidth(title)
  let x=from
  for(const c of title){
    if(c===' '){x+=space*k;continue}
    const w=widthOf(c)*k
    capital(e.station(x+w/2,off),c,w,y,height,q)
    x+=w+tracking*k
  }
}

export const gatewayName={from:11.55,to:14,y:4.52,height:.175}
export const gatewayNumber={at:4.44,length:.31,y:4.62,height:.17}
export const gatewaySchool={y:2.57,height:.185,unit:.00172,gap:.05}
export function gatewayLetters(s:Section){
  const bronze:Finish={face:'#a58a66',side:'#6a5238',back:'#55432f',depth:.032}
  const silver:Finish={face:'#d3d5d2',side:'#8f9290',back:'#6f7270',depth:.022}
  const shell=(path:[number,number][])=>new GatewayShell(s,new GatewayLine(path),true)
  const n=gatewayName
  write(shell(plazaFace),'HUMANITIES GATEWAY',n.from,n.to-n.from,n.y,n.height,belt.face+.012,bronze)
  const d=gatewayNumber,south=shell(southCorner)
  write(south,'611',d.at-d.length/2,d.length,d.y,d.height,belt.face+.012,bronze)
  // Framed control plate beside the exit. Its small display is illegible.
  south.bar(.22,.62,1.2,1.5,0,.07,'#c9cbc5',ALUMINUM)
  south.chord(.26,.58,1.24,1.45,.074,'#8b9690')
  // The school name stands on a rail that turns the inner corner.
  const e=shell(lobbySide),c=e.line.s[1],q=gatewaySchool,first='SCHOOL OF HU',last='MANITIES'
  const a=gatewayTextWidth(first)*q.unit,b=gatewayTextWidth(last)*q.unit
  write(e,first,c-q.gap-a,a,q.y,q.height,.045,silver)
  write(e,last,c+q.gap,b,q.y,q.height,.045,silver)
  e.bar(c-q.gap-a-.1,c+q.gap+b+.15,q.y-.075,q.y-.012,0,.1,'#8f918e',ALUMINUM)
}
