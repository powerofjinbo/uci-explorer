import type {Section} from './construction'
import type {Inscriptions} from './craft'
import {ALUMINUM,BOND,GLASS,LIGHT,MEMBRANE,TILE_BASE} from './mesh'
import {slope} from './plazaRails'
import {brickPier,fourBay,row} from './plazaWindows'
import {buff,brick,coal,whiteSteel,putty,denim,flashing,metal,sill,soffit,soldier,
  glass,posts,pierWidth,moduleWidth as bay,signs,turn,head,halfSide as side} from './plazaPlan'
import {type Portico,highCap,highFlat,inset,lowFlat} from './ecologyPlan'

function entry(s:Section,x:number,y:number,opening:number){
  const a=s.turn(x,-inset)
  // A heavy lower kick plate, two separate glass lites, perimeter
  // stops and transom. Each door is centred between a pair of piers.
  const w=.956,c='#dedad0'
  a.face(-w-.042,w+.042,y,y+2.592,.009,'#483f38')
  a.ribbon(-w,w,y+.044,y+2.546,.034,2,'#2a424a',c,.069,y+2.129)
  for(const sign of signs){
    const u=sign*w/2
    a.face(u-.432,u+.432,y+.261,y+1.073,.082,'#273a40',GLASS)
    a.box(u,y+.163,.132,.888,.236,.042,whiteSteel,ALUMINUM)
    a.box(u,y+1.086,.131,.875,.089,.052,c,ALUMINUM)
    a.box(u,y+1.132,.176,.729,.029,.073,metal,ALUMINUM)
    const h=.134*sign
    a.pipe([h,y+.871,.226],[h,y+1.294,.226],.016,sill,8)
    for(const k of [.884,1.269])a.pipe([h,y+k,.144],[h,y+k,.225],.016,sill,7)
    a.box(u,y+2.206,.143,.414,.068,.056,putty,ALUMINUM)
  }
  a.box(0,y+.012,.131,2.018,.032,.296,metal,ALUMINUM)
  a.box(opening*1.162,y+1.425,.028,.171,.142,.041,'#30373b')
  for(let i=0;i<3;i++)a.face(opening*1.162-.046,opening*1.162+.046,
    y+1.459-.027*i,y+1.467-.027*i,.052,whiteSteel)
}

function porch(s:Section,p:Portico,detail:boolean){
  const {grade,bays}=p
  const width=bays===4?side:side-bay
  const h=pierWidth/2
  const door=p.west||bays===2||p.u>25
  const skirt=grade+(p.west?.915:1.187)
  s.face(-width,width,grade-1.745,skirt,-inset,denim,TILE_BASE)
  s.face(-width,width,skirt,head,-inset,buff,BOND)
  for(const x of posts.slice(2-bays/2,3+bays/2))brickPier(s,x,0,pierWidth,pierWidth,grade,head)
  s.block(-width,width,head,head+.115,-inset-.051,-.009,soffit)
  for(const sign of signs){
    const t=s.turn(sign*width,0,-sign*turn)
    const a=sign<0?-inset:0
    t.face(a,a+inset,head-.032,p.roof-.067,-.005,brick,BOND)
    t.face(a,a+inset,head+1.94,head+2.106,.004,soldier,BOND)
    if(!detail)continue
    s.box(sign*(width-.504),head-.049,-1.551,.067,.062,3.11,metal)
    const x=sign*(width-h)
    if(!p.west&&bays===4&&grade<8.19){
      s.ribbon(x-sign*bay*.5-.916,x-sign*bay*.5+.916,grade+1.345,head-.232,
        -inset+.031,3,glass,whiteSteel,.064,head-.972)
    }
    if(door&&(bays===4||sign<0))entry(s,sign*bay*.5,grade,sign)
    if(p.west){
      s.box(sign*4.462,head-.066,-2.487,1.319,.088,.174,putty,ALUMINUM)
      s.box(sign*4.462,head-.106,-2.485,1.18,.03,.115,'#ebe8df',LIGHT)
    }
  }
  if(!detail)return
  for(let k=0;k<bays;k++){
    const x=(k+.5-bays/2)*bay
    s.box(x,head-.033,-1.531,.413,.068,.426,coal)
    s.box(x,head-.064,-1.531,.323,.027,.317,'#fff6df',LIGHT)
    if(k>0)s.box(x-bay*.5,head-.006,-1.51,.018,.014,2.984,putty)
  }
}

