import {ALUMINUM,CONCRETE,EXPOSED,LOUVER,PERFORATED_STEEL,SANDED,type Batch} from './mesh'
import {Section} from './construction'
import {musicMediaGrid} from './surveySites'
import {plazaPavement} from './musicMediaPaving'
import {court} from './musicMediaSite'
import {galleryEdge,lowerLanding,stairTop,stairX,stairRun,stairEdge,stairBottom} from './musicMediaLanding'
import {driveRight,driveHeight} from './musicMediaStudioGrade'
import {pipeRail,rail,cream} from './musicMediaShared'
import {artsDiscs} from './musicMediaLights'
import {bridgeFloor} from './musicMediaPlan'

const concrete='#bcb5a8',trim='#c7c3b8',grille='#526481'

function bridgeSupport(s:Section){
  for(const z of [41.144,47.634,54.22,59.462]){
    for(const x of [-56.251,-52.194])s.block(x-.244,x+.244,-7.817,-1.478,z-.291,z+.291,concrete,CONCRETE)
    s.box(-54.118,-1.532,z,6.199,.487,.491,concrete,CONCRETE)
  }
  for(const x of [-46.735,-43.021,-39.978]){
    s.block(x-.192,x+.192,-7.984,-3.482,59.598,60.012,concrete,CONCRETE)
    s.block(x-.161,x+.161,-3.062,1.002,59.618,59.986,concrete,CONCRETE)
  }
  // Recessed fascia on the gallery, with the lighter stone slab above.
  const l=-47.301,r=-39.988
  for(const h of [lowerLanding,stairTop]){
    s.box((r+l)/2,h-.447,60.107,r-l,.464,.305,concrete,CONCRETE)
    s.box((r+l)/2,h-.074,60.227,r-l,.143,.119,trim)
    pipeRail(s,l+.075,r-.052,h,60.145,true)
  }
  const west=s.turn(-57.227,0,Math.PI/2)
  pipeRail(west,38.883,60.57,bridgeFloor-.04,0,true)
  s.box(-57.211,-.906,49.726,.237,.278,21.689,trim)
  pipeRail(s.turn(galleryEdge,0,Math.PI/2),stairEdge,57.443,stairTop,-.089,true)
  pipeRail(s,-47.197,galleryEdge,stairTop,57.527,true)
  pipeRail(s,-52.011,-51.606,bridgeFloor,60.996,true)

  // Between the opposed stairs the stone divider rises with the top
  // flight. Its underside reaches the landing of the lower one.
  const a=stairX,b=a+stairRun
  const y=(i:number)=>stairBottom+(stairTop-stairBottom)*i
  const v=48.118
  for(const k of [1,-1]){
    const t=v+k*.124,p=s.at
    const u=k>0?b:a,w=k>0?a:b
    s.g.quad(p(u,lowerLanding-.243,t),p(u,y((u-a)/stairRun)+.213,t),
      p(w,y((w-a)/stairRun)+.213,t),p(w,lowerLanding-.243,t),concrete,CONCRETE)
  }
  s.g.quad(s.at(a,y(0)+.213,stairEdge),s.at(a,y(0)+.213,48.242),
    s.at(b,y(1)+.213,48.242),s.at(b,y(1)+.213,stairEdge),trim)
  s.block(b,galleryEdge,lowerLanding-.21,stairTop+.213,stairEdge,48.243,concrete,CONCRETE)
  pipeRail(s,b,galleryEdge,stairTop+.211,v,true)
  for(let j=0;j<=4;j++){
    const f=j/4
    s.post(a+stairRun*f,y(f)+.186,v,.032,.862,rail,7)
  }
  for(const h of [.714,1.052])s.pipe([a,y(0)+h,v],[b,y(1)+h,v],.033,rail,8)
  const side=s.turn(-51.506,0,Math.PI/2)
  side.box(48.102,-.254,-.389,.301,1.201,.245,concrete,CONCRETE)
  for(let j=0;j<3;j++)s.box(-44.722,1.633,50.353+2.449*j,1.079,.423,2.152,cream)
}

function blueGate(s:Section){
  const t=s.turn(-28.829,30.115,Math.PI)
  const low=-.953,high=1.714
  for(const dir of [-1,1]){
    const w=t.turn(dir*.518)
    w.block(-.481,.481,low+.108,high,-.129,-.113,'#3d5671',PERFORATED_STEEL)
    for(const x of [-.479,.479])w.box(x,.423,0,.062,high-low,.074,grille)
    for(const h of [low+.142,.493,high-.015])w.box(0,h,0,.976,.057,.068,grille)
    for(let x=-.387;x<.4;x+=.096)w.box(x,.414,-.049,.035,2.496,.032,grille,ALUMINUM)
    for(let y=-.772;y<high;y+=.118)w.box(0,y,-.039,.921,.038,.039,grille,ALUMINUM)
    w.pipe([-.43*dir,low+.166,.021],[.425*dir,.47,.021],.023,grille)
    w.pipe([.425*dir,.521,.021],[-.43*dir,high-.067,.021],.023,grille)
    w.box(-.398*dir,.034,.062,.068,.255,.053,'#b6b29e',ALUMINUM)
  }
}

