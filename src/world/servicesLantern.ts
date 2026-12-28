import {Section} from './construction'
import {ALUMINUM,GLASS,SANDED,WOOD,type Batch} from './mesh'
import {
  blockEnd,entryHead,redBack,redEnd,redTop,redZ,titleCorner,westGrade,westX,
} from './servicesPlan'
import {bone,burgundy,coral,frame,lens,offwhite,plaster,redMetal,reveal,right,silver,skin,tint,trim} from './servicesFabric'

export const lanternRows=Array.from({length:6},(_,i)=>3.743+1.151*i)
export const lanternColumns=[5.225,7.142,8.211,9.289,11.118]
// Head and sill edges were back-projected separately from the four leaves.
// Keep the film and the glazing stops at the original measured setbacks.
export const westLeaves=[[6.139,7.973],[8.235,10.096]] as const
export const doorHead=1.661,transomSill=1.913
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

// Only the shallow lit vestibule is visible. The entrance doors carry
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
    lens(t,mid,entryHead-.141,v,2.41,.023,.164,'#f3e9d3')
  }
  t.box(mid+.362,y+.588,-3.576,1.197,1.172,.542,'#725a47',WOOD)
  t.box(mid+.362,y+1.182,-3.576,1.245,.046,.606,'#d4ccbb')
}

function door(t:Section,a:number,b:number,detail:boolean,film?:Batch){
  const mid=(a+b)/2,n=doorHead,transom=transomSill,y=westGrade,w=b-a,v=-.194
  t.block(a,b,n,transom,-.392,-.132,plaster,SANDED)
  t.box(mid,n-.035,v+.049,w,.067,.104,trim,ALUMINUM)
  t.box(mid,transom-.013,v+.022,w+.017,.026,.163,silver,ALUMINUM)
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
    // The narrow dark surface header sits above two separate closers.
    t.box(x+.129*k,n-.187,v+.106,.321,.047,.084,trim,ALUMINUM)
    t.pipe([x-.068*k,n-.17,v+.117],[x+.053*k,n-.091,v+.081],.013,silver)
    t.box(x,n-.11,v+.088,.798,.009,.012,frame)
    t.box(x,y+.25,v+.088,.792,.009,.012,frame)
    for(const h of [y+.354,y+1.169,n-.372])
      t.box(mid+k*(w/2-.063),h,v+.076,.039,.118,.031,trim,ALUMINUM)
    t.box(mid+.074*k,y+1.111,v+.09,.115,.085,.086,silver,ALUMINUM)
    t.box(mid+.023*k,(y+n)/2,v+.081,.019,n-y,.029,trim,ALUMINUM)
    for(const h of [y+.868,y+1.048]){
      t.pipe([mid+.072*k,h,v+.036],[mid+.081*k,h,v+.175],.014,silver)
      t.pipe([mid+.081*k,h,v+.175],[mid+.098*k,h+.026,v+.18],.014,silver)
    }
    t.pipe([mid+.098*k,y+.89,v+.18],[mid+.098*k,y+1.072,v+.18],.014,silver)
  }
  // Both inner leaves carry a blue wheelchair symbol on the window.
  const side=mid<8?1:-1
  const a11y=t.turn(mid+side*.402,v+.011)
  const h=y+1.423
  a11y.box(0,h,0,.151,.151,.008,'#235285')
  const white='#e2e8e4'
  const dot=(u:number,d:number,r:number,color:string,z:number)=>{
    a11y.pipe([u,h+d,z],[u,h+d,z+.0025],r,color,10)
  }
  dot(-.014,.04,.011,white,.005)
  dot(-.016,-.017,.033,white,.006)
  dot(-.016,-.017,.024,'#235285',.009)
  a11y.box(-.01,h+.011,.013,.012,.041,.004,white)
  a11y.box(.008,h-.006,.013,.047,.012,.004,white)
  a11y.pipe([.031,h-.006,.014],[.048,h-.035,.014],.006,white)
  t.box(mid+.143,y+1.162,v+.012,.118,.082,.009,'#d3d2cc')
  t.box(mid+.142,y+1.157,v+.018,.074,.013,.004,'#686768')
  // Stainless automatic door marker above the blue decal.
  dot(0,.219,.047,'#a49b8c',.005)
  dot(0,.219,.039,frame,.009)
  a11y.box(0,h+.22,.012,.009,.043,.005,'#b5ae9e')
  a11y.box(0,h+.149,.011,.142,.012,.003,'#aaa291')
}

export function servicesLantern(s:Section,detail:boolean,film?:Batch){
  const t=s.turn(westX,0,right),y=westGrade
  lights(t,redZ,redBack,entryHead,lanternColumns,lanternRows,detail)
  if(film)foyer(t)
  const [[a0,b0],[a1,b1]]=westLeaves
  for(const [a,b] of [[redZ,a0],[b0,a1],[b1,redBack]])
    t.block(a,b,y-.42,entryHead,-.458,-.129,plaster,SANDED)
  for(const [a,b] of westLeaves)door(t,a,b,detail,film)
  t.block(redZ,redBack,y-.482,y,-.42,.126,bone,SANDED)
  t.box(8.185,entryHead-.009,-.056,4.278,.027,.136,burgundy,ALUMINUM)
  if(detail){
    for(const [u,h,c] of [[6.637,.496,offwhite],[6.684,.807,'#b8aa99']] as const){
      t.box(u,h,-.186,.219,.282,.008,c)
      for(let j=0;j<5;j++)
        t.box(u,h+.096-j*.021,-.181,.168-.009*(j%3),.007,.005,trim)
      t.box(u-.042,h-.073,-.18,.058,.043,.006,'#837261')
    }
    for(const u of [7.291,9.024]){
      t.box(u,entryHead-.022,.012,.252,.043,.113,frame,ALUMINUM)
      lens(t,u,entryHead-.043,.025,.182,.015,.067,'#efe3bf')
    }
  }
  // A single side opening can be picked out above the lower parapet.
  const left=s.turn(redEnd,redZ,Math.PI)
  lights(left,0,redEnd-westX,7.429,[redEnd+41.938],[9.566],detail)
  s.block(westX,-43.378,y-.4,7.429,redZ,redZ+.229,coral,SANDED)
  s.block(westX,redEnd,7.393,redTop-.047,redBack-.238,redBack,coral,SANDED)
  s.block(westX-.017,redEnd+.017,redTop-.047,redTop,redBack-.251,redBack+.011,redMetal,ALUMINUM)
  const far=s.turn(redEnd,redBack,-right)
  far.block(0,redBack-redZ,y-.441,redTop-.047,-.245,0,coral,SANDED)
  far.block(-.01,redBack-redZ+.01,redTop-.047,redTop,-.268,.013,redMetal,ALUMINUM)
}
