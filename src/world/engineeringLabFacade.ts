import { Section } from './construction'
import { ALUMINUM, GLASS, LIGHT, RIBS, SMOKED_GLASS, type Batch } from './mesh'
import { channelLetters } from './studentLetters'
import { charcoal, cream, depth, entry, frame, glass, half, head, joint, lip,
  maroon, metal, pitch, pocket, scarlet, sill, stone } from './engineeringLabPlan'

const bottom=10.48,cap=20.46,front=-.046
const quarter=Math.PI/2

// The horizontal reveals stop short of the blank corner on either side
// of the building name. Keep the shadow line even at oblique angles.
function panel(t:Section,l:number,r:number,detail:boolean,y=bottom,h=cap,
  back=-.61,start=l,end=r){
  if(!detail){
    t.block(l,r,y,h,back,0,stone)
    return
  }
  t.block(l,r,y,h,back,front,joint)
  let low=y
  for(const a of [14.046,17.006,head,h]){
    if(a<=y||a>h)continue
    const high=a===h?a:a-.029
    t.block(l,r,low,high,front,0,stone)
    if(a<h&&a<head){
      if(start>l)t.block(l,start,high,a+.029,front,0,stone)
      if(end<r)t.block(end,r,high,a+.029,front,0,stone)
    }
    low=a+.029
  }
}

function highGlass(t:Section,l:number,r:number,n:number,detail:boolean){
  t.block(l,r,17.011,19.111,-.63,-.273,'#292c29')
  if(detail)t.ribbon(l,r,17.051,19.064,-.18,n,glass,maroon,.079)
  else t.face(l,r,17.023,19.082,-.075,glass,GLASS,n)
  t.block(l,r,16.96,17.024,-.29,.019,maroon)
  t.block(l,r,19.082,19.135,-.27,.01,scarlet)
}

function vestibule(t:Section,detail:boolean,film?:Batch){
  const w=(entry.outer-entry.inner)/2,b=entry.back-depth,d=.905
  // The two storey glazed wall is set well behind the end panels.
  t.block(-w,w,head,cap,b-.35,0,stone)
  t.block(-w,w,bottom,sill,b-.31,.013,joint)
  for(const side of [-1,1]){
    t.box(side*(w+.175),15.31,b/2-.241,.35,9.37,-b-.32,cream)
  }
  t.block(-w,w,sill,head,b-.989,b-.337,'#2e2b27')
  if(!detail){
    t.ribbon(-w,w,sill,head,b,5,glass,maroon,.079,16.58)
    return
  }
  t.block(-w,w,sill,sill+.234,b-.18,b+.021,maroon)
  const clear=film?new Section(film,t.grid):t
  const panes=(l:number,r:number,y:number,h:number)=>{
    clear.face(l,r,y,h,b,film?'#687577':glass,film?SMOKED_GLASS:GLASS)
  }
  const posts=[-w,-1.535,-d,0,d,1.535,w]
  for(let j=0;j<posts.length;j++){
    const u=posts[j],y=Math.abs(u)<d?14.13:sill
    t.box(u,(head+y)/2,b+.017,.054,head-y,.135,maroon)
    if(!j)continue
    const l=posts[j-1]
    panes(l,u,14.133,head)
    if(l>=d||u<=-d)panes(l,u,sill+.233,14.133)
  }
  for(const y of [13.005,14.137,15.388,16.944,18.533,19.969]){
    t.box(0,y,b+.053,w*2,.06,.12,maroon)
  }
  for(const a of [-1,1]){
    const x=a*d/2
    t.box(x,13.062,b+.056,d-.015,2.232,.124,frame,ALUMINUM)
    t.face(x-.366,x+.366,12.193,14.072,b+.131,'#404949',GLASS)
    t.box(x,12.855,b+.159,.761,.088,.072,metal,ALUMINUM)
    t.box(a*.157,12.999,b+.234,.026,.36,.036,charcoal)
    for(const h of [12.83,13.159])t.box(a*.157,h,b+.174,.036,.03,.146,charcoal)
    t.box(a*1.124,13.42,b+.094,.209,.343,.072,'#3c3832')
    t.box(a*1.124,13.475,b+.136,.159,.104,.021,'#c4b790')
    t.box(a*1.119,head-.029,b*.54,.189,.068,.7,'#938c7b')
    t.box(a*1.119,head-.063,b*.54,.131,.012,.559,'#ffefca',LIGHT)
  }
  t.box(-w+.022,13.523,b*.495,.067,.315,.546,'#433936')
  t.box(0,sill+.013,b+.119,1.84,.027,.49,metal,ALUMINUM)
}

