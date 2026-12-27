import {ShapeUtils,Vector2} from 'three'
import type {Section} from './construction'
import {BRONZE} from './mesh'
import {channelLetters} from './studentLetters'
import type {XY} from './surveySites'

// The larger line is raised bronze with bracketed serifs. Complete the
// three letters absent from the campus set, preserving their differing widths.
const forms:Record<string,XY[]>={
  K:[[0,0],[38,0],[38,4],[27,7],[27,47],[64,7],[57,4],[57,0],[96,0],[96,4],[87,8],[42,57],
    [83,93],[93,96],[93,100],[58,100],[58,96],[69,93],[27,55],[27,93],[38,96],[38,100],
    [0,100],[0,96],[10,93],[10,7],[0,4]],
  Z:[[0,0],[82,0],[84,24],[80,24],[71,7],[23,7],[83,96],[83,100],[5,100],
    [3,78],[7,78],[15,93],[60,93],[0,4]],
  Y:[[27,0],[68,0],[68,4],[56,7],[56,43],[87,93],[96,96],[96,100],[65,100],[65,96],
    [75,93],[51,51],[27,93],[37,96],[37,100],[0,100],[0,96],[8,93],[39,42],[39,7],[27,4]],
}
const face='#4d392e',edge='#674b39',back='#352a22'
export function heritageLetters(t:Section){
  const letters:[string,number][]=[
    ['HER',.616],['K',.203],['LOT',.581],['Z',.182],[' ',.042],['RESEARCH',1.696],
    [' ',.042],['FACILIT',1.216],['Y',.208],
  ]
  const height=.207,y=6.138,gap=.038
  let start=-.5*(letters.reduce((sum,[,w])=>sum+w,0)+gap*(letters.length-1))
  for(const [run,w] of letters){
    if(run.length>1)channelLetters(t.turn(start+w/2),run,w,y,height,.006,face,edge,back,.036,0,false,20)
    else if(run!==' '){
      const shape=forms[run],width=Math.max(...shape.map(([x])=>x))
      const fit=([x,h]:XY,d:number)=>t.at(start+w*x/width,y+h*height/100,d)
      const a=shape.map(p=>fit(p,.042)),b=shape.map(p=>fit(p,.006))
      for(const [i,j,k] of ShapeUtils.triangulateShape(shape.map(p=>new Vector2(...p)),[])){
        t.g.tri(a[i],a[j],a[k],face,BRONZE)
      }
      for(let i=0;i<a.length;i++){
        const j=(i+1)%a.length
        t.g.quad(b[i],b[j],a[j],a[i],edge,BRONZE)
      }
    }
    start+=w+gap
  }
}
