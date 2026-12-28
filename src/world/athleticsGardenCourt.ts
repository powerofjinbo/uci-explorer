import {Section} from './construction'
import {ALUMINUM,ASPHALT,CONCRETE,EXPOSED,MOWN,MULCH,SANDED,type Batch,type XYZ} from './mesh'
import type {Finish} from './studentGradeField'
import {athleticsGrid,type XY} from './surveySites'
import {paving} from './athleticsLinks'
import {lowerLevel,plazaLevel} from './athleticsSite'
import {teal} from './athleticsWall'
import {athleticsLeaves} from './athleticsGardenLeaves'
import {between,type Stake} from './athleticsGardenGrade'
import {cabinet,fireEdge,hydrant} from './athleticsGardenStreet'
import {gardenGrade} from './athleticsGardenSite'
import {crossings,gardenRails,stepXs,stepY,type RailLine} from './athleticsGardenWalks'

const paint='#973949',iron='#45443e',trim='#356575'
const finish:Record<Finish,[string,number]>={
  walk:[paving,SANDED],stall:['#b3a99b',EXPOSED],earth:['#71563f',MULCH],stone:['#c9bdaa',CONCRETE],
  curb:['#bdb1a2',EXPOSED],gutter:['#a99c89',EXPOSED],road:['#575457',ASPHALT],red:[paint,SANDED],step:[paving,SANDED],
}
function surface(s:Section){
  const p=([u,y,v]:XYZ,d=0)=>s.at(u,y-d,v)
  for(const {a,b,c,finish:f} of gardenGrade.faces){
    const lawn=[a,b,c].every(([u,,v])=>(u>46.5&&v>11)||(u< -10&&v< -12))
    if(f==='earth'&&lawn)s.g.tri(p(a),p(b),p(c),'#879452',MOWN)
    else s.g.tri(p(a),p(b),p(c),...finish[f])
  }
  for(const {a,b,drop,finish:f} of gardenGrade.edges){
    s.g.quad(p(a),p(b),p(b,drop),p(a,drop),...finish[f])
    s.g.quad(p(b),p(a),p(a,drop),p(b,drop),...finish[f])
  }
}

