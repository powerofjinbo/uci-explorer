import type {Section} from './construction'
import {ALUMINUM,EXPOSED,shade} from './mesh'
import {nameLine,sign,signWords,south} from './cohenTheatrePlan'
import {cohenTheatreGlyphs,cohenTheatreLetter,cohenTheatreWord,type Finish} from './cohenTheatreLetters'

const red='#a8262f',under=shade(red,.8),bronze='#453b3b'
const brushed:Finish={face:'#c9c7c1',side:'#96938d',depth:.075}
// Brackets stand between the beam and the annex parapet behind it.
export const brackets=[-40.1,-36.4,-32.7,-29]
export const lamps=Array.from({length:6},(_,i)=>-25.7+2.95*i)

export function cohenTheatreSign(s:Section,detail:boolean){
  // One inscription spans both frames. Join the channel over the studio
  // to the I-beam here, keeping all character centres on a single line.
  const {splice:a,b,v,bar,top,low,post,radius,letter}=sign,w=.3,t=.02
  s.block(a,b,top-t,top,v-w/2,v+w/2,red)
  s.block(a,b,low,low+t,v-w/2,v+w/2,red)
  s.block(a,b,low+t,top-t,v-.012,v+.012,red)
  // A square rail stands forward of the beam, on flat ribs below it.
  s.block(a,b-.1,low-.015,low+.08,bar-.045,bar+.045,red)
  s.post(post,-4,v,radius,low+4,bronze,detail?22:10,radius,ALUMINUM)
  s.post(post,-4.2,v,.3,.27,'#b9b5a9',detail?24:10,.3,EXPOSED)
  if(!detail)return
  const n=Math.round((b-a)/.75)
  for(let i=0;i<=n;i++){
    const u=Math.min(b-.12,a+.02+i*(b-a)/n)
    s.block(u-.007,u+.007,low-.075,low-.001,v-w/2,bar-.02,under)
  }
  for(const u of [post-.09,post+.09])s.box(u,(top+low)/2,v,.012,top-low-2*t,w-.03,red)
  s.box(post,low-.012,v,.4,.024,.36,bronze,ALUMINUM)
  for(const [word,centres] of signWords)for(const [i,u] of centres.entries()){
    const k=word[i]
    cohenTheatreLetter(s,k,u,cohenTheatreGlyphs[k].w*.0108*letter,top,letter,v-.0375,brushed)
  }
  // Small floodlights on the building side show as dark squares above
  // the court in both aerial photographs, at a regular 2.95 m.
  for(const u of lamps){
    s.box(u,top-.12,v-.27,.05,.05,.26,bronze,ALUMINUM)
    s.box(u,top-.06,v-.42,.2,.16,.13,bronze,ALUMINUM)
  }
  for(const u of brackets)s.box(u,low+.2,v-.24,.1,.1,.46,red)
}

export function cohenTheatreName(s:Section){
  const {y,h,words}=nameLine,wall=s.turn(0,south)
  const f:Finish={face:'#cfccc6',side:'#8f8a85',depth:.03}
  for(const [word,a,b] of words)cohenTheatreWord(wall,word,a,b,y,h,.012,f)
  cohenTheatreWord(wall,'713',-20.335,-20.035,4.005,.165,.004,{face:'#2e2526',side:'#241d1e',depth:.018})
}
