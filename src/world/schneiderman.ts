import {Section} from './construction'
import type {Inscriptions} from './craft'
import {ALUMINUM,FOYER,GLASS,PRECAST,SANDED,SMOKED_GLASS,TILES,WOOD,type Batch} from './mesh'
import {schneidermanGrid} from './surveySites'
import {end,entry,grade,long,portal,short,side,soffit} from './schneidermanPlan'
import {schneidermanPiers} from './schneidermanPiers'
import {schneidermanRoof} from './schneidermanRoof'

const aggregate='#bba996',trim='#61564a',bronze='#514b41',tint='#394952'
const head=11.82

function concrete(s:Section,a:number,b:number,z:number){
  const n=Math.ceil((b-a)/2.39)
  for(let i=0;i<n;i++){
    const x=a+(b-a)*i/n,r=a+(b-a)*(i+1)/n
    s.face(x,r,grade-.094,soffit,z,aggregate,PRECAST)
  }
}

function door(s:Section,x:number,z:number,detail:boolean){
  const w=.947
  for(const d of [-1,1]){
    const u=x+d*w/2
    s.box(u,(grade+head)/2,z-.063,w-.016,head-grade,.074,'#726a5e',ALUMINUM)
    if(!detail)continue
    s.box(u,grade+.116,z-.022,w-.03,.221,.018,'#928d80',ALUMINUM)
    s.box(u-d*.325,grade+1.029,z+.034,.083,.285,.113,bronze,ALUMINUM)
    s.box(u,head-.095,z+.007,.462,.11,.059,trim,ALUMINUM)
  }
  s.box(x,head+.041,z-.027,w*2+.14,.089,.2,bronze,ALUMINUM)
  for(const d of [-1,1])s.box(x+d*(w+.032),(grade+head)/2,z-.041,.071,head-grade,.18,bronze,ALUMINUM)
}

function envelope(s:Section,detail:boolean){
  // Aggregate return walls shelter a glazed entrance at the back of
  // the seating bowl. The opposite elevation has a short service recess.
  const front=s.turn(0,0,Math.PI)
  for(const d of [-1,1]){
    concrete(front,d>0?portal:-side,d>0?side:-portal,end)
    front.turn(d*portal,0,d*Math.PI/2).face(d>0?entry:-end,d>0?end:-entry,
      grade-.094,soffit,0,aggregate,PRECAST)
    const flank=s.turn(d*side,0,-d*Math.PI/2)
    const mid=-3.08*d
    const l=-end,r=d===1?end:11.3
    concrete(flank,l,mid-.571,0)
    concrete(flank,mid+.571,r,0)
    flank.face(mid-.571,mid+.571,head,soffit,0,aggregate,PRECAST)
    flank.box(mid,(grade+head)/2,-.172,1.14,head-grade,.089,'#665d52',ALUMINUM)
    for(const k of [-1,1])flank.box(mid+.533*k,(grade+head)/2,-.074,.079,head-grade,.164,trim,ALUMINUM)
    if(detail){
      flank.box(mid,grade+1.084,-.064,.847,.073,.099,trim,ALUMINUM)
      flank.box(mid,grade+.162,-.124,.974,.241,.02,'#999489',ALUMINUM)
    }
  }
  const west=s.turn(-side,0,Math.PI/2)
  concrete(west,13.45,end,0)
  concrete(west,11.3,13.45,-1.346)
  for(const k of [-1,1])s.turn(0,k===1?11.3:13.45,k>0?0:Math.PI)
    .face(k===1?-side:8.41,k===1?-8.41:side,grade,soffit,0,aggregate,PRECAST)
  concrete(s,-side,-4.99,end)
  concrete(s,6.2,side,end)
  concrete(s,-3.02,6.2,entry)
  for(const [x,k] of [[-3.02,-1],[6.2,1]]){
    s.turn(x,0,k*Math.PI/2).face(k>0?entry:-end,k>0?end:-entry,grade,soffit,0,aggregate,PRECAST)
  }
  s.face(-4.99,-3.02,head,soffit,end,aggregate,PRECAST)
  door(s,-4.005,end,detail)
}

