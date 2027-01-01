import type {Section} from './construction'
import {ALLOY_SCREEN,ALUMINUM,GLASS,LIGHT,SANDED,SMOKED_GLASS,TERRAZZO,type XYZ} from './mesh'
import {floor,glass,head,threshold} from './airbPlan'
import {aluminium} from './airbBays'

const steel='#c4c8c7',web='#9a9f9f',wire='#777e80',glassTint='#467989'
const top=34.35,bottom=20.978
const projection=(y:number)=>1.551+.854*(y-bottom)/(top-bottom)

// Screen frames rectified against the three window bands behind them.
// Each pair of adjoining frames hangs at a different offset. At the two
// ends the mesh turns back to the façade in front of the outer brackets.
const rectangles=[
  [-.53,1.40,32.045,33.85],[.834,3.72,32.75,33.91],
  [1.17,3.78,30.38,31.42],[-.38,1.01,29.2,31.08],
  [-.71,1.90,28.34,29.35],[1.81,3.67,28.64,30.45],[2.775,3.83,26.44,29.02],
  [-.15,2.56,26.115,27.15],[-.58,.59,25.00,27.01],
  [1.55,3.36,23.96,25.76],[.54,2.36,24.01,24.975],[-.68,.61,22.95,24.35],
  [1.786,3.72,21.438,23.31],[.68,3.342,21.914,23.014],
]
function screens(t:Section,f:Section|undefined,detail:boolean){
  function panel(x0:number,x1:number,y:number,h:number,off:number,back=0){
    // The two sides are parallel in the sloping suspension plane.
    const a:XYZ=[x0,y,projection(y)+off-back],b:XYZ=[x1,y,projection(y)+off]
    const c:XYZ=[x1,h,projection(h)+off],d:XYZ=[x0,h,projection(h)+off-back]
    const w=Math.hypot(x1-x0,back),p=t.at
    if(f){
      const tint=back?'#959c9d':'#bdc3c3'
      f.g.quad(p(...b),p(...c),p(...d),p(...a),tint,ALLOY_SCREEN,w,h-y)
      f.g.quad(p(...a),p(...d),p(...c),p(...b),tint,ALLOY_SCREEN,w,h-y)
    }
    // Rectangular edge extrusions with a narrow, bright leading edge.
    if(back){
      for(const end of [a,c])t.box(end[0],end[1],end[2]+(end===a?1:-1)*back/2,.028,.038,back,steel,ALUMINUM)
    }else{
      t.box((x0+x1)/2,y,a[2],w+.03,.036,.025,steel,ALUMINUM)
      t.box((x0+x1)/2,h,d[2],w+.03,.036,.025,steel,ALUMINUM)
    }
    if(detail){
      t.pipe(a,d,.021,steel,5)
      t.pipe(b,c,.021,steel,5)
    }else{
      for(const [l,r] of [[b,c],[d,a]])t.g.quad(p(...l),p(...r),
        p(r[0]-.035,r[1],r[2]),p(l[0]-.035,l[1],l[2]),steel,ALUMINUM)
    }
  }
  rectangles.forEach(([l,r,y,h],i)=>panel(l,r,y,h,.053*(i%3-1)))
  if(!detail)return
  for(const x of [glass.a,glass.b]){
    for(const [lo,hi] of [[21.24,23.6],[26.42,28.71],[30.86,33.76]])panel(x,x,lo,hi,0,.981)
  }
  for(const x of [glass.a,-.35,.54,1.36,2.358,3.43,glass.b]){
    t.pipe([x,bottom,projection(bottom)],[x,top,projection(top)],.008,wire,4)
    for(const y of [bottom+.17,top-.17])t.pipe([x,y-.086,projection(y-.086)],[x,y+.086,projection(y+.086)],.018,web,5)
  }
}

