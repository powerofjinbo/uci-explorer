import { ALUMINUM, GLASS, LIGHT, LOUVER, SMOKED_GLASS, WOOD, type Batch } from './mesh'
import type { Inscriptions } from './craft'
import { Section } from './construction'
import { engineeringAnnexGrid, type XY } from './surveySites'
import {
  annexFloor, annexShell, detachedFloor, detachedShell, trailerFloor, trailerShell,
} from './engineeringAnnexPlan'
import { annexRoofs, trailerRoof } from './engineeringAnnexRoof'

const frame='#423c35',zinc='#a3a49a',cream='#e0d9c3',jamb='#c1b8a4'
type Light=[at:number,width:number,panes:number,kind?:'entry'|'exit'|'strip']
type Schedule=Partial<Record<number,Light[]>>
const strips=(...xs:number[]):Light[]=>xs.map(x=>[x,.879,1,'strip'])
const bays=(...xs:number[]):Light[]=>xs.map(x=>[x,1.786,2])

// Along a horizontal wall the station is a u coordinate. Along the returns it
// is a v coordinate. Entry stations follow the raised landings, not the eaves.
// The other bay divisions are estimates on the 12-foot transport module.
const annexOpenings:Schedule={
  0:[[ -10.68,1.52,2 ]],
  2:[...bays(-6.99,-3.38,.27,3.89),[8.49,3.64,4,'entry'],...strips(11.464)],
  3:[...strips(-6.36,-2.72,.93,4.57)],
  4:[...bays(-10.59,-6.96,-3.34,.29,3.93),[6.52,1.09,1,'exit'],...bays(10.75)],
  5:[...bays(-4.02,3.31,6.917)],
}
const detachedOpenings:Schedule={
  0:[...strips(18.73,20.33),[23.63,3.718,4,'entry'],...strips(26.6,28.07,29.07,30.68)],
  1:[...strips(-8.21,-4.5,-.84,2.81)],
  2:[[21.59,1.022,1,'exit'],[29.68,1.022,1,'exit'],...strips(19.27,25.753,32.783)],
  3:[...strips(-5.96,-2.3,1.36)],
}
const trailerOpenings:Schedule={
  0:bays(-11.22,-7.64),2:bays(-3.95,-.306),
  4:bays(3.38,7.02,10.65,14.30,17.94,21.58,25.22,28.86,32.508),
  5:strips(18.47,22.07,25.75,29.36),
  6:[[4.505,3.79,4,'entry'],...bays(9.72,13.39,17.02,20.65,24.28),[29.64,1.89,2,'entry'],...strips(32.3)],
  8:[[-1.935,1.94,2,'entry'],...strips(-4.334,.19)],
  10:[[-8.22,1.11,1,'exit'],...bays(-11.199)],
  11:[...strips(26.51,30.15,36.91),[33.577,1.069,1,'exit']],
}

function fixtures(t:Section,u:number,y:number,top:number) {
  t.box(u,y+1.291,.021,.197,.233,.052,'#933d34')
  t.face(u-.066,u+.066,y+1.323,y+1.373,.048,'#d8cec1')
  t.box(u,top-.254,.085,.284,.18,.182,'#616054',ALUMINUM)
  t.box(u,top-.36,.129,.24,.068,.137,'#f1dfb8',LIGHT)
  t.box(u,top-.184,.107,.312,.033,.246,'#47443c',ALUMINUM)
  t.pipe([u,y+1.917,0],[u,y+1.917,.055],.084,'#7c392a',10)
}

