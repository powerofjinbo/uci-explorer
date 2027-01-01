import type {Section} from './construction'
import {ALUMINUM, LOUVER, SANDED} from './mesh'
import {annex,ballroom,bronze,clubFloor,eastHip,ivory,nameWall,service,sill,trim} from './universityClubPlan'

function door(t:Section,detail:boolean){
  const y=clubFloor,w=1.055,h=y+2.216
  t.face(-w,w,y,h,.013,'#aaa695',ALUMINUM)
  for(const u of [-w,0,w])t.box(u,(y+h)/2,.041,.074,h-y,.084,bronze,ALUMINUM)
  t.box(0,h,.041,w*2+.079,.076,.089,sill,ALUMINUM)
  if(detail)for(const k of [-1,1]){
    t.box(k*.147,y+.92,.076,.034,.249,.043,sill,ALUMINUM)
    t.face(k*.496-.292,k*.496+.292,y+.236,y+.594,.022,'#8f897c',LOUVER)
  }
}

// The east extension is screened from the entrance walk. No generic ribbon
// windows are continued around the equipment rooms or the loading bay.
export function clubService(s:Section,detail:boolean){
  const a=service,m=annex,h=eastHip.soffit
  s.block(ballroom.right,a.east,10.39,17.187,a.back,a.step,ivory,SANDED)
  s.block(ballroom.right,a.east,16.991,17.36,a.back,a.back+.254,ivory,SANDED)
  s.block(a.east-.252,a.east,17.176,17.353,a.back+.254,a.step,ivory,SANDED)
  s.block(m.left,m.right,12.316,h+.025,a.step,m.front,ivory,SANDED)
  s.block(m.right,a.end,12.443,17.121,a.step,a.front,ivory,SANDED)
  s.block(a.end-.246,a.end,17.099,17.261,a.step,a.front,trim,SANDED)
  s.block(m.right,a.end-.246,17.111,17.311,a.front-.223,a.front,trim,SANDED)
  s.block(a.east,a.end-.246,17.11,17.258,a.step,a.step+.166,trim,SANDED)
  s.block(-9.725,ballroom.right,16.941,17.142,-1.247,nameWall.face-.218,ivory,SANDED)
  s.block(-9.727,-7.478,16.949,17.189,-4.179,-1.246,ivory,SANDED)
  s.block(-9.736,-9.554,16.974,17.301,-5.184,-1.242,ivory,SANDED)
  // The rectangular membrane overhangs the narrower walls. Turn its
  // edge down to meet the garden lintel and the loading bay coping.
  s.block(-9.78,-8.714,17.014,17.271,-5.287,-4.129,ivory,SANDED)
  s.block(a.end-.034,28.9,17.038,17.207,a.step,17.68,ivory,SANDED)
  s.block(20.617,a.end-.034,17.062,17.274,a.front-.01,17.68,ivory,SANDED)
  door(s.turn(a.end,9.571,-Math.PI/2),detail)
  if(!detail)return
  for(const u of [11.83,19.67])s.turn(u,a.back,Math.PI).face(-.714,.714,15.725,16.519,.013,'#b6af9e',LOUVER)
  for(const u of [13.376,24.109])s.box(u,14.59,a.back-.06,.117,5.296,.13,sill,ALUMINUM)
  for(const z of [4.388,16.974])s.box(a.end+.057,15.336,z,.107,3.694,.117,sill,ALUMINUM)
}