function narrow(s:Section,r:number,top:number,detail:boolean){
  let y0=head
  for(let j=0;j<2;j++){
    const y=j===0?13.028:17.038
    s.face(-r,r,y0,y,0,buff,BOND)
    row(s,0,-bay,2,j,j===1,detail)
    y0=y+(j===0?1.127:1.731)
    for(const k of signs)s.face(k<0?-r:bay,k<0?-bay:r,y,y0,0,buff,BOND)
  }
  s.face(-r,r,y0,top,0,buff,BOND)
}

// At the side of the portico the parapet continues the vault's curve
// for almost five metres beyond the actual metal roof. It then meets
// the level front wall. Its coping overhangs the masonry on both sides.
function parapet(s:Section,k:number,width:number,cap:number,depth:number,detail:boolean) {
  const high=cap===highCap
  const t=s.turn(k*width,0,-k*turn)
  const count=detail?12:5
  const radius=23.69,ridge=high?24.44:16.103
  const rise=(x:number)=>Math.max(cap,ridge-radius+Math.sqrt(radius*radius-(12.752-Math.abs(x))**2))
  const {at,g}=t
  for(let i=0;i<count;i++){
    const x=(k>0?0:-depth)+i*depth/count,u=x+depth/count
    const y=rise(x),h=rise(u)
    slope(t,x,u,y+.011,h+.011,-.218,.683,.064,whiteSteel)
    if(Math.max(y,h)<=cap)continue
    g.quad(at(u,cap-.058,.003),at(u,h-.028,.003),at(x,y-.028,.003),at(x,cap-.058,.003),buff,BOND)
    g.quad(at(x,cap-.058,-.527),at(x,y-.02,-.527),at(u,h-.02,-.527),at(u,cap-.058,-.527),putty)
    if(detail)slope(t,x,u,y-.055,h-.055,.018,.042,.056,flashing)
  }
}
function roofDeck(s:Section,flat:number,cap:number,w:number,depth:number,detail:boolean){
  const f=-depth
  s.lid(-w,w,f,0,flat,'#725954',MEMBRANE)
  s.block(-w,w,flat,cap-.058,-.527,0,buff,BOND)
  s.box(0,cap-.022,-.249,w*2+.253,.063,.731,sill,ALUMINUM)
  for(const k of signs){
    const x=k*(w-.263)
    s.box(x,(flat+cap)/2,-depth*.5,.526,cap-flat,depth,buff,BOND)
    parapet(s,k,w,cap,depth,detail)
  }
  if(!detail)return
  for(let i=-1;i<=1;i++){
    const x=i*w*.674
    s.post(x,flat+.008,-.747,.128,.263,metal,8,.097,ALUMINUM)
    s.post(x,flat+.257,-.747,.176,.081,flashing,8,.171,ALUMINUM)
  }
}

export function ecologyPortico(section:Section,p:Portico,text?:Inscriptions){
  const s=section.turn(p.u,p.v,p.angle),detail=!!text
  const w=p.bays===4?side:side-bay
  const flat=p.roof===highCap?highFlat:lowFlat
  const depth=6.096
  porch(s,p,detail)
  s.block(-w+.017,w-.017,head+.017,flat-.032,-depth-.021,-.275,brick)
  roofDeck(s,flat,p.roof,w,depth,detail)
  if(p.roof===highCap){
    if(p.bays===2)narrow(s,w,flat,detail)
    else fourBay(s,0,flat,head,0,2,detail)
  }else s.face(-w,w,head,flat,0,buff,BOND)
  if(detail&&p.roof===highCap){
    for(let j=-p.bays/2;j<=p.bays/2;j++){
      const u=j*bay
      s.face(u-.091,u+.091,p.roof-.998,p.roof-.803,.016,coal)
      s.face(u-.005,u+.005,flat-.008,p.roof-.077,.013,'#887461')
    }
    s.face(-w,w,highCap-.181,highCap-.073,.016,soldier,BOND)
  }
  if(p.west&&text){
    text.put(s.at(0,head+.664,.037),s.grid.angle,'SOCIAL  ECOLOGY  II',2.404,.271,'#392c26')
    text.put(s.at(w-.454,14.15,.046),s.grid.angle,'215',.29,.218,'#342f2d')
  }
}
