import { Batch, GLASS, LIGHT, MULCH, RIBS, TILES, shade } from './mesh'
import { Section } from './construction'
import { icsGrid, icsPassage } from './surveySites'
import { pier, lobby, Inscriptions } from './craft'
import { roofUnit, exhaust } from './roofWorks'
import { plinth } from './engineeringSite'
import { cafe, umbrella } from './terraceFurniture'

const cream='#efeadc',almond='#dfd1b7',warm='#c7ac93',glass='#313d3e',metal='#4e4841'
const half=23.666,depth=19.056,courtX=8.885,courtZ=7.655
const pitch=1.524

// A very shallow hipped roof with a rectangular opening and two recessed
// service strips. Sections stop at the wells so equipment sits down inside.
function ring(s:Section,x:number,z:number,low:number,x2:number,z2:number,high:number,tint:string){
  for(let i=0;i<4;i++){
    const {at:p,g}=s.turn(0,0,i*Math.PI/2)
    const [a,b,c,d]=i%2===0?[x,z,x2,z2]:[z,x,z2,x2]
    g.quad(p(-c,high,d),p(-a,low,b),p(a,low,b),p(c,high,d),tint)
  }
}
function roof(s:Section,detail:boolean) {
  ring(s,23.045,18.451,21.079,17.949,12.994,21.963,'#d5c5a6')
  ring(s,14.746,12.994,21.963,9.331,8.114,21.162,'#dbcbae')
  for(const k of [-1,1]){
    const a=s.turn(0,0,k<0?Math.PI:0)
    const end=k===1?8.107:5.521
    const start=-8.431
    a.lid(14.746,17.949,-12.994,k===1?start:-end,21.963,'#d5c6ad')
    a.lid(14.746,17.949,k===1?end:-start,12.994,21.963,'#d5c6ad')
    const lo=k===1?start:-end,hi=k===1?end:-start
    a.block(14.752,17.951,18.57,19.862,lo,hi,'#827669')
    for(const u of [14.765,17.92])a.box(u,20.886,(hi+lo)/2,.141,2.116,hi-lo,'#baa991')
    for(const v of [lo,hi])a.box(16.345,20.87,v,3.257,2.138,.142,'#b6a591')
    if(!detail)continue
    roofUnit(a,16.328,k===1?-6.81:.932,19.862,1.374,1.504,1.235,1)
    for(const v of k===1?[-4.825,-2.447,.018,2.593]:[-.686,3.845])exhaust(a,16.397,v,19.862,.313,1.172)
    for(let j=-2;j<=2;j++)a.post(18.809,j<0?21.804:21.821,j*4.87,.074,.197,'#887b70',7)
    for(let i=-3;i<=3;i++)a.post(i*5.81,21.82,13.751,.081,.238,'#83786d',7)
    a.box(0,21.146,8.141,18.787,.147,.154,'#f4ecdf')
    a.box(9.342,21.149,0,.151,.151,16.267,'#e6e3da')
  }
}

function fins(s:Section,span:number,front:number,count:number,detail:boolean){
  const {g,box,at}=s
  const pitch0=span/count,back=front-1.267
  const height=21.014,low=11.714
  if(!detail){
    s.face(-span,span,low,height,front-.017,cream,RIBS,2*count,2)
    return
  }
  for(const [bottom,head,y] of [[low,12.598,14.542],[14.542,16.593,18.509],[18.509,19.398,20.08]]){
    s.face(-span,span,bottom,head,back+.046,shade(almond,.936))
    s.face(-span,span,head,y,back+.051,glass,GLASS,2*count)
    box(0,head-.018,back+.104,span*2,.096,.136,'#706a61')
    // The lower sill is almost level. The middle course has a long rake.
    const rise=bottom>14&&bottom<18?.667:.284
    pier(g,at,0,[
      [bottom,span*2,back,front-.019],
      [bottom+.089,span*2,back,front-.018],
      [bottom+rise,span*2,back,back+.064],
    ],cream)
  }
  for(let j=-count;j<=count;j++){
    const u=j*pitch0
    const t=Math.abs(j)===count?.245:.177
    box(u,(height+low)/2,front-.614,t,height-low,1.298,cream)
  }
  box(0,20.044,front-.605,span*2,.209,1.304,cream)
  box(0,20.519,back+.048,span*2,1.065,.218,almond)
  box(0,20.993,front-.637,span*2+.063,.153,1.392,cream)
}

