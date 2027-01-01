import {ceApproach} from './undergradRails'
import {Section} from './construction'
import type {Inscriptions} from './craft'
import {ALUMINUM,GLASS,LIGHT,LOUVER,SANDED,type Batch} from './mesh'
import {ce4Grid} from './surveySites'
import {attic,cap,dark,doorway,fascia,hip,ivory,level,pitch,rake,shell,stucco,windowBay,
  type Pitch} from './undergradArchitecture'
import {ce4Body,ce4Piers,ceBins,ceFloor,ceTurn,rectangle} from './undergradPlan'

const main:Pitch[]=[[0,.334,22.028],[0,-.328,19.129]]
const high:Pitch[]=[[0,.326,23.289],[0,-.32,20.485]]
const low:Pitch=[.323,0,19.861]
const side:Pitch[]=[[.346,0,15.766],[-.355,0,22.61]]
const apron:Pitch=[0,.477,20.736]
const returnSlope:Pitch=[0,-.305,19.648]

function longRoof(s:Section,near:boolean){
  // A stepped gable, taller over the open east end, sits above the low
  // transverse roof of the covered walk. The skylight follows the pitch.
  hip(s,rectangle(-2.387,8.549,-8.881,.138),main)
  hip(s,rectangle(8.549,11.135,-8.881,.026),high,'#bd7266')
  cap(s,[-2.387,-4.379],[8.549,-4.379],20.566,20.566)
  cap(s,[8.549,-4.34],[11.135,-4.34],21.874,21.874)
  attic(s,rectangle(-2.232,8.835,-8.614,-.346),17.573,main)
  attic(s,rectangle(8.807,10.926,-8.641,-.192),18.426,high)
  s.block(8.786,10.954,18.178,18.451,-8.678,-.153,ivory)
  pitch(s,[[-10.053,-8.881],[-2.387,-8.881],[-2.387,-.019],[-8.801,2.897],[-10.053,2.897]],low)
  pitch(s,rectangle(-8.838,.258,-10.991,-8.881),[0,.343,20.339])

  const pane=(l:number,r:number,b:number,f:number,h:number,c:string,m:number)=>{
    const p=(u:number,v:number)=>s.at(u,level(main[1],u,v)+h,v)
    s.g.quad(p(l,b),p(l,f),p(r,f),p(r,b),c,m)
  }
  pane(-1.917,.316,-3.167,-.987,.046,ivory,ALUMINUM)
  pane(-1.813,.215,-3.062,-1.093,.061,'#667474',GLASS)
  if(near)pane(-.823,-.768,-3.062,-1.093,.073,fascia,ALUMINUM)
}

function shortRoof(d:Section){
  // On the second bearing the lower gable and the cross wing intersect
  // at a valley. The triangular well between the two roof systems is
  // open above the condenser bank.
  const ridge=9.763
  pitch(d,[[-1.427,1.438],[ridge,1.438],[ridge,1.647],[4.363,7.778],[-3.148,7.778]],returnSlope)
  pitch(d,rectangle(5.187,ridge,-4.418,1.647),side[0])
  pitch(d,[[ridge,1.647],[ridge,7.778],[4.363,7.778]],side[0])
  pitch(d,rectangle(ridge,13.595,-4.418,7.778),side[1])
  cap(d,[ridge,-1.612],[ridge,7.778],19.144,19.144)
  pitch(d,rectangle(5.201,13.595,-6.971,-4.418),apron)
  const raised:Pitch=[0,-.346,19.95]
  pitch(d,rectangle(8.369,11.102,-4.492,-1.624),raised,'#bd7266')
  attic(d,rectangle(8.525,10.944,-4.357,-1.759),18.238,[raised])
  const well:Pitch=[0,.03,17.846]
  pitch(d,[[-1.571,1.521],[5.293,-6.935],[5.293,1.521]],well,'#674a3f')
  rake(d,[9.763,1.438],[-1.427,1.438],17.648,19.164,19.164,fascia)
  rake(d,[5.187,-4.418],[5.187,1.438],17.381,17.54,17.54,dark)
  rake(d,[5.201,-6.971],[5.201,-4.418],17.347,17.38,18.568,fascia)
  rake(d,[5.201,-4.418],[8.661,-4.418],17.374,18.527,18.527,fascia)
}

function condensers(s:Section,near:boolean){
  for(const [u,v] of [[.371,.711],[2.163,.711],[3.955,.711],[1.691,2.457],[3.342,2.438]]){
    const top=18.411
    s.box(u,17.96,v,1.053,.893,1.102,'#aaa8a2',LOUVER)
    s.box(u,top,v,1.087,.086,1.146,ivory)
    s.post(u,top+.041,v,.395,.033,dark,near?10:6)
    if(near){
      s.post(u,top+.069,v,.088,.036,fascia,8)
      for(const angle of [0,Math.PI/3,2*Math.PI/3])
        s.box(u,top+.079,v,.807,.026,.022,'#bbb9ab',ALUMINUM,1,1,angle)
    }
  }
}

