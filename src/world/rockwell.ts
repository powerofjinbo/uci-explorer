import type {Inscriptions} from './craft'
import {Section} from './construction'
import {ALUMINUM,MEMBRANE,type Batch} from './mesh'
import {rockwellGrid,type XY} from './surveySites'
import {recU} from './rockwellPlan'
import {rockwellFacade} from './rockwellFacade'
import {recRoof} from './rockwellRoof'
import {recStair} from './rockwellStair'
import {seam,zinc} from './rockwellDetails'

function westProjection(s:Section,detail:boolean){
  // The metal-clad end projects on diagonal struts. Its inner roof is
  // nearly a metre below the angled parapet.
  const outline:XY[]=[[-recU,-.296],[-19.104,-.296],[-19.104,5.466],[-recU,4.282]]
  const p=s.at
  s.edges(outline,(t,i,len)=>{
    if(i!==3)t.face(0,len,17.474,22.108,0,zinc,ALUMINUM)
    t.turn(0,-.151,Math.PI).face(-len,0,21.018,22.108,0,seam,ALUMINUM)
    t.block(0,len,22.105,22.15,-.174,.02,'#b5beba',ALUMINUM)
    if(i===3||!detail)return
    const n=Math.ceil(len/1.177)
    for(let j=1;j<n;j++)t.face(j*len/n-.009,j*len/n+.009,17.481,22.099,.004,seam)
    t.face(0,len,19.682,19.697,.005,seam)
  })
  const corner=(i:number,h:number)=>p(outline[i][0],h,outline[i][1])
  s.g.quad(corner(0,21.073),corner(1,21.073),corner(2,21.073),corner(3,21.073),'#adafa9',MEMBRANE)
  s.g.quad(corner(3,17.474),corner(2,17.474),corner(1,17.474),corner(0,17.474),'#7b8482',ALUMINUM)
  for(const z of [.514,3.836])s.pipe([-recU,13.813,z],[-18.492,17.541,z],.147,zinc,10)
  for(const [x,z,r] of [[-17.049,.993,.528],[-17.98,3.244,.487],[-17.059,3.11,.421]]){
    s.post(x,21.056,z,r,.504,'#bec5c3',10,r,ALUMINUM)
    if(detail)s.post(x,21.558,z,r*.847,.015,'#818787',10,r*.847)
  }
}

// Turquoise welcome panel facing the tables. The photographic room
// and floor numbers predate the office move, so the arrow stays plain.
function welcome(s:Section,text:Inscriptions){
  const t=s.turn(6.642,9.164),gold='#ffc23a',blue='#143a5a'
  t.block(-.025,2.458,14.021,15.421,-.018,.012,'#8f9893',ALUMINUM)
  for(let i=0;i<8;i++){
    const a=14.053+i*.168
    t.face(0,2.426,a,a+.168,.016,['#02628e','#076a98','#047ba7','#0785a9','#128eb3','#1d9db4','#2fadaf','#48bab0'][i])
  }
  const line=(title:string,x:number,y:number,w:number,h:number,c:string)=>
    text.put(t.at(x,y,.039),t.grid.angle,title,w,h,c)
  line('OAI',.326,15.125,.512,.298,blue)
  line('Stacey Nicholas',1.036,15.234,.796,.102,blue)
  line('Office of Outreach',1.063,15.132,.844,.109,blue)
  line('Access & Inclusion',1.084,15.027,.887,.109,blue)
  line('Welcome!',.532,14.703,.894,.197,'#ffe591')
  line('We are glad',.609,14.462,1.075,.223,'#f4f6ea')
  line('you are here.',.66,14.239,1.178,.223,'#f4f6ea')
  const p=(x:number,y:number)=>t.at(x,y,.045)
  t.g.quad(p(1.439,14.197),p(2.258,15.121),p(2.183,15.201),p(1.357,14.278),gold)
  t.face(1.859,2.294,15.097,15.227,.048,gold)
  t.face(2.165,2.294,14.679,15.097,.048,gold)
}
export function rockwellCenter(g:Batch,text?:Inscriptions){
  const s=new Section(g,rockwellGrid),detail=!!text
  rockwellFacade(s,detail)
  recRoof(s,detail)
  recStair(s,detail)
  westProjection(s,detail)
  if(text)welcome(s,text)
}
