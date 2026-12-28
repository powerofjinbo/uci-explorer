import type {Section} from './construction'
import {GLASS,COATED_GLASS,ALUMINUM,FORMED,LIGHT,LOUVER,PERFORATED_STEEL,SANDSTONE,shade} from './mesh'
import {levels,west,east,south,steel,cement,dark,zinc,border,light,stone,visor} from './isebPlan'
import {pane} from './isebPanes'

const span=east-west,pitch=span/24
const base=18.623,hinge=27.164,crown=35.57
const black='#37444e'

// The crease switches handedness at the middle control joint. Each
// press-formed panel has two different normals and a textured return.
// Its leading edge comes forward at the joint, casting a tapered shadow.
function panel(s:Section,x:number,b:number,upper:boolean,variation:number){
  const y=upper?hinge+.011:base,h=upper?crown:hinge-.011
  const {at,g}=s
  const p=at(x,y,upper?.159:-.194),q=at(b,y,.056)
  const r=at(b,h,.056),t=at(x,h,upper?-.194:.159)
  const c=shade('#ead9c2',variation),grain=shade('#e4c7a5',variation)
  if(upper){
    g.tri(p,q,r,c,SANDSTONE)
    g.tri(p,r,t,grain,PERFORATED_STEEL)
  }else{
    g.tri(p,q,t,grain,PERFORATED_STEEL)
    g.tri(q,r,t,c,SANDSTONE)
  }
  const pp=at(x,y,-.392),qq=at(b,y,-.392),rr=at(b,h,-.392),tt=at(x,h,-.392)
  g.quad(pp,p,t,tt,c,SANDSTONE)
  g.quad(q,qq,rr,r,c,SANDSTONE)
  g.quad(p,pp,qq,q,c,SANDSTONE)
  g.quad(t,r,rr,tt,c,SANDSTONE)
  g.quad(pp,tt,rr,qq,stone)
}

function lightShelf(s:Section,x:number,b:number,y:number,detailed:boolean){
  // Top course returns in the survey cluster at 34.45 m. A folded
  // lip protects the front of each thin perforated aluminum tray.
  s.block(x,b,y-.058,y,-.263,.516,'#6e7576',PERFORATED_STEEL)
  if(!detailed)return
  s.box((x+b)/2,y-.042,.529,b-x+.051,.091,.036,steel,ALUMINUM)
  for(const u of [x+.006,b-.006]){
    s.box(u,y-.027,.127,.043,.091,.795,black,ALUMINUM)
    s.box(u,y-.094,-.083,.052,.102,.348,black)
  }
}

// Twenty-four regular bays. The first element at the west stair is a
// broad folded panel, then a narrow light. Bays 14 and 15 form the riser.
export function sunWall(s:Section,f?:Section){
  const a=s.turn(west,south),clear=f?.turn(west,south)
  const {box}=a
  a.block(0,span,13.015,17.234,-.794,-.409,stone,SANDSTONE)
  a.face(0,span,17.227,base,-.427,'#467887',GLASS,48)
  a.face(0,span,crown,40.24,-.465,'#406d78',GLASS,48)
  for(let j=1;j<=4;j++){
    const y=levels[j]
    if(f){
      a.face(0,span,y,levels[j+1],-3.69,j%2?'#bbbdb6':'#a2b2b2')
      box(span/2,y-.051,-2.056,span,.159,3.278,'#989d98')
      box(span/2,y+3.95,-2.056,span,.092,3.278,'#d0cdc0')
    }
    for(const h of [y+.986,y+3.027])box(span/2,h,-.249,span,.067,.109,black,ALUMINUM)
  }
  for(let i=0;i<24;i++){
    const u=i*pitch
    if(i===14||i===15){
      if(i===14){
        a.block(u,u+2*pitch,12.86,39.912,-.32,.037,cement,FORMED)
        a.block(u+.554,u+2*pitch-.583,17.948,39.943,.019,.267,stone,SANDSTONE)
        box(u+pitch,15.953,.078,3.357,3.124,.169,steel,LOUVER,2)
        box(u+pitch,15.954,.17,.087,3.188,.096,dark)
        box(u+pitch,17.646,.238,4.156,.194,.528,cement)
      }
      continue
    }
    const x=u+2.113,b=u+pitch-.071,w=b-x,mid=(x+b)/2
    for(const upper of [false,true])panel(a,u,x,upper,.979+((i*13)%7)*.006)
    box(u+1.055,hinge,-.047,2.11,.03,.147,'#847466')
    box(b+.044,27.096,-.103,.093,crown-base,.443,dark,ALUMINUM)
    box(x+.022,27.096,-.127,.052,crown-base,.374,black,ALUMINUM)
    for(let j=1;j<=4;j++){
      const y=levels[j],end=levels[j+1]-.179
      a.block(x,b,y-.184,y+.993,-.393,-.143,visor,ALUMINUM)
      pane(a,clear,x,b,y+.993,end,-.286,'#468194',COATED_GLASS)
      lightShelf(a,x+.026,b-.011,y+3.01,!!f)
      if(!f)continue
      box(mid,y+3.871,-1.886,.102,.061,1.906,(i+j*3)%7?light:'#cccab6',(i+j*3)%7?LIGHT:0)
      if((i*7+j*11)%17<4){
        const height=.839+((i+3*j)%8)*.25
        box(mid,end-height/2,-.512,w-.013,height,.036,'#c6c3b8')
        box(mid,end-height,-.525,w,.049,.053,steel,ALUMINUM)
      }
    }
    if(i%2===0)box(u+.114,16.145,-.219,.451,4.898,.69,cement,FORMED)
    if(i%3===0)box(u+.116,37.68,-.093,.411,4.532,.936,cement,FORMED)
    if(!f)continue
    for(const v of [u+.076,u+.5*pitch]){
      box(v,17.842,-.304,.067,1.543,.238,dark)
      box(v,37.635,-.377,.063,4.512,.232,border,ALUMINUM)
    }
    box(u+.651,27.115,-1.748,.104,16.87,2.815,'#aaa8a2')
  }
  box(span/2,38.892,-.377,span,.062,.164,dark,ALUMINUM)
  box(span/2,39.946,-.363,span+.984,.576,1.693,cement,FORMED)
  box(span/2,18.592,-.29,span,.155,1.037,border,ALUMINUM)
  box(span/2,crown,-.143,span,.091,.397,zinc,ALUMINUM)
}