function faces(s:Section,d:Section,near:boolean,text?:Inscriptions){
  const y=16.581
  shell(s,ce4Body,ceFloor,y,near)
  // Fill to the actual rake at the ends of the two roofs, preserving
  // the step above the wall at the transition from the shed to the gable.
  rake(s,[-2.219,-8.612],[-8.804,-8.612],y,19.117,16.957)
  rake(s,[9.436,-8.612],[-2.219,-8.612],y,18.993,18.993)
  rake(s,[-8.804,-8.612],[-8.804,2.491],y,16.956,16.956)
  rake(s,ce4Body[7],ce4Body[6],y,16.948,17.289)
  rake(s,[9.436,-.619],[9.436,-8.612],y,18.317,18.317)
  rake(s,ce4Body[3],ce4Body[2],y,17.781,17.522)
  rake(d,[9.763,-4.12],[6.461,-4.12],y,19.092,17.954)
  rake(d,[13.282,-4.12],[9.763,-4.12],y,17.835,19.092)
  rake(d,[13.282,7.46],[13.282,-4.12],y,17.831,17.831)
  rake(d,[-2.892,7.46],[4.644,7.46],y,17.325,17.325)
  rake(d,[4.644,7.46],[9.763,7.46],y,17.325,19.092)
  rake(d,[9.763,7.46],[13.282,7.46],y,19.092,17.831)

  const end=s.turn(9.436,0,-Math.PI/2),back=s.turn(0,-8.612,Math.PI)
  const inner=d.turn(0,7.46),side=d.turn(13.282,0,-Math.PI/2)
  const leg=s.turn(-8.804,0,Math.PI/2)
  for(let j=0;j<7;j++)windowBay(back,-8.144+1.749*j,.793,ceFloor,near,.452,2.263)
  for(const u of [5.932,7.415])windowBay(back,u,.768,ceFloor,near,.452,2.193)
  doorway(back,4.347,ceFloor,near)
  for(const u of [1.764,3.054,5.985,7.276])windowBay(end,u,.768,ceFloor,near)
  doorway(end,4.519,ceFloor,near)
  for(const u of [-7.498,-5.568,-3.638,-1.708,.222,1.74])windowBay(leg,u,.775,ceFloor,near)
  for(let j=0;j<6;j++)windowBay(side,-6.21+j*1.784,.806,ceFloor,near,.517,2.308)
  for(const u of [-1.606,.076,1.76,6.841,8.525,10.209,11.893])windowBay(inner,u,.803,ceFloor,near)
  doorway(inner,3.522,ceFloor,near)
  // The paired bins below this eave are visible from both sides of the
  // courtyard. Their highest returns sit about 80 cm above the paving.
  ceBins.forEach((x,i)=>{
    const colour=i?'#335782':'#585752'
    d.box(x,ceFloor+.383,8.301,.625,.766,.669,colour)
    d.box(x,ceFloor+.762,8.301,.683,.077,.711,colour)
    if(near){
      d.lid(x-.231,x+.231,8.214,8.419,ceFloor+.803,'#292825')
      d.face(x-.118,x+.118,ceFloor+.435,ceFloor+.611,8.639,'#c1bfb0')
    }
  })
  const ends=[16.587,16.587,16.587,16.541,16.541,18.223,18.223,17.439,17.439]
  ce4Piers.forEach(([u,v],i)=>{
    const h=ends[i]
    s.box(u,(h+13.201)/2,v,.24,h-13.201,.24,stucco,SANDED)
    if(near){
      s.box(u,h-.126,v,.318,.215,.318,ivory)
      s.box(u,14.054,v,.277,.726,.277,'#ac7f6a',SANDED)
    }
  })
  s.box(-9.761,16.491,-3.096,.191,.224,11.894,ivory)
  s.box(-4.279,16.462,-10.744,8.833,.237,.178,ivory)
  d.box(9.456,17.352,-6.711,8.046,.266,.246,ivory)
  if(!near)return
  for(const x of [2.531,6.545])s.post(10.248,18.134,-x,.137,.047,'#ffe2b9',8,.137,LIGHT)
  const sign=s.turn(10.926,0,-Math.PI/2)
  text?.put(sign.at(4.339,19.862,.027),sign.grid.angle,'CE 4',2.142,.767,'#522e27')
  text?.put(sign.at(4.339,18.978,.027),sign.grid.angle,'232',1.075,.457,'#522e27')
}

export function educationFour(g:Batch,text?:Inscriptions,film?:Batch){
  const s=new Section(g,ce4Grid),near=!!(text||film),d=s.turn(0,0,ceTurn)
  longRoof(s,near)
  shortRoof(d)
  condensers(s,near)
  faces(s,d,near,text)
  ceApproach(s,near)
}
