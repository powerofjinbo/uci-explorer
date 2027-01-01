import type {Inscriptions} from './craft'
import type {Section} from './construction'
import {ALUMINUM, LIGHT, SANDED} from './mesh'
import {
  bistro,bronze,clubFloor,entryGlass,entryU,gardenGlass,hallHip,ivory,leftJamb,light,
  linkSoffit,memorial,nameWall,pierOffset,pierV,pierWidth,plaster,rightJamb,steel,trim,
} from './universityClubPlan'

function portalPier(t:Section,detail:boolean){
  const w=pierWidth,a=w*.5
  // The structural steel continues above the white jackets. Daylight
  // through this opening separates the entrance roof from the sign wall.
  t.box(0,17.258,0,.163,.803,.163,bronze,ALUMINUM)
  t.block(-a,a,13.495,16.921,-a,a,trim,SANDED)
  t.box(0,16.081,a+.018,.218,.321,.124,'#332d29',ALUMINUM)
  if(!detail)return
  for(const h of [14.389,16.328]){
    t.box(0,h,0,w+.009,.012,w+.009,'#a19a8b',SANDED)
  }
  for(const k of [-1,1]){
    t.box(0,16.081+k*.161,a+.044,.16,.009,.061,light,LIGHT)
    t.box(k*.089,16.081,a+.069,.023,.314,.034,steel,ALUMINUM)
  }
  t.box(0,16.937,0,.233,.038,.233,'#9f9789',ALUMINUM)
}

export function clubEntry(s:Section,text:Inscriptions|undefined,detail:boolean){
  const a=memorial.left,b=memorial.face,c=nameWall.left,d=nameWall.face
  s.block(a,leftJamb,12.74,17.358,bistro.front,b,plaster,SANDED)
  s.block(bistro.right-.409,leftJamb,12.82,17.327,gardenGlass,bistro.front,ivory,SANDED)
  s.block(rightJamb,c,12.82,17.396,d,b,plaster,SANDED)
  s.block(c,nameWall.right,12.83,17.382,d-.426,d,plaster,SANDED)
  s.block(rightJamb,rightJamb+.59,12.72,17.444,gardenGlass,d,ivory,SANDED)
  s.block(rightJamb+.59,-7.21,11.416,hallHip.soffit,gardenGlass,gardenGlass+.469,ivory,SANDED)
  // The two inner returns are higher than the garden and sign walls.
  for(const [l,r] of [[leftJamb-.688,leftJamb],[rightJamb,rightJamb+.688]]){
    s.block(l,r,17.333,linkSoffit+.022,gardenGlass,b,trim,SANDED)
  }
  for(const k of [-1,1]){
    portalPier(s.turn(entryU+k*pierOffset,pierV),detail)
    const z=entryGlass+.512
    s.box(entryU+k*2.238,17.226,z,.124,.353,.228,steel,ALUMINUM)
    if(detail){
      for(let i=0;i<4;i++)s.box(entryU+k*2.216,17.124+i*.066,z+.116,.086,.032,.015,light,LIGHT)
    }
  }
  // The memorial inscription sits on the short projecting wall. The larger
  // name is on the kitchen wall more than two metres behind it.
  const x=(a+leftJamb)/2
  text?.put(s.at(x,16.915,b+.024),s.grid.angle,'Dorothy Grannis Sullivan Memorial',3.555,.247,'#393633')
  text?.put(s.at(x,16.439,b+.028),s.grid.angle,'University Club',2.438,.399,'#35332e')
  text?.put(s.at(-5.992,16.278,d+.028),s.grid.angle,'University Club',4.851,.773,'#35332e')
  if(detail){
    // Low stainless refuse cabinet against the left sidelight.
    s.block(-14.729,-14.264,clubFloor,14.683,7.694,8.048,'#68635a',ALUMINUM)
    s.block(-14.751,-14.242,14.679,14.732,7.667,8.076,'#858074',ALUMINUM)
    s.face(-14.68,-14.31,14.489,14.632,8.057,'#292720')
  }
}
