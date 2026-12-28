import type {Section} from './construction'
import {ALUMINUM,LOUVER,MEMBRANE,SANDED} from './mesh'
import {red,cafe,redDeck,cafeDeck,linkDeck,rearDeck,annex,link,gallery} from './beallPlan'
import {plaster,edge} from './beallFront'
import {lime} from './beallCafe'
import {quarter} from './beallTrim'

const casing='#c9c1ad',returnWall='#b0a280',wrap='#d2cfc0',joint='#979283'
type Roof={w:number,e:number,n:number,s:number,h:number}
function plate(s:Section,r:Roof,wall:number,lip:number,deck:(v:number)=>number,
               body:string,trim:string,roof:string){
  // Slopes are independent. Keep the membrane going into all four
  // upstands so the high side cannot show a slit over the wall.
  const {w,e,n,s:z,h}=r,p=s.at
  // Street facades on the two taller parapets run unbroken up to
  // the coping. Pull the inside lining clear of those faces.
  const inset=r===red||r===cafe?.028:0
  const cap=r===red?.103:r===cafe?.083:.047
  s.g.quad(p(w+.08,deck(n),n+.08),p(w+.08,deck(z),z-.08),
    p(e-.08,deck(z),z-.08),p(e-.08,deck(n),n+.08),roof,MEMBRANE)
  for(const [l,r] of [[w,w+lip],[e-lip,e]]){
    s.block(l+inset,r-inset,wall,h-.073,n+inset,z-inset,body,SANDED)
    s.block(l-cap,r+cap,h-.073,h,n-cap,z+cap,trim,ALUMINUM)
  }
  for(const [a,b] of [[n,n+lip],[z-lip,z]]){
    s.block(w+lip-inset,e-lip+inset,wall,h-.073,a+inset,b-inset,body,SANDED)
    s.block(w+lip+cap,e-lip-cap,h-.073,h,a-cap,b+cap,trim,ALUMINUM)
  }
}

function plenum(s:Section,l:number,r:number,a:number,b:number,h:number,detail:boolean){
  s.block(l+.138,r-.138,h-2.21,h-.941,a+.127,b-.127,'#746955',ALUMINUM)
  s.block(l,r,h-.982,h-.054,a,b,casing,ALUMINUM)
  s.block(l-.025,r+.025,h-.054,h,a-.034,b+.034,'#dcc9a1',ALUMINUM)
  s.block(l-.028,r+.028,h-.983,h-.912,a-.034,b+.034,'#928e7e',ALUMINUM)
  if(!detail)return
  const parts=Math.max(3,Math.round((r-l)/.885))
  for(let j=0;j<parts;j++){
    const u=l+(r-l)*j/parts,end=l+(r-l)*(j+1)/parts
    s.lid(u+.029,end-.032,a+.041,b-.041,h+.009,j%3?'#dfceaa':'#d1bc93',ALUMINUM)
    s.box(u+.022,h-.489,b+.021,.048,.851,.042,returnWall)
    if(j===1||j===parts-2)s.face(u+.115,end-.084,h-.76,h-.246,b+.014,'#665e52',LOUVER)
  }
  for(const k of [-1,1]){
    const t=s.turn(k<0?l:r,(a+b)/2,-k*quarter)
    t.face(-.614,.614,h-.78,h-.173,.007,'#7e7b6d',LOUVER)
  }
}

// A duct has its own elevation and can pass over a different roof.
function trunk(s:Section,ax:number,az:number,x:number,z:number,w:number,d:number,h:number,detail:boolean){
  const dist=Math.hypot(x-ax,z-az),t=s.turn(ax,az,Math.atan2(z-az,x-ax))
  t.block(0,dist,h-d,h,-w/2,w/2,wrap,ALUMINUM)
  if(!detail)return
  const n=Math.ceil(dist/1.074)
  for(let j=1;j<n;j++){
    const u=j*dist/n
    t.box(u,h-d/2,0,.027,d+.023,w+.026,joint,ALUMINUM)
  }
}

