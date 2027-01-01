import {Section} from './construction'
import type {Inscriptions} from './craft'
import {ALUMINUM,FORMED,GLASS,LOUVER,PRECAST,STANDING_SEAM,type Batch} from './mesh'
import {centralPlantGrid} from './surveySites'
import {hall,plantIds} from './centralPlantPlan'
import {gabledAddition,hallRoof,northernShed} from './centralPlantRoofs'
import {coolingBank} from './centralFans'

const white='#dad6ca',concrete='#b9b4a6',mask='#625f59',iron='#535553',silver='#b0aea4'

// Deep, rounded precast heads on the original low hall. Corner wedges
// and their curved reveals are separate so the relief survives hard sun.
function bay(s:Section,width:number,blank:boolean,detail:boolean){
  const a=width*.5-.248,y=1.231,w=a-.077,r=.922
  if(blank)s.face(-a,a,-5.419,y,0,'#b5b4ad',FORMED)
  else{
    s.face(-a,a,-5.419,y,.009,'#3a403f',GLASS,4,3)
    if(detail){
      for(let i=-1;i<=1;i++)s.box(i*a*.49,-2.069,.079,.072,6.815,.141,iron,ALUMINUM)
      for(const h of [-5.233,-2.913,-.756,.999])s.box(0,h,.078,2*a,.078,.149,iron,ALUMINUM)
    }
  }
  s.block(-a,a,y,2.437,-.093,.467,white,FORMED)
  for(const sign of [-1,1]){
    if(detail)s.box(sign*a,-2.066,.249,.189,6.638,.476,white,FORMED)
    const n=detail?7:3
    const arc=(angle:number,z:number)=>s.at(sign*(w-r+r*Math.cos(angle)),y-r+r*Math.sin(angle),z)
    for(let i=0;i<n;i++){
      const d=Math.PI*.5/n
      const b=(sign>0?i:i+1)*d,c=b+sign*d
      const P=s.at(sign*w,y,.467)
      s.g.tri(P,arc(c,.467),arc(b,.467),white,FORMED)
      if(detail)s.g.quad(arc(c,.467),arc(c,.014),arc(b,.014),arc(b,.467),concrete,FORMED)
    }
  }
  if(detail){
    s.box(0,-5.303,.246,width-.438,.182,.594,'#c3bfb5',FORMED)
    s.box(0,-5.409,.347,width-.486,.033,.253,'#8d8a80',ALUMINUM)
    s.box(0,y-.044,.295,2*(w-r)+.119,.104,.39,'#bab8af',PRECAST)
  }
}

function precastHall(s:Section,detail:boolean){
  const [a,b,v,e]=hall
  s.block(a+.381,b-.381,-7.37,2.491,v+.381,e-.381,'#9e9a90',PRECAST)
  s.block(a+.167,b-.167,-6.476,-5.313,v+.167,e-.167,concrete,FORMED)
  const runs=[[a+.364,v+.364,Math.PI/2,e-v-.728,8],
    [b-.364,e-.364,-Math.PI/2,e-v-.728,8],
    [a+.364,e-.364,0,b-a-.728,4],
    [b-.364,v+.364,Math.PI,b-a-.728,4]]
  for(const [i,[x,z,angle,w,n]] of runs.entries()){
    const t=s.turn(x,z,angle)
    // A single tapered cap over the joint between successive openings.
    for(let j=0;j<=n;j++){
      const u=w*j/n
      t.box(u,-1.62,.243,.498,8.251,.752,white,FORMED)
      if(detail){
        t.box(u,-1.414,.617,.13,8.731,.141,'#ebe8df',PRECAST)
        t.box(u,2.813,.551,.267,.542,.31,white,PRECAST)
        t.box(u,3.112,.579,.331,.084,.385,'#c0bdb4',ALUMINUM)
        for(const sign of [-1,1])t.box(u+sign*.112,-1.436,.613,.033,8.794,.04,'#aea999')
      }
    }
    for(let j=0;j<n;j++)bay(t.turn(w*(j+.5)/n,0),w/n,i===1||j%4===1,detail)
    t.block(-.186,w+.186,2.207,2.553,-.104,.562,white,FORMED)
    if(detail)t.box(w/2,2.527,.561,w+.53,.096,.114,'#b1ae9e',ALUMINUM)
  }
  hallRoof(s,detail)
  // Low grated canopy at the side of the service apron.
  const mid=-23.702
  s.box(mid,-3.082,37.791,11.154,.509,5.877,'#909082',LOUVER)
  for(let j=0;j<8;j++){
    const x=-28.587+1.393*j
    s.box(x,-2.787,37.791,1.359,.132,5.894,'#b9b3a0',ALUMINUM)
    if(detail)for(const v of [35.136,37.791,40.449])s.box(x,-2.683,v,1.38,.085,.098,silver)
  }
  for(let i=0;i<=4;i++){
    s.box(mid+(i-2)*2.706,-4.612,40.43,.142,3.337,.184,iron)
    s.box(mid+(i-2)*2.706,-4.542,35.32,.142,3.28,.151,iron)
  }
}

