import {eastFloor} from './middleSite'
import {middleCourt} from './middleCourt'
import {Section} from './construction'
import type {Inscriptions} from './craft'
import {ALUMINUM,GLASS,LIGHT,LOUVER,type Batch} from './mesh'
import {surveys} from './surveySites'
import {cape,east,entryBack,hallBase,hallRoof,middleHalls,mirkwood,oriented,rearBack,
  service,southCape,west,type Hall,type Use} from './middlePlan'
import {middleRoof} from './middleRoof'

const clay='#d6976d',apricot='#dda175',sand='#e7bb91',cap='#927354'
const sash='#364743',bronze='#745538',stone='#d9bf99',spandrel='#c48660'
const night=['#51727c','#657e83','#597379','#5f797d']
const half=Math.PI/2

// One horizontal slider has narrow side lights and a wide fixed centre.
// On the close model the opening, reveal, sill and soffit replace the wall.
function light(s:Section,a:number,b:number,lo:number,hi:number,n:number,index:number){
  const g=s.g,p=s.at,d=.105,w=b-a
  s.face(a,b,lo,hi,-d,sash)
  const tint=night[index%night.length]
  s.face(a+.074,b-.074,lo+.075,hi-.07,.017-d,tint,GLASS,n>3?n:1)
  g.quad(p(a,lo,0),p(a,lo,-d),p(a,hi,-d),p(a,hi,0),spandrel)
  g.quad(p(b,lo,-d),p(b,lo,0),p(b,hi,0),p(b,hi,-d),clay)
  g.quad(p(a,hi,0),p(a,hi,-d),p(b,hi,-d),p(b,hi,0),spandrel)
  s.lid(a,b,-d,0,lo,stone)
  for(let j=1;j<n;j++){
    const x=a+w*(n===3?(j===1?.218:.782):j/n)
    s.face(x-.023,x+.023,lo+.04,hi-.04,.031-d,sash)
  }
  if(n>3)s.face(a,b,hi-.486,hi-.43,.035-d,sash)
}

// The exact subdivision away from the photographed east bays is inferred.
// All floor and roof heights use the same survey datum.
function rooms(s:Section,w:number,base:number,top:number,floor:number,kind:Use|undefined,
               color:string,near:boolean,index:number){
  if(!kind){s.face(0,w,base,top,0,color);return}
  const large=kind==='lounge'||kind==='full',short=kind==='short'
  const n=kind==='pair'||(short&&w>6)?2:1
  const width=large?w-1.01:short?Math.min(1.46,w*.57):Math.min(2.64,w/n-.49)
  const sill=floor+(large?.24:short?1.22:.91)
  const head=floor+(large?2.43:2.035)
  if(!near){
    s.face(0,w,base,top,0,color)
    for(let i=0;i<n;i++){
      const x=(i+.5)*w/n-width*.5
      s.face(x,x+width,sill,head,.034,sash)
      s.face(x+.075,x+width-.075,sill+.072,head-.073,.055,night[(index+i)%4],GLASS,large?6:1)
    }
    return
  }
  s.face(0,w,base,sill,0,color)
  s.face(0,w,head,top,0,color)
  let a=0
  for(let i=0;i<n;i++){
    const u=(i+.5)*w/n-width*.5
    s.face(a,u,sill,head,0,color)
    light(s,u,u+width,sill,head,large?Math.round(width/1.08):short?2:3,index+i)
    a=u+width
  }
  s.face(a,w,sill,head,0,color)
}

function coping(s:Section,w:number,h:number,near:boolean){
  if(!near)return
  s.face(0,w,h-.042,h+.09,.009,cap)
  s.lid(0,w,-.115,.009,h+.09,'#ded0b5',ALUMINUM)
  s.face(w,0,h,h+.09,-.115,'#d7c4ad')
}

