import {ALUMINUM,GLASS,LIGHT,LOUVER,MEMBRANE,SANDED,type Batch} from './mesh'
import {Section} from './construction'
import type {Inscriptions} from './craft'
import {bioCafeGrid} from './surveySites'
import {servingBar,wallBase} from './bioCafeCounter'
import {pavementSign,roundel,titleSign} from './bioCafeSign'
import {barRoof,cabinet,capY,copper,countertop,jamb,louverTop,metal,render,shade,steel,toe,tower,towerTop} from './bioCafePlan'

// Local +X is right as seen from Bio Sci III, and +Z points toward the
// curved bench. The back parapet steps down behind the serving counter.
function westEnd(s:Section,text:Inscriptions|undefined,detail:boolean){
  const e=s.turn(7.37,-.594,-Math.PI/2)
  e.block(0,3.836,9.562,10.475,-.28,0,render,SANDED)
  e.block(0,.476,toe,9.562,-.229,0,render,SANDED)
  e.block(2.942,3.836,toe,9.562,-.24,0,render,SANDED)
  e.block(0,3.836,10.475,10.55,-.32,.035,copper,ALUMINUM)
  wallBase(e,0,.476,8.179,detail)
  wallBase(e,2.942,3.836,8.179,detail)
  const brown='#4b4137'
  for(const [u,v,c] of [[.476,1.34,.076],[1.556,2.942,-.077]]){
    e.block(u,v,toe,9.562,-.124,-.022,brown,ALUMINUM)
    for(const x of [u,v])e.box(x,8.4,.009,.057,2.42,.085,cabinet,ALUMINUM)
    e.box((u+v)*.5,9.536,.009,v-u,.07,.083,cabinet,ALUMINUM)
    if(!detail)continue
    const x=c>0?v-.153:u+.138
    for(const y of [8.229,8.325]){
      e.pipe([x,y,-.05],[x,y,.049],.041,steel,10)
      e.pipe([x,y,.049],[x-c,y,.049],.014,steel)
    }
    for(const y of [7.45,8.45,9.18])e.box(c>0?u:v,y,.04,.026,.108,.034,metal,ALUMINUM)
    if(c>0)e.face(u+.048,v-.05,9.231,9.513,.013,'#332825',LOUVER,7)
  }
  e.block(1.34,1.556,toe,9.562,-.21,.003,render,SANDED)
  text?.put(e.at(.39,10.176,.013),e.grid.angle,'518',.394,.218,'#332921')
  roundel(e.turn(3.098),9.932,.474,detail)
  s.block(5.92,7.37,6.74,10.512,-4.43,-3.447,render,SANDED)
  s.block(4.14,7.37,10.217,10.525,-3.619,-.594,render,SANDED)
  s.block(4.114,7.409,10.474,10.553,-4.469,-.56,copper,ALUMINUM)
  s.block(4.218,7.212,10.515,10.572,-4.31,-.718,'#c4bdb4',MEMBRANE)
  s.block(4.277,5.888,10.569,10.608,-3.14,-1.836,'#c4c3b8',MEMBRANE)
  if(detail){
    s.block(5.612,6.94,10.582,10.806,-2.486,-1.86,'#9f9c93',LOUVER)
    s.block(5.585,6.98,10.806,10.843,-2.51,-1.832,'#c4bfb6',ALUMINUM)
  }
}

