import type { Section } from './construction'
import { ALUMINUM, LOUVER, MEMBRANE, SOLAR } from './mesh'
import { canopy, charcoal, cream, depth, frame, half, joint, lip, maroon,
  metal, scarlet, stone, tarmac, workshop } from './engineeringLabPlan'
import { loadingDoors } from './engineeringLabFacade'

function leanTo(s:Section,x:number,z:number,u:number,v:number,
  roof:(a:number,b:number)=>number,tint:string,thickness=.182){
  const p=(a:number,b:number,h=0)=>s.at(a,roof(a,b)+h,b)
  const lo=-thickness
  s.g.quad(p(x,z),p(x,v),p(u,v),p(u,z),tint,MEMBRANE)
  s.g.quad(p(x,z,lo),p(u,z,lo),p(u,v,lo),p(x,v,lo),'#bdb29e')
  const corners=[[x,z],[x,v],[u,v],[u,z]]
  for(let j=0;j<4;j++){
    const [a,b]=corners[j],[c,d]=corners[(j+1)%4]
    s.g.quad(p(c,d,lo),p(c,d),p(a,b),p(a,b,lo),lip)
  }
}

function gates(s:Section,detail:boolean){
  // The outer passage is shared with the loading yard at Engineering Gateway.
  const q=s.turn(0,-18.455,Math.PI)
  q.block(33.415,37.566,14.886,16.125,-.421,0,stone)
  q.block(33.415,33.805,11.438,14.886,-1.407,0,stone)
  q.block(35.833,37.566,11.446,14.886,-.404,0,stone)
  for(const h of [13.573,14.832])q.face(35.833,37.566,h,h+.031,.006,joint)
  if(detail){
    for(const [x,a] of [[33.822,1.52],[35.84,1.713]]){
      const t=q.turn(x,.021,a)
      t.block(0,.968,11.982,14.813,-.045,.011,'#797c77',ALUMINUM)
      for(const u of [0,.969])t.box(u,13.389,-.021,.041,2.926,.111,'#72746e',ALUMINUM)
      for(const h of [12.02,12.751,13.462,14.123,14.796])
        t.box(.48,h,-.019,.986,.04,.104,'#66685f',ALUMINUM)
      t.box(.826,13.157,.061,.038,.151,.078,charcoal)
    }
  }
  const t=s.turn(0,-17.195,Math.PI)
  t.block(half,33.441,11.488,13.954,-.15,-.008,'#c8bd9e')
  t.block(half,33.441,13.956,14.903,-.159,-.029,'#4f5046')
  t.face(half,33.441,14.008,14.835,-.012,'#595951',LOUVER,3,9)
  for(let j=0;j<=4;j++){
    t.box(30.701+.682*j,13.405,.038,.072,3.009,.105,maroon)
    if(detail&&j<4)t.box(31.043+.682*j,14.442,.025,.023,.884,.051,'#858273')
  }
  for(const h of [11.971,12.449,13.211,13.924,14.842])t.box(32.074,h,.041,2.784,.079,.136,maroon)
  if(detail){
    t.post(30.757,11.774,.251,.038,3.474,'#876a4c',8)
    t.pipe([30.757,15.189,.251],[33.438,15.189,.251],.031,'#b39e76')
    t.post(30.757,11.866,.251,.076,.068,'#933f33',8)
    t.box(30.756,14.955,.223,.254,.074,.118,charcoal)
  }
}

