import type {Section} from './construction'
import {ALUMINUM,PERFORATED_STEEL,SAIL,shade} from './mesh'
import {courtY} from './servicesPaths'

const graphite='#393735',frame='#454340',edge='#625f56'
export const settings=[
  [-5.981,-2.785,-.151,true],[-8.153,-1.419,.117,true],
  [-5.792,.053,-.348,false],[-1.215,-.613,.321,false],
] as const

// Straight pole through a low round table. The lower gore overlaps the
// little storm vent, with a turned-under hem and eight supporting ribs.
function parasol(t:Section,y:number){
  const high=y+2.633
  const c='#c44e3d'
  const pt=(a:number,d:number,h:number)=>t.at(d*Math.cos(a),high+h,d*Math.sin(a))
  t.post(0,y+.038,0,.021,2.604,'#544333',9,.022,ALUMINUM)
  t.post(0,high-.647,0,.04,.112,graphite,8,.038,ALUMINUM)
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4,b=a+Math.PI/4
    const cloth=shade(c,[1,.965,.942,.99][i%4])
    const p=pt(a,.145,-.085),q=pt(b,.145,-.085)
    const u=pt(a,1.171,-.446),v=pt(b,1.171,-.446)
    const r=pt(a,1.171,-.484),s=pt(b,1.171,-.484)
    const l=pt(a,.215,-.058),m=pt(b,.215,-.058)
    t.g.tri(t.at(0,high+.013,0),m,l,cloth,SAIL)
    t.g.tri(t.at(0,high+.004,0),pt(a,.215,-.069),pt(b,.215,-.069),shade(cloth,.76),SAIL)
    t.g.quad(p,q,v,u,cloth,SAIL)
    t.g.quad(pt(a,.145,-.092),pt(a,1.17,-.455),pt(b,1.17,-.455),pt(b,.145,-.092),
      shade(cloth,.843),SAIL)
    t.g.quad(r,u,v,s,shade(cloth,.861),SAIL)
    t.g.quad(s,v,u,r,shade(cloth,.71),SAIL)
    t.g.rod(t.at(0,high-.048,0),pt(a,1.158,-.459),.009,edge,5)
    t.g.rod(t.at(0,high-.607,0),pt(a,.506,-.235),.009,edge,5)
  }
  t.post(0,high+.01,0,.059,.027,frame,8,.046,ALUMINUM)
  t.post(0,high+.037,0,.035,.017,edge,8,.016,ALUMINUM)
}

// The chair backs in the patio photograph have narrow upright strips
// between the top rail and the low crosspiece. The feet follow the grade.
function chair(t:Section,y:number){
  for(const sign of [-1,1]){
    const x=.211*sign
    for(const side of [-1,1]){
      t.pipe([x*1.094,y+.006,side*.223],[x,y+.435,side*.182],.014,frame,6)
      t.box(x*1.094,y+.007,side*.223,.039,.025,.033,graphite)
    }
    t.pipe([x,y+.408,.182],[x*1.12,y+.818,.286],.016,frame,6)
    t.pipe([x,y+.313,-.19],[x,y+.313,.192],.011,edge,5)
  }
  t.box(0,y+.422,0,.449,.042,.438,graphite,ALUMINUM)
  t.lid(-.208,.208,-.201,.201,y+.445,edge,PERFORATED_STEEL)
  t.box(0,y+.561,.221,.438,.03,.034,frame,ALUMINUM)
  for(let i=-2;i<=2;i++){
    const x=.077*i
    t.pipe([x*.913,y+.561,.22],[x*1.047,y+.809,.282],.019,edge,4)
  }
  t.box(0,y+.812,.284,.502,.038,.047,edge,ALUMINUM)
}

export function careerSettings(s:Section){
  for(const [x,z,angle,cover] of settings){
    const y=courtY(x,z),t=s.turn(x,z,angle)
    t.post(0,y-.009,0,.298,.044,graphite,14,.266,ALUMINUM)
    t.post(0,y+.028,0,.052,.664,frame,8,.048,ALUMINUM)
    t.post(0,y+.648,0,.072,.073,graphite,12,.231,ALUMINUM)
    t.post(0,y+.719,0,.542,.031,frame,20,.549,ALUMINUM)
    const pt=(k:number)=>t.at(.533*Math.cos(k),y+.754,.533*Math.sin(k))
    for(let i=0;i<20;i++){
      const a=i*Math.PI/10,b=(i+1)*Math.PI/10
      t.g.tri(t.at(0,y+.754,0),pt(b),pt(a),edge,PERFORATED_STEEL)
      t.g.tri(t.at(0,y+.718,0),t.at(.542*Math.cos(a),y+.718,.542*Math.sin(a)),
        t.at(.542*Math.cos(b),y+.718,.542*Math.sin(b)),graphite,ALUMINUM)
    }
    t.post(0,y+.754,0,.049,.009,graphite,9,.042,ALUMINUM)
    if(cover)parasol(t,y)
    for(let j=0;j<4;j++){
      const phi=j*Math.PI/2+.054*(j-1),r=.834+.041*((j+1)%3)
      const a=angle+phi
      chair(t.turn(-r*Math.sin(phi),r*Math.cos(phi),phi+.035*(j-1)),
        courtY(x-r*Math.sin(a),z+r*Math.cos(a)))
    }
  }
}
