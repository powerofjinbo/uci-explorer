import type {Section} from './construction'
import type {Inscriptions} from './craft'
import {ALUMINUM,BUFF_BLOCK,DISPLAY_GLASS,GLASS,GLAZED_TILE,LIGHT,SANDED} from './mesh'
import {shopReturn,hillArc,hillFloor as floor,hillLanding,hillPiers,hillThreshold,westFloor} from './studentMainPlan'
import {studentHillArc} from './studentHillArc'
import {check,baseboard,seal,ink,bronze,pale,sconce,reveal,straw} from './studentDetails'
import {shopfront} from './studentStorefront'
import {girder} from './studentMarquees'

const head=2.281,blue='#182a54',white='#ece8df',gold='#f5c94f'
const steel='#202e41',sand='#d8a773',light='#ccd1d4'
const cap=4.339
const doorLeft=47.521,doorRight=49.868
const panels=[[43.278,47.203],[doorLeft,doorRight],[50.206,53.663]] as const

// The tall, roll-up lights beside the entrance are set on a different
// module to the hinged door and to the bays around the corner.
function display(e:Section,a:number,b:number,detail:boolean){
  const w=(b-a)/3,h=(head-floor)/4
  e.face(a,b,floor,head,-.24,'#243c48',DISPLAY_GLASS)
  if(!detail)return
  reveal(e,a,b,floor,head,.252)
  for(let j=0;j<4;j++){
    const y=floor+j*h
    e.box((a+b)*.5,y+.034,-.202,b-a,.062,.092,light,ALUMINUM)
  }
  e.box((a+b)*.5,head-.039,-.198,b-a,.078,.098,pale,ALUMINUM)
  e.box((a+b)*.5,floor+.102,-.21,b-a,.196,.074,light,ALUMINUM)
  for(let i=0;i<=3;i++){
    const u=a+w*i
    e.box(u,(head+floor)*.5,-.199,i&&i<3?.045:.083,head-floor,.086,light,ALUMINUM)
    if(i===0||i===3)e.box(u,(head+floor)*.5,-.129,.091,head-floor,.061,white,ALUMINUM)
  }
  // The sawtooth frosting repeats along the base of the storefront.
  for(let i=0;i<4;i++){
    const j=a+(i+1)*w*.437,v=-.193
    const p=e.at
    e.g.tri(p(j,floor+.55,v),p(j+.35,floor+.55,v),p(j+.35,floor+.944,v),white)
    e.g.tri(p(j+.05,floor+.307,v),p(j+.269,floor+.525,v),p(j+.051,floor+.525,v),i===1?gold:white)
  }
}

function sign(e:Section,x:number,v:number,y:number,text:Inscriptions,small=false){
  const k=small?.468:1
  const fill=(a:number,h:number,w:number,d:number,col:string)=>{
    e.box(x+a*k,y+h*k,v+.011,w*k,d*k,.026,col,ALUMINUM)
  }
  // Rectangular capitals on the two enamel plates. The recessed
  // shadow between strokes stays visible from the near landing.
  for(const a of [-.829,-.435,-.071,.241]){
    const l=a-.139
    const cl=small?white:'#e6edf0'
    fill(l,0,.093,.558,cl)
    if(a===-.829){
      fill(l+.229,0,.094,.558,cl)
      fill(l+.112,.034,.152,.078,cl)
    }else if(a!==-.435)fill(l+.148,-.231,.203,.096,cl)
  }
  text.put(e.at(x-1.151*k,y,v+.027),e.grid.angle,'THE',.52*k,.171*k,white,0,Math.PI/2)
  if(small){
    text.put(e.at(x+2.28*k,y-.079*k,v+.027),e.grid.angle,'BOOKS   EVERYTHING UCI   MORE',3.456*k,.278*k,white)
  }else{
    text.put(e.at(x+.914,y+.172,v+.027),e.grid.angle,'EVERYTHING',.921,.184,white)
    text.put(e.at(x+.919,y-.076,v+.027),e.grid.angle,'UCI',.921,.497,gold)
  }
}
function entrance(t:Section,detail:boolean,text?:Inscriptions){
  const e=t.turn(0,hillThreshold)
  let last=shopReturn
  const stop=55.371
  const pier=(u:number)=>{
    e.block(last,u,floor-.07,floor+.293,-.646,0,baseboard,BUFF_BLOCK)
    e.block(last,u,floor+.293,head,-.646,0,sand,SANDED)
  }
  e.block(last,stop,westFloor-.608,floor-.065,-.545,0,baseboard,BUFF_BLOCK)
  e.block(last,stop,head,cap-.104,-.558,0,sand,SANDED)
  for(const [j,[a,b]] of panels.entries()){
    pier(a)
    if(j===1){
      if(detail){
        reveal(e,a,b,floor,head,.754,sand)
        for(const q of [a,b])e.box(q,.942,-.687,.118,2.835,.152,light,ALUMINUM)
        e.box((a+b)*.5,head-.041,-.392,b-a,.083,.422,'#80664e')
        e.box((a+b)*.5,head-.067,-.368,.311,.049,.189,'#e8ca90',LIGHT)
      }
      shopfront(e,a,b,floor,head,-.721,2,detail,0,light,2.207)
    }else display(e,a,b,detail)
    last=b
  }
  pier(stop)
  const center=(doorLeft+doorRight)*.5
  for(const [a,b] of [[shopReturn,center-.152],[center+.152,stop]]){
    e.block(a,b,cap-.11,cap,-.413,.056,seal,ALUMINUM)
    for(const y of [3.768,3.913])e.box((a+b)/2,y,.012,b-a,.034,.037,'#926e50')
  }
  for(const x of [center-.353,center+.353])e.box(x,3.743,.025,.146,.147,.049,blue,GLAZED_TILE)
  e.box(center,2.995,.072,3.154,.971,.187,blue,ALUMINUM)
  e.box(center,2.508,.083,3.164,.071,.171,gold,ALUMINUM)
  if(detail&&text)sign(e,center,.172,2.998,text)
  e.box(54.498,3.813,.185,2.031,2.036,.538,'#688083',GLASS)
  for(const x of [53.444,55.525])e.box(x,3.81,.354,.137,2.154,.287,light,ALUMINUM)
  for(let i=0;i<=4;i++)e.box(54.498,2.813+.504*i,.493,2.05,.074,.13,light,ALUMINUM)
  if(detail){
    e.box(50.024,.683,.045,.114,.221,.063,ink)
    e.box(50.024,.731,.079,.087,.068,.022,'#466d83',GLASS)
    e.box(50.024,.597,.082,.032,.019,.011,'#8db361',LIGHT)
  }
}

