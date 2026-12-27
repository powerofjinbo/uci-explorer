import {ALUMINUM,AGGREGATE,CONCRETE,FORMED,GRANITE,MULCH,WOOD} from './mesh'
import type {Section} from './construction'
import {bins} from './fixtures'
import {crossing,foot,pinePads,pineRadius,pineSoil} from './socialSite'
import {chalk,cream,fog,grey,iron,pavement,plusMinus,zinc} from './socialPlan'
import {incline} from './socialDeck'

const stone='#bdae98',buff='#cabda6',dark='#9e8877'
const r=pineRadius
function pineBed(s:Section,young:boolean){
  const h=pineSoil
  s.block(-r+.178,r-.178,foot-.133,h,-r+.178,r-.178,'#72573b',MULCH)
  for(let k=0;k<4;k++){
    const q=s.turn(0,0,k*Math.PI/2)
    q.box(0,foot+.069,r-.213,2*r-.236,.31,.188,'#99836c',FORMED)
    q.box(0,h-.056,r-.158,2*r,.197,.337,'#c1b7a3',AGGREGATE)
    q.box(0,h+.045,r-.165,2*r+.021,.037,.363,'#cfc6b6',GRANITE)
    for(const x of [-1.451,0,1.451]){
      q.box(x,h+.048,r-.164,.012,.044,.375,'#a2947e')
      q.face(x-.008,x+.008,h-.167,h+.014,r+.014,'#948979')
    }
  }
  if(young){
    for(const sign of plusMinus){
      const u=sign*.684
      s.post(u,h-.077,0,.04,1.761,'#92724a',7,.043,WOOD)
      s.pipe([u,h+1.344,0],[.071,h+1.216,.089],.017,'#544439')
    }
  }
}

function paving(s:Section){
  const [a,b,c,d]=crossing
  const [u,v]=pinePads[0],[x,w]=pinePads[3]
  const cols=[a,u-r,u+r,55.718,56.749,62.493,64.031,x-r,x+r,b]
  const rows=[c,8.973,v-r,v+r,20.816,31.879,34.231,w-r,w+r,45.709,d]
  for(let i=1;i<cols.length;i++){
    const x=cols[i-1],end=cols[i]
    for(let j=1;j<rows.length;j++){
      const z=rows[j-1],front=rows[j]
      if((j===3||j===8)&&(i===2||i===8)) continue
      const band=i===4||i===6||j===1||j===6||j===10||j===5&&i<=2
      const c=band?buff:(i+j)%2===0?dark:'#a18c7c'
      s.lid(x,end,z,front,foot,c,band?CONCRETE:AGGREGATE)
      s.g.mapUV(x,z,x,front,end,front,end,z)
      if(z>8.89&&z<45.83)s.box((x+end)/2,foot+.003,z,end-x,.008,.019,'#8b7c6f')
      if(end<b)s.box(end,foot+.003,(z+front)*.5,.017,.008,front-z,'#8b7c6f')
    }
  }
  for(const [i,p] of pinePads.entries())pineBed(s.turn(...p),i===1)
  // Thin transitions match the walk to the surrounding ground instead
  // of leaving a vertical slab edge where it rejoins the outer path.
  for(const [x,z,angle,len,h]of [[a,c,-Math.PI*.5,b-a,8.86],[b,c,0,d-c,8.924],
    [b,d,Math.PI*.5,b-a,8.834]]){
    const q=s.turn(x,z,angle)
    incline(q,0,1.658,0,len,foot,h,.559,stone,AGGREGATE)
  }
  // Flush utility access covers with a small iron frame and inner lid.
  for(const [x,z]of [[51.919,27.33],[60.015,23.881],[62.211,41.597]]){
    s.post(x,foot-.043,z,.427,.062,grey,20)
    s.post(x,foot+.015,z,.382,.013,fog,20)
    for(let i=-2;i<=2;i++)s.box(x,foot+.029,z+i*.084,.443,.009,.018,'#a79c88')
    for(const sign of plusMinus)s.box(x+sign*.279,foot+.029,z,.041,.01,.102,iron)
  }
}

function picnic(s:Section,x:number,z:number,yaw:number){
  // The curved seats and the table share a welded tubular frame.
  const a=s.turn(x,z,yaw),h=pavement
  a.post(0,h+.734,0,.673,.061,'#a58172',18,.671,AGGREGATE)
  a.post(0,h+.696,0,.587,.041,'#69534b',14)
  for(let k=0;k<3;k++){
    const b=a.turn(0,0,k*2*Math.PI/3)
    for(const sign of plusMinus){
      const u=.291*sign
      b.pipe([u,h+.716,.479],[u,h+.169,.713],.037,iron)
      b.pipe([u,h+.169,.713],[u,h+.173,1.103],.038,iron)
      b.pipe([u,h-.038,1.09],[u,h+.435,1.09],.029,iron)
      b.post(u,h,1.09,.072,.018,grey,7)
    }
    const p=(i:number,r:number,d:number)=>b.at(Math.sin(i*.154)*r,h+d,Math.cos(i*.154)*r)
    for(let i=-4;i<4;i++){
      const j=i+1
      b.g.quad(p(i,.947,.463),p(i,1.293,.463),p(j,1.293,.463),p(j,.947,.463),'#a48475',AGGREGATE)
      b.g.quad(p(i,1.293,.39),p(j,1.293,.39),p(j,1.293,.463),p(i,1.293,.463),'#806356')
      b.g.quad(p(i,.947,.39),p(i,.947,.463),p(j,.947,.463),p(j,.947,.39),'#836352')
    }
  }
}

function emergency(s:Section){
  const q=s.turn(44.241,11.958,-Math.PI*.5)
  q.box(0,foot+1.295,0,.257,2.653,.239,'#19508b',ALUMINUM)
  q.box(0,foot+2.679,0,.299,.141,.278,'#89b0cc')
  q.box(0,foot+2.763,0,.306,.04,.283,zinc,ALUMINUM)
  q.box(0,foot+1.021,.136,.158,.237,.062,zinc,ALUMINUM)
  q.post(.011,foot-.046,.007,.184,.134,grey)
  q.box(0,foot+1.14,.178,.058,.032,.022,'#a62d23')
  q.box(0,foot+1.297,.159,.094,.1,.023,cream)
  q.box(0,foot+1.527,.136,.106,.026,.031,chalk)
}

export function socialMall(s:Section){
  paving(s)
  emergency(s)
  bins(s.g,s.at(44.704,foot,18.803),s.grid.angle)
  bins(s.g,s.at(-8.009,pavement,45.981),s.grid.angle-Math.PI*.5)
  for(const [x,z,t]of [[-30.744,45.123,.446],[-18.517,45.243,-.128],[-12.659,40.383,.204],
    [-8.11,32.417,-.56],[-8.112,24.166,.331],[2.176,35.591,-.198]])picnic(s,x,z,t)
}