// Bronze reveals, a recessed shadow box and translucent outer film. A sill and
// a low vision panel distinguish the access doors from the narrow side lights.
function glazing(t:Section,film:Section|undefined,near:boolean,a:number,b:number,
                 y:number,top:number,n:number,kind:Light[3]) {
  const door=kind==='entry'||kind==='exit'
  const low=door?y:y+(kind==='strip'?.094:.818)
  const high=top-(kind==='strip'||door?.049:.239)
  const opening=(b-a)/n
  if(low>y)t.block(a,b,y,low,-.18,0,cream)
  t.block(a,b,high,top,-.18,0,cream)
  if(film){
    t.face(a,b,low,high,-.17,door?'#39352f':'#6b6051')
    if(!door){
      const curtain=high-(kind==='strip'?1.94:.705)
      t.face(a,b,curtain,high,-.141,'#8b8171',LOUVER,1,4)
      t.face(a,b,curtain-.032,curtain,-.138,'#4a463e')
    }
    film.face(a,b,low,high,-.065,'#536362',SMOKED_GLASS,n)
  } else t.face(a,b,low,high,-.065,'#443f39',GLASS,n)
  if(!near){
    for(let j=1;j<n;j++)t.face(a+j*opening-.03,a+j*opening+.03,low,high,-.026,frame)
    if(door)t.face(a,b,y+2.071,y+2.154,-.021,frame)
    return
  }
  for(let j=0;j<=n;j++){
    const x=a+j*opening
    t.block(x-.031,x+.031,low,high,-.155,.009,frame,ALUMINUM)
  }
  t.block(a,b,high-.055,high,-.122,.018,frame,ALUMINUM)
  t.block(a,b,low,low+.052,-.153,.019,frame,ALUMINUM)
  if(!door){
    t.block(a-.019,b+.019,low-.022,low+.008,-.023,.057,jamb,ALUMINUM)
    return
  }
  t.block(a,b,y+2.067,y+2.157,-.11,.014,frame,ALUMINUM)
  t.block(a-.036,b+.036,y-.012,y+.023,-.012,.128,zinc,ALUMINUM)
  const centre=(a+b)/2
  for(const dir of n===1?[1]:[-1,1]){
    const x=centre+dir*(n===1?opening*.37:.103),mid=n===1?centre:centre+dir*opening*.5
    const u=mid-opening*.47,end=mid+opening*.47
    t.block(u,end,y+.045,y+.247,-.06,.019,frame,ALUMINUM)
    t.block(u,end,y+.967,y+1.017,-.061,.005,frame,ALUMINUM)
    t.face(mid-.066,mid+.066,y+1.48,y+1.576,-.047,'#9ba39c')
    for(const height of [.916,1.236])t.pipe([x,y+height,-.062],[x,y+height,.086],.015,zinc)
    t.pipe([x,y+.916,.086],[x,y+1.236,.086],.019,zinc)
  }
  fixtures(t,a-.278,y,top)
}

function shell(s:Section,film:Batch|undefined,near:boolean,p:XY[],y:number,top:number,layout:Schedule) {
  s.edges(p,(t,i,length)=>{
    const [u,v]=p[(i+1)%p.length],alongU=u!==p[i][0]
    const openings=(layout[i]??[]).map(([at,w,n,k])=>{
      const d=Math.abs(at-(alongU?u:v))
      return {a:d-w/2,b:d+w/2,n,k}
    }).sort((a,b)=>a.a-b.a)
    t.face(0,length,10.07,y,0,'#cfc6af')
    t.block(0,length,y-.091,y,-.03,.028,'#e5ddc7')
    const panes=film?new Section(film,t.grid):undefined
    let start=0
    function panel(end:number){
      if(end>start)t.block(start,end,y,top,-.18,0,cream)
    }
    for(const {a,b,n,k} of openings){
      panel(a)
      glazing(t,panes,near,a,b,y,top,n,k)
      start=b
    }
    panel(length)
    if(!near)return
    // Painted vertical grooves continue down the skirting below the belt trim.
    for(let x=.213;x<length-.022;x+=.213){
      const bay=openings.find(({a,b})=>x>a&&x<b)
      const h=bay?bay.k?y:y+.8:top
      t.face(x-.006,x+.006,10.17,h,.002,'#b4aa93')
    }
    const modules=Math.round(length/3.657)
    for(let j=0;j<modules;j++){
      const x=(j+.286)*length/modules
      t.block(x-.227,x+.227,y-.466,y-.211,0,.029,'#d8d1b9')
      t.face(x-.199,x+.199,y-.437,y-.239,.032,'#898675',LOUVER)
    }
    t.box(.047,(top+y)/2,.014,.094,top-y,.046,'#d0c8b0')
    if(length>13){
      const x=length-.158
      t.block(x-.043,x+.043,y-.532,top,.001,.106,'#d7d0b9',ALUMINUM)
      t.pipe([x,y-.496,.06],[x,y-.588,.219],.052,'#d7d0b9',8)
      for(const h of [y+.211,top-.482])t.box(x,h,.053,.11,.049,.124,zinc,ALUMINUM)
    }
  })
}
function extractFan(t:Section,x:number,y:number) {
  t.box(x,y,.035,.587,.612,.086,'#d4cdbd',ALUMINUM)
  t.pipe([x,y,.066],[x,y,.243],.236,'#8b8a82',12,.184)
  t.pipe([x,y,.246],[x,y,.257],.144,'#4c4c42',12)
  for(let j=-2;j<=2;j++)t.box(x,y+.048*j,.265,.271-.013*j*j,.019,.026,zinc)
}