function vestibule(s:Section){
  // The floor plan places the inner doors on the two sides of a broad
  // partition. Set these back from the film so reflections have depth.
  const back=12.93
  s.block(-side,side,grade-.075,soffit,back-.248,back,'#ad8761',WOOD)
  for(const d of [-1,1]){
    s.box(d*(portal+.097),(grade+soffit)/2,(entry+back)/2,.193,soffit-grade,entry-back,'#b19879',FOYER)
    door(s,d*5.827,back+.171,true)
    s.box(d*4.31,(grade+soffit)/2,back+.122,.078,soffit-grade,.248,'#825c45',WOOD)
    s.box(d*3.58,soffit-.077,back+1.475,1.573,.092,.246,'#eedabd',FOYER)
  }
  s.box(0,11.549,back+.088,7.99,3.997,.205,'#987653',WOOD)
  s.box(0,11.002,back+.213,2.519,1.108,.062,'#514737',ALUMINUM)
  s.box(0,11.002,back+.251,2.425,1.013,.022,'#756651')
  s.lid(-portal,portal,back,entry,grade+.006,'#a5937d',FOYER)
}

function entrance(s:Section,text?:Inscriptions,film?:Section){
  const glazing=film??s
  const frame=[-portal,-5.333,-3.422,-2.19,-.753,.753,2.19,3.422,5.333,portal]
  const y=soffit-.101,z=entry-.092,top=head+.062
  for(let i=0;i<frame.length;i++){
    const a=frame[i],b=frame[i+1]
    s.box(a,(grade+y)/2,z+.025,.061,y-grade,.136,bronze,ALUMINUM)
    if(b===undefined)break
    const doors=i===1||i===7,n=doors?2:1
    glazing.face(a,b,top,y,z,film?'#696f71':tint,film?SMOKED_GLASS:GLASS)
    for(let j=0;j<n;j++){
      const l=a+j*(b-a)/n,r=a+(j+1)*(b-a)/n,x=(l+r)/2
      glazing.face(l,r,grade,top,z-.006,film?'#6e7979':tint,GLASS)
      s.box(x,grade+.074,z+.024,r-l,.143,.07,trim,ALUMINUM)
      if(!doors)continue
      for(const u of [l+.032,r-.032])s.box(u,(grade+head)/2,z+.021,.064,head-grade,.085,trim,ALUMINUM)
      s.box(x,head-.044,z+.024,r-l,.09,.091,trim,ALUMINUM)
      if(!text)continue
      s.box(x,grade+1.03,z-.092,r-l-.091,.062,.07,bronze,ALUMINUM)
      const u=j?l+.096:r-.096
      s.pipe([u,grade+.879,z+.166],[u,grade+1.191,z+.166],.021,'#443e37',8)
      for(const dy of [.879,1.191])s.pipe([u,grade+dy,z+.052],[u,grade+dy,z+.168],.018,trim)
      s.box(x,grade+1.391,z+.01,.258,.151,.02,'#25415a')
      for(const dy of [1.366,1.408])s.face(x-.093,x+.093,grade+dy,grade+dy+.014,z+.024,'#e6ddcd')
    }
  }
  s.box(0,top,z+.028,portal*2,.076,.153,bronze,ALUMINUM)
  s.box(0,y,z+.025,portal*2,.209,.21,trim,ALUMINUM)
  if(film)vestibule(s)
  if(!text)return
  // Four lines of white vinyl on the middle light, as seen from the patio.
  for(const [i,word] of ['HOWARD','SCHNEIDERMAN','LECTURE','HALL'].entries())
    text.put(s.at(0,grade+1.986-i*.171,z+.018),s.grid.angle,word,[.672,1.187,.696,.38][i],.157,'#fff9ea')
  s.box(-8.548,grade+1.44,end+.023,.783,.437,.051,'#554f44',ALUMINUM)
  for(let j=0;j<5;j++){
    const h=grade+1.587-.071*j
    s.face(-8.85,-8.249,h,h+.018,end+.053,'#b4a38d')
  }
  s.box(5.871,grade+1.492,z+.055,.332,.335,.059,'#223957')
  text.put(s.at(5.871,grade+1.492,z+.091),s.grid.angle,'♿',.249,.267,'#fff')
}

export function schneiderman(g:Batch,text?:Inscriptions,film?:Batch){
  const s=new Section(g,schneidermanGrid)
  const detail=!!text
  s.block(-short-.493,short+.493,6.21,grade-.008,-long-.473,long+.473,'#c2b6a4',SANDED)
  s.lid(-short-.495,short+.495,-long-.475,long+.475,grade,'#a38170',TILES)
  envelope(s,detail)
  entrance(s.turn(0,0,Math.PI),text,film&&new Section(film,schneidermanGrid).turn(0,0,Math.PI))
  schneidermanPiers(s,detail)
  schneidermanRoof(s,detail)
}
