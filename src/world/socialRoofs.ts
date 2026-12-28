import type {Section} from './construction'
import {ALUMINUM, LOUVER, MEMBRANE, PANTILES, SANDSTONE} from './mesh'
import {brick,clayRoof,cream,fog,grey,hallRoof,labRoof,plusMinus,shade,towerRoof,white,zinc} from './socialPlan'
import {hip} from './socialTowerPlan'
import {coreCrowns,roofRed,towerPlant,wellRed} from './socialTowerCrown'

// Four identical mitres form the corners. Measure the u axis between
// the two eaves, never across a trapezoid's shorter edge, so tile ridges
// stay parallel as they approach the hip.
export function clayHip(s:Section,x:number,z:number,eave:number,run:number,rise:number,detail:boolean){
  const y=eave+rise
  const span=Math.hypot(run,rise)
  for(let j=0;j<4;j++){
    const a=s.turn(0,0,j*Math.PI/2),w=j%2?z:x,v=j%2?x:z
    const {g,at}=a
    g.quad(at(w,eave,v),at(w-run,y,v-run),at(-w+run,y,v-run),at(-w,eave,v),
      j===1?'#aa6246':j===2?'#a75e45':clayRoof,PANTILES,w*2,span,.98,run)
    a.face(-w,w,eave-.186,eave,v,brick)
    a.pipe([w,eave+.026,v],[w-run,y+.031,v-run],.089,'#95543d',8)
    if(detail){
      a.box(0,eave-.126,v+.036,w*2+.038,.099,.083,'#796056',ALUMINUM)
      a.box(0,y+.019,v-run,w*2-2*run+.077,.091,.196,'#8d513f')
      // The raised covers follow the oblique seam at the same spacing
      // as the clay pans. A small overlap conceals each lower tile.
      const n=Math.ceil(span/.336)
      for(let k=1;k<n;k++){
        const u=w-k*run/n,h=eave+rise*k/n,b=v-k*run/n
        a.pipe([u+.042,h+.014,b+.042],[u-.036,h+.052,b-.036],.102,'#a05a3c',7,.099)
      }
    }
  }
}

export function towerCrown(s:Section,detail:boolean){
  // The main slab stops at the leaning parapets. It reaches between the
  // cores at both ends, and never crosses their open wells.
  s.lid(-27.41,27.41,-8.59,8.59,towerRoof,roofRed,MEMBRANE)
  for(const end of plusMinus)s.lid(end>0?27.41:-28.96,end>0?28.96:-27.41,-3.02,3.02,towerRoof,roofRed,MEMBRANE)
  coreCrowns(s)
  // Four fitted planes meet at a crest; behind it two shallow wells flank
  // the raised roof over the plant room.
  s.block(1.04-hip.u,hip.u-1.04,towerRoof-.1,hip.eave-.05,-hip.v+.06,hip.v-.06,shade)
  clayHip(s,hip.u,hip.v,hip.eave,hip.run,hip.rise,detail)
  const u=hip.u-hip.run,v=hip.v-hip.run,crest=hip.eave+hip.rise
  s.block(-u+.1,u-.1,36.432,37.385,-v+.1,v-.1,wellRed,MEMBRANE)
  s.curb(-u,u,-v,v,37.297,crest-.059,cream,'#dbd1be',.32)
  s.block(-5.72,4.5,37.33,38.39,-v+.31,v-.31,wellRed,MEMBRANE)
  towerPlant(s,detail)
}

export function labCrown(s:Section,detail:boolean){
  s.lid(-14.739,14.739,-18.182,18.182,labRoof,'#aba79c',MEMBRANE)
  s.curb(-14.94,14.94,-18.366,18.366,labRoof-.271,25.21,cream,fog,.181)
  for(const i of plusMinus)for(const j of plusMinus){
    const t=s.turn(15.282*i,15.277*j)
    const y=i===1&&j===-1?27.663:labRoof+.043
    t.lid(-3.061,3.061,-3.053,3.053,y,'#958b76',MEMBRANE)
    t.curb(-3.067,3.067,-3.06,3.06,y-.1,27.729,white,'#dddbce',.71)
    if(detail&&y<26&&i<0&&j<0){
      for(const k of plusMinus){
        t.box(k*1.013,y+.557,j,1.959,1.153,2.427,zinc,LOUVER)
        t.post(k*1.013,y+1.134,j,.704,.078,grey)
        t.box(k*1.013,y+.421,-1.267*j,1.203,.771,2.427,fog)
      }
    }
  }
  s.block(-10.261,10.261,labRoof,25.634,-14.28,14.28,'#a99988',LOUVER)
  clayHip(s,10.51,14.304,25.536,2.393,2.443,detail)
  s.block(-8.126,8.126,labRoof,26.877,-11.915,11.915,'#ab9c88',MEMBRANE)
  s.curb(-8.233,8.233,-12.063,12.063,26.751,27.914,cream,'#e3decf',.2)
  if(detail)for(const x of plusMinus)for(let k=0;k<5;k++){
    s.box(x*7.686,27.069,-9.941+k*4.558,.736,.396,1.137,'#a59d92')
    s.post(x*7.648,27.289,-9.941+k*4.558,.142,.228,grey)
  }
}

export function hallCrown(s:Section,detail:boolean){
  const y=hallRoof-.274*8.457
  s.lid(-9.066,9.066,-9.052,9.052,y-.167,shade,MEMBRANE)
  clayHip(s,8.457,8.457,y,8.428,8.428*.274,detail)
  s.curb(-9.092,9.092,-9.092,9.092,y-.259,12.814,cream,white,.465)
  if(detail)for(const a of [0,1,2,3]){
    const p=s.turn(0,0,Math.PI*.5*a)
    p.box(0,12.324,8.567,16.846,.092,.158,'#98978b',SANDSTONE)
  }
}
