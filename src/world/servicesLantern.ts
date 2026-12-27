import {Section} from './construction'
import {ALUMINUM,GLASS,LIGHT,SANDED,WOOD,type Batch} from './mesh'
import {
  blockEnd,entryHead,redBack,redEnd,redTop,redZ,titleCorner,westGrade,westX,
} from './servicesPlan'
import {bone,burgundy,coral,frame,offwhite,plaster,redMetal,reveal,right,silver,skin,tint,trim} from './servicesFabric'

export const lanternRows=Array.from({length:6},(_,i)=>3.793+1.145*i)
export const lanternColumns=[5.236,7.156,8.222,9.302,11.136]
const sill=.222

// Give the plaster on both sides of each jamb exactly the same end
// vertices as the reveals. A single full-height edge beside six short
// ones can leave bright subpixel cracks when rasterised from below.
function lights(t:Section,a:number,b:number,y:number,columns:number[],rows:number[],detail:boolean){
  const top=redTop-.046
  const panel=(x:number,end:number,low:number,high:number)=>skin(t,x,end,low,high,.246,coral)
  const levels=[y,...rows.flatMap(h=>[h-sill,h+sill]),top]
  const pier=(x:number,end:number)=>{
    for(let i=1;i<levels.length;i++)panel(x,end,levels[i-1],levels[i])
  }
  reveal(t,a,b,y,top,.246,coral,SANDED,false)
  let edge=a
  for(const u of columns){
    const left=u-sill,right=u+sill
    if(columns===lanternColumns)for(const split of [blockEnd[1],titleCorner[1]]){
      if(split<=edge||split>=left)continue
      pier(edge,split)
      edge=split
    }
    pier(edge,left)
    let low=y
    for(const h of rows){
      panel(left,right,low,h-sill)
      reveal(t,left,right,h-sill,h+sill,.246,coral)
      t.face(left,right,h-sill,h+sill,-.121,'#303441',GLASS)
      if(detail){
        for(const k of [-1,1]){
          t.box(u+k*.208,h,-.105,.027,.444,.084,frame,ALUMINUM)
          t.box(u,h+k*.205,-.1,.391,.034,.093,trim,ALUMINUM)
        }
        t.box(u,h-.222,-.051,.451,.013,.126,redMetal,ALUMINUM)
      }
      low=h+sill
    }
    panel(left,right,low,top)
    edge=right
  }
  pier(edge,b)
  t.block(a-.009,b+.009,redTop-.046,redTop,-.263,.014,redMetal,ALUMINUM)
}

// Invent only the shallow visible vestibule. The entrance doors carry
// recessed rails, paired pulls, closers and independently divided transoms.
function foyer(t:Section){
  const y=westGrade,x=blockEnd[1],b=titleCorner[1],mid=(x+b)/2
  t.block(x-.09,b+.09,y-.221,y,-4.217,-.161,'#9d9283')
  t.block(x-.11,b+.11,y,entryHead,-4.381,-4.155,'#cac0ab')
  t.block(x,b,entryHead-.047,entryHead+.086,-4.289,-.196,offwhite)
  for(const u of [x,b])t.box(u,(y+entryHead)/2,-2.206,.156,entryHead-y,4.041,plaster)
  t.box(mid,y+.009,-1.146,3.667,.017,1.783,'#424143')
  for(const u of [x+.7,b-.7]){
    t.box(u,y+1.142,-4.088,1.14,2.285,.197,'#956e50',WOOD)
    t.box(u,y+1.665,-3.982,.782,.816,.035,trim)
    t.face(u-.348,u+.348,y+1.32,y+1.984,-3.962,tint,GLASS)
  }
  for(const v of [-1.32,-3.193]){
    t.box(mid,entryHead-.087,v,2.62,.09,.272,'#6b665d')
    t.box(mid,entryHead-.141,v,2.41,.023,.164,'#f3e9d3',LIGHT)
  }
  t.box(mid+.362,y+.588,-3.576,1.197,1.172,.542,'#725a47',WOOD)
  t.box(mid+.362,y+1.182,-3.576,1.245,.046,.606,'#d4ccbb')
}

