import type {Section} from './construction'
import {ALUMINUM,shade} from './mesh'
import type {XY} from './surveySites'
import {shell} from './brenEventsForm'
import {brenEventsFronts} from './brenEventsEntries'
import {hood} from './brenEventsWalls'
import type {GatewayShell} from './gatewayHumanitiesShell'

// Geometric sans-serif letters of constant stroke, drawn on a body with a
// cap height of 100. Each stroke is a centre line; arcs are written as
// [centre x, centre y, radius x, radius y, from, to] in degrees.
type Arc=[number,number,number,number,number,number]
type Stroke=(XY|Arc)[]
type Glyph={w:number,strokes:Stroke[]}
const oval=(x:number,y:number,a:number,b=a):Stroke=>[[x,y,a,b,90,450]]
const glyphs:Record<string,Glyph>={
  B:{w:54,strokes:[[[3,0],[3,97],[28,97],[28,76,22,21,90,-90],[3,55]],[[28,55],[30,29,24,26,90,-90],[3,3]]]},
  R:{w:55,strokes:[[[3,0],[3,97],[28,97],[28,72,24,25,90,-90],[3,47]],[[27,47],[53,0]]]},
  E:{w:47,strokes:[[[46,97],[3,97],[3,3],[46,3]],[[3,52],[43,52]]]},
  N:{w:64,strokes:[[[3,0],[3,96],[61,4],[61,100]]]},
  V:{w:66,strokes:[[[1,100],[33,3],[65,100]]]},
  T:{w:48,strokes:[[[0,97],[48,97]],[[24,97],[24,0]]]},
  S:{w:50,strokes:[[[26,75,20,22,25,270],[25,27,22,24,90,-160]]]},
  C:{w:78,strokes:[[[50,50,47,47,42,318]]]},
  O:{w:100,strokes:[oval(50,50,47)]},
  a:{w:58,strokes:[oval(28,33,25,30),[[55,66],[55,0]]]},
  c:{w:52,strokes:[[[30,33,27,30,48,312]]]},
  e:{w:58,strokes:[[[4,33],[56,33],[29,33,27,30,0,318]]]},
  f:{w:26,strokes:[[[11,0],[11,84],[24,84,13,13,180,95]],[[0,63],[25,63]]]},
  h:{w:46,strokes:[[[3,0],[3,100]],[[3,38],[23,42,20,21,180,0],[43,0]]]},
  i:{w:6,strokes:[[[3,0],[3,66]],[[3,86],[3,98]]]},
  k:{w:46,strokes:[[[3,0],[3,100]],[[41,66],[4,30]],[[17,42],[45,0]]]},
  n:{w:46,strokes:[[[3,0],[3,66]],[[3,38],[23,42,20,21,180,0],[43,0]]]},
  o:{w:60,strokes:[oval(30,33,27,30)]},
  r:{w:24,strokes:[[[3,0],[3,66]],[[3,38],[23,40,20,23,180,92]]]},
  s:{w:38,strokes:[[[20,48,14,15,25,270],[19,18,16,15,90,-160]]]},
  t:{w:26,strokes:[[[12,0],[12,90]],[[0,63],[26,63]]]},
}
const space=30,gap=11
function trace(stroke:Stroke):XY[]{
  const out:XY[]=[]
  const add=(p:XY)=>{
    const q=out[out.length-1]
    if(!q||Math.hypot(q[0]-p[0],q[1]-p[1])>.4)out.push(p)
  }
  for(const q of stroke){
    if(q.length===2){add(q);continue}
    const [x,y,a,b,from,to]=q,n=Math.max(4,Math.ceil(Math.abs(to-from)/18))
    for(let i=0;i<=n;i++){
      const t=(from+(to-from)*i/n)*Math.PI/180
      add([x+a*Math.cos(t),y+b*Math.sin(t)])
    }
  }
  return out
}
const drawn=Object.fromEntries(Object.entries(glyphs).map(([k,{w,strokes}])=>[k,{w,lines:strokes.map(trace)}]))
export function brenEventsTextWidth(title:string){
  const w=Array.from(title,k=>k===' '?space:drawn[k]?.w+gap)
  if(w.some(x=>!Number.isFinite(x)))throw RangeError('No glyph for part of '+title)
  return w.reduce((a,b)=>a+b,-gap)
}

