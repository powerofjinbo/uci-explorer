import {ShapeUtils,Vector2} from 'three'
import {Section} from './construction'
import type {Inscriptions} from './craft'
import {ALUMINUM,FOYER,GLASS,LIGHT,LOUVER,PRECAST,SANDSTONE,TERRAZZO,type Batch} from './mesh'
import {clinicPaving} from './studentHealthPaving'
import {clinicGrid} from './surveySites'
import {clinicFloor,lobbyFloor} from './studentHealthPlan'
import {clinicRoof,coping,sand} from './studentHealthRoof'

const bronze='#514b43',shadow='#716558',sash='#4c4d47',stone='#c1ad93',pane='#3f5258'
const east=-Math.PI/2,west=Math.PI/2,north=Math.PI

// Short runs and alternating single bays share the same mould. The
// extra depth at the intermediate ledge is visible in the side returns
// near 10.06 m, below the more continuous line of hoods at 11.16 m.
function surrounds(s:Section,n:number,detail:boolean){
  const pitch=1.3716,w=pitch*.5,l=-w*n,r=w*n,y=8.826,h=11.164,d=.82
  if(!detail){
    s.block(l,r,y,h,-.028,d,coping,SANDSTONE)
    for(let j=0;j<n;j++){
      const x=l+(j+.5)*pitch
      for(const a of [8.98,10.203])s.face(x-.515,x+.515,a,a+.825,d+.012,pane,GLASS)
    }
    return
  }
  for(let j=0;j<n;j++){
    const x=l+(j+.5)*pitch,t=s.turn(x),{at:p,g}=t
    // Splayed reveals, a flared front lip and a small setback at the
    // base give the apertures real depth at oblique pedestrian views.
    for(const [bottom,top,middle] of [[y,10.087,false],[10.087,h,true]] as const){
      const y0=bottom+(middle?.071:.152),y1=top-.114
      const a=.562,b=.424,u=middle?.726:d
      const a0=p(-a,y0,u),b0=p(a,y0,u),a1=p(-a,y1,d),b1=p(a,y1,d)
      const c0=p(-b,y0+.079,.104),c1=p(-b,y1-.066,.104)
      const e0=p(b,y0+.079,.104),e1=p(b,y1-.066,.104)
      g.quad(p(-w,bottom,u),p(w,bottom,u),b0,a0,coping,SANDSTONE)
      g.quad(a1,b1,p(w,top,d),p(-w,top,d),coping,SANDSTONE)
      g.quad(p(-w,bottom,u),a0,a1,p(-w,top,d),coping,SANDSTONE)
      g.quad(b0,p(w,bottom,u),p(w,top,d),b1,coping,SANDSTONE)
      g.quad(a0,b0,e0,c0,stone,SANDSTONE)
      g.quad(a1,c1,e1,b1,stone,SANDSTONE)
      g.quad(a0,c0,c1,a1,sand,SANDSTONE)
      g.quad(b0,b1,e1,e0,sand,SANDSTONE)
      t.face(-b,b,y0+.079,y1-.066,.103,sash,ALUMINUM)
      t.face(-b+.045,b-.045,y0+.121,y1-.109,.11,middle?'#46595b':pane,GLASS)
    }
    if(j>0)t.face(-w,-w+.012,y,h,d+.006,shadow)
  }
  s.lid(l,r,0,d,h,coping,SANDSTONE)
  s.lid(l,r,d,0,y,stone,SANDSTONE)
  s.lid(l,r,.726,d,10.087,coping,SANDSTONE)
  for(const k of [-1,1]){
    const q=s.turn(k*w*n,0,k*east)
    q.face(k<0?0:-d,k<0?d:0,y,h,0,sand,SANDSTONE)
  }
}

// A single digit otherwise has to stretch across a whole inscription
// atlas row, which softens the edges even at pedestrian distance.
function numberFive(t:Section,y:number,v:number,size:number){
  const path=[
    [-.268,.5],[.299,.5],[.299,.336],[-.124,.336],[-.142,.112],
    [-.058,.157],[.052,.166],[.158,.146],[.249,.092],[.307,.005],[.331,-.102],
    [.318,-.237],[.264,-.351],[.175,-.434],[.057,-.486],[-.083,-.49],
    [-.204,-.454],[-.289,-.374],[-.343,-.253],[-.165,-.222],[-.135,-.282],
    [-.075,-.327],[.007,-.336],[.086,-.309],[.139,-.237],[.148,-.116],
    [.119,-.043],[.056,.002],[-.038,.013],[-.108,-.008],[-.166,-.053],[-.311,-.037],
  ]
  const points=path.map(([x,h])=>t.at(size*x,y+size*h,v))
  for(const [a,b,c] of ShapeUtils.triangulateShape(path.map(([x,h])=>new Vector2(x,h)),[]))
    t.g.tri(points[a],points[b],points[c],'#fffbed')
}