export function beallRoof(s:Section,detail:boolean){
  const wrapDuct=(u:number,v:number,x:number,z:number,w:number,d:number,h:number)=>
    trunk(s,u,v,x,z,w,d,h,detail)
  plate(s,red,6.061,.271,redDeck,plaster,edge,'#714d4d')
  plate(s,cafe,3.161,.362,cafeDeck,lime,'#aaaf8f','#69504e')
  plate(s,{w:gallery.e,e:red.w,...link},4.109,.179,linkDeck,'#aaa096','#b9b9ae','#755154')
  plate(s,{w:red.w,n:annex.n,e:annex.e,s:red.n,h:annex.h},4.119,.266,
    rearDeck,'#bfb2a1','#c4b9a9','#714e4d')
  plenum(s,11.809,18.465,2.421,4.511,8.253,detail)
  wrapDuct(17.122,-1.781,17.122,2.488,1.644,.842,8.039)
  wrapDuct(14.328,-1.64,20.445,-1.64,1.174,.718,7.63)
  wrapDuct(13.103,4.436,13.103,8.085,1.645,.843,8.038)
  wrapDuct(13.088,7.723,13.79,9.036,1.411,.794,7.984)
  wrapDuct(13.491,9.261,18.582,9.261,1.333,.811,7.888)
  wrapDuct(7.039,1.353,15.619,1.353,.578,.411,6.752)
  wrapDuct(15.491,1.461,15.491,-1.779,.503,.42,6.933)
  wrapDuct(8.339,2.811,8.799,2.811,.441,.339,7.162)
  wrapDuct(8.788,2.619,8.788,7.884,.342,.343,7.107)
  wrapDuct(8.797,7.823,13.104,7.823,.367,.381,7.118)
  s.block(6.793,7.405,4.348,6.754,1.079,1.638,wrap,ALUMINUM)
  s.block(12.944,13.562,4.199,4.856,-4.847,-4.218,'#a7a49a',ALUMINUM)
  s.post(16.14,4.181,-4.921,.319,1.104,'#b7b6aa',9,.268,ALUMINUM)
  plenum(s,-26.733,-20.664,-4.596,-2.521,5.35,detail)
  wrapDuct(-25.33,-4.412,-25.33,-5.676,.67,.647,4.76)
  wrapDuct(-25.458,-5.543,-24.599,-6.421,.713,.651,4.769)
  wrapDuct(-24.864,-6.352,-22.368,-6.352,.935,.678,4.794)
  wrapDuct(-21.781,-2.701,-21.781,-.12,1.115,.612,5.119)
  wrapDuct(-21.783,-.17,-21.783,.933,.493,.511,4.79)
  wrapDuct(-22.936,-4.399,-22.936,-5.346,.57,.47,4.023)
  wrapDuct(-23.219,-5.373,-17.319,-5.373,.57,.462,4.027)
  if(!detail)return
  for(const [x,z,h] of [[11.812,-4.997,4.837],[7.96,-5.724,4.843],[20.98,8.218,6.981],
    [21.149,7.614,6.933],[-24.413,.777,3.817],[-21.001,-6.711,3.991]]){
    const y=x<0?cafeDeck(z):z<0?rearDeck(z):redDeck(z)
    s.post(x,y-.083,z,.079,h-y+.084,joint,6)
    s.post(x,h-.034,z,.114,.069,'#d9d2bf',7)
  }
  // Wall penetrations and the supports under the horizontal returns.
  for(const [x,z,h,w,d] of [[14.536,-1.625,7.629,.419,1.163],[20.276,-1.625,7.629,.459,1.163],
    [18.202,9.23,7.872,.491,1.239],[-22.646,-6.34,4.779,.484,.91],[-21.791,.796,4.761,.504,.348]]){
    const y=x<0?cafeDeck(z):redDeck(z)
    s.box(x,(h+y)/2,z,w,h-y+.156,d,'#aaa89c',ALUMINUM)
  }
  for(const [x,z,h] of [[9.17,1.368,6.744],[14.706,1.363,6.739],[8.797,4.254,7.115],[8.781,7.179,7.112],
    [11.533,7.794,7.125],[-19.927,-5.37,4.02],[-17.993,-5.37,4.023]]){
    const y=x<0?cafeDeck(z):redDeck(z)
    s.box(x,(h+y)/2-.117,z,.092,h-y-.166,.101,'#776f69',ALUMINUM)
  }
}
