import {Section} from './construction'
import type {Inscriptions} from './craft'
import {ALUMINUM,COATED_GLASS,FOYER,GLASS,LIGHT,LOUVER,MEMBRANE,SOLAR,STANDING_SEAM,WOOD,type Batch} from './mesh'
import {trailerGrid} from './surveySites'
import {east,floor,northTrailer,panels,roofHeight,southTrailer,west,type Trailer} from './socialTrailerPlan'

const grey='#ccd0d4',trim='#dee0df',steel='#5c6978',seal='#2e3639'
const bottom=3.8,sill=6.083,head=7.536,ceiling=8.044,band=7.788,eave=8.306

// The ridge runs across the short dimension. Bright returns on the
// membrane fit two 2% falls, with a slightly different break per unit.
function roof(s:Section,t:Trailer,detail:boolean){
  const {g,at}=s,n=t.a-.337,f=t.b+.338
  const rim=(u:number,v:number,h=0)=>at(u,roofHeight(t,u)+h,v)
  for(const [l,r] of [[west-.723,t.ridge],[t.ridge,east+.712]]){
    const vertices=[[l,n],[l,f],[r,f],[r,n]]
    for(let j=0;j<4;j++){
      if(j===(l===t.ridge?0:2))continue
      const [a,b]=vertices[j],[c,d]=vertices[(j+1)%4]
      g.quad(rim(a,b,-.155),rim(c,d,-.155),rim(c,d),rim(a,b),steel,ALUMINUM)
    }
    g.quad(rim(l,n),rim(l,f),rim(r,f),rim(r,n),'#e0dfd8',MEMBRANE,r-l,f-n)
    g.quad(rim(l,n,-.155),rim(r,n,-.155),rim(r,f,-.155),rim(l,f,-.155),trim)
    for(const v of [t.a,t.b]){
      const a=Math.max(west,l),b=Math.min(east,r)
      const x=v===t.a?b:a,z=v===t.a?a:b
      g.quad(at(x,eave,v),at(z,eave,v),rim(z,v,-.155),rim(x,v,-.155),grey)
    }
  }
  for(const u of [west,east]){
    const a=u===west?t.a:t.b,b=u===west?t.b:t.a
    g.quad(at(u,eave,a),at(u,eave,b),rim(u,b,-.155),rim(u,a,-.155),grey)
  }
  if(t!==northTrailer)return
  // The four repeated sawteeth rise eastwards. The 4 x 4 layout and
  // uncovered strip beside the ridge are also distinct in both orthos.
  for(let i=0;i<4;i++){
    const {u,v,pitch,width,length,gap}=panels
    const x=u+i*pitch,z=v+4*length+3*gap,r=x+width
    const lo=roofHeight(t,x)+.042,hi=roofHeight(t,r)+.187
    const point=(u:number,v:number,drop=0)=>at(u,lo+(hi-lo)*(u-x)/width-drop,v)
    const a=point(x,v),b=point(x,z),c=point(r,z),d=point(r,v)
    g.quad(a,b,c,d,'#344854',SOLAR,1,4)
    if(!detail)continue
    for(let k=0;k<=4;k++){
      const p=k===0?v+.021:k===4?z-.021:v+k*(length+gap)-gap*.5
      g.quad(point(x,p-.021,-.006),point(x,p+.021,-.006),point(r,p+.021,-.006),point(r,p-.021,-.006),trim,ALUMINUM)
    }
    for(const u of [x,r]){
      const p=u===x?v:z,q=u===x?z:v
      g.quad(point(u,p,.037),point(u,q,.037),point(u,q),point(u,p),trim,ALUMINUM)
    }
    g.quad(point(x,v,.037),point(r,v,.037),point(r,z,.037),point(x,z,.037),seal)
    for(const w of [v,z]){
      const l=w===v?r:x,h=w===v?x:r
      g.quad(point(l,w,.037),point(h,w,.037),point(h,w),point(l,w),trim,ALUMINUM)
    }
    for(const w of [v+.52,z-.52])
      s.box(r-.13,hi-.116,w,.044,.166,.04,steel,ALUMINUM)
  }
}

type Opening=[centre:number,kind:'window'|'door',shade?:number]
const windowAt=(x:number,shade=0):Opening=>[x,'window',shade]
const doorAt=(x:number):Opening=>[x,'door']