function lamp(t:Section,x:number,y:number){
  t.box(x,y,.102,.27,.23,.194,bronze,ALUMINUM)
  t.box(x,y-.079,.12,.206,.108,.178,'#fff0cd',LIGHT)
}

function smallEntrance(t:Section,y:number,detail:boolean){
  t.block(-1.147,1.147,y-.094,y+2.397,-.038,.078,bronze,ALUMINUM)
  t.face(-1.056,1.056,y+.082,y+2.271,.087,'#38505b',GLASS,2)
  t.box(0,y+1.194,.105,.071,2.347,.06,bronze)
  if(!detail)return
  for(const k of [-1,1]){
    t.box(.529*k,y+.174,.096,1.006,.228,.033,'#a5a297',ALUMINUM)
    t.box(.106*k,y+1.05,.171,.035,.437,.068,capMetal,ALUMINUM)
  }
  lamp(t,0,y+2.727)
}
const capMetal='#a8a699'

function wings(s:Section,detail:boolean){
  // The main wing wraps the plant well. Its top stays below the floor
  // of the well even through the aperture in the raised central deck.
  s.block(-1.981,18.936,6.77,10.517,-23.142,29.149,sand,SANDSTONE)
  for(const [l,r,b,f] of [[-1.981,18.936,-23.142,-22.925],[-1.981,18.936,28.983,29.149],
    [-1.981,-1.785,-22.925,28.983],[18.737,18.936,-22.925,28.983]])
    s.block(l,r,10.517,11.237,b,f,sand,SANDSTONE)
  s.block(-16.751,-1.981,6.81,10.842,-23.142,-6.025,sand,SANDSTONE)
  s.block(-10.558,-1.981,6.81,10.841,-6.025,7.108,sand,SANDSTONE)
  s.block(-18.349,-12.57,6.834,10.597,9.971,14.242,sand,SANDSTONE)
  for(const [u,v,angle,n] of [
    [18.936,-12.169,east,12],[18.936,5.053,east,1],[18.936,12.532,east,2],
    [18.936,15.203,east,1],[8.539,-23.142,north,6],[-6.539,-23.142,north,3],
    [-12.496,-23.142,north,2],[-16.751,-15.58,west,5],[-1.981,14.035,west,10],
    [-9.357,7.108,0,1],[-6.615,7.108,0,1],[-3.872,7.108,0,1],
  ])surrounds(s.turn(u,v,angle),n,detail)
  // The east landing sits above the lawn. There is a second path to
  // a plain door at the south end, with no run of projecting windows.
  const side=s.turn(18.936,6.986,east)
  smallEntrance(side,7.789,detail)
  smallEntrance(s.turn(1.961,29.149),clinicFloor,detail)
  const back=s.turn(-15.49,14.242)
  back.face(-1.207,1.207,7.536,10.087,.022,'#736d61',LOUVER,2)
  back.face(-.031,.031,7.536,10.087,.028,bronze,ALUMINUM)
  if(!detail)return
  side.box(-1.495,9.608,.053,.512,.625,.093,'#233e52')
  numberFive(side.turn(-1.495),9.608,.112,.365)
  for(const x of [.771,3.481,6.207,8.931,11.665,14.359,17.113])
    s.face(x,x+.016,7.51,11.205,29.157,'#8d7f6d')
  const end=s.turn(-1.981,0,west)
  for(const v of [22.437,25.18,27.923])end.face(v,v+.016,7.467,11.202,.008,'#8d7f6d')
}

