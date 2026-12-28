import {Section} from './construction'
import {ALUMINUM,BOND,EXPOSED,MULCH,SANDED,type XYZ} from './mesh'
import {instructionalGrid,type XY} from './surveySites'
import {eastTurn} from './instructionalPlan'
import {mallBowls,mallWells,offset,star,starPlan,type Well} from './humanitiesMallPlan'
import {mallGrade} from './humanitiesMallSite'
import {parkTables} from './humanitiesMallGarden'

const bronze='#494846',slat='#76604d',metal='#706e66',sand='#cdbb9f'
export function bench(s:Section,y:number,len=1.903,wood=slat){
  for(const k of [-1,1]){
    const x=k*(len/2-.282)
    s.box(x,y+.036,.015,.142,.073,.489,bronze,ALUMINUM)
    s.pipe([x,y+.052,.209],[x,y+.408,.126],.036,bronze,6)
    s.pipe([x,y+.052,-.18],[x,y+.42,-.173],.036,bronze,6)
    s.box(x,y+.396,0,.067,.055,.511,bronze,ALUMINUM)
    s.pipe([x,y+.407,-.183],[x,y+.864,-.29],.028,bronze,6)
  }
  for(let i=0;i<6;i++)s.box(0,y+.449,.213-i*.083,len,.043,.071,wood)
  for(let i=0;i<5;i++)s.box(0,y+.514+i*.079,-.163-i*.019,len,.065,.046,wood)
}
export function roundTable(s:Section,y:number,angle=0){
  const c='#c3927d',top='#cfa596'
  s.post(0,y-.042,0,.232,.123,c,10,.206,EXPOSED)
  s.post(0,y+.067,0,.144,.61,c,10,.144,EXPOSED)
  s.post(0,y+.658,0,.442,.102,c,16,.502,EXPOSED)
  s.post(0,y+.758,0,.5,.028,top,16,.491,SANDED)
  for(let i=0;i<4;i++){
    const a=angle+i*Math.PI/2
    const t=s.turn(0,0,a)
    t.post(.753,y-.076,0,.145,.462,c,8,.141,EXPOSED)
    for(let j=0;j<4;j++){
      const q=(k:number,r:number,h:number)=>t.at(r*Math.cos(k),y+h,r*Math.sin(k))
      const l=-.431+j*.2155,r=l+.2155
      const face=(u:number,h:number)=>[q(l,u,h),q(r,u,h)]
      const [a,b]=face(.582,.458),[c,d]=face(.924,.458)
      const [e,f]=face(.582,.373),[g,h]=face(.924,.373)
      t.g.quad(a,b,d,c,top,SANDED)
      t.g.quad(g,c,d,h,'#bc8a79',EXPOSED)
      t.g.quad(f,b,a,e,'#bc8a79',EXPOSED)
      if(!j)t.g.quad(e,a,c,g,'#ba8d79')
      if(j===3)t.g.quad(h,d,b,f,'#ba8d79')
    }
  }
}

function surround(s:Section,c:Well,points:(r:number)=>XY[],large:boolean){
  const {outer,inner,soil,top}=c
  const tile=points(outer),base=points(outer-(large?.075:.009))
  const core=points(inner),n=tile.length
  const t=top-(large?.127:.069)
  const at=([x,z]:XY,y:number):XYZ=>s.at(x,y,z)
  const low=large?top-.611:top-.34
  for(let i=0;i<n;i++){
    const j=(i+1)%n,a=tile[i],b=tile[j],u=core[i],v=core[j]
    const fill=large?(i%3?sand:'#cbb79b'):'#baab9d'
    const len=Math.hypot(base[i][0]-base[j][0],base[i][1]-base[j][1])
    s.g.tri(at([c.u,c.v],soil),at(v,soil),at(u,soil),'#654932',MULCH)
    s.g.quad(at(a,t),at(a,top),at(b,top),at(b,t),fill,SANDED)
    s.g.quad(at(v,t),at(v,top),at(u,top),at(u,t),fill,SANDED)
    s.g.quad(at(u,top),at(v,top),at(b,top),at(a,top),fill,SANDED)
    s.g.quad(at(base[i],low),at(base[i],t),at(base[j],t),at(base[j],low),
      large?'#b68859':'#a59988',large?BOND:SANDED,len,t-low)
    s.g.quad(at(a,t),at(b,t),at(base[j],t),at(base[i],t),'#91816b')
    if(large&&(n===16||!(i%3)))s.g.rod(at(u,top+.001),at(a,top+.001),.005,'#98836d',4)
  }
}
export function stoneRing(s:Section,well:Well){
  const large=well.outer>2,count=large?48:20
  const points=(r:number)=>Array.from({length:count},(_,i)=>offset([well.u,well.v],i*Math.PI*2/count,r))
  surround(s,well,points,large)
}
export function bin(s:Section,y:number){
  s.post(0,y-.024,0,.238,.072,bronze,10,.242)
  s.post(0,y+.037,0,.251,.741,'#7a7566',10,.289,EXPOSED)
  s.post(0,y+.761,0,.308,.076,metal,10,.313,ALUMINUM)
  s.post(0,y+.835,0,.247,.018,'#322d28',10)
  for(const k of [-1,1])s.box(k*.261,y+.916,0,.025,.196,.067,bronze)
  s.post(0,y+.999,0,.31,.074,'#847b69',10,.232,EXPOSED)
}

export function furniture(s:Section){
  for(const item of [...mallWells,...mallBowls])stoneRing(s,item)
  surround(s,star,starPlan,true)
  for(const [x,z,angle] of [[4.8,20.982,1],[4.81,33.099,1],[-4.68,21.07,-1],[-4.65,33.14,-1]])
    bench(s.turn(x,z,angle*Math.PI/2),mallGrade.level(x,z)!)
  const gate=s.turn(10.572,3.741)
  bench(gate,-.16,1.886,'#797974')
  bench(s.turn(10.53,11.096,Math.PI),-.16,1.87,'#777872')
  for(const [u,v] of parkTables){
    const p=s.turn(u,v)
    roundTable(p,mallGrade.level(u,v)!,u*.6)
  }
  const h=new Section(s.g,instructionalGrid).turn(0,0,eastTurn)
  for(const [u,v] of [[21.903,24.171],[24.31,23.907],[26.644,24.874],[32.255,22.276],[34.973,22.564]]){
    roundTable(h.turn(u,v),v>24?-1.152:-1.118,u*.303)
  }
  bench(h.turn(-1.227,27.616),-.107,1.829)
  bin(h.turn(36.904,22.02),-1.081)
}