// Follow both long falls in the aisle. The hatching, concrete strip and
// curb paint remain visible near the sag at the entrance drain.
function markings(s:Section){
  const white='#cec7ad',red='#a95158',seam='#918578'
  function stripe([x,z]:XY,[u,v]:XY,w=.014,tint=seam){
    const l=Math.hypot(u-x,v-z),n=Math.ceil(l/.486),dx=-(v-z)*w/(2*l),dz=(u-x)*w/(2*l)
    const edge=(j:number,k:number)=>{
      const a=x+(u-x)*j/n,b=z+(v-z)*j/n
      return s.at(a+dx*k,gardenGrade.level(a,b)!+.006,b+dz*k)
    }
    for(let j=0;j<n;j++)s.g.quad(edge(j,-1),edge(j,1),edge(j+1,1),edge(j+1,-1),tint)
  }
  for(let i=0;i<9;i++){
    const z=17.32+.987*i
    stripe([32.822,z],[30.79,z+.903],.073,i<5?white:'#b9b098')
  }
  stripe([32.91,17.16],[32.91,26.28],.06,white)
  stripe([30.594,17.93],[30.594,26.03],.053,red)
  for(let i=0;i<5;i++)stripe([29.97,17.55+.95*i],[28.33,18.31+.95*i],.061,red)
  stripe([30.033,17.45],[30.033,22.32],.06,red)
  stripe([30.033,22.32],[26.49,22.23],.064,red)
  stripe([26.49,22.23],[13.82,21.46],.064,red)
  for(let j=1;j<10;j++)stripe([16.18+j,20.88],[15.16+j,21.29+j*.065],.05,red)
  for(let v=18.53;v<26;v+=1.573)stripe([33.04,v],[34.3,v])
  for(let v=-15;v<19;v+=1.91){
    const x=v<3?-33.19+.059*(v+4.708):-32.64+.069*(v-6)
    stripe([x+.15,v],[Math.min(-30.71,x+1.939),v])
  }
  for(const [a,b] of crossings){
    const [x,z]=between(a,b,.05),[u,v]=between(a,b,.95)
    stripe([x,z],[u,v])
  }
  for(let i=0;i<stepXs.length;i++){
    const u=stepXs[i],v=15.07-.038*(u-37.34)
    s.lid(u+.016,u+.047,v,16.941,stepY(i+1)+.004,'#93866f',EXPOSED)
  }
  // Expansion cuts and patches on the outside of the long painted curb.
  for(let i=1;i<fireEdge.length;i++){
    const {toe:a,channel:b}=fireEdge[i]
    const j=fireEdge[i-1].toe
    if(Math.hypot(j[0]-a[0],j[1]-a[1])<.65)continue
    const x=between(a,b,.069),z=between(a,b,.945)
    stripe([x[0],x[1]],[z[0],z[1]],.011)
  }
  // The square heel-proof inlet sits just inside the existing plaza.
  const u=33.49,v=15.71,t=s.turn(u,v)
  const at=(x:number,z:number,d:number)=>t.at(x,plazaLevel(u+x,v+z)+d,z)
  const panel=(a:number,b:number,w:number,d:number,c:string)=>s.g.quad(at(a,-w,d),at(a,w,d),at(b,w,d),at(b,-w,d),c,ALUMINUM)
  panel(-.308,.308,.308,.009,'#786e62')
  panel(-.263,.263,.263,.012,'#413f37')
  for(let i=-5;i<=5;i++)panel(i*.046-.009,i*.046+.009,.265,.016,'#625c50')
}

function tube(s:Section,{feet,h,guard}:RailLine){
  const p=([x,z,y]:Stake,d:number):XYZ=>[x,y+d,z]
  const r=guard?.027:.023
  function post(q:Stake){
    const [u,v,H]=q,y=guard?H:(gardenGrade.level(u,v)??lowerLevel(u,v)??H)
    s.pipe([u,y-.034,v],p(q,h),r,teal,7)
    s.post(u,y+.002,v,r*2.14,.018,trim,8,r*2,ALUMINUM)
  }
  for(let i=1;i<feet.length;i++){
    const a=feet[i-1],b=feet[i],d=Math.hypot(a[0]-b[0],a[1]-b[1])
    s.pipe(p(a,h),p(b,h),r,teal,8)
    if(guard)for(const k of [.196,.45,.698])s.pipe(p(a,k),p(b,k),.008,'#708784',4)
    if(i>1&&d>.4)post(a)
    const n=Math.ceil(d/2.26)
    for(let j=1;j<n;j++)post(between(a,b,j/n))
  }
  for(const j of [0,feet.length-1]){
    const q=feet[j]
    if(guard){post(q);continue}
    const a=feet[j===0?1:j-1],l=Math.hypot(q[0]-a[0],q[1]-a[1])
    const bend=(d:number,y:number)=>p(between(q,a,-d/l),h-y)
    s.pipe(p(q,h),bend(.076,.031),r,teal,8)
    s.pipe(bend(.076,.031),bend(.108,.109),r,teal,8)
    const [u,,v]=bend(.108,.109)
    s.pipe(bend(.108,.109),[u,(gardenGrade.level(u,v)??lowerLevel(u,v)??q[2])-.024,v],r,teal,8)
  }
}

export function athleticsGardenCourt(g:Batch){
  const s=new Section(g,athleticsGrid)
  surface(s)
  markings(s)
  for(const rail of gardenRails)tube(s,rail)
  services(s)
  athleticsLeaves(s)
}

