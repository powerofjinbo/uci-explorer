import type {Section} from './construction'
import {ALUMINUM,SAIL} from './mesh'
import {terrace as y,lunches,benches,fourth} from './continuingPlan'

const graphite='#3a4143',seat='#755848'
function table(s:Section,u:number,v:number,colour?:string){
  s.box(u,y+.753,v,1.057,.057,1.049,graphite,ALUMINUM)
  s.box(u,y+.38,v,.089,.727,.089,graphite)
  s.box(u,y+.03,v,.505,.051,.495,graphite)
  for(let i=0;i<4;i++){
    const t=s.turn(u,v,Math.PI*i/2)
    t.box(0,y+.441,.712,.427,.054,.443,seat)
    t.face(-.217,.217,y+.416,y+.855,.914,graphite,ALUMINUM)
    t.face(.217,-.217,y+.416,y+.855,.914,seat)
    t.face(-.112,.112,y,y+.425,.699,graphite)
    t.face(.112,-.112,y,y+.425,.699,graphite)
  }
  if(!colour)return
  s.box(u,y+1.604,v,.042,1.714,.042,graphite)
  const h=16.843,p=s.at
  for(const [a,b,x,z] of [[-1,-1,-1,1],[-1,1,1,1],[1,1,1,-1],[1,-1,-1,-1]]){
    const m=p(u,17.112,v),l=p(u+a*1.097,h,v+b*1.097),r=p(u+x*1.097,h,v+z*1.097)
    s.g.tri(m,l,r,colour,SAIL)
    s.g.tri(m,r,l,colour,SAIL)
    s.g.quad(l,r,p(u+x*1.097,h-.049,v+z*1.097),p(u+a*1.097,h-.049,v+b*1.097),colour,SAIL)
  }
}

// The fourth-floor balcony, seen side-on in the certificate program.
// Two octagonal orange parasols sit inside the line of the guard.
function balconyShade(s:Section,x:number){
  const p=s.at,v=16.49,edge=fourth+2.057,peak=p(x,edge+.239,v)
  const rim=(i:number)=>p(x+1.183*Math.cos(i*Math.PI/4),edge,v+1.183*Math.sin(i*Math.PI/4))
  s.post(x,fourth,v,.031,2.297,graphite,6)
  s.box(x,fourth+.746,v,1.029,.06,.973,graphite)
  for(let i=0;i<8;i++){
    const a=rim(i),b=rim(i+1)
    s.g.tri(peak,b,a,'#d75d25',SAIL)
    s.g.tri(peak,a,b,'#d86831',SAIL)
    s.g.rod(peak,a,.018,graphite,3)
  }
}
export function patio(s:Section){
  for(const u of [-32.716,-26.351])balconyShade(s,u)
  for(const set of lunches)table(s,...set)
  for(const x of benches){
    s.block(x-1.057,x+1.057,y,y+.377,15.234,15.86,'#4c413c')
    s.box(x,y+.412,15.54,2.087,.097,.59,'#ba4833')
    s.box(x,y+.691,15.837,2.091,.418,.112,seat)
    s.box(x,y+.483,14.31,1.002,.056,.657,graphite,ALUMINUM)
    s.box(x,y+.214,14.31,.079,.443,.081,graphite)
  }
}
