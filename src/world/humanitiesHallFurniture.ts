import type {Section} from './construction'
import {AGED_BRONZE,ALUMINUM} from './mesh'
import {middle,terrace} from './humanitiesHallPlan'

export const tables=[[-9.383,40.382,middle],[-6.792,35.437,middle],[-9.281,41.435,terrace]]
const bronze='#564b40',frame='#413e38',black='#353532'

function wireChair(t:Section,y:number){
  const seat=y+.438
  t.box(0,seat,0,.426,.028,.411,bronze,AGED_BRONZE)
  for(const x of [-.194,.194]){
    for(const z of [-.16,.16]){
      t.pipe([1.173*x,y,z*1.321],[x,seat,z],.014,frame,5)
    }
    t.pipe([x,seat,-.179],[x*1.15,y+.814,-.282],.017,frame,5)
    t.pipe([x,seat,.14],[x*1.047,y+.628,.14],.011,frame,5)
    t.pipe([x*1.047,y+.628,.14],[x*1.08,y+.628,-.231],.011,frame,5)
  }
  for(const x of [-.121,0,.121])t.pipe([x,seat,-.184],[x,y+.811,-.28],.009,frame,4)
  t.pipe([-.229,y+.812,-.282],[.229,y+.812,-.282],.019,black,5)
}

function roundTable(t:Section,y:number){
  const h=y+.723
  t.post(0,h,0,.438,.036,bronze,16,.439,AGED_BRONZE)
  t.post(0,h-.024,0,.42,.027,frame,12,.436,ALUMINUM)
  t.post(0,y+.093,0,.049,.627,black,7)
  for(let i=0;i<4;i++){
    const a=i*Math.PI*.5
    t.pipe([0,y+.125,0],[.335*Math.cos(a),y+.013,.335*Math.sin(a)],.019,frame,5)
  }
}

export function humanitiesFurniture(s:Section){
  for(const [x,z,y] of tables){
    roundTable(s.turn(x,z),y)
    for(const a of [.143,2.237,4.331]){
      wireChair(s.turn(x+.703*Math.sin(a),z-.703*Math.cos(a),a),y)
    }
  }
  const bench=s.turn(-2.815,34.374)
  for(const x of [-.704,.704])bench.box(x,middle+.207,0,.083,.439,.339,frame,AGED_BRONZE)
  for(let i=0;i<5;i++)bench.box(0,middle+.442,(i-2)*.087,1.747,.046,.072,bronze,AGED_BRONZE)
}
