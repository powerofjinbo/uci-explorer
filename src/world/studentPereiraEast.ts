import {curb,joinRoad,through} from './studentDockGrade'
import {divisions,type GradeField} from './studentGradeField'
import type {XY} from './surveySites'

// The western apron at the Student Center is wide enough for turning.
// Its two curb lines converge under the fig trees, then flatten before
// the crossing. Values are transverse percentiles of low laser returns.
// Interpolate through the areas masked by continuous tree cover.
const xs=[
  joinRoad,-29.83,-25,-20,-15,-10,-5,0,6,10,16,22,27,31,35,42,48,52,59,63,66,70,74,78,81,85,88,
]
const levels=[
  [-5.425,-5.256,-4.993,-4.731,-4.449,-4.261,-4.013,-3.802,-3.63,-3.467,-3.271,-3.069,
    -2.924,-2.786,-2.616,-2.411,-2.231,-2.115,-1.883,-1.752,-1.654,-1.542,-1.438,-1.305,-1.208,-1.111,-.98],
  [-5.331,-5.174,-4.906,-4.659,-4.431,-4.233,-3.988,-3.762,-3.563,-3.425,-3.241,-3.041,
    -2.876,-2.733,-2.617,-2.368,-2.185,-2.071,-1.838,-1.702,-1.615,-1.523,-1.396,-1.287,-1.195,-1.063,-.931],
  [-5.286,-5.139,-4.897,-4.643,-4.4,-4.182,-3.99,-3.785,-3.577,-3.44,-3.239,-3.044,
    -2.879,-2.734,-2.601,-2.367,-2.18,-2.062,-1.837,-1.698,-1.61,-1.51,-1.389,-1.266,-1.173,-1.034,-.908],
  [-5.322,-5.184,-4.951,-4.696,-4.481,-4.235,-4.001,-3.829,-3.597,-3.455,-3.251,-3.083,
    -2.916,-2.768,-2.629,-2.407,-2.222,-2.094,-1.861,-1.721,-1.637,-1.541,-1.409,-1.293,-1.21,-1.088,-.95],
  [-5.376,-5.256,-4.988,-4.709,-4.507,-4.292,-4.066,-3.87,-3.641,-3.461,-3.26,-3.102,
    -2.936,-2.789,-2.649,-2.432,-2.24,-2.118,-1.882,-1.732,-1.65,-1.553,-1.432,-1.303,-1.227,-1.123,-.975],
]
const profiles:XY[][]=levels.map(v=>xs.map((x,i)=>[x,v[i]]))
const outer:XY[]=[
  [joinRoad,-65.938],[-29.83,-64.595],[-25,-63.188],[-20,-61.72],[-15,-60.134],
  [-10,-58.938],[-5,-57.646],[0,-56.514],[6,-55.241],[10,-54.658],[16,-54.345],
  [26,-53.469],[35,-52.861],[42,-52.342],[52,-51.837],[65,-51.443],[76,-51.25],[89,-51.16],
]
export const eastEnd=89.214
export const closer=(x:number)=>x<=52?curb(x):Math.min(-43.86,curb(52)+.048375*(x-52))
export const further=(x:number)=>through(outer,x)
const ratio=[0,.31,.535,.775,1]
export const roadLine=(x:number,r:number)=>further(x)+(closer(x)-further(x))*r
export function pereiraY(x:number,z:number){
  const r=(z-further(x))/(closer(x)-further(x))
  const i=r<.31?0:r<.535?1:r<.775?2:3
  const a=through(profiles[i],x),b=through(profiles[i+1],x)
  return a+(b-a)*Math.min(1,Math.max(0,(r-ratio[i])/(ratio[i+1]-ratio[i])))
    +.033*Math.max(0,x-88)
}
export function pereiraPaving(g:GradeField){
  const cuts=divisions(joinRoad,eastEnd,2.077,[...xs,...outer.map(p=>p[0]),-19.625,60,65.19])
  for(let i=0;i<4;i++){
    g.run(cuts,x=>roadLine(x,ratio[i]),x=>roadLine(x,ratio[i+1]),pereiraY,'stall',false,.273)
  }
  // Leave the opposite curb open for the pedestrian crossing.
  const zs=cuts.filter(x=>x<86.634)
  g.run([...zs,86.634],x=>further(x)-.184,further,(x,z)=>pereiraY(x,z)+.134,'curb',false,.386)
}
export function belowPereira(x:number,z:number,raw:number){
  if(x<joinRoad-1.28||x>eastEnd+1.278||z>closer(x)+.974||z<further(x)-1.318)return raw
  return Math.min(raw,pereiraY(x,z)-.135)
}