function upper(s:Section,i:number,detail:boolean){
  const w=i%2===0?half:depth,d=i%2===0?depth:half
  const inside=i%2===0?courtZ:courtX
  const across=i%2===0?courtX:courtZ
  const outCount=i%2===0?15:12
  const size=pitch*outCount
  // The long faces run continuously behind the corner pieces. The short
  // ones butt against them, with no surface filling the atrium.
  const len=i%2===0?w-1.245:courtZ+1.255
  s.block(-len,len,10.753,19.824,inside+1.254,d-1.245,'#ab927a')
  fins(s,size,d,outCount,detail)
  const t=s.turn(0,0,Math.PI)
  fins(t,across+.104,-inside,i%2===0?6:5,detail)
  for(const side of [-1,1]){
    const u=side*(w-.32)
    s.box(u,16.334,d-.616,.676,9.352,1.305,cream)
    const p=s.turn(u,d-.311,Math.PI*.25*-side)
    p.box(0,16.322,0,.818,9.367,.268,shade(almond,.969))
  }
  s.box(0,20.478,d-.805,2*w-.28,1.107,.757,almond)
  s.box(0,20.39,inside+.985,2*across+.051,1.41,.977,almond)
  // Closed folded edge below the first window band.
  ringEdge(s,w,d,across,inside)
}
function ringEdge(s:Section,w:number,d:number,a:number,b:number){
  const q=s.at
  s.g.quad(q(w-.597,10.617,d-.597),q(w,11.718,d),q(-w,11.718,d),q(-w+.597,10.617,d-.597),warm)
  s.g.quad(q(-a-.496,10.617,b+.496),q(-a,11.718,b),q(a,11.718,b),q(a+.496,10.617,b+.496),warm)
  s.g.quad(q(w-.597,10.617,d-.597),q(-w+.597,10.617,d-.597),q(-a-.496,10.617,b+.496),q(a+.496,10.617,b+.496),'#b59881')
}

function classroom(s:Section,text:Inscriptions,i:number) {
  const {box,g,at,grid}=s
  const y=plinth,v=16.013
  const nums=i===0?['219','223','224','225']:['259','253','249','243']
  s.block(-20.986,20.986,2.262,10.724,9.471,v,'#ba9f81')
  for(let j=0;j<4;j++) {
    const x=(j-1.5)*10.499
    const face=s.turn(x,v)
    face.ribbon(-4.735,2.494,y+.79,10.261,.081,6,glass,metal,.062,y+2.285)
    face.box(-1.117,y+.685,.103,7.319,.184,.275,'#b69c82')
    lobby(g,at,grid.angle,x+3.76,y,v+.126,1.785,2.413,2)
    box(x+3.778,10.069,v+.119,1.83,.778,.137,glass,GLASS,2)
    box(x+2.62,y+1.628,v+.06,.351,.379,.092,'#35506a')
    text.put(at(x+2.615,y+1.651,v+.117),grid.angle,nums[j],.252,.128,'#eef1e9')
    for(let k=0;k<3;k++){
      const u=x+3.5*(k-1)
      box(u,10.517,17.497,.132,.208,2.907,'#bfa98d')
    }
    box(x,10.447,17.343,.246,.086,.247,'#57534c')
    box(x,10.396,17.343,.195,.034,.198,'#fff0d5',LIGHT)
  }
  for(let j=-2;j<=2;j++){
    const x=j*10.366
    pier(g,at,x,[
      [2.18,1.171,12.22,16.571],[9.875,.949,12.22,16.571],
      [10.16,1.056,12.103,16.786],[10.392,1.278,11.969,17.217],
      [10.604,1.798,11.639,18.417],[10.744,2.64,11.316,18.512],
    ],warm)
  }
  const inner=s.turn(0,0,Math.PI)
  inner.ribbon(-11.771,11.771,7.346,10.441,-9.387,18,glass,metal,.056,9.639)
  for(const u of [-9.513,-4.821,0,4.821,9.513])inner.box(u,8.996,-9.078,.537,3.377,.664,warm)
}