function westPassage(s:Section,detail:boolean){
  const y=(x:number,z:number)=>16.31088+.04199*x+.00056*z
  leanTo(s,-33.558,-17.17,-half,31.456,y,'#c2b89f')
  leanTo(s,-half,depth,-23.381,21.162,y,'#d2c5ad')
  leanTo(s,-half,24.582,-27.58,31.456,y,'#c0b49f')
  s.block(-33.553,-33.266,11.195,14.824,-17.194,31.125,stone)
  s.block(-30.643,-23.416,11.408,16.482,21.179,24.584,stone)
  s.lid(-30.643,-23.416,21.179,24.584,16.491,tarmac,MEMBRANE)
  s.box(-26.397,16.886,22.341,1.134,.822,1.172,metal,ALUMINUM)
  s.pipe([-26.399,17.157,22.429],[-27.953,17.157,22.632],.217,metal,8)
  for(const [x,d] of [[-30.431,20.859],[-23.491,20.859],[-27.79,31.215],[-33.329,31.219]])
    s.box(x,13.201,d,.223,3.824,.226,cream)
  if(detail){
    const t=s.turn(-33.555,0,Math.PI/2)
    for(let j=0;j<8;j++)t.face(-16.71+6.025*j,-16.68+6.025*j,12.241,14.813,.006,joint)
    t.face(-17.071,31.117,13.935,13.972,.008,joint)
    s.box(-24.511,13.249,24.598,1.381,2.749,.082,'#8f897d')
    s.face(-25.048,-23.983,13.961,14.444,24.648,'#67635d',LOUVER,1,8)
  }
  gates(s,detail)
}

export const solarTop=(v:number)=>26.29378-.24164*v
function solar(s:Section,detail:boolean){
  const {x,u,z,v}=canopy
  const at=(a:number,b:number,h=0)=>s.at(a,solarTop(b)+h,b)
  leanTo(s,x,z,u,v,(_,a)=>solarTop(a)-.085,'#c1b398',.214)
  const left=x+.437,right=u-.531
  for(const [a,b,n] of [[z+.285,21.374,2],[21.838,27.139,4]]){
    s.g.quad(at(left,a),at(left,b),at(right,b),at(right,a),'#283c57',SOLAR,20,n)
    if(detail)for(let i=0;i<=10;i++){
      const p=left+(right-left)*i/10
      s.g.rod(at(p,a),at(p,b),.022,metal,5)
    }
    for(const d of [a,b])s.box((left+right)/2,solarTop(d)-.039,d,right-left,.101,.069,metal)
  }
  for(const a of [x+.081,u-.081]){
    s.g.rod(at(a,z,-.072),at(a,v,-.072),.165,scarlet,4)
    s.g.rod(at(a,z,-.314),at(a,v,-.314),.18,stone,4)
  }
  for(let j=0;j<4;j++){
    const a=x+.27+(u-x-.54)*j/3,d=v-.393
    const h=solarTop(d)-.429
    s.box(a,(h+11.537)/2,d,.239,h-11.537,.244,stone)
    s.g.rod(at(a,z,-.392),at(a,v,-.392),.216,lip,4)
    if(detail){
      s.box(a,12.104,d,.413,.517,.417,joint)
      s.pipe([a,h-1.26,d],[a,h+.29,d-1.33],.096,cream,5)
    }
  }
  for(const a of [z+.285,21.565,24.444,v-.398])
    s.box((x+u)/2,solarTop(a)-.41,a,u-x,.31,.194,cream)
}

function crane(s:Section,detail:boolean){
  const x=14.645,u=30.612,v=24.458,h=20.461,z=depth
  for(const a of [x+.177,u-.177]){
    for(const b of [z+.209,v-.211]){
      s.box(a,15.848,b,.328,8.795,.337,cream)
      s.box(a,12.047,b,.586,.527,.581,joint)
      if(detail){
        s.box(a,19.641,b,.415,.082,.426,metal)
        s.pipe([a,h-1.51,b],[a,h-.343,b+(b<v-1?1.334:-1.334)],.086,cream,5)
      }
    }
    s.box(a,h-.192,(z+v)/2,.333,.384,v-z,cream)
    const inboard=a<x+1?1:-1
    s.box(a+inboard*.779,h-.243,(z+v)/2,.297,.458,v-z,cream)
    s.box(a+inboard*.381,h-.267,(z+v)/2,1.042,.129,v-z,'#9b9384')
    s.run(a,z+.059,(x+u)/2-.166,v-.27,h-.071,.322,.347,frame)
    if(detail){
      for(let j=1;j<6;j++)s.box(a+inboard*.385,20.12,z+j*.96,.873,.142,.087,metal)
    }
  }
  for(const b of [z+.196,v-.208])s.box((x+u)/2,h-.229,b,u-x-.695,.459,.444,cream)
  s.box((x+u)/2,20.108,v-.332,u-x-.682,.167,.801,'#bfb6a1')
  if(detail){
    for(const a of [x+.177,u-.177]){
      for(const b of [z+.209,v-.211]){
        for(const y of [19.499,19.737,19.997])s.box(a,y,b+.191,.285,.052,.086,metal)
      }
    }
    for(const b of [z+.194,v-.213])s.box((x+u)/2,19.945,b,u-x-.508,.132,.498,lip)
    s.box(22.633,19.952,v-.212,.625,.277,.477,metal,ALUMINUM)
  }
}