// The dark strip behind the fins in both orthophotos sits higher than
// the two pale covers. Keep that return hollow over the service well.
function mechanicalWell(s:Section,detail:boolean){
  const edge='#534943',lip='#958d7e',sheet='#d6d2c3',rail='#716c62'
  s.block(-8.08,-3.47,10.691,10.774,-5.489,-.724,'#888580',MEMBRANE)
  const a=-7.434,b=-4.816,z0=-4.539,z1=-1.712
  for(const [x,r,v,z] of [
    [-8.04,-3.51,-5.43,z0],[-8.04,-3.51,z1,-.761],
    [-8.04,a,z0,z1],[b,-3.51,z0,z1],
  ])s.block(x,r,12.601,12.66,v,z,edge,MEMBRANE)
  for(const x of [a,b])s.box(x,12.626,-3.125,.039,.132,2.824,rail,ALUMINUM)
  for(const z of [z0,z1])s.box(-6.125,12.626,z,2.654,.132,.039,rail,ALUMINUM)

  for(const x of [-7.193,-6.48,-6.073,-5.138])
    s.box(x,10.865,-3.077,.113,.182,2.638,rail,ALUMINUM)
  s.block(-6.244,-4.971,10.954,12.21,-4.379,-1.81,lip,LOUVER)
  s.block(-6.267,-4.948,12.21,12.277,-4.402,-1.787,sheet,ALUMINUM)
  s.block(-7.347,-6.341,10.954,12.134,-4.143,-1.923,steel,LOUVER)
  s.block(-7.37,-6.318,12.134,12.2,-4.166,-1.9,'#bcbbae',ALUMINUM)
  const x=-6.844,z=-3.013
  s.post(x,12.199,z,.439,.032,rail,24)
  s.post(x,12.231,z,.402,.005,'#343734',24)
  s.post(x,12.236,z,.102,.052,steel,12)
  if(!detail)return
  for(let j=0;j<6;j++)
    s.turn(x,z,j*Math.PI/6).box(0,12.266,0,.829,.017,.018,steel,ALUMINUM)
  for(const v of [-3.76,-2.236]){
    s.box(x,12.22,v,.806,.04,.475,sheet,ALUMINUM)
    s.box(-5.609,12.28,v,1.301,.011,.017,'#a29f93',ALUMINUM)
  }
  for(const v of [-2.73,-2.911]){
    s.pipe([-5.002,11.572,v],[-4.576,11.572,v],.036,lip,8)
    s.pipe([-4.576,11.572,v],[-4.576,10.762,v],.036,lip,8)
  }
}

function eastTower(s:Section,text:Inscriptions|undefined,detail:boolean){
  const x=-8.16,r=-3.39,v=-5.564,b=-.63,h=8.866
  // Basement stone courses, dark render and a narrow continuous reveal.
  const faces=[s.turn(x,b),s.turn(x,v,Math.PI/2),s.turn(r,b,-Math.PI/2),s.turn(r,v,Math.PI)]
  for(let i=0;i<faces.length;i++){
    const e=faces[i],w=i===0||i===3?r-x:b-v
    wallBase(e,0,w,h,detail)
    e.block(0,w,h,towerTop,-.18,0,tower,SANDED)
    e.box(w*.5,h+.035,.021,w,.072,.104,'#c6ae92',SANDED)
    e.box(w*.5,towerTop-.042,.005,w,.085,.109,'#513f35',ALUMINUM)
    if(i<2){
      const center=i===0?.888:w-.92
      roundel(e.turn(center),9.921,.52,detail)
      if(i===1)text?.put(e.at(w-.486,10.845,.014),e.grid.angle,'518',.271,.18,'#282321')
    }
    // Open steel strips let the actual plant show through at oblique angles.
    const railHeight=louverTop-towerTop
    for(let j=0;j<=3;j++)e.box(.064+(w-.128)*j/3,towerTop+railHeight/2,-.134,.073,railHeight,.094,jamb,ALUMINUM)
    for(let j=0;j<9;j++)e.box(w*.5,towerTop+.122+railHeight*.113*j,-.053,w,.109,.064,'#49362e',ALUMINUM)
  }
  s.block(x+.06,r-.06,7.179,7.3,v+.075,b-.122,jamb)
  mechanicalWell(s,detail)
  if(!detail)return
  const e=s.turn(x,b)
  e.box(3.412,8.304,.056,1.039,.626,.069,jamb)
  e.face(2.929,3.892,8.024,8.586,.104,'#202e32',GLASS)
  e.box(3.401,8.111,.112,.734,.126,.02,'#47513d')
}