function visor(s:Section,detail:boolean){
  // A narrow triangular portico. Its outside edge is also the sign face.
  const x=-18.213,v=-25.831,end=-22.34,y=14.668,h=15.51
  const length=Math.hypot(v+depth,x-end),angle=Math.atan2(-depth-v,end-x)
  const t=s.turn(x,v,angle),p=s.at
  s.g.tri(p(x,h,v),p(end,h,-depth),p(x,h,-depth),cream)
  s.g.tri(p(x,y,-depth),p(end,y,-depth),p(x,y,v),'#ccbea1')
  s.turn(x,v,quarter).block(0,-depth-v,y,h,-.343,.004,lip)
  t.block(0,length,y,h,-.125,.015,stone)
  t.block(0,length,y-.038,y+.052,-.161,.038,lip)
  t.block(0,length,h-.059,h+.018,-.18,.043,cream)
  // Thin joints on the flared end support align through both returns.
  function blade(bottom:number,top:number,inset:number,color:string){
    const corners=(h:number)=>{
      const d=(h-11.92)*.061
      const l=-18.572+inset,r=-18.189+d-inset
      const z=-25.727-.82*d+inset,v=-23.43-inset
      return [p(l,h,z),p(r,h,z),p(r,h,v),p(l,h,v)]
    }
    const a=corners(bottom),b=corners(top)
    for(let i=0;i<4;i++){
      const k=(i+1)%4
      s.g.quad(a[i],b[i],b[k],a[k],color)
    }
    s.g.quad(b[0],b[3],b[2],b[1],color)
    s.g.quad(a[0],a[1],a[2],a[3],color)
  }
  if(detail)blade(11.45,y,.027,joint)
  const levels=detail?[11.43,12.34,13.123,13.88,y]:[11.43,y]
  for(let i=1;i<levels.length;i++)blade(levels[i-1]+.014,levels[i]-.01,0,stone)
  if(detail){
    channelLetters(t.turn(5.872),'NFCRC',2.502,14.844,.461,.016,
      '#efe3c7','#cabb99','#a29782',.071,.005,false,9)
  }
}

function north(s:Section,detail:boolean,film?:Batch){
  const t=s.turn(0,-depth,Math.PI)
  const {inner,outer}=entry
  panel(t,-half,-outer,detail,bottom,cap,-.072,-half+1.45,-outer)
  panel(t,outer,half,detail,bottom,cap,-.072,outer,half-1.45)
  for(const k of [-1,1]){
    t.box(k*(half+outer-.083)/2,(cap+bottom)/2,-1.613,half-outer-.083,cap-bottom,3.105,stone)
    vestibule(t.turn(k*(outer+inner)/2),detail,film)
  }
  panel(t,-inner,inner,detail,19.135,cap,-3.041)
  panel(t,-inner,-14.847,detail,bottom,19.135,-3.041)
  highGlass(t,-14.847,inner,21,detail)
  panel(t,-14.847,5.148,detail,bottom,16.96,-3.041)
  // The lab wing has a low horizontal sunshade and a few small windows.
  t.block(5.148,inner,bottom,16.96,-3.041,-.792,stone)
  panel(t,5.148,inner,detail,14.46,16.96,-.797)
  const bay=t.turn(0,-.786)
  panel(bay,5.148,inner,detail,bottom,14.46)
  for(const [l,r,y] of [[6.15,8.59,13.091],[9.89,11.231,13.341],[14.139,15.372,11.995],[16.605,17.112,13.484]]){
    bay.face(l,r,y,14.147,.014,'#343937',GLASS)
    for(const u of [l,r])bay.box(u,(y+14.147)/2,.045,.057,14.147-y,.132,maroon)
    bay.box((l+r)/2,14.144,.064,r-l+.057,.093,.109,maroon)
    bay.box((l+r)/2,y,.055,r-l+.074,.049,.29,lip)
    if(y<12.05)bay.box((l+r)/2,13.076,.087,.057,2.153,.101,frame)
  }
  t.block(5.128,inner,14.513,14.751,-.885,1.387,scarlet)
  t.block(5.102,inner,14.729,14.79,-.091,1.407,'#ad5649')
  for(let j=0;j<6;j++)t.box(5.738+j*2.372,14.442,.328,.32,.412,2.23,cream)
  if(detail){
    for(const u of [-12.192,-6.096,0,6.096,12.192]){
      t.face(u-.014,u+.014,19.149,cap,.004,joint)
      if(u<5)t.face(u-.014,u+.014,sill,16.923,.004,joint)
    }
    channelLetters(t.turn(25.887),'ENGINEERING LABORATORY FACILITY',4.556,
      15.424,.156,.005,'#43382d','#3e362e','#514839',.034,0,false,13)
    t.box(23.463,12.146,.037,.197,.147,.074,'#9e8e72')
    t.pipe([23.463,12.149,.061],[23.463,12.149,.212],.036,'#8a6541')
    t.post(23.463,12.168,.137,.055,.032,'#a12d28')
  }
  visor(s,detail)
}

