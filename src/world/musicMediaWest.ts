import {ALUMINUM,BOND,GLASS,LOUVER,STANDING_SEAM} from './mesh'
import type {Section} from './construction'
import {bridgeFloor,westFloor,westRoom} from './musicMediaPlan'
import {cream,white,rail,coping,roofGrid,type Detail} from './musicMediaShared'

const sand='#d5b68a',metal='#344548',roof='#755249'

// Sloping catchment around the scupper near the east wall of the west room.
// Intermediate rows retain the hollow near the drain without a false ridge.
function practice(s:Section,d:Detail){
  const U=[-44.35,-43,-41,-39,-37,-35,-33,-31,-29.888]
  const V=[28.018,29,31,33,35,37,39,41,43,45,45.921]
  const rows=[
    [5.03,5,4.99,4.97,4.97,4.98,4.99],[5.01,4.97,4.95,4.93,4.92,4.92,4.93],
    [5.01,4.95,4.92,4.89,4.87,4.85,4.85],[5,4.94,4.9,4.85,4.83,4.79,4.78],
    [4.99,4.93,4.88,4.83,4.8,4.77,4.74],[4.99,4.94,4.88,4.85,4.81,4.79,4.78],
    [5,4.95,4.91,4.88,4.87,4.86,4.86],[4.99,4.97,4.94,4.93,4.92,4.93,4.93],
    [5.02,5.01,4.98,4.99,4.99,4.99,4.99],
  ]
  roofGrid(s,U,V,(x,z)=>rows[Math.max(0,Math.min(8,V.indexOf(z)-1))]
    [Math.max(0,Math.min(6,U.indexOf(x)-1))],roof,4.411)
  s.edges(westRoom,(t,_,l)=>{
    t.face(0,l,-3.565,4.427,0,sand)
    if(d.near){
      t.face(0,l,-3.692,westFloor+.263,.009,'#b09979')
      for(let j=.105;j<l;j+=1.52)t.box(j,1.943,.007,.022,5.627,.018,'#af976d')
    }
  })
  s.curb(-44.35,-29.888,28.018,45.921,4.408,5.294,cream,white,.436)
  s.block(-44.4,-29.785,5.209,5.35,27.863,27.998,white,ALUMINUM)
  const west=s.turn(-44.35,0,Math.PI/2)
  west.block(37.657,39.838,westFloor,1.473,-.016,.079,metal)
  west.ribbon(37.743,39.752,westFloor+.097,1.415,.081,2,'#444741',metal,.059)
  if(!d.near)return
  s.box(-29.716,3.975,37.066,.274,2.55,1.229,'#e0dfd5')
  s.post(-40.056,4.911,28.915,.329,.683,'#a39c92',9,.385,ALUMINUM)
  s.post(-40.056,5.583,28.915,.452,.108,coping,12)
  for(const [a,b,c,e] of [[-40.056,29.146,-43.061,29.146],[-43.061,29.146,-43.061,44.977],[-43.061,44.977,-33.331,44.977]])
    s.run(a,b,c,e,5.091,.083,.092,'#b9ac95',ALUMINUM)
}