function door(s:Section,w:number,y:number,top:number,h:Hall,main:boolean,text?:Inscriptions){
  const n=main?(h===southCape?2:3):1
  const pane=n===3?2.67:n===2?1.86:1.04
  const a=(w-pane)/2+(main?.277:0),b=a+pane
  s.face(0,a,y-1.74,top,0,apricot)
  s.face(b,w,y-1.74,top,0,apricot)
  s.face(a,b,y+2.236,top,0,apricot)
  s.face(a,b,y-1.74,y+.014,0,stone)
  s.face(a,b,y+.014,y+2.236,0,sash)
  for(let i=0;i<n;i++){
    const l=a+pane*i/n+.059,r=a+pane*(i+1)/n-.059
    s.face(l,r,y+.158,y+2.166,.011,main?'#486970':'#765445',main?GLASS:0)
    if(!text)continue
    if(i===n-1){
      s.box(r-.102,y+1.05,.058,.03,.43,.054,'#a6a995',ALUMINUM)
      s.box((l+r)/2,y+.154,.025,r-l,.164,.022,bronze)
    }
    s.face(l,r,y+1.855,y+1.918,.033,sash)
  }
  if(!text)return
  // Threshold and a separate narrow rail at the door head.
  s.block(a-.026,b+.026,y+.012,y+.03,0,.101,'#b3afa1',ALUMINUM)
  if(main){
    s.block(a-.04,b+.04,y+2.222,y+2.268,0,.105,sash)
    const x=a/2
    s.block(x-.49,x+.49,y+1.29,y+1.77,.01,.075,'#345350')
    text.put(s.at(x,y+1.583,.098),s.grid.angle,h.name.toUpperCase(),.824,.115,'#ffedc6')
    text.put(s.at(x,y+1.396,.098),s.grid.angle,h.code,.281,.115,'#fff6de')
  }
  s.box(b+.263,y+1.967,.073,.167,.31,.154,sash)
  s.face(b+.207,b+.319,y+1.88,y+2.07,.156,'#f3dea7',LIGHT)
  s.box(b+.16,y+1.136,.021,.077,.155,.042,'#273a3c')
  s.face(b+.144,b+.176,y+1.166,y+1.18,.046,'#b3c979',LIGHT)
}

function porch(s:Section,w:number,h:Hall,text?:Inscriptions){
  const y=hallBase(h),inset=entryBack+11.82,ceiling=h.low-.216
  const wall=s.turn(0,-inset)
  door(wall,w,y,ceiling,h,true,text)
  s.face(0,w,ceiling,h.low,0,sand)
  wall.turn(0,0,-half).face(-inset,0,y-1.1,ceiling,0,spandrel)
  wall.turn(w,0,half).face(0,inset,y-1.1,ceiling,0,spandrel)
  wall.lid(w,0,0,inset,ceiling,stone)
  if(text){
    wall.box(w*.48,ceiling-.044,inset*.54,.82,.083,.18,bronze)
    wall.lid(w*.48+.36,w*.48-.36,inset*.54-.06,inset*.54+.06,ceiling-.088,'#ffe6b6',LIGHT)
  }
}

// A flush utility door faces the lawn at the uphill end of the low
// projection. Keep it distinct from the recessed room and entrance bays.
function utility(wall:Section,h:Hall,w:number,near:boolean){
  const a=h.side===1?.59:w-1.64,b=a+1.05,low=h.low
  const y=low-(h.code==='545'?1.69:h.code==='549'?1.61:1.545)
  const head=y+2.124,top=low+1.13
  const base=low-4.18
  wall.face(0,a,base,top,0,sand)
  wall.face(b,w,base,top,0,sand)
  wall.face(a,b,base,y,0,stone)
  wall.face(a,b,head,top,0,sand)
  wall.face(a,b,y,head,0,sash)
  if(!near)return
  wall.face(a+.053,b-.053,y+.039,head-.058,.012,'#48605b')
  wall.block(a-.024,b+.024,y-.248,y+.017,0,.118,stone)
  wall.box(b-.144,y+1.042,.058,.143,.031,.064,'#bca886',ALUMINUM)
  wall.face(w*.5-.41,w*.5+.41,low-.14,low+.35,.026,'#796250',LOUVER,1,4)
}

