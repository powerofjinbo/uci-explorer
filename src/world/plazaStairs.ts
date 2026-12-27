import type {Section} from './construction'
import {ALUMINUM,GLASS,LIGHT,STANDING_SEAM} from './mesh'
import {brick,buff,clay,coal,denim,glass,putty,sill,signs,white,whiteSteel,turn,
  type FireStair,shaftRadius as r,stairRadius as a,floor2,floorHeight} from './plazaPlan'
import {railing,slope} from './plazaRails'

const span=a-r,mid=.5*(a+r)
const origin=floor2-floorHeight-.029
const rise=floorHeight/4

function penthouse(s:Section,base:number,high:number,detail:boolean){
  // The four little hipped caps are independent of the white landings.
  s.block(-r,r,base,high+1.,-r,r,buff)
  const top=high+1.024,f=r+.085
  s.box(0,top,0,2*f,.089,2*f,sill,ALUMINUM)
  for(let k=0;k<4;k++){
    const t=s.turn(0,0,k*turn),{at}=t
    t.g.tri(at(f,top+.048,f),at(0,top+.482,0),at(-f,top+.048,f),clay,STANDING_SEAM)
    if(detail){
      t.pipe([f,top+.047,f],[0,top+.495,0],.025,'#ba7661',5)
      for(const x of [-.48,0,.48])t.pipe([x,top+.054,f],[0,top+.488,0],.013,'#b55c4c',4)
      for(let y=origin;y<high-.2;y+=floorHeight)t.face(-r,r,y-.009,y+.009,r+.008,'#a4917e')
    }
  }
}

function flight(t:Section,left:number,right:number,detail:boolean){
  const forward=right>left
  const y=(i:number)=>left+(right-left)*i/6
  const d=2*r/6
  slope(t,-r,r,left+.018,right+.018,-mid,span-.07,.207,putty)
  if(detail)for(let i=0;i<6;i++){
    const x=d*(i+.5)-r,h=y(forward?i+1:i)
    t.box(x,h-.087,-mid,d,.174,span-.114,sill,ALUMINUM)
    t.box(x+(forward?-1:1)*(d-.039)*.5,h+.002,-mid,.043,.009,span-.286,coal)
  }
  // White folded channels below the tread noses are readable even
  // from the opposite side of Ring Mall.
  slope(t,-r,r,left+.159,right+.159,-a+.047,.106,.367,white)
  railing(t,-r,r,left+.118,right+.118,-a+.064,detail,.965)
  if(detail){
    slope(t,-r,r,left+.834,right+.834,-r-.106,.059,.052,sill)
    for(const x of [-.721,.721])
      t.box(x,y(3*(1+x/r))+.778,-r-.063,.046,.071,.13,putty,ALUMINUM)
  }
}

function landing(t:Section,y:number,reverse:boolean,connect:boolean,detail:boolean){
  const x=reverse?mid:-mid
  t.box(x,y-.105,-mid,span,.21,span,whiteSteel,ALUMINUM)
  const lo=reverse?r:-a,hi=reverse?a:-r
  // The first rail borders the start of the new flight. On the
  // opposite edge the previous run arrived at this same elevation.
  if(!connect)railing(t,lo,hi,y,y,-a+.064,detail)
  const q=t.turn(0,0,reverse?turn:-turn)
  railing(q,reverse?-a:r,reverse?-r:a,y,y,-a+.064,detail)
  if(detail){
    t.box(x,y-.181,-a+.067,span,.181,.143,white,ALUMINUM)
    q.box(-x,y-.182,-a+.071,span,.182,.14,white,ALUMINUM)
    t.box(x,y-.243,-mid,.114,.16,span,sill,ALUMINUM)
    t.box(x,y-.246,-r-.117,span,.154,.156,sill,ALUMINUM)
    t.box(x,y-.321,-mid,.264,.019,.26,'#f1ddbc',LIGHT)
  }
}

function connection(t:Section,y:number,reverse:boolean,detail:boolean,roof:boolean){
  const x=reverse?mid:-mid,d=3.725
  t.box(x,y-.123,-(a+d)/2,span,.246,d-a+.017,sill,ALUMINUM)
  for(const k of signs){
    const q=t.turn(x+k*(span/2-.051),0,turn)
    railing(q,-d,-a,y,y,0,detail)
  }
  if(!detail||roof)return
  const q=t.turn(x,-d+.031)
  q.face(-.617,.617,y,y+2.878,.01,putty)
  q.face(-.527,.527,y+.069,y+2.214,.028,denim,GLASS)
  q.face(-.51,.51,y+2.348,y+2.783,.028,glass,GLASS)
  q.box(.376,y+1.018,.109,.062,.474,.092,whiteSteel,ALUMINUM)
  q.box(0,y+2.92,.159,1.23,.078,.429,sill,ALUMINUM)
}

export function stairs(section:Section,cfg:FireStair,detail:boolean){
  const {x,z,theta,reverse,from,to}=cfg
  const s=section.turn(x,z,theta)
  penthouse(s,origin+rise*from-1.58,origin+rise*to,detail)
  for(let k=from;k<=to;k++){
    const t=s.turn(0,0,turn*(reverse?-k:k))
    const y=origin+k*rise
    const connect=k%4===0
    landing(t,y,reverse,connect,detail)
    if(connect)connection(t,y,reverse,detail,k===20)
    if(k===to){
      railing(t,reverse?-r:r-.084,reverse?-r+.084:r,y,y,-a+.054,detail)
      const q=t.turn(reverse?r:-r,0,turn)
      railing(q,-a,-r,y,y,0,detail)
      if(k<20)t.box(reverse?mid:-mid,y+2.952,-3.616,1.706,.376,.274,brick)
    }else flight(t,y+(reverse?rise:0),y+(reverse?0:rise),detail)
  }
}