function lift(s:Section,d:Detail){
  const x=-51.506,u=-47.301,z=57.145,v=60.851
  s.block(x,u,-8.461,8.992,z,v,sand)
  s.block(x-.122,u+.122,8.992,9.039,z-.112,v+.112,roof)
  s.curb(x-.074,u+.074,z-.098,v+.098,8.915,9.328,cream,coping,.238)
  s.post(-50.41,9.039,59.646,.432,.527,coping,12)
  s.post(-50.41,9.565,59.646,.482,.084,white,12)
  const t=s.turn(x,59.015,Math.PI/2)
  t.block(-1.006,1.006,bridgeFloor,1.717,-.014,.091,metal)
  t.block(-.868,.868,bridgeFloor+.014,1.539,.091,.112,'#807e76',ALUMINUM)
  t.box(0,.408,.115,.03,2.312,.017,metal)
  if(!d.near)return
  t.box(1.146,.357,.027,.172,.354,.063,metal)
  for(const h of [2.69,5.53,8.315])s.box((x+u)/2,h,v+.012,u-x,.027,.032,'#ab8e69')
  for(const h of [8.898,9.202]){
    s.box((x+u)/2,h,v+.426,u-x+.344,.096,.097,metal,ALUMINUM)
  }
  for(let j=0;j<6;j++){
    const a=x+.115+(u-x-.23)*j/5
    s.box(a,9.111,v+.337,.106,.231,.817,metal,ALUMINUM)
    s.pipe([a,8.427,v],[a,9.025,v+.641],.047,metal,5)
    s.box(a,8.683,v+.036,.15,.782,.084,metal)
  }
  s.face(x+.369,u-.369,8.875,9.164,v+.439,'#4b5253',LOUVER)
}

function loggia(s:Section,d:Detail){
  const red='#c68b6b',seam='#879994'
  roofGrid(s,[-47.049,-34.868],[45.577,49.93],(_,z)=>4.531-.021*(z-45.577),red,4.104)
  roofGrid(s,[-38.776,-34.868],[49.93,57.665],(x)=>4.354+.009*(x+38.776),red,4.036)
  roofGrid(s,[-43.049,-40.867,-38.776],[49.93,57.665],(x)=>4.563-.055*(x+43.049),seam,4.022,STANDING_SEAM)
  roofGrid(s,[-47.301,-40.022,-34.868],[57.665,60.255],(_,z)=>5.044-.033*(z-57.665),seam,4.504,STANDING_SEAM)
  // Exposed steel beams frame the occupied walk above the lower stair.
  s.block(-38.718,-34.868,-7.975,4.128,49.937,57.665,'#b8714b',BOND)
  for(const x of [-46.769,-43.021,-39.166,-35.221]){
    for(const z of [46.174,49.514,57.572,59.946]){
      if(x< -46&&z===49.514)continue
      const h=z<57?4.172:4.565
      s.box(x,(h-7.916)/2,z,.251,h+7.916,.259,x< -46?cream:metal)
    }
  }
  for(const z of [57.746,60.108])s.box(-41.076,4.41,z,12.44,.282,.197,metal)
  for(const x of [-42.857,-38.911])s.box(x,3.956,53.701,.21,.264,7.885,metal)
  s.box(-41.076,3.981,49.755,12.041,.253,.206,metal)
  if(!d.near)return
  for(let x=-46.961;x< -34.868;x+=.438)
    s.box(x,4.548,47.748,.033,.037,4.246,'#e4b596')
  for(let z=50.184;z<57.665;z+=.389)s.box(-36.815,4.404,z,3.894,.047,.031,'#e4b596')
  for(let z=50.023;z<57.658;z+=.796)s.pipe([-43.044,4.574,z],[-38.774,4.344,z],.039,metal)
  for(let x=-47.082;x< -34.885;x+=.797)s.pipe([x,5.058,57.652],[x,4.973,60.285],.036,metal)
  const t=s.turn(-38.718,0,Math.PI/2)
  for(const y of [-3.032,1.387]){
    t.block(52.081,54.355,y,y+2.394,-.014,.115,metal)
    t.ribbon(52.132,54.291,y+.228,y+2.329,.121,2,'#38494b',metal,.067)
    t.face(50.281,51.743,y+.817,y+2.281,.023,'#425459',GLASS)
  }
  for(const z of [50.118,52.578,55.038,57.499]){
    s.box(-44.148,4.18,z,2.594,.154,.142,rail)
    s.pipe([-45.364,4.181,z],[-42.812,3.61,z],.072,rail)
  }
}

export function musicWestWing(s:Section,d:Detail){
  practice(s,d)
  lift(s,d)
  loggia(s,d)
}
