import type {Section} from './construction'
import type {Inscriptions} from './craft'
import {ALUMINUM,EXPOSED,PERFORATED_STEEL} from './mesh'
import {blue,nickel,rail,tar} from './culturalMaterials'
import {patioY,terraceZ} from './culturalSite'

// A continuous exposed-aggregate casting turns through a quadrant.
// The outer and inner curves share their centre, leaving the gap between
// the two returns open all the way to the concrete crossing.
function seatWall(p:Section,side:number,detail:boolean){
  const z=side<0?-7.653:-.431,stop=side<0?-5.492:-2.573
  const x=side<0?-3.304:-3.429,r=.957,w=.517
  const cx=x+r,cz=z-side*r
  const y=2.546,h=1.707,stone='#cab69b',soffit='#c2ac90'
  const t=p.at,n=detail?14:5
  const run:[number,number,number,number][]=[[.24,z,.24,z-side*w]]
  for(let j=0;j<=n;j++){
    const a=j*Math.PI/(2*n),u=-Math.sin(a),v=side*Math.cos(a)
    run.push([cx+r*u,cz+r*v,cx+(r-w)*u,cz+(r-w)*v])
  }
  run.push([x,stop,x+w,stop])
  for(let j=1;j<run.length;j++){
    const [a,b,c,d]=run[j-1],[e,f,g,i]=run[j]
    const v=t(a,y,b),z=t(c,y,d),q=t(e,y,f),k=t(g,y,i)
    const A=t(a,h,b),B=t(c,h,d),C=t(e,h,f),D=t(g,h,i)
    // A run described from the far end reverses at the other seat.
    const panel=(a:typeof v,b:typeof v,c:typeof v,d:typeof v,tint:string)=>{
      if(side>0)p.g.quad(a,b,c,d,tint,EXPOSED)
      else p.g.quad(d,c,b,a,tint,EXPOSED)
    }
    panel(v,z,k,q,'#dac7ac')
    panel(v,q,C,A,soffit)
    panel(k,z,B,D,stone)
    if(j===1)panel(z,v,A,B,stone)
    if(j===run.length-1)panel(q,k,D,C,stone)
  }
}

// Each blue square has four short perforated benches. The paired black
// tubes turn below the seats and then rise to support the table top.
function picnic(p:Section,x:number,z:number,angle:number){
  const t=p.turn(x,z,angle),y=patioY(x),mesh='#2b4d7b'
  t.box(0,y+.698,0,.928,.048,.932,mesh,PERFORATED_STEEL)
  t.box(0,y+.665,0,.914,.023,.924,blue,ALUMINUM)
  for(let j=0;j<4;j++){
    const u=t.turn(0,0,j*Math.PI/2)
    u.box(0,y+.416,.768,.797,.047,.256,mesh,PERFORATED_STEEL)
    u.box(0,y+.387,.768,.769,.028,.232,blue,ALUMINUM)
    for(const d of [-1,1]){
      const a=d*.268
      const h=(v:number)=>patioY(x+a*Math.cos(angle+j*Math.PI/2)-v*Math.sin(angle+j*Math.PI/2))
      const v=h(.344),w=h(.771)
      u.pipe([a,y+.667,.349],[a,v+.087,.349],.022,tar)
      u.pipe([a,v+.087,.349],[a,v+.021,.419],.022,tar)
      u.pipe([a,v+.021,.419],[a,w+.021,.701],.022,tar)
      u.pipe([a,w+.021,.701],[a,w+.088,.766],.022,tar)
      u.pipe([a,w+.088,.766],[a,y+.388,.766],.022,tar)
    }
  }
}

function openRack(p:Section,text:Inscriptions){
  // A small green newspaper box stands inside the southern handrail.
  const t=p.turn(1.322,3.878,1.878),y=patioY(1.322)
  const sea='#287e73'
  t.box(0,y+.021,0,.349,.042,.339,sea,ALUMINUM)
  t.box(0,y+.334,0,.151,.624,.154,sea,ALUMINUM)
  t.box(0,y+.883,0,.412,.566,.355,sea,ALUMINUM)
  t.box(0,y+1.179,0,.451,.042,.406,'#288d80',ALUMINUM)
  t.box(0,y+.905,.185,.298,.383,.022,'#b9654d',ALUMINUM)
  text.put(t.at(0,y+1.022,.201),t.grid.angle,'FREE',.248,.076,'#f5e0bd')
  t.face(-.109,.113,y+.744,y+.918,.202,'#e2c4a3')
  for(let j=0;j<5;j++){
    const k=y+.767+j*.028
    t.face(-.091,.019,k,k+.009,.205,'#95695b')
  }
  t.face(.034,.096,y+.759,y+.887,.205,'#507b77')
  for(const k of [-1,1]){
    const a=t.turn(0,0,k*Math.PI/2)
    a.face(-.106,.109,y+.764,y+1.09,.209,'#d7c9ad')
    a.face(-.082,.083,y+.918,y+1.026,.212,'#bc7554')
  }
}

function terraceRail(p:Section){
  const a=[-3.559,-2.226,-.926,.318,1.562,2.343]
  const points=a.map(u=>[u,patioY(u)+.641,terraceZ(u)-.123] as const)
  for(let j=0;j<points.length;j++){
    const [u,y,v]=points[j]
    p.post(u,patioY(u),v,.021,.636,rail,8,.021,ALUMINUM)
    p.post(u,patioY(u),v,.051,.013,nickel,8,.051,ALUMINUM)
    if(j)p.pipe([...points[j-1]],[u,y,v],.024,rail,8)
  }
}

export function culturalFurniture(p:Section,text?:Inscriptions){
  for(const side of [-1,1])seatWall(p,side,!!text)
  if(!text)return
  picnic(p,-.926,-6.107,.016)
  picnic(p,-.714,-2.407,-.044)
  picnic(p,1.613,-6.44,-.02)
  picnic(p,1.529,-2.611,.027)
  terraceRail(p)
  openRack(p,text)
}
