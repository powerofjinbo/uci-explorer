import {healthBridge} from './studentHealthBridge'
import {Section} from './construction'
import type {Inscriptions} from './craft'
import {ALUMINUM,CONCRETE,GLASS,LIGHT,LOUVER,PRECAST,type Batch} from './mesh'
import {ceFiveGrid,ceSixGrid} from './surveySites'
import {ceFiveFloor,ceSixFloor,fiveWalls,sixBays,sixWalls} from './studentHealthPlan'
import {airUnit,roofPanel} from './studentHealthRoof'
import {classPaving} from './studentHealthPaving'

const eave='#ede7db',roof='#dddcd4',wall='#cfc3ad',kick='#aaa18d',joint='#988e7b'
const steel='#716d61',aluminium='#b6b5ab',door='#626e70',glass='#42565f'
function marker(t:Section,h:number,number:string,code:string,text?:Inscriptions){
  t.box(0,h,.055,.784,.688,.087,'#203b51',ALUMINUM)
  t.face(-.308,.308,h-.052,h-.031,.102,'#dfbd62')
  text?.put(t.at(0,h+.137,.112),t.grid.angle,number,.402,.239,'#fffced')
  text?.put(t.at(0,h-.188,.112),t.grid.angle,code,.377,.169,'#f3f1e7')
}

function entrance(t:Section,y:number,detail:boolean,hand=1){
  t.box(0,y+1.116,.042,1.118,2.251,.112,steel,ALUMINUM)
  t.face(-.497,.497,y+.032,y+2.171,.106,door,ALUMINUM)
  t.face(-.298,.298,y+1.163,y+1.999,.122,glass,GLASS)
  if(!detail)return
  t.face(-.472,.472,y+.029,y+.281,.117,aluminium,ALUMINUM)
  for(const x of [-.297,.297])t.box(x,y+1.581,.134,.03,.838,.044,aluminium)
  t.box(.37*hand,y+.992,.152,.062,.227,.054,aluminium,ALUMINUM)
  t.box(.308*hand,y+.99,.219,.179,.03,.047,aluminium,ALUMINUM)
  t.box(0,y+2.528,.081,.323,.146,.158,steel)
  t.box(0,y+2.496,.116,.261,.093,.102,'#ffedc7',LIGHT)
}

function glazing(t:Section,y:number,w:number,detail:boolean){
  const a=y+.984,b=y+2.211
  t.face(-w,w,a,b,.026,glass,GLASS,2)
  if(!detail)return
  for(const x of [-w,0,w])t.box(x,(a+b)/2,.068,.052,b-a,.11,aluminium,ALUMINUM)
  for(const h of [a,b])t.box(0,h,.077,2*w+.081,.063,.163,aluminium,ALUMINUM)
}

// The sixteen classroom positions follow the stepped south walk.
// The published CE6 plan establishes room count. Individual window and
// door handing are schematic, so no unsupported room labels are applied.
export function continuingSix(g:Batch,text?:Inscriptions,film?:Batch){
  const s=new Section(g,ceSixGrid),detail=!!(text||film),y=ceSixFloor
  for(const [i,{l,r,b,f,rooms}] of sixBays.entries()){
    const [[left,back],,[right,front]]=sixWalls[i]
    const fall=(x:number,v:number)=>15.398+.0269*v-.00077*x
    roofPanel(s,l,r,b,f,14.946,fall,roof,eave,true)
    s.block(left,right,9.201,y+.036,back,front,kick,CONCRETE)
    s.block(left,right,y+.036,14.947,back,front,wall,PRECAST)
    for(const [v,h] of [[b,fall((l+r)/2,b)],[f,fall((l+r)/2,f)]])
      s.box((l+r)/2,h-.036+.019,v,r-l-.008,.091,.062,eave,ALUMINUM)
    const width=(right-left)/rooms
    for(let j=0;j<rooms;j++){
      const hand=j%2===0?1:-1,x=left+(j+.5)*width
      const t=s.turn(x,front)
      entrance(t.turn(hand*(width/2-.958)),y,detail,hand)
      glazing(t.turn(-hand*.799),y,.978,detail)
      const rear=s.turn(x,back,Math.PI)
      glazing(rear,y,.891,detail)
      if(detail){
        for(const q of [t,rear])q.face(-width/2,-width/2+.018,y+.055,14.94,.008,joint)
        for(const u of [-1,1])rear.face(u*width*.25,u*width*.25+.014,y+.066,14.94,.008,joint)
        if(j===0||j===rooms-1){
          const u=(j?1:-1)*(width/2-.098)
          t.box(u,13.527,.07,.117,2.866,.114,eave,ALUMINUM)
        }
      }
    }
    if(detail&&i<4){
      const v=Math.min(f,sixBays[i+1].f)
      s.box(r,14.973,v,.136,.083,.398,steel,ALUMINUM)
    }
  }
  const units=[
    [-34.84,.444],[-27.591,.618],[-16.686,-.492],[-9.264,-.185],
    [4.786,.999],[15.481,.517],[26.408,.056],[33.789,.211],
  ]
  for(const [u,v] of units)airUnit(s,u,v,1.171,1.278,15.238,16.593-.00105*u,detail)
  for(const k of [-1,1]){
    const t=s.turn(k>0?41.215:-38.83,.592,-k*Math.PI/2)
    marker(t.turn(1.496),13.835,'236','CE6',text)
    t.face(-1.322,-.748,12.884,13.661,.023,'#958d7b',LOUVER)
    if(detail)for(const x of [-2.551,-1.819,0,2.587])t.face(x,x+.017,y+.055,14.943,.011,joint)
  }
  classPaving(s,detail,true)
  healthBridge(g,detail)
}