function frame(s:Section,x:number,lo:number,hi:number,w:number,jamb:number,detail:boolean){
  const ring=(k:number,z:number)=>[s.at(x-w+k,lo+k,z),s.at(x+w-k,lo+k,z),
    s.at(x+w-k,hi-k,z),s.at(x-w+k,hi-k,z)]
  let a=ring(0,0)
  function strip(k:number,v:number,c:string){
    const b=ring(k,v)
    for(let i=0;i<4;i++){
      const j=(i+1)%4
      s.g.quad(a[i],a[j],b[j],b[i],c,ALUMINUM)
    }
    a=b
  }
  if(detail)strip(0,.034,steel)
  strip(jamb,.035,steel)
  strip(jamb,-.107,seal)
}

function wall(s:Section,glass:Section|undefined,l:number,r:number,holes:Opening[],detail:boolean){
  // Preserve the board groove alignment across lintels and the crawlspace.
  const panel=(a:number,b:number,y:number,h:number)=>{
    s.face(a,b,y,h,0,grey,STANDING_SEAM)
    const u=(x:number)=>(x-l)*.465/.2032
    s.g.mapUV(u(b),y,u(b),h,u(a),h,u(a),y)
    if(glass&&h>floor)s.face(b,a,Math.max(y,floor),h,-.105,'#b58049',WOOD)
  }
  const pane=(a:number,b:number,y:number,h:number)=>{
    if(glass)glass.face(a,b,y,h,-.092,'#789298',COATED_GLASS)
    else s.face(a,b,y,h,-.092,'#58686b',GLASS)
  }
  let start=l
  for(const [x,kind,shade] of holes){
    const door=kind==='door',w=door ? .514 : .534,j=door ? .047 : .091
    const lo=door?floor-.039:sill,hi=door?floor+2.129:head
    panel(start,x-w,bottom,eave)
    panel(x-w,x+w,bottom,lo)
    panel(x-w,x+w,hi,eave)
    start=x+w
    frame(s,x,lo,hi,w,j,detail)
    const a=x-w+j,b=x+w-j
    if(!door){
      pane(a,b,lo+j,hi-j)
      if(glass&&shade){
        const hem=hi-j-(hi-lo-2*j)*shade
        s.face(a,b,hem,hi-j,-.155,'#e4d4b4',FOYER)
        s.face(b,a,hem,hi-j,-.155,'#e2d8ba')
        s.face(a,b,hem-.024,hem,-.15,trim)
        if(shade>.7){
          for(let i=1;i<8;i++){
            const y=hem+(hi-j-hem)*i/8
            s.face(a,b,y-.007,y,-.152,'#a6a192')
          }
        }
      }
      continue
    }
    // Flush metal leaves with a small square vision light and a kick plate.
    const left=x-.127,right=x+.127,low=floor+1.42,high=low+.254
    const leaf=(a:number,b:number,y:number,h:number)=>{
      s.face(a,b,y,h,-.054,'#b9c1c6')
      if(glass)s.face(b,a,y,h,-.111,'#babdbb')
    }
    leaf(a,left,lo+j,hi-j)
    leaf(right,b,lo+j,hi-j)
    leaf(left,right,lo+j,low)
    leaf(left,right,high,hi-j)
    if(glass){
      pane(left,right,low,high)
      s.lid(left,right,-.111,-.054,low,steel)
      s.lid(right,left,-.111,-.054,high,steel)
    }else s.face(left,right,low,high,-.054,'#576468',GLASS)
    if(detail){
      s.face(a,b,lo+j,lo+.29,-.05,'#777f7f',ALUMINUM)
      s.box(a+.087,floor+1.033,-.026,.057,.12,.087,steel,ALUMINUM)
      s.box(a+.146,floor+1.015,.014,.148,.029,.027,trim,ALUMINUM)
      for(const u of [left,right]){
        const d=u===left?-.021:.021
        s.block(Math.min(u,u+d),Math.max(u,u+d),low,high,-.118,-.047,steel)
      }
      s.face(left-.02,right+.02,high,high+.026,-.05,steel)
      s.face(left-.02,right+.02,low-.026,low,-.05,steel)
    }
  }
  panel(start,r,bottom,eave)
  if(!detail)return
  for(const x of [l+.031,r-.031])s.block(x-.031,x+.031,bottom,eave,0,.027,trim)
  s.block(l,r,band,band+.083,0,.026,trim)
  s.block(l,r,floor-.284,floor-.16,0,.026,trim)
  for(let x=l+.628;x<r-.43;x+=2.985){
    s.face(x-.167,x+.167,floor-.387,floor-.309,.013,seal,LOUVER)
  }
}