export function engineeringAnnex(g:Batch,text?:Inscriptions,film?:Batch) {
  const s=new Section(g,engineeringAnnexGrid),near=!!text
  shell(s,film,near,annexShell,annexFloor,14.68,annexOpenings)
  shell(s,film,near,detachedShell,detachedFloor,14.326,detachedOpenings)
  annexRoofs(s,near)
  if(near){
    extractFan(s.turn(16.905,0,Math.PI/2),-10.244,13.612)
    extractFan(s.turn(12.96,0,-Math.PI/2),-6.738,14.061)
  }
}

// The entrance shade is open to the sky. Each rafter has its own length
// where it meets the staggered roof edge. The short east awning is separate.
function pergola(s:Section,near:boolean,small:boolean) {
  const timber='#83614c',iron='#51473c'
  const start=small?27.023:-4.527,step=small?.935:.817,n=small?6:25
  const last=start+step*(n-1),end=small?35.875:40.81
  const cap=small?15.362:15.214
  for(let j=0;j<n;j++){
    const x=start+j*step,z=x<2.129?37.56:33.912
    s.block(x-.101,x+.101,cap-.316,cap+(x<2.129?.094:0),z,end,timber,WOOD)
    if(near)s.box(x,cap+(x<2.129?.094:0)-.01,(z+end)/2,.205,.042,end-z+.024,'#aa8a70',WOOD)
  }
  const rail=end-.55
  s.block(start-.17,last+.17,cap-.564,cap-.316,rail-.103,rail+.103,timber,WOOD)
  const piers=small?[start,last]:[start,start+step*8,start+step*16,last]
  for(const x of piers){
    const base=small?11.096:x>8?11.392:12.124
    s.block(x-.101,x+.101,base,cap-.564,rail-.101,rail+.101,timber,WOOD)
    if(!near)continue
    s.box(x,cap-.607,rail,.24,.291,.236,iron,ALUMINUM)
    for(const d of [-1,1]){
      if((d<0&&x===start)||(d>0&&x===last))continue
      s.pipe([x,cap-1.143,rail],[x+d*.61,cap-.516,rail],.089,timber,4)
    }
    for(const dy of [.544,.66])s.pipe([x,cap-dy,rail+.107],[x,cap-dy,rail+.135],.019,zinc)
  }
}
export function engineeringTrailer(g:Batch,text?:Inscriptions,film?:Batch) {
  const s=new Section(g,engineeringAnnexGrid),near=!!text
  shell(s,film,near,trailerShell,trailerFloor,15.052,trailerOpenings)
  trailerRoof(s,near)
  pergola(s,near,false)
  pergola(s,near,true)
}
