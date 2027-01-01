import type {Section} from './construction'
import {ALUMINUM,BOND,GLASS,LIGHT,SMOKED_GLASS,TERRAZZO} from './mesh'
import {doorInset,elbow,entrance,floor,threshold} from './mpaaPlan'
import {frame,room,trim} from './mpaaWindows'

export const vestibuleHead=10.745
const head=vestibuleHead,doorTop=9.525,rail='#646c69'
const [l,r]=threshold,c=(l+r)*.5,back=-doorInset

// The broad opening under the middle projection is the only break in
// the ground-storey window rhythm. The door split is approximate.
export function vestibule(t:Section,film:Section|undefined,detail:boolean){
  const p=t.at
  t.g.quad(p(l,floor,back),p(l,head,back),p(l,head,0),p(l,floor,0),'#a16c51',BOND)
  t.g.quad(p(r,floor,0),p(r,head,0),p(r,head,back),p(r,floor,back),'#a16c51',BOND)
  t.lid(r,l,back,0,head,'#a9907e')
  t.lid(l,r,back,.011,floor,'#c2b4a3',TERRAZZO)
  if(film){
    room(t,l,r,0,4.18,true)
    film.face(l,r,floor,head,back,'#638a8e',SMOKED_GLASS,6,2)
    // A second door plane at the back of the vestibule.
    t.face(c-1.34,c+1.34,floor,doorTop+.66,-4.15,'#36585e',GLASS,2)
    for(const u of [c-1.36,c,c+1.36])t.box(u,floor+1.52,-4.105,.07,3.04,.09,frame,ALUMINUM)
    t.lid(c-1.385,c+1.385,-3.4,-.64,floor+.008,'#535753')
  }else t.face(l,r,floor,head,back,'#345861',GLASS,6)
  const door=.998
  for(const u of [l+.05,(l+c-door)*.5,c-door,c,c+door,(r+c+door)*.5,r-.05])
    t.box(u,(floor+head)/2,back+.058,.077,head-floor,.111,frame,ALUMINUM)
  for(const y of [floor+.055,doorTop,head-.048])
    t.box(c,y,back+.063,r-l,.092,.114,frame,ALUMINUM)
  if(!detail)return
  for(const u of [c-door,c+door])t.box((c+u)*.5,floor+.121,back+.124,door-.069,.207,.036,rail,ALUMINUM)
  for(const sign of [-1,1]){
    const x=c+sign*.122
    for(const y of [floor+.77,floor+1.26])t.pipe([x,y,back+.064],[x,y,back+.207],.016,rail,6)
    t.pipe([x,floor+.73,back+.207],[x,floor+1.3,back+.207],.019,trim,8)
    t.box(c+sign*.493,floor+1.033,back+.032,.838,.055,.062,rail,ALUMINUM)
    t.box(c+sign*(door+.051),floor+1.158,back+.121,.083,.173,.043,'#303437')
  }
}

// Both ortho flights show the light-coloured tray with diagonal bracing.
// The outer edge is higher. Its lip and the soffit follow the same rise.
export function canopy(s:Section,detail:boolean){
  const a=-.413,b=7.827,d=2.827
  const y=(x:number)=>11.454+.078*x
  const p=(u:number,z:number,h=0)=>s.at(u,y(z)+h,entrance+z)
  s.g.quad(p(a,0),p(a,d),p(b,d),p(b,0),'#d9d3ba',ALUMINUM)
  s.g.quad(p(a,0,-.176),p(b,0,-.176),p(b,d,-.176),p(a,d,-.176),'#bab6a7',ALUMINUM)
  for(const u of [a,b]){
    const [x,z]=u===a?[d,0]:[0,d]
    s.g.quad(p(u,x,-.176),p(u,x),p(u,z),p(u,z,-.176),frame,ALUMINUM)
  }
  s.box((a+b)*.5,y(d)-.067,entrance+d,b-a+.092,.238,.087,trim,ALUMINUM)
  if(!detail)return
  const width=(b-a)/4
  for(let i=0;i<=4;i++){
    const x=a+i*width
    s.g.rod(p(x,0,.018),p(x,d,.018),.045,frame,4)
    s.g.rod(p(x,0,-.176),p(x,d,-.176),.073,frame,4)
    if(i<4){
      const m=x+width/2
      s.g.rod(p(x,i%2?0:d,.018),p(x+width,i%2?d:0,.018),.038,frame,4)
      s.post(m,y(d/2)-.237,entrance+d/2,.149,.068,rail,8)
      const point=(j:number,r:number)=>s.at(m+r*Math.cos(j*Math.PI/4),y(d/2)-.237,
        entrance+d/2+r*Math.sin(j*Math.PI/4))
      // A cylinder has only an upper cap. Close the down-facing lens and rim.
      for(let j=0;j<8;j++){
        s.g.quad(point(j,.108),point(j,.149),point(j+1,.149),point(j+1,.108),rail,ALUMINUM)
        s.g.tri(point(j,0),point(j,.108),point(j+1,.108),'#ffecbf',LIGHT)
      }
    }
  }
}

// A smaller orange shade sits against the solid return at the east end.
// Its surface rises from 9.06 m at the lip to 9.66 m at the wall.
export function eastShade(s:Section){
  const a=12.33,b=15.84
  const p=(x:number,v:number,drop=0)=>s.at(x,9.057+(x-15.485)*.405-drop,v)
  const color='#cb9160',underside='#c79e76'
  s.g.quad(p(15.485,a),p(15.485,b),p(elbow,b),p(elbow,a),color)
  s.g.quad(p(15.485,a,.084),p(elbow,a,.084),p(elbow,b,.084),p(15.485,b,.084),underside)
  for(const v of [a,b]){
    const [x,z]=v===a?[elbow,15.485]:[15.485,elbow]
    s.g.quad(p(x,v,.084),p(z,v,.084),p(z,v),p(x,v),color)
    s.g.rod(p(15.517,v,-.003),p(16.952,v,-.003),.027,trim,4)
  }
  s.box(15.481,9.007,(a+b)/2,.062,.137,b-a+.037,color,ALUMINUM)
  for(const v of [12.511,15.663])
    s.pipe([elbow+.001,8.758,v],[15.584,8.993,v],.028,frame,6)
}
