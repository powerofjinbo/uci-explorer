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

// The four laboratory cores have separate wells. Only the northeast
// well is decked at the coping. The two high fans are in the south pair.
const weathered='#ab8171'
function laboratoryWell(s:Section,i:number,j:number,detail:boolean){
  const capped=i===1&&j===-1,y=capped?27.663:labRoof-.013
  s.lid(-3.046,3.046,-3.04,3.04,y,capped?weathered:'#997366',MEMBRANE)
  s.curb(-3.064,3.064,-3.057,3.057,y-.087,27.718,white,'#ddd9cc',.746)
  if(capped)return
  if(j===-1){
    s.box(1.438,25.087,1.385,.92,.568,.925,'#c2c0b3',LOUVER)
    s.box(1.438,25.376,1.385,.97,.063,.99,'#e1ded0',ALUMINUM)
    return
  }
  const top=i<0?25.989:26.126
  s.box(-.635*i,25.159,-.046,2.896,.652,1.183,'#767568',LOUVER)
  s.box(-1.391*i,25.657,-.051,1.375,.702,1.014,'#dbd7c9',ALUMINUM)
  s.box(.075*i,top-.494,-.048,1.295,.988,1.298,'#a5a296',LOUVER)
  s.post(.075*i,top,-.048,.557,.051,grey,12)
  if(!detail)return
  for(const x of [-1.898,-1.604,-1.31,-1.016,-.722])
    s.box(x*i,25.674,-.051,.034,.707,1.069,'#c2beb0',ALUMINUM)
  s.box(-2.121*i,25.388,-.053,.16,1.22,1.174,'#dbd7ca',ALUMINUM)
  s.post(.075*i,top+.048,-.048,.148,.061,zinc)
  for(let k=0;k<6;k++)s.turn(.075*i,-.048,k*Math.PI/6).box(0,top+.084,0,.021,.028,1.169,zinc)
}

// The membrane slopes away from the central crossfall. Its shallow
// pitch and the steep band of clay tile are independent lidar fits.
function laboratoryBasin(s:Section,detail:boolean){
  const lip=8.031,z=lip+3.660802,x=10.398
  const at=(u:number,v:number)=>s.at(u,27.016668-.022267*Math.abs(v)+.00159*Math.abs(u)-.000629*v+.000706*u,v)
  const point=s.turn(.008973,-.010302,.001306)
  const height=(x:number)=>35.902381-.97739*x
  point.block(-10.278,10.278,labRoof-.137,25.697,-13.94,13.94,'#846b5e',LOUVER)
  clayHip(point,x,x+3.660802,height(x),x-lip,height(lip)-height(x),detail)
  point.curb(-lip,lip,-z,z,26.645,27.991,'#a9826d','#c9aa96',.176)
  for(const a of [-7.939,0])for(const b of [-11.586,0]){
    const u=a+7.939,v=b+11.586
    s.g.quad(at(a,b),at(a,v),at(u,v),at(u,b),weathered,MEMBRANE,v-b,u-a)
  }
  if(!detail)return
  for(const [u,v] of [[-.26,-10.815],[.268,-10.814],[0,-11.093],
    [-.31,10.994],[.24,10.994],[4.67,10.369]]){
    s.post(u,26.731,v,.296,.151,'#e0dccd',10,.254)
    s.post(u,26.882,v,.164,.092,grey,10)
    s.post(u,26.961,v,.214,.052,fog,10,.189)
  }
}

export function labCrown(s:Section,detail:boolean){
  for(const i of plusMinus){
    for(const j of plusMinus)laboratoryWell(s.turn(15.282*i,15.277*j),i,j,detail)
    // A shallow fall on the two side gutters. The corners of each gutter
    // terminate against the deep stair cores, inside the small coping.
    for(const side of [false,true]){
      const a=s.turn(0,0,side?-i*Math.PI/2:i>0?0:Math.PI)
      const {g,at}=a
      const rim=side?14.566:18.152,edge=side?14.171:17.669
      const y=side?25.752:25.634
      const outer=side?14.761:18.346
      const run=side?3.987:3.784
      g.quad(at(12.242,24.735,edge),at(12.242,24.842,edge-run),
        at(-12.242,24.842,edge-run),at(-12.242,24.735,edge),weathered,MEMBRANE,24.484,run)
      a.block(-12.233,12.233,24.682,y,edge-.032,rim,white,SANDSTONE)
      a.box(0,y+.024,(edge+rim)/2,24.492,.048,rim-edge+.085,'#e0ddd1')
      // A lower exposed lip returns from the coping to the outer wall.
      a.block(-12.216,12.216,24.665,25.066,rim-.015,outer,white,SANDSTONE)
      a.box(0,25.084,(outer+rim)/2,24.458,.036,outer-rim+.043,'#e3ddd3')
      if(detail)for(const p of plusMinus){
        a.post(11.594*p,24.721,edge-.543,.128,.133,grey)
        a.post(11.594*p,24.854,edge-.543,.067,.243,fog)
      }
    }
  }
  // Close the short stretches of the aprons behind the corner cores.
  s.lid(-12.246,12.246,-13.946,13.946,24.717,weathered,MEMBRANE)
  laboratoryBasin(s,detail)
  if(!detail)return
  for(const [u,v,t] of [[-13.06,-7.65,.72],[-13.01,-6.33,.28]]){
    const p=s.turn(u,v,t)
    p.box(0,25.188,0,.821,.813,.847,'#c7c3b5',LOUVER)
    p.box(0,25.597,0,.879,.056,.912,'#e4e1d5')
    p.post(0,25.621,0,.282,.036,grey,12)
    p.post(0,25.657,0,.094,.052,zinc)
  }
  s.box(-12.382,24.925,-7.161,.125,.161,3.211,zinc,ALUMINUM)
  for(const [u,v] of [[-12.215,-9.5],[12.42,-9.362],[.288,-16.757],[.044,16.989]]){
    s.post(u,24.732,v,.08,.494,grey,8)
    s.post(u,25.219,v,.145,.099,fog,8,.114)
  }
}

export function hallCrown(s:Section,detail:boolean){
  // A single point at the apex preserves both the tile direction and
  // the measured .289 rise per metre, even on the distant mesh.
  const p=s.turn(.048074,-.030288,-.001623),r=8.331,h=hallRoof-.289062*r
  s.lid(-8.706,8.706,-8.706,8.706,h-.128,'#796656',MEMBRANE)
  for(let k=0;k<4;k++){
    const a=p.turn(0,0,k*Math.PI/2),{at,g}=a
    g.tri(at(r,h,r),at(0,hallRoof,0),at(-r,h,r),k===2?'#a9644b':clayRoof,PANTILES)
    g.mapUV(0,0,r,Math.hypot(r,hallRoof-h),2*r,0)
    a.face(-r,r,h-.137,h,r,brick)
    a.pipe([r,h+.016,r],[.033,hallRoof+.006,.033],.06,'#955740',8,.047)
    if(!detail)continue
    a.box(0,h-.041,r+.041,2*r,.083,.091,'#826d5d',ALUMINUM)
    for(let j=1;j<30;j++){
      const q=r*j/30,y=hallRoof-.289062*q+.008
      a.pipe([q+.025,y,q+.025],[q-.02,y+.016,q-.02],.073,'#a36248',7,.069)
    }
    for(const x of [-5.522,0,5.522])a.box(x,12.443,8.457,.031,.664,.054,'#a7a496')
  }
}