// OIT's classroom views show wood panelling, inset fluorescent panels
// and tablet desks. Only the silhouettes visible from outside are needed.
function rooms(s:Section,t:Trailer){
  const {a,b,split}=t
  s.lid(west,east,a,b,floor,'#776b5e')
  s.lid(east,west,a,b,ceiling,'#ebe7da',FOYER)
  s.block(split-.06,split+.06,floor,ceiling,a+.068,b-.068,'#b08554',WOOD)
  for(const [l,r] of [[west,split],[split,east]]){
    const facingEast=r===split
    const master=facingEast?r-.091:l+.091
    const q=s.turn(master,(a+b)/2,facingEast?Math.PI/2:-Math.PI/2)
    q.face(-2.38,2.38,floor+.95,floor+2.142,0,'#dcded4',FOYER)
    q.box(.582,floor+.45,.89,1.49,.901,.711,'#705647',WOOD)
    for(const u of [.22,.5,.78])for(const v of [a+1.72,b-1.72]){
      const x=l+(r-l)*u
      s.lid(x+.595,x-.595,v-.285,v+.285,ceiling-.016,'#fff9e1',LIGHT)
    }
    for(let row=0;row<(r-l-2.7)/1.41;row++)for(let k=-2;k<=2;k++){
      const x=k*1.164,z=2.137+1.41*row
      q.face(x-.18,x+.18,floor+.39,floor+.88,z,'#68747d')
      q.face(x+.18,x-.18,floor+.39,floor+.88,z,'#6b7e89')
      q.lid(x-.273,x+.15,z-.568,z-.163,floor+.715,'#d6d0c4')
    }
  }
}

function endSigns(s:Section,t:Trailer,text:Inscriptions){
  const north=t===northTrailer
  const x=north ? .287 : -3.396,h=7.438
  s.box(x,h,.042,.647,.339,.071,'#3b3330')
  text.put(s.at(x,h+.079,.082),s.grid.angle,'SOCIAL SCIENCE',.588,.088,'#f0e9db')
  text.put(s.at(x,h-.006,.082),s.grid.angle,'TRAILER',.316,.084,'#f0e9db')
  text.put(s.at(x,h-.097,.082),s.grid.angle,north?'ROOMS 102-103':'ROOMS 100-101',.479,.066,'#f0e9db')
  if(north)text.put(s.at(6.466,7.665,.044),s.grid.angle,'203',.403,.212,'#252932')
  else{
    s.box(x,7.961,.086,.223,.182,.143,seal)
    s.lid(x+.09,x-.09,.043,.159,7.867,'#ffefcf',LIGHT)
  }
}

function model(t:Trailer){
  return (g:Batch,text?:Inscriptions,film?:Batch)=>{
    const s=new Section(g,trailerGrid),glass=film&&new Section(film,trailerGrid)
    const detail=!!(text||glass),n=t===northTrailer
    const side=(v:number,sign:number,holes:Opening[])=>{
      const a=sign>0?0:Math.PI
      wall(s.turn(0,v,a),glass?.turn(0,v,a),sign>0?west:-east,sign>0?east:-west,
        holes.map(([x,k,h])=>[x*sign,k,h] as Opening).sort((a,b)=>a[0]-b[0]),detail)
    }
    side(t.a,-1,n?[
      windowAt(-6.958,.087),doorAt(-3.934),windowAt(-.831,.092),windowAt(2.179,.15),
      windowAt(5.251,.14),windowAt(8.273,.19),
    ]:[
      windowAt(-6.87,.861),doorAt(-3.939),windowAt(-.892,.983),
      windowAt(2.185,.314),doorAt(4.661),windowAt(8.246,.972),
    ])
    side(t.b,1,n?[
      windowAt(-6.89,.948),doorAt(-3.939),doorAt(-.894),doorAt(5.984),
    ]:[
      windowAt(-6.87,.375),doorAt(-3.939),windowAt(-.892,.954),
      windowAt(2.185,.971),doorAt(4.661),windowAt(8.246,.962),
    ])
    const end=s.turn(east,0,-Math.PI/2)
    wall(end,glass?.turn(east,0,-Math.PI/2),-t.b,-t.a,
      [windowAt(-t.b+1.79,.973),windowAt(-t.a-1.84,n ? .21 : .981)],detail)
    wall(s.turn(west,0,Math.PI/2),glass?.turn(west,0,Math.PI/2),t.a,t.b,[],detail)
    roof(s,t,detail)
    if(detail&&!n){
      for(const u of [5.292,-3.292]){
        s.box(u,7.572,t.a-.072,.134,.216,.136,seal)
        s.lid(u+.057,u-.057,t.a-.134,t.a-.014,7.46,'#ffe6bb',LIGHT)
      }
    }
    if(glass)rooms(s,t)
    if(text)endSigns(end,t,text)
  }
}

export const trailerModels={
  [northTrailer.id]:model(northTrailer),
  [southTrailer.id]:model(southTrailer),
}
