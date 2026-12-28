import { clamp, type Tree } from './campus'

// Rendering groups in scripts/forest.py. A group describes architecture
// and foliage. It does not assert a positive botanical identification.
export enum Habit {
 LiveOak, Box, Gum, Pepper, Jacaranda, Gold, AfghanPine, Palm, StonePine,
 CanaryPine, Fig, Carob, Sycamore, Redbud, TorreyPine, Column, Araucaria, Ironbark, Fringe, PinkTrumpet, GoldenTrumpet, Coral, CrapeMyrtle, PygmyDate, FineLeaf,
}

type Form={
  trunk:string
  bark:0|1|2|3|4
  base:number
  radius:number
  leaf:number
  twig:number
  distant:number
  hue:string
}
function form(trunk:string,bark:Form['bark'],base:number,radius:number,leaf:number,twig:number,distant:number,hue:string):Form{
  return {trunk,bark,base,radius,leaf,twig,distant,hue}
}
export const species=[
 form('#887763',0,.31,.019,0,16,8,'#ebf0d4'),
 form('#80766a',0,.296,.021,1,18,9,'#e1eed6'),
 form('#d3c7b6',1,.409,.019,2,19,10,'#e7eae4'),
 form('#8c8067',0,.247,.018,2,19,11,'#efefce'),
 form('#998570',0,.368,.017,4,20,12,'#fffbf4'),
 form('#918372',0,.339,.017,5,20,13,'#fcf2dc'),
 form('#8b715a',2,.248,.021,6,22,14,'#d3dfb9'),
 form('#9b8d75',3,.772,.031,7,7,15,'#efead2'),
 form('#946f56',2,.526,.0155,6,23,35,'#e0ebd0'),
 form('#a0856a',2,.389,.0265,6,23,14,'#cbdcbb'),
 form('#c9beab',4,.242,.024,1,16,9,'#c8dac0'),
 form('#88725d',0,.293,.0195,1,21,9,'#ecedd6'),
 form('#baae97',1,.34,.022,0,17,8,'#f6f1c6'),
 form('#a28c76',0,.328,.017,4,17,12,'#fdf7ed'),
 form('#957660',2,.409,.018,6,23,32,'#d8e5c9'),
 form('#89715b',2,.16,.032,6,22,14,'#cbdcc5'),
 form('#927961',2,.291,.033,6,22,14,'#c5d2b4'),
 form('#76614b',0,.315,.024,3,19,11,'#cfddca'),
 form('#9e8c7a',0,.304,.018,0,16,8,'#edf4d6'),
 form('#8b715c',0,.334,.018,4,17,12,'#f9eeef'),
 form('#876d5a',0,.326,.018,5,17,13,'#fffdf1'),
 form('#7b6757',0,.298,.023,4,17,12,'#ffede1'),
 form('#bc9976',1,.385,.021,4,17,12,'#ecead1'),
 form('#675241',3,.324,.021,7,7,15,'#d8e4c7'),
 form('#948171',0,.417,.012,2,19,10,'#e4eee6'),
]
export const profiles=species.length

export function treeForm(t:Tree) {
  const form=t[7]
  if(form!=null)return form
  switch(t[3]){
    case 'pine':return Habit.AfghanPine
    case 'palm':return Habit.Palm
    case 'gum':return Habit.Gum
    case 'bloom':return Habit.Jacaranda
    default:return Habit.Box
  }
}

// A profile fits into three 32-bit words. Preserve the registration to
// the original major axis if the template is turned through 180 degrees.
export function unpack(t:Tree,reverse:boolean,out:Float32Array,offset=0) {
  const f=species[treeForm(t)], [,,h,,w=h,d=w,,,dbh,p,a,b]=t
  const sign=reverse?-1:1
  out[offset]=p==null?0:sign*((p&255)-128)/512
  out[offset+1]=p==null?0:sign*(((p>>>8)&255)-128)/512
  out[offset+2]=p==null?0:((p>>>16)&255)/255-f.base
  out[offset+3]=dbh==null?1:clamp(dbh/(200*Math.sqrt(w*d)*f.radius),.351,2.15)
  for(let i=0;i<8;i++){
    const q=(i<4)!==reverse?a:b
    out[offset+4+i]=q==null?1:(((q>>>(8*(i%4)))&255)+256)/384
  }
}

export function forestTint(t:Tree){
  const code=t[9]==null?136:t[9]>>>24
  const warm=(code%16-8)/8
  const value=(code>>4)-8
  const light=clamp(1.062+value*.053,.748,1.397)
  return [light*(1+warm*.108),light,light*(1-warm*.179)]
}
