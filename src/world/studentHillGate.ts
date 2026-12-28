import type {Section} from './construction'
import type {Inscriptions} from './craft'
import {ALUMINUM,BUFF_BLOCK,GLAZED_TILE,SANDED} from './mesh'
import {bronze,ink} from './studentDetails'
import {hillLanding,hillPiers} from './studentMainPlan'
import {hillWeb} from './studentHillSigns'

const steel='#202e41',edge='#343e51',web=60.155
const high=3.643,low=3.263

// The long girder bears on two round columns. Its underside sweeps
// up at each cantilevered end. Keep the flanges separate from the web.
function girder(t:Section,detail:boolean,text?:Inscriptions){
  const s=t.turn(44.374,web)
  const half=3.253,w=.141
  const plate=(x:number,a:number,y:number,b:number,top:number,end:number,d:number,color:string)=>{
    const p=s.at
    s.g.quad(p(x,y,d),p(a,b,d),p(a,end,d),p(x,top,d),color,ALUMINUM)
    s.g.quad(p(a,b,-d),p(x,y,-d),p(x,top,-d),p(a,end,-d),color,ALUMINUM)
    s.g.quad(p(x,y,-d),p(a,b,-d),p(a,b,d),p(x,y,d),color,ALUMINUM)
    s.g.quad(p(x,top,d),p(a,end,d),p(a,end,-d),p(x,top,-d),color,ALUMINUM)
  }
  for(const [x,a,y,b] of [[-half,-2.361,3.521,low],[-2.361,2.361,low,low],[2.361,half,low,3.521]]){
    plate(x,a,y,b,high-.018,high-.018,.024,steel)
    if(detail)plate(x,a,y-.013,b-.013,y+.011,b+.011,w,edge)
  }
  for(const u of [-half,half])s.box(u,3.572,0,.017,.117,.049,edge,ALUMINUM)
  s.box(0,high-.012,0,half*2+.037,.024,w*2,edge,ALUMINUM)
  if(detail&&text)hillWeb(s,text)
  for(let j=0;j<6;j++){
    const f=s.turn((j-2.5)*.9144,0,Math.PI/2)
    f.box(0,high+.103,0,2.137,detail?.18:.206,detail?.033:.116,steel,ALUMINUM)
    if(detail)for(const h of [.009,.197])f.box(0,high+h,0,2.146,.018,.137,edge,ALUMINUM)
  }
}

export function hillGate(t:Section,detail:boolean,text?:Inscriptions){
  const top=2.804,d=1.811
  for(const [a,b,x] of hillPiers){
    const u=(a+b)*.5,w=b-a
    t.box(u,(top+hillLanding-.15)/2,web,w,top-hillLanding+.15,d,'#b49b80',BUFF_BLOCK)
    for(const y of [.559,1.864])t.box(u,y,web,w+.019,.11,d+.018,'#704537',GLAZED_TILE)
    t.box(u,top-.014,web,w+.046,.056,d+.046,'#dec59e',SANDED)
    t.post(x,top,web,.15,low-top-.012,steel,detail?16:8,.15,ALUMINUM)
    for(const y of [top+.021,low-.017])t.box(x,y,web,.377,.037,.366,ink,ALUMINUM)
    if(detail)for(const i of [-1,1])for(const j of [-1,1]){
      t.post(x+i*.147,top+.037,web+j*.144,.021,.032,bronze,6)
      t.post(x+i*.153,low-.061,web+j*.111,.017,.018,bronze,6)
    }
  }
  girder(t,detail,text)
}