function door(t:Section,a:number,b:number,detail:boolean,film?:Batch){
  const mid=(a+b)/2,n=1.518,transom=1.918,y=westGrade,w=b-a,v=-.194
  t.block(a,b,n,transom,-.392,-.132,plaster,SANDED)
  const pane=film?new Section(film,t.grid):t
  pane.face(a,b,y+.06,n,v,tint,GLASS,2)
  pane.face(a,b,transom,entryHead,v-.022,tint,GLASS,2)
  for(const u of [a,mid,b]){
    t.box(u,(y+n)/2,v+.015,u===mid?.076:.099,n-y,.119,frame,ALUMINUM)
    t.box(u,(transom+entryHead)/2,v,u===mid?.054:.07,entryHead-transom,.103,trim,ALUMINUM)
  }
  for(const [h,d] of [[y+.127,.248],[n-.081,.168],[transom+.041,.088],[entryHead-.045,.091]]){
    t.box(mid,h,v+.009,w,d,.138,frame,ALUMINUM)
  }
  t.box(mid,y+.012,-.16,w+.053,.027,.333,silver,ALUMINUM)
  if(!detail)return
  for(const k of [-1,1]){
    const x=mid+k*w/4
    t.box(x,y+1,v+.017,w*.452,.072,.138,trim)
    t.box(x+.144*k,n-.077,v+.102,.272,.042,.09,trim)
    t.box(mid+.074*k,y+1.111,v+.09,.115,.085,.086,silver,ALUMINUM)
    t.box(mid+.023*k,(y+n)/2,v+.081,.019,n-y,.029,trim,ALUMINUM)
    for(const h of [y+.868,y+1.048]){
      t.pipe([mid+.072*k,h,v+.036],[mid+.081*k,h,v+.175],.014,silver)
      t.pipe([mid+.081*k,h,v+.175],[mid+.098*k,h+.026,v+.18],.014,silver)
    }
    t.pipe([mid+.098*k,y+.89,v+.18],[mid+.098*k,y+1.072,v+.18],.014,silver)
  }
  // Small accessibility decals. No simulated text pasted into the glazing.
  t.box(mid+.32,y+1.382,v+.007,.147,.148,.009,'#205088')
  t.box(mid+.318,y+1.375,v+.013,.053,.054,.004,'#e2ebe7')
}

export function servicesLantern(s:Section,detail:boolean,film?:Batch){
  const t=s.turn(westX,0,right),y=westGrade
  lights(t,redZ,redBack,entryHead,lanternColumns,lanternRows,detail)
  if(film)foyer(t)
  for(const [a,b] of [[redZ,6.118],[7.917,8.229],[10.168,redBack]])
    t.block(a,b,y-.42,entryHead,-.458,-.129,plaster,SANDED)
  for(const [a,b] of [[6.118,7.917],[8.229,10.168]])door(t,a,b,detail,film)
  t.block(redZ,redBack,y-.482,y,-.42,.126,bone,SANDED)
  t.box(8.185,entryHead-.009,-.056,4.278,.027,.136,burgundy,ALUMINUM)
  if(detail){
    t.box(6.621,.381,-.186,.219,.282,.008,offwhite)
    t.box(6.672,.695,-.186,.193,.267,.008,'#c5b999')
    for(const h of [.334,.39,.448])t.box(6.625,h,-.181,.161,.006,.006,trim)
  }
  // A single side opening can be picked out above the lower parapet.
  const left=s.turn(redEnd,redZ,Math.PI)
  lights(left,0,redEnd-westX,7.429,[redEnd+41.86],[9.508],detail)
  s.block(westX,-43.378,y-.4,7.429,redZ,redZ+.229,coral,SANDED)
  s.block(westX,redEnd,7.393,redTop-.047,redBack-.238,redBack,coral,SANDED)
  s.block(westX-.017,redEnd+.017,redTop-.047,redTop,redBack-.251,redBack+.011,redMetal,ALUMINUM)
  const far=s.turn(redEnd,redBack,-right)
  far.block(0,redBack-redZ,y-.441,redTop-.047,-.245,0,coral,SANDED)
  far.block(-.01,redBack-redZ+.01,redTop-.047,redTop,-.268,.013,redMetal,ALUMINUM)
}
