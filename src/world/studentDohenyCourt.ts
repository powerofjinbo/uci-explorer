import type {Section} from './construction'
import {EXPOSED,MULCH,SANDED,TERRACE_PAVING,type XYZ} from './mesh'
import {ink,bronze,graphite} from './studentDetails'
import {pathY} from './studentPereiraSite'
import {walkSplice,dohenyRows,dohenySteps,dohenyTables,dohenyPots,dohenyPotX,
  dohenyY as y,dohenyEdge,patioGrade,dohenyGround} from './studentDohenyPlan'
import {patioTable} from './studentWestTables'

const concrete='#c0bcb1',joint='#978d7c',trim='#b0a28e'

function sidewalk(t:Section){
  const p=t.at
  function side(a:XYZ,b:XYZ){
    const down=([x,h,z]:XYZ):XYZ=>[x,h-.331,z]
    t.g.quad(a,b,down(b),down(a),trim,EXPOSED)
  }
  // Match each vertex to the surveyed grade. The two returns flare
  // into the outside walk near the ivy columns and at Pereira.
  for(let i=1;i<dohenyRows.length;i++){
    const [z,x,u,h]=dohenyRows[i-1],[v,a,b,H]=dohenyRows[i]
    if(z===dohenySteps.start)continue
    const point=(q:number)=>{
      const f=walkSplice(q)
      return i===1?p(q,pathY(q,f),f):p(q,h,z)
    }
    const A=point(x),B=p(a,H,v),C=p(b,H,v),D=point(u)
    if(i===1){
      // Carry the grade breaks in the curb through to the first panel.
      const cuts=[x,-91,-85,u]
      for(let j=1;j<cuts.length;j++){
        const end=(q:number)=>p(a+(b-a)*(q-x)/(u-x),H,v)
        const l=cuts[j-1],r=cuts[j]
        t.g.quad(point(l),end(l),end(r),point(r),concrete,TERRACE_PAVING)
      }
    }else t.g.quad(A,B,C,D,concrete,TERRACE_PAVING)
    side(B,A)
    side(D,C)
    if(i===dohenyRows.length-1)side(C,B)
    if(i!==1&&z!==dohenySteps.end)t.lid(x,u,z,z+.018,h+.004,joint,EXPOSED)
  }
  const L=dohenyEdge,R=L-5.64,rise=5.64*.04
  const a=-11.59,b=-6.701,run=5.64*.905
  const A=p(L,y,a),B=p(R,y-rise,a-run),C=p(R,y-rise,b-run),D=p(L,y,b)
  t.g.quad(A,B,C,D,concrete,TERRACE_PAVING)
  side(A,B)
  side(B,C)
  side(C,D)
}

function stairs(t:Section){
  const {a,b,start,end,low,high,n}=dohenySteps
  const rise=(high-low)/n,run=(end-start)/(n-1)
  for(let j=0;j<n;j++){
    const z=start+j*run,h=low+(j+1)*rise
    const d=j===n-1?.026:run+.001
    t.block(a,b,h-rise-.428,h-(j===n-1?.003:0),z,z+d,concrete,EXPOSED)
    t.box((a+b)/2,h-.007,z+.019,b-a+.02,.021,.051,trim,EXPOSED)
    if(j<n-1)t.lid(a,b,z+.067,z+.093,h+.003,joint)
  }
  for(const [u,s] of [[a,-1],[b,1]]){
    const x=u-.114*s,r=x+.257*s
    const box=(z:number,h:number,q:number,H:number)=>{
      const a=t.at(x,h,z),b=t.at(x,H,q)
      const d=t.at(r,h,z),c=t.at(r,H,q)
      t.g.quad(a,b,c,d,trim,EXPOSED)
      for(const v of [x,r])t.g.quad(t.at(v,h-.547,z),t.at(v,H-.547,q),
        t.at(v,H,q),t.at(v,h,z),trim,EXPOSED)
    }
    box(start-.524,low+.156,start,low+.156)
    box(start,low+.156,end,high+.156)
    box(end,high+.156,end+.443,high+.156)
    for(const [z,h] of [[start,low],[end,high]]){
      const q=z+(z===start?-.398:.398)
      t.pipe([x,h+.132,z],[x,h+.967,z],.025,graphite,8)
      t.pipe([x,h+.967,z],[x,h+.967,q],.031,ink,9)
      t.pipe([x,h+.967,q],[x,h+.855,q],.031,ink,9)
      t.pipe([x,h+.855,q],[x,h+.855,z],.024,graphite,7)
      t.post(x,h+.156,z,.056,.034,ink,10)
    }
    t.pipe([x,low+.967,start],[x,high+.967,end],.031,ink,9)
    t.pipe([x,low+.587,start],[x,high+.587,end],.018,graphite)
  }
}

function tubs(t:Section){
  for(const z of dohenyPots){
    const e=t.turn(dohenyPotX,z,Math.PI*.5)
    e.box(0,y+.026,0,.812,.051,.714,'#995f4c',SANDED)
    e.box(0,y+.07,0,.697,.064,.599,bronze,SANDED)
    e.box(0,y+.287,0,.752,.44,.664,'#a56653',SANDED)
    e.curb(-.376,.376,-.332,.332,y+.488,y+.559,'#a56653','#b47b65',.039)
    e.box(0,y+.521,0,.686,.045,.594,'#5d402e',MULCH)
    for(const x of [-.263,.263])e.pipe([x,y+.531,0],[x,y+2.191,-.081],.014,graphite,6)
    for(let i=0;i<6;i++){
      const h=y+.785+i*.275
      e.pipe([-.267,h,-.027], [.267,h,-.027],.007,bronze,4)
    }
  }
}

export function dohenyCourt(t:Section){
  sidewalk(t)
  stairs(t)
  tubs(t)
  for(const [x,z,ada] of dohenyTables)
    patioTable(t.turn(x,z,z<0?Math.PI/2:-Math.PI/2),ada,patioGrade(z),dohenyGround)
}