function mainWings(s:Section,h:Hall,text?:Inscriptions){
  const near=!!text,low=h.low,high=hallRoof(h),floor=hallBase(h),upper=low+1.17
  const link=[...west,east[0],...east.slice(19).reverse()]
  s.edges(oriented(h,link),(wall,i,w)=>{
    if(i>=west.length&&i<link.length-1)return
    const use=west[i]?.[2]
    if(use==='join'&&h===mirkwood)return
    if(use==='porch')porch(wall,w,h,text)
    else if(i===link.length-1){
      wall.face(0,w,low-.198,low,0,apricot)
      wall.lid(w,0,rearBack-7.85,0,low-.198,stone)
    }else rooms(wall,w,floor-1.52,low,floor,use==='join'?'pair':use,apricot,near,i)
    coping(wall,w,low,near)
  })
  s.edges(oriented(h,east),(wall,i,w)=>{
    const use=east[i][2],finish=i===8?sand:clay
    const isReturn=i===17||i===18||i===19
    const above=use==='high'||use==='shared'
    const cut=use==='shared'?low+1.13:isReturn?low+.964:low
    if(i===6){
      const split=w*.49
      const offset=h.side===1?split:0
      const entry=wall.turn(offset)
      door(entry,w-split,eastFloor(h),low+1.12,h,false,text)
      const room=wall.turn(h.side===1?0:w-split)
      rooms(room,split,floor-1.5,low+1.12,low-1.61,'single',finish,near,2)
    }else if(!above){
      const kind=use==='inset'?undefined:use
      rooms(wall,w,floor-1.52,low+1.12,low-1.61,kind,finish,near,i+1)
    }
    // The upper storey turns at the back door. Continue only the solid
    // part of its side wall below the room crossing the rear walk.
    if(i===19){
      const offset=7.85-rearBack
      wall.face(h.side===1?0:offset,h.side===1?w-offset:w,low,cut,0,finish)
    }
    const kind=use==='lounge'?'full':use==='inset'?'pair':use==='high'?
      (w>5.95?'pair':w>2.9?'short':undefined):use==='shared'?undefined:use
    rooms(wall,w,above?cut:low+1.12,high,upper,kind,finish,near,i+3)

  })
  // Underside of the upper room crossing part of the secondary doorway.
  const back=h.side===1?s.turn(-1.19,rearBack):s.turn(2.10,-rearBack,Math.PI)
  door(back,3.29,floor,low-.198,h,false,text)
  const a=h.side===1?1.32:0,b=a+1.97
  back.lid(b,a,0,11.08-rearBack,low+.964,stone)
  back.face(a,b,low-.198,low+.964,0,apricot)
  const left=h.side===1?0:3.29,right=3.29-left
  const deep=11.08-rearBack,shallow=7.85-rearBack
  const lip=back.turn(h.side===1?a:b,0,-h.side*half)
  lip.face(h.side===1?-shallow:0,h.side===1?0:shallow,low-.198,low,0,apricot)
  coping(h.side===1?lip.turn(-shallow):lip,shallow,low,near)
  back.turn(right,0,h.side*half).face(h.side===1?0:-deep,h.side===1?deep:0,floor-1.5,low+.964,0,clay)
  back.turn(left,0,-h.side*half).face(h.side===1?-shallow:0,h.side===1?0:shallow,floor-1.5,low-.198,0,apricot)
  s.edges(oriented(h,service),(wall,i,w)=>{
    const use=service[i][2]
    if(use==='shared')return
    if(use==='service')utility(wall,h,w,near)
    else rooms(wall,w,floor-1.34,low+1.13,low-1.61,use,sand,near,i+1)
    coping(wall,w,low+1.13,near)
  })
}

function southResidence(s:Section,text?:Inscriptions){
  const h=southCape,floor=hallBase(h)
  s.edges(oriented(h,cape),(wall,i,w)=>{
    const use=cape[i][2]
    if(use==='shared')return
    const top=i>=10&&i<=13?13.71:h.low
    if(use==='exit')door(wall,w,floor,top,h,true,text)
    else rooms(wall,w,floor-1.6,top,floor,use,apricot,!!text,i)
    if(top===h.low)coping(wall,w,top,!!text)
  })
}

export const middleModels=Object.fromEntries(middleHalls.map(h=>[h.id,(g:Batch,text?:Inscriptions)=>{
  const s=new Section(g,surveys[h.id].axis)
  if(h===southCape)southResidence(s,text)
  else {mainWings(s,h,text);middleCourt(s,h,!!text)}
  middleRoof(s,h,!!text)
}]))