function shade(s:Section,l:number,r:number,y:number,n:number,detail:boolean){
  // Both the low entrance surface and the paving beneath it appear in
  // the cloud. Keep the end bays open to light between the cross slats.
  const step=(r-l)/n
  for(const v of [-2.127,-.887,.366,1.612]){
    s.box((l+r)/2,y-.192,v,r-l,.198,.124,steel,ALUMINUM)
  }
  for(let i=0;i<n;i++)s.box(l+step*(i+.5),y-.052,-.26,step*.715,.106,4.127,eave)
  for(const x of [l+.096,r-.096])s.box(x,y-.184,-.26,.14,.171,4.112,aluminium,ALUMINUM)
  if(detail)for(let x=l+1.445;x<r-.37;x+=3.048)s.box(x,y-.341,-.26,.557,.093,.227,'#ffebce',LIGHT)
}

export function continuingFive(g:Batch,text?:Inscriptions,film?:Batch){
  const s=new Section(g,ceFiveGrid),detail=!!(text||film),y=ceFiveFloor
  const h=(x:number)=>13.673-.02164*Math.abs(x+.761)
  for(const [i,[[a,b],,[d,f]]] of fiveWalls.entries()){
    s.block(a,d,8.563,y-.039,b,f,kick,CONCRETE)
    s.block(a,d,y-.039,12.94,b,f,wall,PRECAST)
    const l=i===2?a:-16.034,r=i===2?d:15.12
    const rear=i===0?-6.673:b,front=i===1?6.11:f
    for(const [x,u] of [[l,-.761],[-.761,r]])roofPanel(s,x,u,rear,front,12.929,h,roof,eave,true)
  }
  shade(s,6.155,15.125,13.143,47,detail)
  shade(s,-16.034,-13.201,12.899,12,detail)
  for(const [v,t] of [[.015,14.729],[4.672,14.757]])airUnit(s,-2.559,v,1.192,1.32,13.473,t,detail)
  for(const k of [-1,1]){
    const outer=s.turn(0,k>0?5.865:-6.373,k>0?0:Math.PI)
    for(const a of [-12.96,-8.112,-3.264,1.584,6.432,11.28])glazing(outer.turn(a),y,1.284,detail)
    const side=s.turn(k>0?14.862:-15.899,0,-k*Math.PI/2)
    marker(side.turn(k>0?3.373:-3.373),11.873,'238','CE5',text)
    const end=s.turn(k>0?6.155:-13.201,-.26,-k*Math.PI/2)
    entrance(end,y,detail)
    for(const x of [-1.119,1.119])end.face(x-.407,x+.407,y+.401,y+2.111,.021,glass,GLASS)
    if(!detail)continue
    for(let u=-14.109;u<14.462;u+=2.424)outer.face(u,u+.021,y-.03,12.928,.012,joint)
    for(const x of [-4.932,-2.781,2.263,4.121])side.face(x,x+.02,y+.023,12.927,.009,joint)
  }
  for(const k of [-1,1]){
    const t=s.turn(0,k>0?-2.332:1.812,k>0?0:Math.PI)
    for(const x of [8.542,12.64])glazing(t.turn(k*x),y,.878,detail)
  }
  classPaving(s,detail,false)
}
