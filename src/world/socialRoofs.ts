import type {Section} from './construction'
import {ALUMINUM, LOUVER, MEMBRANE, PANTILES, SANDSTONE} from './mesh'
import {brick,clayRoof,cream,fog,grey,hallRoof,labRoof,plusMinus,shade,towerRoof,white,zinc} from './socialPlan'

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
  // The four 6 m cores have individual rooftop wells and different
  // equipment. The southwest core is capped at the top of the wall.
  s.lid(-29.672,29.672,-8.819,8.819,towerRoof,'#b6afa2',MEMBRANE)
  s.curb(-29.706,29.706,-8.928,8.928,towerRoof-.031,36.138,cream,white,.427)
  for(const end of plusMinus)for(const sign of plusMinus){
    const t=s.turn(end*30.488,sign*6.137)
    const capped=end===-1&&sign===1
    const y=capped?38.204:towerRoof+.034
    t.lid(-3.001,3.001,-3.015,3.015,y,capped?'#b6ab96':'#686458',MEMBRANE)
    t.curb(-3.048,3.048,-3.078,3.078,y-.12,38.215,white,'#cec9ba',.736)
    if(!detail||capped||end>0)continue
    for(const k of [-1,1]){
      const l=k*1.038,u=1.263*end
      t.box(u,y+.467,l,1.685,.929,1.718,zinc,LOUVER)
      t.box(u,y+.941,l,1.726,.081,1.772,'#c0beb4')
      t.post(u,y+.977,l,.659,.055,grey,14)
      t.post(u,y+1.034,l,.239,.054,fog,8)
      for(let j=0;j<6;j++)t.turn(u,l,j*Math.PI/6).box(0,y+1.044,0,.026,.018,1.335,fog)
      t.pipe([.84*end,y+.439,l],[-1.324*end,y+.439,l],.153,zinc)
    }
    t.box(-1.411*end,y+.757,-.471,1.386,1.541,3.686,'#a8a498',LOUVER)
    t.box(-1.42*end,y+1.547,-.471,1.473,.087,3.745,'#dedbcc',ALUMINUM)
  }
  s.block(-25.661,25.661,towerRoof-.134,36.142,-5.153,5.153,shade,LOUVER)
  clayHip(s,25.794,5.166,35.937,2.79,2.77,detail)
  s.block(-23.011,23.011,36.432,37.367,-2.417,2.417,'#a29582',MEMBRANE)
  s.curb(-23.011,23.011,-2.417,2.417,37.297,38.405,'#a6917e','#dbd1be',.149)
  s.block(-5.702,4.472,37.33,38.396,-2.428,2.428,'#d6cab8',MEMBRANE)
  if(!detail)return
  for(const u of [-22.181,-18.033,-11.729,-7.537,5.042,9.846,15.763,20.331]){
    const v=1.477*Math.sign(Math.sin(u*.635))
    s.post(u,37.353,v,.169,.397,zinc)
    s.post(u,37.747,v,.245,.099,grey,10,.151)
    s.box(u,37.391,v,.681,.093,.701,fog)
  }
  s.box(-13.183,37.445,-.12,.177,.184,4.652,grey)
  s.box(15.543,37.447,.127,.181,.188,4.576,grey)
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