function addition(s:Section,detail:boolean){
  gabledAddition(s,detail)
  // Block out the projecting silvery casing and its stepped profile
  // from the west-facing construction photograph.
  s.block(-26.666,-13.107,-6.26,-.292,47.632,51.517,'#9a998d',ALUMINUM)
  s.block(-26.233,-21.29,-.32,4.938,46.862,51.743,'#aaa99f',ALUMINUM)
  s.block(-21.29,-18.325,-.32,2.353,47.965,51.127,'#b7b5ae',ALUMINUM)
  s.box(-23.754,5.014,49.261,5.121,.161,5.113,white,ALUMINUM)
  s.block(-27.245,-25.43,-5.726,-3.92,49.286,50.787,'#bbb9b4',STANDING_SEAM,5.036,6.376)
  for(const x of [-26.201,-23.782,-21.367]){
    s.box(x,.529,51.779,.101,9.39,.175,silver,ALUMINUM)
    s.box(x,.529,46.833,.101,9.39,.175,silver,ALUMINUM)
  }
  if(!detail)return
  // The square top projects past the lower body. The four slender legs
  // and the two deep transverse beams leave the corners open below.
  for(const x of [-26.157,-21.443]){
    for(const v of [46.942,51.654]){
      s.box(x,-3.019,v,.219,5.652,.217,'#918e84',ALUMINUM)
      s.box(x,-5.63,v,.41,.33,.4,concrete,FORMED)
    }
    s.box(x,-.271,49.245,.29,.296,5.227,'#c4bfb0',ALUMINUM)
  }
  for(const v of [46.833,51.779]){
    s.box(-23.789,-.278,v,5.141,.281,.249,'#bbb6a8',ALUMINUM)
    for(const x of [-25.84,-24.544,-23.171,-21.882])
      s.box(x,2.312,v-.006,.033,4.882,.088,'#969388')
  }
  const west=s.turn(-26.274,49.27,Math.PI/2)
  for(let i=0;i<4;i++){
    for(const k of [-1,1]){
      const x=k*1.596
      west.face(x-.618,x+.618,i*1.126+.262,i*1.126+1.231,.012,'#4e4e49',LOUVER)
    }
    west.box(0,.175+i*1.126,.102,4.816,.092,.141,iron)
  }
  for(const x of [-2.314,-.913,.913,2.314])west.box(x,2.49,.068,.119,4.739,.149,silver,ALUMINUM)
  const lower=s.turn(-26.69,49.41,Math.PI/2)
  lower.face(-1.557,.686,-3.632,-.851,.023,mask,LOUVER)
  lower.box(-.425,-.846,.031,2.436,.125,.282,silver,ALUMINUM)
  for(const z of [-1.681,.768])lower.box(z,-2.323,.031,.138,2.886,.232,white,ALUMINUM)
  for(const v of [46.152,52.621]){
    s.box(-26.913,-2.964,v,.164,5.719,.164,iron,ALUMINUM)
    s.box(-26.927,-5.568,v,.402,.588,.427,concrete,FORMED)
  }
  s.box(-26.914,-.162,49.384,.356,.393,6.758,silver,ALUMINUM)
  for(const v of [46.152,49.384,52.621])s.box(-25.743,-.215,v,2.74,.247,.156,white,ALUMINUM)
  s.box(-18.72,-.152,51.647,10.242,.282,.337,white)
  for(let i=0;i<11;i++)s.box(-24.728+i*1.041,-2.81,51.591,.06,4.883,.133,silver)
  s.box(-26.949,-4.546,49.364,1.244,.188,6.938,'#887f72',FORMED)
  for(const v of [46.111,52.633]){
    s.box(-26.488,-4.938,v,.176,2.491,.173,iron)
    s.box(-26.577,-3.906,v,1.746,.096,.211,silver)
  }
}

const builder=(draw:(s:Section,detail:boolean)=>void)=>(g:Batch,text?:Inscriptions)=>{
  draw(new Section(g,centralPlantGrid),!!text)
}

export const centralPlantModels={
  [plantIds.hall]:builder(precastHall),
  [plantIds.gable]:builder(addition),
  [plantIds.shed]:builder(northernShed),
  [plantIds.bank]:(g:Batch,text?:Inscriptions,film?:Batch)=>coolingBank(new Section(g,centralPlantGrid),!!text,false,film),
  [plantIds.high]:builder((s,detail)=>coolingBank(s,detail,true)),
}