function forecourt(s:Section){
  const seat='#baa68d'
  s.block(-48.221,-30.118,-1.423,-.794,23.546,23.725,seat,SANDED)
  s.block(-30.226,-30.117,-1.536,-.789,23.711,28.011,seat,SANDED)
  s.block(-48.212,-48.081,-1.436,-.747,23.705,36.745,seat,SANDED)
  s.block(-48.211,-44.349,-1.288,-.703,36.629,36.752,seat,SANDED)
  // Bicycle hoops between the planted strip and the main bridge approach.
  const t=s.turn(-48.926,0,Math.PI/2)
  for(let j=0;j<16;j++){
    const z=21.971+j*.893,h=court.level(-48.926,z)!
    t.post(z,h-.042,-.464,.031,.786,rail,7)
    t.post(z,h-.042,.464,.031,.786,rail,7)
    for(const k of [-1,1])t.pipe([z,h+.744,k*.464],[z,h+.887,k*.337],.031,rail)
    t.pipe([z,h+.887,-.337],[z,h+.887,.337],.031,rail)
  }
  for(const [u,v] of [[-24.734,22.518],[-50.651,36.175]]){
    const y=court.level(u,v)!
    s.post(u,y,v,.277,.838,'#90908a',16,.277,ALUMINUM)
    s.post(u,y+.838,v,.294,.058,'#b4b4aa',16,.286,ALUMINUM)
    s.post(u,y+.896,v,.166,.008,'#4c4b45',16)
  }
  for(const [u,v] of [[2.201,24.443],[33.299,31.02]]){
    const t=s.turn(u,v,Math.PI/2)
    for(const x of [-.757,.757])t.box(x,-.952,0,.138,.465,.376,concrete)
    t.box(0,-.698,0,2.042,.135,.441,'#b69474')
    for(let j=0;j<4;j++)t.box(0,-.614,-.161+.105*j,2.054,.046,.084,'#ac926f')
  }
  for(const u of [33.126,33.299])s.box(u,-1.136,27.586,.078,.36,12.181,concrete,SANDED)
  blueGate(s)
}

function service(s:Section){
  const steel='#585a5a'
  for(const [a,b] of [[47.457,48.041],[48.041,50.816],[50.816,51.213]]){
    const left=(v:number)=>v<48.041?3.644:v<50.816?3.25:v<51.213?.546:.434
    s.run(left(a),a,left(b),b,-3.241,.172,.275,'#beb3a1',CONCRETE)
  }
  const walls=[52.545,53.542,54.565,55.081,56.314,58.39,59.852,62.148,63.272,64.692,66.943,67.741]
  for(let j=1;j<walls.length;j++){
    const a=walls[j-1],b=walls[j]
    const p=(v:number,i:number,y:number)=>s.at(driveRight(v)+i,y,v)
    const top=(v:number)=>Math.max(driveHeight(0,v)+.2,-2.974-Math.max(0,v-60.8)*.512)
    const ca=top(a),cb=top(b)
    for(const k of [0,1]){
      const h=k?.168:0,l=k?a:b,r=k?b:a
      s.g.quad(p(l,h,driveHeight(0,l)-.302),p(l,h,top(l)),p(r,h,top(r)),p(r,h,driveHeight(0,r)-.302),concrete,CONCRETE)
    }
    s.g.quad(p(a,0,ca),p(b,0,cb),p(b,.168,cb),p(a,.168,ca),trim)
    if(b<=63.272){
      for(const h of [.566,1.021])s.pipe([driveRight(a)+.079,ca+h,a],[driveRight(b)+.079,cb+h,b],.034,steel)
      for(const z of [a,(a+b)*.5])s.post(driveRight(z)+.079,top(z),z,.031,1.029,steel,6)
    }
  }
  for(const u of [1.362,4.94,7.886])s.box(u,-4.276,47.91,.874,.057,.23,steel,LOUVER,3)
  const curb=s.turn(0,0,Math.PI/2)
  curb.block(50.685,54.15,-3.386,-3.056,-13.228,-13.067,trim,EXPOSED)
}

export function musicMediaCourt(g:Batch){
  const s=new Section(g,musicMediaGrid)
  plazaPavement(s)
  bridgeSupport(s)
  forecourt(s)
  service(s)
  artsDiscs(s)
}