function entry(t:Section,text:Inscriptions|undefined,film:Batch|undefined,detail:boolean){
  const h=lobbyFloor,y=h+2.395,top=11.856
  // Recessed face behind paired piers. The transparent door lights
  // are backed by a shallow enclosed vestibule, including the soffit.
  if(film){
    const clear=new Section(film,t.grid)
    clear.face(-4.598,4.598,h,top,.013,'#93a4a2')
    t.face(-4.614,4.614,h,top,-1.782,'#c4b5a1')
    t.face(-1.151,1.151,h,y,-1.76,'#4d5c5e',GLASS,2)
    for(const x of [-1.153,0,1.153])t.box(x,(y+h)/2,-1.712,.061,y-h,.116,sash)
    t.box(0,y,-1.712,2.36,.094,.116,sash)
    for(const k of [-1,1])t.box(2.905*k,h+.133,-1.743,3.402,.248,.107,'#948b7a')
    t.lid(-4.62,4.62,-1.789,.016,h+.012,'#b0a38e',TERRAZZO)
    t.lid(-4.62,4.62,.016,-1.789,top,'#dac9ac',FOYER)
    for(const x of [-3.08,0,3.08])t.box(x,top-.037,-1.147,.827,.052,.284,'#ffe5b1',LIGHT)
  }else t.face(-4.614,4.614,h,top,.013,pane,GLASS,8,2)
  t.block(-4.615,4.615,top,12.147,-1.805,.028,stone,PRECAST)
  for(let j=-4;j<=4;j++){
    const x=j*1.15
    t.box(x,(top+h)/2,.039,.08,top-h,.141,sash,ALUMINUM)
    if(detail&&j!==0&&Math.abs(j)<4)t.box(x,10.763,.089,.047,.27,.053,bronze)
  }
  for(const a of [h+.094,y,top-.051])t.box(0,a,.042,9.204,.113,.182,bronze,ALUMINUM)
  if(detail){
    for(const k of [-1,1]){
      t.box(.574*k,h+.205,.068,1.079,.287,.089,capMetal,ALUMINUM)
      t.box(.158*k,h+1.126,.205,.043,.584,.049,capMetal,ALUMINUM)
      for(const a of [.892,1.369])t.box(.158*k,h+a,.133,.044,.038,.145,capMetal,ALUMINUM)
      t.box(2.85*k,h+1.173,.029,3.298,.092,.028,'#cdc9b9',ALUMINUM)
    }
    t.box(.25,10.751,1.495,4.971,.616,.146,'#254357',ALUMINUM)
    text?.put(t.at(.25,10.75,1.581),t.grid.angle,'Student Health Center',4.44,.446,'#f9f5eb')
  }
}

function lobby(s:Section,text:Inscriptions|undefined,film:Batch|undefined,detail:boolean){
  const t=s.turn(-22.472,0,west)
  t.block(-6.991,8.759,6.78,12.137,-11.914,-3.013,sand,SANDSTONE)
  for(const [a,b] of [[-6.991,-3.499],[5.7,8.759]])t.block(a,b,6.78,12.137,-3.013,0,sand,SANDSTONE)
  t.block(-3.499,5.7,6.78,lobbyFloor,-3.013,-1.152,sand,SANDSTONE)
  for(const x of [-8.215,-.051,2.758,9.773]){
    t.box(x,9.877,.043,.418,4.656,.484,coping,SANDSTONE)
    if(x< -6||x>8)t.box(x,9.877,-4.222,.418,4.656,.46,coping,SANDSTONE)
  }
  entry(t.turn(1.1,-1.152),text,film,detail)
  if(!detail)return
  for(const [a,b] of [[-6.991,-3.499],[5.7,8.759]]){
    for(const y of [8.461,9.689,10.917])t.face(a,b,y,y+.013,.009,'#8c7967')
    lamp(t,a<0?b-.343:a+.343,10.297)
  }
  for(const x of [-5.888,-2.284,1.114,4.758,7.62])t.box(x,12.107,.458,.198,.046,.198,'#fff2cb',LIGHT)
  const sign=t.turn(-4.981)
  sign.box(0,9.328,.077,.863,1.012,.135,'#284257',ALUMINUM)
  numberFive(sign,9.388,.155,.525)
  sign.face(-.344,.344,8.938,8.96,.155,'#d5b158')
}

export function studentHealth(g:Batch,text?:Inscriptions,film?:Batch){
  const s=new Section(g,clinicGrid),detail=!!(text||film)
  wings(s,detail)
  clinicRoof(s,detail)
  lobby(s,text,film,detail)
  clinicPaving(s,detail)
}
