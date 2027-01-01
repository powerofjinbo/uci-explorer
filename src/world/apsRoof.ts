import type { Section } from './construction'
import { ALUMINUM,CONCRETE,LIGHT,SOLAR,type XYZ } from './mesh'
import { cast,galvanized,shadow } from './apsFrame'
import { end,lamps,returnLine,seam,solar,solarY,start,topY } from './apsPlan'

// A single row of outriggers projects over the northern row of stalls.
// Its high and low edges are both visible against the sky on approach.
function canopy(s:Section,detail:boolean){
  const [a,b,c,d]=solar,p=s.at,g=s.g,h=solarY(c),t=solarY(d)
  g.quad(p(a,h,c),p(a,t,d),p(b,t,d),p(b,h,c),'#233754',SOLAR,48,3)
  g.quad(p(a,h-.091,c),p(b,h-.091,c),p(b,t-.091,d),p(a,t-.091,d),'#637283',ALUMINUM)
  for(const v of [c,d])s.box((a+b)/2,solarY(v)-.048,v,b-a+.012,.115,.057,galvanized,ALUMINUM)
  const at=(x:number,v:number,dy:number):XYZ=>[x,solarY(v)-dy,v]
  for(const x of [a,b])s.pipe(at(x,c,.04),at(x,d,.04),.071,galvanized,4)
  for(let j=0;j<10;j++){
    const x=a+.37+j*(b-a-.74)/9
    s.box(x,35.772,-65.165,.194,3.86,.207,galvanized,ALUMINUM)
    s.pipe(at(x,c+.08,.18),at(x,d-.046,.18),.141,shadow,4)
    if(detail)s.pipe([x,36.12,-65.17],at(x,-62.22,.235),.102,galvanized,4)
  }
  if(!detail)return
  for(let j=1;j<3;j++){
    const v=c+(d-c)*j/3
    s.box((a+b)/2,solarY(v)-.069,v,b-a,.166,.068,galvanized,ALUMINUM)
  }
  for(let j=1;j<48;j++){
    const x=a+j*(b-a)/48
    g.quad(p(x-.023,h+.012,c),p(x-.023,t+.012,d),p(x+.023,t+.012,d),p(x+.023,h+.012,c),galvanized)
  }
}

function lighting(s:Section,detail:boolean){
  for(const x of lamps)for(const v of [returnLine,seam]){
    const h=topY(x,v+.042)
    s.box(x,h+.572,v,.64,1.293,.64,cast,CONCRETE)
    s.box(x,h+3.557,v,.137,4.725,.137,'#393e43',ALUMINUM)
    for(const sign of [-1,1]){
      s.box(x,h+5.89,v+sign*.271,.26,.165,.486,'#394048',ALUMINUM)
      if(detail)s.box(x,h+5.794,v+sign*.31,.195,.048,.315,'#ebe9de',LIGHT)
    }
  }
}

// The split lines, end bars and hatched keep-clear areas follow the
// sloping concrete. Break a stripe if the chord cuts a drainage crease.
function paint(s:Section,detail:boolean){
  const white='#f1eee1',g=s.g
  const at=(x:number,v:number)=>s.at(x,topY(x,v)+.015,v)
  function line(x:number,v:number,u:number,z:number,w=.096,depth=0){
    const dx=u-x,dz=z-v,l=Math.hypot(dx,dz),a=-dz*w/(2*l),b=dx*w/(2*l)
    const m=(x+u)/2,n=(v+z)/2
    if(depth<8&&Math.abs(topY(m,n)*2-topY(x,v)-topY(u,z))>.014){
      line(x,v,m,n,w,depth+1)
      line(m,n,u,z,w,depth+1)
      return
    }
    g.quad(at(x-a,v-b),at(x+a,v+b),at(u+a,z+b),at(u-a,z-b),white)
  }
  function row(a:number,b:number,count:number,back:number,front:number,turn=false){
    const stripe=(x:number,y:number,u:number,z:number,w=.096)=>{
      if(turn)line(y,x,z,u,w)
      else line(x,y,u,z,w)
    }
    for(let i=0;i<=count;i++){
      const x=a+(b-a)*i/count
      if(!detail)stripe(x,back,x,front,.19)
      else{
        stripe(x-.15,back,x-.15,front)
        stripe(x+.15,back,x+.15,front)
        stripe(x-.19,front,x+.19,front)
      }
    }
  }
  row(-44.24,53.44,40,-64.47,-59.15)
  row(58,76.34,8,-64.47,-59.15)
  for(const v of [returnLine,seam]){
    for(const sign of [-1,1]){
      const back=v+sign*.41,front=v+sign*5.72
      if(v===returnLine){
        row(-36.7,-22.05,6,back,front)
        row(-18.25,52.68,29,back,front)
      }else{
        row(-36.56,19.36,23,back,front)
        row(20.84,sign<0?32.77:32.69,5,back,front)
        row(41.07,52.7,5,back,front)
      }
      row(59.01,71.32,5,back,front)
    }
    if(v===returnLine)line(-39,v,73.47,v)
    else{
      line(-39,v,start-.34,v)
      line(end+.29,v,73.47,v)
    }
  }
  row(-33.91,-26.82,3,-9.4,-13.99)
  row(-25.36,34.39,25,-9.4,-13.99)
  row(39.24,75.78,15,-9.4,-13.99)
  row(-58.85,-15.05,18,-49.01,-44.15,true)
  row(-59.58,-15.82,18,83.75,78.96,true)
  if(!detail)return
  function hatch(a:number,b:number,c:number,d:number){
    line(a,c,b,c)
    line(a,d,b,d)
    line(a,c,a,d)
    line(b,c,b,d)
    const w=b-a
    for(let z=c+.82;z<d+w;z+=1.01){
      const x0=Math.max(0,z-d),x1=Math.min(w,z-c)
      if(x1>x0+.12)line(a+x0,z-x0,a+x1,z-x1)
    }
  }
  hatch(-21.9,-20.48,-51.89,-40.51)
  hatch(55.22,56.42,-51.89,-40.51)
  hatch(55.22,56.42,-33.12,-21.79)
  hatch(19.49,20.71,-33.12,seam-.34)
  hatch(19.49,20.71,seam+.34,-21.79)
  hatch(33.11,37.08,seam+.42,-21.76)
  hatch(53.92,57.7,-64.48,-59.16)
  hatch(-49.31,-44.21,-64.42,-59.18)
  hatch(78.99,83.92,-14.21,-9.44)
  function arrow(x:number,v:number,a:number){
    const c=Math.cos(a),d=Math.sin(a)
    const pt=(u:number,z:number)=>at(x+u*c-z*d,v+z*c+u*d)
    g.quad(pt(-1.09,-.083),pt(-1.09,.083),pt(.27,.083),pt(.27,-.083),white)
    g.tri(pt(.22,-.396),pt(.22,.396),pt(1.11,0),white)
  }
  for(const x of [-30.2,65.44])for(const v of [-55.63,-37.02,-18.24]){
    arrow(x,v-1.2,Math.PI)
    arrow(x,v+1.2,0)
  }
  for(const x of [-40.19,74.88])for(const v of [returnLine,seam]){
    arrow(x-1.2,v,Math.PI/2)
    arrow(x+1.2,v,-Math.PI/2)
  }
}

export function parkingRoof(s:Section,detail:boolean){
  canopy(s,detail)
  lighting(s,detail)
  paint(s,detail)
}