function back(t:Section,detail:boolean){
  const z=hillArc(shopReturn)
  const e=t.turn(shopReturn,z,-Math.PI/2)
  const w=z-hillThreshold,a=z-56.661,b=z-53.206
  e.block(0,w,westFloor-.27,floor-.01,-.541,0,baseboard,BUFF_BLOCK)
  e.block(0,w,head,4.391,-.511,0,straw,BUFF_BLOCK)
  e.block(0,w,4.391,4.459,-.37,.039,'#af926a',SANDED)
  for(const [q,r] of [[0,a],[b,w]]){
    e.block(q,r,floor-.023,.209,-.541,0,baseboard,BUFF_BLOCK)
    e.block(q,r,.209,head,-.541,0,straw,BUFF_BLOCK)
    if(detail)sconce(e,(q+r)*.5,2.503)
  }
  if(detail){
    reveal(e,a,b,floor,head,.472)
    check(e,a,b,head+.007)
  }
  shopfront(e,a,b,floor,head,-.436,3,detail,1,'#273553')
}

function gateway(t:Section,detail:boolean,text?:Inscriptions){
  const top=2.804
  const z=60.155,d=1.811
  for(const [a,b,x] of hillPiers){
    const u=(a+b)*.5,w=b-a
    t.box(u,(top+hillLanding-.15)/2,z,w,top-hillLanding+.15,d,'#b49b80',BUFF_BLOCK)
    for(const y of [.742,1.916])t.box(u,y,z,w+.023,.112,d+.019,'#704537',GLAZED_TILE)
    t.box(u,top-.014,z,w+.046,.056,d+.046,'#dec59e',SANDED)
    for(const v of [59.494,60.971]){
      t.box(x,3.087,v,.242,.591,.211,steel,ALUMINUM)
      t.box(x,top+.032,v,.364,.068,.344,ink,ALUMINUM)
      if(detail)for(const i of [-1,1])for(const j of [-1,1])
        t.post(x+i*.141,top+.058,v+j*.129,.021,.041,bronze,6)
    }
  }
  const center=44.374
  for(const v of [59.494,60.971]){
    girder(t.turn(center,v),6.506,3.472,.357,.241,detail)
    for(const [, ,x] of hillPiers)t.box(x,3.471,v,.137,.346,.255,steel,ALUMINUM)
  }
  for(let i=0;i<6;i++)girder(t.turn(42.018+i*.947,60.014,Math.PI/2),2.286,3.747,.208,.128,detail)
  if(detail&&text){
    sign(t,44.052,61.009,3.466,text,true)
    for(let i=0;i<8;i++){
      const h=3.412+.149*Math.sin(i/7*1.961)
      const y=3.412+.149*Math.sin((i+1)/7*1.961)
      t.pipe([42.615+.095*i,h,61.021],[42.71+.095*i,y,61.021],.012+.002*i,white,6)
    }
  }
}

export function studentHill(t:Section,s:Section,detail:boolean,text?:Inscriptions){
  studentHillArc(t,s,detail)
  entrance(t,detail,text)
  back(t,detail)
  gateway(t,detail,text)
}