export type BrenEventsLine={text:string,from:number,length:number,y:number,height:number,stroke:number}
// Set one line on an elevation. Stations and heights are in metres and the
// letters stand off the wall on short pins, so they cast their own shadow.
export function raised(e:GatewayShell,q:BrenEventsLine,off=.035,depth=.03,ink='#363c49'){
  const k=q.length/brenEventsTextWidth(q.text),h=q.height/100,half=q.stroke/2
  let x=q.from
  for(const c of q.text){
    if(c===' '){x+=space*k;continue}
    const g=drawn[c],s=e.station(x+g.w*k/2),at=(p:XY,d:number)=>s.at(p[0]-g.w*k/2,q.y+p[1],off+d)
    for(const line of g.lines){
      const p=line.map(([u,v]):XY=>[u*k,v*h]),last=p.length-1,closed=Math.hypot(p[0][0]-p[last][0],p[0][1]-p[last][1])<.004
      // Mitred edges on both sides of the centre line.
      const side=(i:number):XY=>{
        const a=p[i===0?(closed?last-1:0):i-1],b=p[i],d=p[i===last?(closed?1:last):i+1]
        const unit=(m:XY,n:XY):XY|undefined=>{const l=Math.hypot(n[0]-m[0],n[1]-m[1]);return l>1e-6?[-(n[1]-m[1])/l,(n[0]-m[0])/l]:undefined}
        const m=unit(a,b)??unit(b,d)!,n=unit(b,d)??m,r=Math.max(.35,1+m[0]*n[0]+m[1]*n[1])
        return [(m[0]+n[0])/r*half,(m[1]+n[1])/r*half]
      }
      const l=p.map((a,i):XY=>{const d=side(i);return [a[0]+d[0],a[1]+d[1]]}),r=p.map((a,i):XY=>{const d=side(i);return [a[0]-d[0],a[1]-d[1]]})
      for(let i=1;i<=last;i++){
        s.g.quad(at(l[i-1],depth),at(r[i-1],depth),at(r[i],depth),at(l[i],depth),ink,ALUMINUM)
        s.g.quad(at(l[i-1],0),at(l[i-1],depth),at(l[i],depth),at(l[i],0),shade(ink,.8),ALUMINUM)
        s.g.quad(at(r[i],0),at(r[i],depth),at(r[i-1],depth),at(r[i-1],0),shade(ink,.8),ALUMINUM)
      }
      if(!closed){
        s.g.quad(at(r[0],0),at(r[0],depth),at(l[0],depth),at(l[0],0),shade(ink,.8),ALUMINUM)
        s.g.quad(at(l[last],0),at(l[last],depth),at(r[last],depth),at(r[last],0),shade(ink,.8),ALUMINUM)
      }
    }
    if(c!=='i')s.pipe([0,q.y+.03*h*100,0],[0,q.y+.03*h*100,off],.006,'#555a63',5)
    x+=(g.w+gap)*k
  }
}

// Measured in the two entrance photographs. The third recess has no known
// lettering and stays blank.
export const brenEventsNames={
  east:[{text:'BREN EVENTS CENTER',from:1.11,length:4.73,y:2.33,height:.37,stroke:.038},
    {text:'East Entrance',from:1.11,length:1.78,y:1.925,height:.21,stroke:.042}],
  northeast:[{text:'BREN EVENTS CENTER',from:.86,length:4.77,y:2.33,height:.37,stroke:.038},
    {text:'Northeast Entrance',from:.86,length:2.59,y:1.925,height:.21,stroke:.042}],
  ticket:{text:'Ticket Office',u:11.44,length:1.59,y:.585,height:.19,stroke:.024},
}
export function brenEventsLetters(s:Section){
  for(const k of ['east','northeast'] as const)for(const q of brenEventsNames[k])raised(shell(s,brenEventsFronts[k].face,true),q)
  const h=hood(s,true),i=h.line.path.findIndex(([u,v],j)=>j>0&&v===Math.max(...h.line.path.map(p=>p[1]))&&u>9.6)
  const {u,...line}=brenEventsNames.ticket
  raised(h,{...line,from:h.line.s[i]+u-h.line.path[i][0]},.02,.02)
}