// Yellow travelling gantry over the open test pad. The rails follow
// the long axis of the door wall. The trolley spans its two girders.
function testGantry(s:Section,detail:boolean){
  const x=30.818,u=38.844,z=7.959,v=9.272
  const steel='#ccb168',rim='#dbc382'
  for(const a of [x,u]){
    for(const b of [-5.414,3.288,12.258]){
      s.box(a,15.182,b,.223,7.143,.278,'#acaa9e')
      s.box(a,12.045,b,.439,.574,.462,joint)
      if(detail)for(const k of [-1,1])s.pipe([a,17.692,b],[a,18.536,b+1.02*k],.064,metal,4)
    }
    s.box(a,18.447,3.421,.215,.398,18.751,metal)
    s.box(a,18.678,3.421,.293,.074,18.817,frame)
    s.box(a,18.811,8.566,.356,.215,2.531,steel)
  }
  for(const b of [z,v]){
    s.box((x+u)/2,18.884,b,u-x+.275,.382,.269,steel)
    s.box((x+u)/2,19.068,b,u-x+.352,.071,.38,rim)
  }
  for(let i=0;i<=5;i++){
    const a=x+(u-x)*i/5
    s.box(a,18.922,(z+v)/2,.142,.137,v-z,rim)
    if(i&&detail)s.run(a-(u-x)/5,i%2?v:z,a,i%2?z:v,18.941,.097,.103,rim)
  }
  s.box(32.477,18.824,8.601,1.042,.448,1.217,steel)
  if(detail){
    s.box(32.492,18.452,8.593,.622,.317,.413,charcoal)
    for(const a of [32.34,32.63])s.post(a,17.383,8.59,.015,1.109,charcoal,5)
    s.box(32.48,17.358,8.59,.332,.317,.13,steel)
    s.pipe([32.48,17.21,8.59],[32.48,16.98,8.59],.036,metal)
    s.pipe([32.48,16.98,8.59],[32.62,17.005,8.59],.032,metal)
  }
}

function shop(s:Section,detail:boolean){
  const {x,u,z,v}=workshop
  const roof=(a:number,b:number)=>15.90152+.00155*a-.0114*b
  s.block(x,u,11.346,15.455,z,v-.382,'#cec5ae')
  leanTo(s,x-.043,z-.062,u+.043,v+.045,roof,tarmac,.215)
  const f=s.turn(0,v)
  f.block(x,x+.57,11.372,15.454,-.41,0,stone)
  f.block(x+5.779,u,11.372,15.454,-.41,0,stone)
  f.block(x+.57,x+5.779,14.868,15.454,-.41,0,stone)
  loadingDoors(f,x+.57,x+5.779,11.776,14.868,detail)
  f.box(10.406,13.023,.025,1.203,2.416,.058,'#929184')
  if(detail){
    f.box(10.862,13.011,.092,.063,.281,.093,charcoal)
    f.face(11.834,14.74,13.683,14.817,.009,'#888679',LOUVER,3,9)
    f.box(13.301,14.892,.031,3.025,.127,.164,metal)
    for(const a of [x+.16,u-.15])f.post(a,11.832,.09,.078,3.703,frame,7)
  }
  s.block(-3.509,3.151,15.223,15.407,depth,20.677,cream)
  for(const a of [-3.326,2.988])s.box(a,13.52,20.527,.167,3.566,.168,metal)
}

export function engineeringLabYard(s:Section,detail:boolean){
  westPassage(s,detail)
  solar(s,detail)
  crane(s,detail)
  testGantry(s,detail)
  shop(s,detail)
}