// Two different cabinet heights and the projecting bases are in the
// survey. The external folds and hardware follow the entrance photograph.
function services(s:Section){
  const [u,v,base]=cabinet,t=s.turn(u,v)
  t.block(-.912,.92,base-.095,base+.034,-.788,.797,'#968d77',EXPOSED)
  for(const [a,b,d,h,c] of [[-.787,.063,.624,1.697,'#356357'],[.067,.816,.641,1.456,'#30584d']] as const){
    const x=(a+b)/2,y=base+h
    t.block(a,b,base+.034,y,-d,d,c,ALUMINUM)
    t.block(a-.027,b+.027,y-.017,y+.048,-d-.026,d+.029,'#284f48',ALUMINUM)
    t.block(a-.01,b+.009,base+.034,base+.125,-d-.01,d+.01,'#28463e')
    t.face(a+.023,b-.022,base+.152,y-.036,d+.009,'#26473e')
    t.face(a+.033,b-.032,base+.161,y-.046,d+.012,c,ALUMINUM)
    t.box(x+.202,base+.827,d+.038,.024,.137,.049,'#b1b1a2',ALUMINUM)
    for(let i=0;i<5;i++)t.face(a+.11,b-.116,base+.235+i*.033,base+.249+i*.033,d+.015,'#1d4037')
  }
  t.face(-.614,-.502,base+1.278,base+1.43,.64,'#d4cab4')
  t.face(-.614,-.502,base+1.377,base+1.43,.641,'#af453a')
  const side=t.turn(.817,0,-Math.PI/2)
  side.face(-.59,.59,base+.15,base+1.39,.002,'#26463e')
  side.face(-.578,.578,base+.163,base+1.377,.004,'#335b50',ALUMINUM)
  for(let j=0;j<6;j++)side.face(-.416,.416,base+.26+.039*j,base+.275+.039*j,.006,'#26453e')
  hydrantBody(s)
}

function hydrantBody(s:Section){
  const [u,v]=hydrant,y=gardenGrade.level(u,v)!,t=s.turn(u,v,-.14)
  const yellow='#d79c29',sun='#ebbd4a',gold='#b98324'
  for(const [h,r,H,R,c] of [[-.105,.144,.18,.142,gold],[.068,.155,.05,.152,yellow],
    [.113,.125,.365,.107,yellow],[.474,.143,.035,.144,gold],[.508,.111,.221,.099,sun],
    [.723,.146,.045,.14,yellow],[.764,.127,.073,.081,sun],[.833,.066,.021,.047,yellow],
    [.852,.037,.042,.036,gold]] as const)t.post(0,y+h,0,r,H,c,12,R,ALUMINUM)
  for(let j=0;j<8;j++){
    const a=Math.PI*j/4
    t.post(.13*Math.cos(a),y+.115,.13*Math.sin(a),.013,.019,gold,6)
  }
  const nozzle=(d:number,h:number,r:number)=>{
    const l=t.turn(0,0,d),p=(w:number):XYZ=>[0,y+h,w]
    l.pipe(p(.04),p(.146),r,yellow,10)
    l.pipe(p(.14),p(.16),r*1.14,gold,12)
    l.pipe(p(.16),p(.196),r*1.08,sun,12,r*.86)
    l.pipe(p(.196),p(.204),r*.86,yellow,12,.029)
    l.pipe(p(.19),p(.238),.031,gold,6)
    l.box(0,y+h,.238,.045,.048,.024,yellow,ALUMINUM)
  }
  nozzle(-Math.PI/2,.361,.097)
  nozzle(0,.614,.079)
  nozzle(Math.PI,.614,.079)
  t.face(-.053,.053,y+.172,y+.248,.124,'#e8ddac')
  const link=(i:number):XYZ=>[.181-.008*i,y+.308-.053*Math.sin(i*Math.PI/8),i*.015]
  for(let i=0;i<8;i++)t.pipe(link(i),link(i+1),.004,iron,4)
}