function shelter(s:Section,detail:boolean){
  const l=-6.91,r=7.547
  // The face remains thin. A recessed warm soffit, folded return and
  // corner fasteners give the canopy its depth in the low approach.
  s.block(l,r,shade-.178,shade,-.684,1.505,'#4a4039',ALUMINUM)
  s.block(l-.012,r+.012,shade-.21,shade+.008,1.442,1.544,'#493d36',ALUMINUM)
  s.block(l+.085,r-.085,shade,shade+.009,-.612,1.44,'#696159',MEMBRANE)
  s.block(l+.07,r-.07,shade-.195,shade-.175,-.671,1.433,'#927152',SANDED)
  for(const x of [l+.016,r-.016])s.box(x,shade-.095,.42,.081,.221,2.223,cabinet,ALUMINUM)
  if(!detail)return
  for(let i=1;i<12;i++)s.box(l+(r-l)*i/12,shade-.103,1.545,.011,.212,.005,cabinet)
  for(const x of [-5.73,-3.61,-2.13,1.57,4.914,6.724]){
    s.post(x,shade-.207,.96,.087,.016,jamb,12)
    s.post(x,shade-.212,.96,.061,.01,'#ffdc9f',12,.062,LIGHT)
  }
  for(const [x,v,h] of [[-5.98,-.63,10.746],[-2.96,0,10.638],[-1.217,0,10.64],[5.629,-.594,10.271],[6.983,-.594,10.271]]){
    s.box(x,h,v+.03,.105,.135,.057,jamb,ALUMINUM)
    s.pipe([x,h,v+.051],[x,shade+.017,1.277],.011,steel,7)
    s.box(x,shade+.016,1.277,.066,.041,.11,metal,ALUMINUM)
  }
}

export function bioCafe(g:Batch,text?:Inscriptions,film?:Batch){
  const s=new Section(g,bioCafeGrid).turn(0,-1.55,Math.PI)
  const f=film&&new Section(film,s.grid),detail=!!(film||text)
  servingBar(s,f,text)
  s.block(-3.39,5.925,toe,barRoof,-3.604,-3.343,render,SANDED)
  s.block(-3.39,-3.15,toe,barRoof,-3.588,-.151,render,SANDED)
  s.block(-3.39,4.14,10.258,barRoof,-3.581,-.01,countertop,MEMBRANE)
  s.block(-3.39,4.14,barRoof-.02,capY,-.223,0,render,SANDED)
  s.block(-3.39,4.14,10.431,10.574,-3.604,-3.477,render,SANDED)
  for(const x of [-3.29,4.049])s.box(x,10.592,-1.665,.192,.654,3.425,render,SANDED)
  s.block(-3.462,4.213,capY-.08,capY,-.25,.041,copper,ALUMINUM)
  s.block(-3.41,4.156,10.566,10.604,-3.618,-3.479,copper,ALUMINUM)
  for(const x of [-3.29,4.049])s.box(x,capY-.037,-1.791,.24,.077,3.598,copper,ALUMINUM)
  s.block(-3.15,4.6,7.008,7.263,-3.602,-.127,'#a99981')
  westEnd(s,text,detail)
  eastTower(s,text,detail)
  shelter(s,detail)
  titleSign(s,detail)
  if(detail){
    pavementSign(s.turn(.32,2.073,.217),text)
    for(const x of [-.401,1.901]){
      s.post(x,7.275,1.711,.134,.036,jamb,14,.104,ALUMINUM)
      s.post(x,7.31,1.711,.029,.871,jamb,10,.027,ALUMINUM)
      s.post(x,8.142,1.711,.043,.093,cabinet,12,.044,ALUMINUM)
    }
  }
}