// Four cantilevers per canopy. The lower flanges taper to a slim nose.
// Glass between the steel webs is visible from above and below.
function canopy(t:Section,f:Section|undefined,y:number,detail:boolean){
  const v=2.811,d=y===bottom?.346:.274
  const {a,b}=glass,step=(b-a)/3
  const p=t.at
  for(let i=0;i<4;i++){
    const x=a+i*step
    if(detail){
      t.box(x,y-.011,v/2,.112,.022,v,steel,ALUMINUM)
      t.box(x,y-d/2,.033,.164,d+.086,.086,web,ALUMINUM)
      t.box(x,y-.062,v,.112,.122,.036,steel,ALUMINUM)
      for(const dir of [-1,1]){
        const u=x+dir*.016
        const face=[p(u,y,0),p(u,y,v),p(u,y-.117,v),p(u,y-d,0)]
        if(dir<0)face.reverse()
        t.g.quad(face[0],face[1],face[2],face[3],web,ALUMINUM)
      }
      t.g.quad(p(x-.056,y-d,0),p(x+.056,y-d,0),p(x+.056,y-.117,v),p(x-.056,y-.117,v),steel,ALUMINUM)
    }else t.box(x,y-.087,v/2,.111,.174,v,web,ALUMINUM)
    if(i===3)continue
    if(detail)for(let j=1;j<=2;j++)t.box(x+step/2,y-.056,j*v*.32,step,.074,.057,steel,ALUMINUM)
    if(!f)t.block(x+.04,x+step-.04,y-.058,y-.023,.022,v-.124,'#648386',GLASS)
    else{
      f.lid(x+.025,x+step-.025,.04,v-.12,y-.023,'#849fa1',SMOKED_GLASS)
      f.g.quad(p(x+.025,y-.035,.04),p(x+step-.025,y-.035,.04),
        p(x+step-.025,y-.035,v-.12),p(x+.025,y-.035,v-.12),'#859f9f',SMOKED_GLASS)
    }
  }
  t.box((a+b)/2,y-.026,projection(y),b-a,.082,.079,steel,ALUMINUM)
  if(y===top)t.box((a+b)/2,y-.031,v+.047,b-a+.2,.176,.087,web,ALUMINUM)
}

function vestibule(t:Section,f:Section|undefined,detail:boolean){
  const {a,b,centre}=threshold,lo=floor,hi=head
  const transom=19.884,p=t.at
  const frames=[a,-.571,centre-.936,centre+.936,3.663,b]
  if(detail&&f){
    t.lid(a,b,-3.3,.003,lo,'#aea398',TERRAZZO)
    t.g.quad(p(a,hi,-3.33),p(b,hi,-3.33),p(b,hi,0),p(a,hi,0),'#bebcb5',SANDED)
    t.block(a-.093,a,lo,hi,-3.3,.004,'#a19785',SANDED)
    t.block(b,b+.093,lo,hi,-3.3,.004,'#a19785',SANDED)
    t.face(a,b,lo,hi,-3.29,'#677372')
    t.ribbon(a+.62,b-.62,lo,transom,-3.273,4,'#30414b',web,.084,19.493)
    for(const x of [.25,1.55,2.85]){
      t.post(x,hi-.02,-.49,.078,.042,'#fff6dd',8,.08,LIGHT)
      t.box(x,hi-.02,-2.24,1.08,.058,.186,'#fff3db',LIGHT)
    }
    f.face(a,b,lo,hi,-.042,glassTint,SMOKED_GLASS,4)
  }else t.face(a,b,lo,hi,-.042,glassTint,GLASS,4)
  for(const x of frames)t.box(x,(lo+hi)/2,.007,.079,hi-lo,.143,steel,ALUMINUM)
  for(const y of [lo+.041,transom,hi-.046])t.box(centre,y,0,b-a,.093,.152,aluminium,ALUMINUM)
  for(const dir of [-1,1]){
    const x=centre+dir*.468
    t.box(x+.01*dir,lo+.116,.058,.899,.228,.093,steel,ALUMINUM)
    t.box(x,transom-.097,.058,.913,.096,.093,steel,ALUMINUM)
    t.box(centre+dir*.052,(lo+transom-.091)/2,.047,.099,transom-lo-.091,.116,steel,ALUMINUM)
    if(!detail)continue
    t.box(centre+dir*1.753,lo+.972,0,1.61,.062,.142,aluminium,ALUMINUM)
    const hx=centre+dir*.126
    t.pipe([hx,lo+.967,.172],[hx,lo+1.224,.172],.016,'#48545a')
    for(const y of [lo+.967,lo+1.224])t.pipe([hx,y,.101],[hx,y,.172],.016,'#606561')
    t.box(x,lo+1.402,.009,.158,.216,.019,dir<0?'#214776':'#6d7986')
    t.box(x,lo+1.461,.021,.122,.017,.009,'#ece3cc')
  }
  if(detail){
    t.lid(a,b,-.033,.21,lo+.012,aluminium,ALUMINUM)
    for(const x of [-1.866,5.017]){
      t.post(x,19.969,.686,.231,.167,'#393d43',14,.235,ALUMINUM)
      t.post(x,19.884,.768,.121,.008,'#ffedbc',10,.119,LIGHT)
    }
  }
}
export function airbPortal(t:Section,f:Section|undefined,detail:boolean){
  vestibule(t,f,detail)
  canopy(t,f,bottom,detail)
  canopy(t,f,top,detail)
  screens(t,f,detail)
}
