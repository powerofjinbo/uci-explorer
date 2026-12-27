import type {Section} from './construction'
import {outlineAt,plan,studentMainGrid} from './surveySites'
import {ALUMINUM,CONCRETE,MULCH,PERFORATED_STEEL,SAIL,SANDED,type XYZ} from './mesh'
import {westBalcony,terraceJoint} from './studentMainPlan'
import {shopfront} from './studentStorefront'
import {bronze,graphite,ink,cream,fins,reveal,sconce} from './studentDetails'
import type {BankPlant} from './flowerBanks'

export const loungeY=3.466
export const canopy={x:-38.115,z:14.012,top:6.354,r:1.481}
const pots=[[-35.184,13.271,.326],[-34.206,12.311,.355],[-33.491,11.129,.211]]
const slate='#273954'

// The dark shape immediately behind the cream parasol in the vertical
// photograph is its shadow. The frame has eight ribs and a small air vent.
function parasol(e:Section,detail:boolean){
  const {top,r}=canopy
  const point=(i:number,d:number,y:number):XYZ=>e.at(d*Math.cos(i*Math.PI/4),y,d*Math.sin(i*Math.PI/4))
  const pole=e.at(0,top+.038,0),boss=e.at(0,top-.564,0)
  e.post(0,loungeY,0,.035,top-loungeY+.093,bronze,10)
  e.post(0,top+.045,0,.054,.077,graphite,8)
  for(let i=0;i<8;i++){
    const a=point(i,.278,top-.038),b=point(i+1,.278,top-.038)
    const l=point(i,r,top-.302),m=point(i+.5,r*.919,top-.352),h=point(i+1,r,top-.302)
    const linen=['#f4edd8','#eee1c7','#e8ddc1'][i%3]
    const cloth=(p:XYZ,q:XYZ,w:XYZ)=>{
      e.g.tri(p,w,q,linen,SAIL)
      e.g.tri(p,q,w,'#dec8a3',SAIL)
    }
    cloth(a,l,m);cloth(a,m,b);cloth(b,m,h)
    const u=point(i,.363,top+.004),v=point(i+1,.363,top+.004)
    cloth(pole,u,v)
    if(!detail)continue
    e.g.rod(e.at(0,top-.048,0),point(i,r-.002,top-.326),.013,bronze,6)
    e.g.rod(boss,point(i,.683,top-.143),.017,graphite,7)
    for(const y of [l,h])e.g.rod(m,y,.009,cream,5)
  }
}
function patioTable(e:Section){
  e.post(0,loungeY,0,.258,.036,slate,12)
  e.post(0,loungeY+.038,0,.088,.66,graphite,7)
  e.box(0,loungeY+.722,0,1.062,.054,1.062,slate,PERFORATED_STEEL)
  for(let i=0;i<4;i++){
    const f=e.turn(0,0,i*Math.PI/2)
    f.box(.798,loungeY+.434,0,.443,.042,.778,slate,PERFORATED_STEEL)
    f.box(.791,loungeY+.389,0,.023,.051,.744,graphite)
    for(const z of [-.308,.309]){
      f.pipe([.068,loungeY+.091,z*.1],[.832,loungeY+.107,z],.03,ink)
      f.pipe([.832,loungeY+.094,z],[.79,loungeY+.391,z],.031,ink)
    }
  }
}

export function balconyPlanting(list:BankPlant[]){
  for(const [i,[a,b,r]] of pots.entries()){
    const [x,z]=plan(studentMainGrid,a,b)
    list.push({x,z,w:r*2.14,d:r*1.97,base:loungeY+1.352*r,top:r*(2.45-i*.35),
      relative:true,elevated:true,low:true,yaw:i*1.18,light:1.053-.087*i,flower:0})
  }
}

// An inset opening beneath the continuous upper sunshade. The
// operable bay is inferred from access to the furnished balcony.
export function balconyFace(e:Section,w:number,detail:boolean){
  const plaster='#c68e59',head=6.722
  e.block(0,w,head,7.364,-.512,0,plaster,SANDED)
  let last=0
  for(const [i,[a,b]] of [[.692,3.555],[3.881,5.827],[6.097,7.334]].entries()){
    const y=i===2?loungeY:4.362
    e.block(last,a,3.363,head,-.518,0,plaster,SANDED)
    e.block(a,b,3.358,y,-.528,0,plaster,SANDED)
    reveal(e,a,b,y,head,.388,plaster)
    shopfront(e,a,b,y,head,-.376,i===0?3:i===1?2:1,detail,i===2?0:-1,graphite,i===2?2.238:1.728)
    if(detail)e.box(.5*(a+b),y-.019,-.125,b-a+.08,.047,.534,bronze,ALUMINUM)
    last=b
  }
  e.block(last,w,3.35,head,-.518,0,plaster,SANDED)
  fins(e.turn(-.874,0),w+.916,7.673,[1.291,4.59,8.412],detail,1.004)
  if(detail)sconce(e,w-.369,5.779)
}

export function foodBalcony(t:Section,detail:boolean){
  t.g.cap(outlineAt(t.grid,westBalcony),[],loungeY,'#c8b99f',CONCRETE)
  const [[x,z],[u]]=terraceJoint
  t.block(u,x,loungeY-.04,3.648,z-.127,z,'#ae8e74',SANDED)
  const e=t.turn(canopy.x,canopy.z,Math.PI/4)
  parasol(e,detail)
  if(!detail)return
  patioTable(e)
  for(const [x,z,r] of pots){
    t.post(x,loungeY,z,r*.69,r*1.278,'#684c39',14,r*.972,SANDED)
    t.post(x,loungeY+r*1.278,z,r,r*.136,'#937458',14,r,SANDED)
    t.post(x,loungeY+r*1.419,z,r*.888,.011,'#4f4132',14,r*.888,MULCH)
  }
  for(const x of [-39.236,-37.709,-36.182]){
    t.block(x,x+.014,loungeY+.001,loungeY+.006,8.23,14.997,'#958873')
  }
  for(let i=0;i<5;i++){
    const z=8.921+1.525*i
    t.block(-39.491,-35.632,loungeY+.001,loungeY+.005,z,z+.014,'#a29584')
  }
}
