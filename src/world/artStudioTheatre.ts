import type {Section} from './construction'
import type {Inscriptions} from './craft'
import {ALUMINUM,CONCRETE,LIGHT,WOOD} from './mesh'
import {capital,downlight,east,frame,steel} from './artStudioConcrete'
import {nixonFloor as y,pitch,terraceLine,terraceWall,theatreSlab} from './artStudioPlan'
import {leaf} from './artStudioOpenings'

const light='#ecf1ed',moduleWidth=2*pitch,head=4.731,bar=7.148,red='#be2443'
export const muralEnd=2.331
function title(t:Section){
  const b=4.799,T=5.781
  const p=(x:number,h:number)=>t.at(x,h,.087)
  const band=(l:number,r:number,z:number,h:number)=>t.face(l,r,z,h,.087,light)
  const N=(x:number)=>{
    band(x,x+.222,b,T);band(x+.754,x+.976,b,T)
    t.g.quad(p(x+.741,b),p(x+.959,b),p(x+.228,T),p(x+.016,T),light)
  }
  N(4.026);band(5.167,5.399,b,T)
  t.g.quad(p(5.556,b),p(5.819,b),p(6.542,T),p(6.279,T),light)
  t.g.quad(p(6.28,b),p(6.55,b),p(5.811,T),p(5.561,T),light)
  const circle=(i:number,r:number)=>p(7.274+r*Math.cos(i*Math.PI/18),5.289+r*Math.sin(i*Math.PI/18))
  for(let i=0;i<36;i++)t.g.quad(circle(i,.546),circle(i+1,.546),circle(i+1,.335),circle(i,.335),light)
  N(7.953)
}

// An original monochrome composition in the six measured glazing bays.
// Light cones, curtains and small silhouettes stand in for the rotating
// programme photography. There are no embedded photographs or textures.
function performance(t:Section,x:number,i:number,top:boolean){
  const h=top?bar+.048:head+.044,H=top?theatreSlab-.047:bar-.039
  const w=moduleWidth-.078
  const p=(u:number,b:number)=>t.at(x+.039+w*u,h+(H-h)*b,.027)
  const wash=['#495258','#656965','#5a646a','#8a9295','#868992','#484d52'][i]
  const high=top?.296:.576
  if(i%2)t.g.tri(p(.086,high),p(.863,high),p(.809,.977),'#262d38')
  else t.g.tri(p(.064,high),p(.951,high),p(.305,.972),'#323944')
  if(!top){
    for(let j=0;j<5;j++){
      const a=.058+.034*j,b=.903-.047*j
      t.g.quad(p(a,b-.019),p(a+.132,b-.019),p(a+.107,b),p(a,b),'#363e47')
    }
    if(i===5){
      for(let j=0;j<16;j++){
        const at=(k:number,d:number)=>p(k/16,.302+.126*Math.sin(k*Math.PI/16)+d)
        t.g.quad(at(j,0),at(j+1,0),at(j+1,.011),at(j,.011),light)
      }
    }
  }
  const count=top?2+i%4:i===5?1:2
  for(let j=0;j<count;j++){
    const u=(j+.58)/(count+.16),b=.67+.134*Math.sin(4.71*i+j*9.11),d=.287/count
    const w=top?.265:.251,sign=j%2?1:-1
    const q=(a:number,h:number,k=0)=>t.at(x+.04+(u+a*d)*(moduleWidth-.08),h*(H-(top?bar:head))+b*(H-(top?bar:head))+(top?bar:head),.033+k)
    const face=top?'#959da0':wash
    t.g.quad(q(-.944,-w-.128),q(.891,-w-.128),q(.443,-.084),q(-.352,-.086),face)
    t.g.tri(q(-.319,-w-.128,.002),q(.751,-w-.128,.002),q(.036,-.076,.002),'#2d333b')
    const oval=(i:number)=>q(.485*Math.cos(i*Math.PI/6),.078*Math.sin(i*Math.PI/6),.004)
    for(let k=0;k<12;k++)t.g.tri(q(0,0,.004),oval(k),oval(k+1),face)
    t.g.tri(q(.37*sign,.037,.005),q(-.177,-.047,.005),q(.156,-.039,.005),'#c0c3bd')
  }
}

function picnic(s:Section,x:number,v:number){
  const wood='#987454'
  for(const z of [v-.764,v+.764]){
    for(const side of [-1,1]){
      for(const offset of [-.033,.033])
        s.pipe([x+side*.479,y+.004,z+offset],[x-side*.341,y+.752,z+offset],.058,wood,4)
      s.box(x+side*.676,y+.441,z,.334,.081,.127,'#74543e',WOOD)
    }
    s.box(x,y+.359,z,1.71,.103,.087,wood,WOOD)
  }
  for(let k=-2;k<=2;k++)s.box(x+.164*k,y+.763,v,.154,.051,2.111,wood,WOOD)
  for(const a of [-.761,-.593,.593,.761])s.box(x+a,y+.473,v,.16,.05,2.111,wood,WOOD)
}
export function theatre(t0:Section,text?:Inscriptions){
  const detail=!!text,t=t0.turn(terraceWall,muralEnd,east),W=6*moduleWidth
  t.face(0,W,y,theatreSlab,.007,'#9b9fa3')
  t.face(0,W,head,theatreSlab,.013,'#141a26')
  for(const i of [0,5])leaf(t,(i+.5)*moduleWidth,moduleWidth-.045,y,head-y,detail,'#a5aab0',true)
  for(const v of [-.309,-9.453])capital(t0,terraceLine,v,y,detail,red,theatreSlab)
  for(let i=0;i<=6;i++){
    const x=i*moduleWidth
    t.box(x,(head+theatreSlab)/2,.041,.062,theatreSlab-head,.085,'#292d37',ALUMINUM)
    if(detail&&i<6){
      performance(t,x,i,false);performance(t,x,i,true)
    }
  }
  for(const h of [head,bar])t.box(W*.5,h,.046,W,.066,.083,'#282c36',ALUMINUM)
  title(t)
  if(!text)return
  text.put(t.at(10.018,5.463,.063),t.grid.angle,'UC Irvine',1.107,.211,light)
  text.put(t.at(10.018,5.303,.063),t.grid.angle,'Claire Trevor',1.081,.132,light)
  text.put(t.at(10.018,5.16,.063),t.grid.angle,'School of the Arts',1.081,.135,light)
  t.box(6.976,4.54,.068,.361,.121,.119,steel)
  t.box(6.976,4.539,.133,.327,.072,.027,'#fbeacb',LIGHT)
  t.box(6.394,4.606,.063,.134,.143,.107,'#be3c37')
  t.box(6.394,4.612,.123,.054,.071,.047,'#e8dcc7')
  t.box(3.24,y+.74,.495,1.614,.061,.853,'#b18059',WOOD)
  for(const x of [2.511,3.972])for(const z of [.118,.87])t.box(x,y+.358,z,.044,.723,.044,'#cbcec8',ALUMINUM)
  for(const v of [-2.617,-7.258])downlight(t0,27.423,v,theatreSlab)
  picnic(t0,29.915,-8.371)
  picnic(t0,29.882,-2.154)
  for(const v of [.572,-8.919])t0.block(33.592,33.719,y+.081,y+.237,v-.071,v+.071,frame,CONCRETE)
}
