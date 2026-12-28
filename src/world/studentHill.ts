import type {Section} from './construction'
import type {Inscriptions} from './craft'
import {ALUMINUM,BUFF_BLOCK,DISPLAY_GLASS,GLASS,GLAZED_TILE,LIGHT,SANDED} from './mesh'
import {shopReturn,hillArc,hillFloor as floor,hillThreshold,westFloor} from './studentMainPlan'
import {studentHillArc} from './studentHillArc'
import {check,baseboard,seal,ink,pale,sconce,reveal,straw} from './studentDetails'
import {shopfront} from './studentStorefront'
import {hillGate} from './studentHillGate'
import {hillPlate} from './studentHillSigns'

const head=2.281,blue='#182a54',white='#ece8df',gold='#f5c94f'
const sand='#d8a773',light='#ccd1d4'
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
  // The frosting occupies the lower corner beside the door, not the
  // whole roll-up light. Leave clear space at the first transom.
  const start=b<doorLeft?b-1.963:a+.166
  const tooth=(x:number,y:number,d:number,color:string)=>{
    const p=e.at,v=-.232
    e.g.tri(p(x,y,v),p(x+d,y,v),p(x+d,y+d,v),color)
  }
  for(let j=0;j<9;j++){
    const x=start+.177*j
    tooth(x,floor+.245,.163,j===1||j===6?gold:white)
    if(j>0&&j<7)tooth(x+.068,floor+.415,.158,j===3?gold:white)
    if(j>1&&j<6)tooth(x+.07,floor+.773,.146,white)
  }
}

function pair(e:Section,a:number,b:number,detail:boolean){
  const center=(a+b)/2,z=-.721,transom=1.713
  e.face(a,b,floor,head,z,'#263843',GLASS,2)
  if(!detail)return
  reveal(e,a,b,floor,head,.754,sand)
  e.box(center,head-.041,-.392,b-a,.083,.422,'#80664e')
  e.box(center,head-.067,-.368,.311,.049,.189,'#e8ca90',LIGHT)
  for(const x of [a,b])e.box(x,.902,z+.035,.113,head-floor,.151,light,ALUMINUM)
  for(const h of [head-.059,transom])e.box(center,h,z+.062,b-a,.093,.146,light,ALUMINUM)
  e.box(center,(head+transom)*.5,z+.047,.052,head-transom,.082,light,ALUMINUM)
  // Independent stiles meet at a narrow black gasket. Each door has
  // its own recessed glazing, push bar, square pull and kick plate.
  const w=(b-a)*.5
  for(const k of [-1,1]){
    const u=center+k*w/2
    for(const x of [center+k*.076,center+k*(w-.119)])
      e.box(x,(floor+transom)/2,z+.062,.132,transom-floor,.125,light,ALUMINUM)
    for(const [h,H] of [[floor+.135,.258],[transom-.108,.129]])
      e.box(u,h,z+.063,w-.107,H,.12,light,ALUMINUM)
    e.box(u,floor+1.013,z+.027,w-.19,.066,.053,pale,ALUMINUM)
    const at=center+k*.13
    e.pipe([at,floor+.684,z+.212],[at,floor+1.231,z+.212],.015,ink,6)
    for(const h of [.684,1.231])e.pipe([at,floor+h,z+.117],[at,floor+h,z+.218],.016,ink,6)
    const notice=center+k*.389
    e.face(notice-.132,notice+.132,.828,1.135,z+.012,white)
    if(k>0){
      e.face(notice-.126,notice+.126,.831,.9,z+.016,blue)
      e.face(notice-.09,notice+.061,1,1.023,z+.016,blue)
      e.g.tri(e.at(notice+.03,.946,z+.016),e.at(notice+.105,1.012,z+.016),
        e.at(notice+.03,1.076,z+.016),blue)
    }
  }
  e.box(center,transom+.02,z+.149,.069,.09,.066,ink,ALUMINUM)
  e.box(center,floor+.012,z+.138,b-a,.024,.201,pale,ALUMINUM)
}

function lantern(e:Section,detail:boolean){
  const x=54.498
  e.box(x,3.813,.134,2.031,2.036,.514,'#3e6269',GLASS)
  for(const u of [53.444,55.525])e.box(u,3.81,.249,.151,2.154,.563,light,ALUMINUM)
  for(const y of [2.813,3.518,3.951,4.404,4.831]){
    e.box(x,y,.456,2.055,.073,.161,light,ALUMINUM)
    if(detail)e.box(x,y-.04,.411,1.961,.029,.063,'#47504e',ALUMINUM)
  }
  e.box(x,4.847,.149,2.208,.072,.785,pale,ALUMINUM)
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
  for(const [j,[a,b]] of panels.entries()){
    pier(a)
    if(j===1)pair(e,a,b,detail)
    else display(e,a,b,detail)
    last=b
  }
  pier(stop)
  const center=(doorLeft+doorRight)*.5
  const gap=.133
  e.block(center-gap,center+gap,head,4.036,-.559,0,sand,SANDED)
  e.block(center-gap,center+gap,4.031,4.146,-.56,.038,seal,ALUMINUM)
  for(const [a,b] of [[shopReturn,center-gap],[center+gap,stop]]){
    e.block(a,b,head,cap-.075,-.558,0,sand,SANDED)
    e.block(a,b,cap-.076,cap,-.56,.056,seal,ALUMINUM)
  }
  if(detail)for(const side of [-1,1]){
    const limit=side<0?shopReturn:53.414
    const inner=center+side*.373
    const seam=(x:number,y:number,h:number)=>e.box(x,(y+h)*.5,.004,.014,h-y,.01,'#926e50')
    for(const y of [3.701,3.886,4.073])e.box((limit+inner)/2,y,.004,Math.abs(limit-inner),.013,.01,'#926e50')
    for(const x of [center+side*.159,inner])seam(x,head,4.073)
    for(let i=1;i<=3;i++){
      const x=inner+side*i*1.461
      if((limit-x)*side>.1)seam(x,head,4.26)
    }
    e.box(inner,3.78,.024,.148,.153,.044,blue,GLAZED_TILE)
  }
  hillPlate(e,center,text)
  lantern(e,detail)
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

export function studentHill(t:Section,s:Section,detail:boolean,text?:Inscriptions){
  studentHillArc(t,s,detail)
  entrance(t,detail,text)
  back(t,detail)
  hillGate(t,detail,text)
}