function west(s:Section,detail:boolean){
  const t=s.turn(-half,0,quarter),{a,b,x}=pocket
  panel(t,-depth+.072,a-.073,detail,bottom,cap,-.47,-depth+1.441,a-.073)
  panel(t,b+.073,13.278,detail,bottom,cap,-.47)
  panel(t,17.435,depth-.072,detail,bottom,cap,-.47)
  panel(t,13.278,17.435,detail,bottom,16.96,-.47)
  highGlass(t,13.278,17.435,3,detail)
  panel(t,13.278,17.435,detail,19.135,cap,-.47)
  panel(s.turn(x,0,quarter),a,b,detail)
  panel(s.turn(0,a),-half,x,detail,bottom,cap,-.073)
  panel(s.turn(0,b,Math.PI),-x,half,detail,bottom,cap,-.073)
  if(detail){
    for(const u of [-2*pitch,-pitch,0,pitch,2*pitch])t.face(u-.014,u+.014,sill,cap,.004,joint)
    t.face(-depth+1.361,-depth+1.412,sill,head-.21,.005,'#d0c2a9')
  }
}

export function loadingDoors(t:Section,l:number,r:number,base:number,top:number,detail:boolean){
  const u=(l+r)/2
  t.block(l,r,base,top,-.513,-.237,'#827d71')
  t.face(l,r,base,top,-.209,'#aaa898',RIBS,1,12)
  t.box(u,top-.066,-.1,r-l,.242,.294,frame,ALUMINUM)
  for(const edge of [l,r])t.box(edge,(top+base)/2,-.101,.16,top-base,.268,metal,ALUMINUM)
  t.box(u,base+.086,-.147,r-l,.158,.164,charcoal)
  if(detail){
    for(let y=base+.58;y<top-.29;y+=.58)t.face(l,r,y,y+.033,-.197,'#858170')
    if(r-l>3){
      const dx=(r-l)/5
      for(let i=0;i<5;i++){
        const x=l+dx*(i+.5)
        t.box(x,base+1.428,-.17,dx-.203,.284,.055,'#6c695e')
        t.face(x-dx*.3,x+dx*.3,base+1.332,base+1.526,-.138,glass,GLASS)
      }
    }
  }
}

function testHall(s:Section,detail:boolean){
  const east=s.turn(half,0,-quarter),rear=s.turn(0,depth)
  const bays=(t:Section,l:number,r:number,n:number,roof:number)=>{
    panel(t,l,r,detail,roof,cap,r===half?-.072:-.61)
    const step=(r-l)/n
    for(let j=0;j<n;j++){
      const a=l+step*j,b=a+step,w=(step-4.693)/2
      panel(t,a,a+w,detail,bottom,roof)
      panel(t,b-w,b,detail,bottom,roof,b>half-.01?-.072:-.61)
      t.block(a+w,b-w,bottom,11.822,-.431,0,joint)
      loadingDoors(t,a+w,b-w,11.822,roof,detail)
    }
  }
  panel(east,-depth+.072,-12.192,detail)
  panel(east,6.096,depth-.072,detail)
  bays(east,-12.192,6.096,3,17.896)
  east.block(-12.231,6.137,18.026,18.19,-.126,1.203,cream)
  if(detail)for(let j=0;j<=6;j++)
    east.box(-12.135+3.02*j,17.95,.52,.135,.181,1.073,metal)
  panel(rear,-half,-23.411,detail,bottom,cap,-.072)
  panel(rear,-23.411,-3.61,detail)
  bays(rear,-3.61,3.19,1,14.9)
  panel(rear,3.19,14.575,detail)
  bays(rear,14.575,half,3,17.81)
  if(detail){
    for(const t of [east,rear]){
      const lim=t===east?3:5
      for(let j=1-lim;j<lim;j++)t.face(j*pitch-.014,j*pitch+.014,18.212,cap,.005,joint)
    }
    rear.ribbon(-21.27,-9.012,16.845,18.503,.027,8,glass,maroon,.078)
  }
}

export function engineeringLabFacade(s:Section,detail:boolean,film?:Batch){
  s.block(-28.111,30.284,bottom,20.484,-14.561,18.049,'#afa38b')
  north(s,detail,film)
  west(s,detail)
  testHall(s,detail)
}
