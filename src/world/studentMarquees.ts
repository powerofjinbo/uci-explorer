import type {Section} from './construction'
import {ALUMINUM,BUFF_BLOCK,GLASS,GLAZED_TILE,LIGHT,SANDED} from './mesh'
import {channelLetters} from './studentLetters'
import {bronze,ink,graphite,straw} from './studentDetails'
import {conferenceFloor as floor} from './studentMainPlan'

const steel='#223045',rim='#364052',red='#593931'
export const marquees=[
  {name:'STUDENT CENTER',x:-42.902,z:-41.334,span:10.791,high:-.773,deep:3.166,
    letters:8.047,capitals:.651,left:-4.268,right:4.338,bays:7},
  {name:'CONFERENCE CENTER',x:-64.186,z:-40.213,span:11.612,high:-1.534,deep:3.644,
    letters:10.632,capitals:.711,left:-4.958,right:5.188,bays:8},
] as const

function pier(t:Section,x:number,v:number,base:number,y:number,detail:boolean){
  const w=.752,d=.779
  const f=t.turn(x,v)
  f.box(0,(base+y)*.5,0,w,y-base,d,straw,BUFF_BLOCK)
  for(const q of [floor+.736,floor+1.881]){
    f.box(0,q,0,w+.014,.1,d+.014,red,GLAZED_TILE)
  }
  f.block(-.38,.38,base,floor+.683,-.397,.397,'#b49d8f',BUFF_BLOCK)
  f.box(0,y-.013,0,w+.016,.041,d+.016,'#cec2a4',SANDED)
  f.box(0,y+.171,0,.203,.343,.228,steel,ALUMINUM)
  if(!detail)return
  f.box(0,y+.012,0,.322,.044,.327,ink,ALUMINUM)
  for(const u of [-.122,.122])for(const v of [-.126,.126])f.post(u,y+.027,v,.023,.051,bronze,6)
}

export function girder(s:Section,w:number,y:number,h:number,depth:number,detail:boolean){
  s.box(0,y,0,w,h-.042,detail?.068:depth,steel,ALUMINUM)
  for(const sign of [-1,1])s.box(0,y+sign*(h-.042)/2,0,w+.063,.043,depth,rim,ALUMINUM)
  if(detail)for(const side of [-1,1])
    s.box(side*(w*.5-.177),y,0,.027,h-.067,depth-.047,ink,ALUMINUM)
}

export function studentMarquees(t:Section,detail:boolean){
  for(const [index,m] of marquees.entries()){
    const {x,z,span,deep,high,left,right,bays}=m
    const rear=-deep+.62
    const frame=t.turn(x,z,Math.PI)
    for(const d of [0,rear]){
      const below=index===1&&d===0?-7.197:floor-.147
      for(const a of [left,right]){
        pier(frame,a,d,below,high-.993,detail)
      }
      if(!index)pier(frame,1.967,d,below,high-.993,detail)
      girder(frame.turn(0,d),span,high-.42,.379,.228,detail)
      if(!detail)continue
      for(const a of [left,right]){
        frame.box(a,high-.548,d,.263,.297,.061,steel,ALUMINUM)
        for(const y of [high-.498,high-.588])for(const u of [a-.086,a+.086])
          frame.pipe([u,y,d+.036],[u,y,d+.093],.018,graphite,6)
      }
    }
    for(const u of index?[left,right]:[left,1.967,right]){
      girder(frame.turn(u,rear/2,Math.PI/2),deep+.224,high-.465,.295,.212,detail)
    }
    const end=span*.5-.617
    const step=end*2/bays
    for(let j=0;j<=bays;j++){
      const u=-end+j*step
      girder(frame.turn(u,rear/2,Math.PI/2),deep+.531,high-.135,.212,.134,detail)
      if(j===bays)continue
      const a=u+.067,b=u+step-.067
      frame.lid(a,b,rear-.194,.303,high-.051,'#5a6d71',GLASS)
      if(detail){
        const p=frame.at
        frame.g.quad(p(a,high-.074,.303),p(a,high-.074,rear-.194),p(b,high-.074,rear-.194),
          p(b,high-.074,.303),'#425c6d',GLASS)
        frame.box(u+step/2,high-.065,.31,step-.108,.043,.041,'#80999d',ALUMINUM)
      }
    }
    frame.box(0,high+.034,.029,m.letters+.352,.098,.142,ink,ALUMINUM)
    if(!detail)continue
    channelLetters(frame,m.name,m.letters,high+.075,m.capitals,-.018,'#ffdb85','#b5803d')
    for(const q of [-1,1]){
      frame.box(q*2.981,high-.177,rear/2,.182,.192,.354,ink,ALUMINUM)
      frame.box(q*2.981,high-.299,rear/2,.139,.054,.302,'#eac893',LIGHT)
    }
  }
}
