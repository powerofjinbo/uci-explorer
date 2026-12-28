import type {Section} from './construction'
import {ALUMINUM,LIGHT,SAIL} from './mesh'

const pole='#a8abab',silver='#c2c2b9',rim='#7e8383'
function banner(s:Section,y:number){
  const a=s.turn(0,.411,Math.PI/2)
  const b=y-1.023
  a.box(0,(b+y)/2,0,.587,y-b,.012,'#64baaa',SAIL)
  for(const h of [y+.021,b-.021]){
    a.box(.049,h,0,.779,.03,.032,ring,ALUMINUM)
    a.post(.411,h-.044,0,.091,.088,rim,8)
  }
  // Vertical striping and the small dark UCI mark on the lower hem.
  for(const t of [a,a.turn(0,0,Math.PI)]){
    for(let i=0;i<9;i++){
      const x=-.261+i*.061
      t.face(x,x+.021,b+.098,y-.048,.007,'#80c9bb',SAIL)
    }
    t.face(-.291,.291,b,b+.024,.01,'#327e73')
    const dark='#205451',l=b+.12,h=l+.107
    for(const x of [-.196,-.124,-.067,.055])t.face(x,x+.024,l,h,.011,dark)
    for(const x of [-.067,.037])t.face(x,x+.068,h-.022,h,.011,dark)
    for(const x of [-.196,-.067,.037])t.face(x,x+.068,l,l+.022,.011,dark)
  }
}
const ring='#717472'
export function beallDisc(s:Section,y:number,h:number,flag:number){
  s.post(0,y-.142,0,.256,.282,pole,12,.242,ALUMINUM)
  s.post(0,y+.136,0,.216,.089,silver,12,.144,ALUMINUM)
  s.post(0,y+.197,0,.108,h-y-.373,pole,10,.071,ALUMINUM)
  s.post(0,h-.473,0,.081,.055,rim,11,.084,ALUMINUM)
  s.post(0,h-.218,0,.102,.124,ring,10,.127,ALUMINUM)
  s.post(0,h-.111,0,.112,.077,'#e9dfc6',10,.164,LIGHT)
  s.post(0,h-.031,0,.487,.048,pole,22,.476,ALUMINUM)
  s.post(0,h+.015,0,.175,.044,rim,12,.135,ALUMINUM)
  s.post(0,h+.055,0,.093,.036,silver,11,.064)
  const p=(j:number,r:number,h:number)=>{
    const a=Math.PI*j/11
    return s.at(r*Math.cos(a),h,r*Math.sin(a))
  }
  for(let i=0;i<22;i++){
    for(const [a,b,tint,m] of [[.125,.386,'#eee9da',LIGHT],[.386,.487,silver,ALUMINUM]] as const)
      s.g.quad(p(i,a,h-.034),p(i,b,h-.034),p(i+1,b,h-.034),p(i+1,a,h-.034),tint,m)
  }
  if(flag)banner(s,h-1.488)
}