function arcade(s:Section,text:Inscriptions){
  const {g,box,at,grid}=s
  const edge=icsPassage
  for(const side of [-1,1]){
    const c=side*7.625
    box(c,6.545,16.587,9.047,8.461,8.833,'#c6aa8d')
    s.ribbon(c-3.851,c+3.851,7.819,10.319,21.067,6,glass,metal,.061,9.543)
    const end=s.turn(side*edge,16.574,side*Math.PI/2)
    end.ribbon(-4.388,4.388,7.278,10.293,.093,7,glass,metal,.069,9.641)
    lobby(g,end.at,end.grid.angle,-1.545,plinth,.214,1.965,2.371,2)
    box(c,8.868,21.216,1.57,3.464,.269,'#c3ac96')
    box(c,9.037,21.379,.427,.681,.094,'#15486b')
    text.put(at(c,9.083,21.434),grid.angle,'ICS',.31,.18,'#fff3d9')
    pier(g,at,side*edge,[
      [2.225,.945,16.391,21.21],[9.839,.829,16.386,21.21],
      [10.314,1.073,16.297,21.543],[10.502,1.391,16.141,22.01],
      [10.728,2.333,15.975,22.868],
    ],warm)
    box(side*1.392,10.472,15.611,.136,.228,11.919,'#bca388')
  }
  for(let j=0;j<7;j++)box(0,10.493,10.191+1.881*j,6.093,.267,.159,'#bda48e')
  for(const d of [11.7,16.764,20.146])box(0,10.382,d,.797,.043,.237,'#f9efd8',LIGHT)
  text.put(at(0,11.092,23.401),grid.angle,'INFORMATION  &  COMPUTER  SCIENCE',7.391,.267,'#413d36',-.474)
}

function atrium(s:Section){
  for(const [u,v,w,d] of [[-.036,-6.077,15.93,2.512],[3.016,3.41,4.216,3.389],[-5.749,4.11,3.143,2.047]]){
    s.box(u,7.465,v,w,.493,d,'#dcc8af')
    s.box(u,7.697,v,w+.087,.094,d+.098,'#f1e6ce')
    s.lid(u-w/2+.15,u+w/2-.15,v-d/2+.15,v+d/2-.15,7.752,'#51422e',MULCH)
  }
  for(const [u,v,k]of [[.047,3.933,0],[-7.217,-2.878,.891],[7.842,3.746,1.362]]){
    cafe(s,u,plinth,v,k)
    umbrella(s,u,plinth,v,1.452,k,'#4b7899',0)
  }
  const rim=9.071
  for(const sign of [-1,1])s.box(sign*rim,plinth+.006,0,.124,.012,18.087,'#996953',TILES)
}
export function informatics(g:Batch,text?:Inscriptions){
  const s=new Section(g,icsGrid)
  for(let i=0;i<4;i++){
    const side=s.turn(0,0,i*Math.PI/2)
    upper(side,i,!!text)
    if(text){
      if(i%2===0)classroom(side,text,i)
      else arcade(side,text)
    }else if(i%2===0)side.box(0,6.574,12.711,42.111,8.317,6.448,warm,GLASS,28,2)
  }
  roof(s,!!text)
  if(text)atrium(s)
}
