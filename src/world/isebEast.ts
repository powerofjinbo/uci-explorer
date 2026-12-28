import type {Section} from './construction'
import {ALUMINUM,BUFF_BLOCK,FORMED,GLASS,LIGHT,LOUVER,SANDSTONE} from './mesh'
import {annexBack,annexFace,annexLeft,annexRight,cement,dark,eastExit as e,levels,
  light,links,officeBase as b,slab,steel,stone,zinc} from './isebPlan'
import {eastApron,northPassage,northRisers} from './isebApron'
import {incline} from './isebFlights'

function railing(s:Section,a:number,c:number,y:number,t:number,v:number){
  const count=Math.ceil((c-a)/.123)
  for(const h of [.124,1.08])s.pipe([a,y+h,v],[c,t+h,v],.025,zinc,6)
  for(let i=0;i<=count;i++){
    const x=a+(c-a)*i/count,h=y+(t-y)*i/count
    const d=i%9===0||i===count?.037:.017
    s.box(x,h+.562,v,d,1.043,d,steel,ALUMINUM)
  }
}

// The east flight from grade is staggered relative to the stack on
// levels two through six. Its upper landing interrupts the link rail.
export function eastStair(s:Section,detailed:boolean){
  const top=levels[1]
  const u=links[3]
  s.block(u,e.lower,slab-.466,slab,e.north,e.south,cement,FORMED)
  incline(s,e.lower,e.end,slab,eastApron(e.end),e.north,e.outer,.483,cement)
  incline(s,e.lower,e.loTurn,slab,e.mid,e.outer,e.south,.216,cement,detailed?14:0)
  const reverse=s.turn(e.hiTurn,e.inner,Math.PI)
  incline(reverse,0,e.hiTurn-e.upper,e.mid,top,0,e.inner-e.north,.216,cement,detailed?12:0)
  s.block(e.join,e.upper,top-.301,top,e.north,e.inner,cement,FORMED)
  s.block(e.loTurn,e.end,e.mid-.234,e.mid,e.north,e.south,cement,FORMED)
  s.block(e.hiTurn,e.loTurn,e.mid-.234,e.mid,e.north,e.outer,cement,FORMED)
  if(!detailed)return
  for(const z of [e.south-.057,e.outer+.052]){
    railing(s,e.lower,e.loTurn,slab,e.mid,z)
    if(z>e.outer+.2)railing(s,e.loTurn+.025,e.end-.028,e.mid,e.mid,z)
  }
  for(const z of [e.north+.05,e.inner-.053]){
    railing(s,e.upper,e.hiTurn,top,e.mid,z)
    railing(s,e.join,e.upper-.024,top,top,z)
    if(z<e.inner-.2)railing(s,e.hiTurn+.011,e.end-.017,e.mid,e.mid,z)
  }
  railing(s.turn(e.end-.042,e.north,Math.PI/2),.027,e.south-e.north-.027,e.mid,e.mid,0)
  for(const [x,y] of [[e.lower+.045,slab+(e.mid-slab)/14],[e.loTurn-.224,e.mid]]){
    s.box(x,y+.004,(e.south+e.outer)*.5,.042,.008,e.south-e.outer-.197,zinc)
  }
  s.box(e.end-.661,e.mid-.278,(e.south+e.north)*.5,.102,.088,1.241,light,LIGHT)
}

function blockDoor(a:Section,y:number){
  a.box(0,y+1.334,.027,1.369,2.668,.115,'#625d56',ALUMINUM)
  a.box(0,y+1.293,.103,1.198,2.556,.049,'#77736a',ALUMINUM)
  a.box(0,y+.407,.134,1.023,.606,.047,'#494e4b',LOUVER)
  a.box(.487,y+1.083,.201,.048,.283,.079,zinc,ALUMINUM)
  a.box(0,y+2.869,.127,.397,.064,.229,light,LIGHT)
}

// The north ground floor steps in under a column-supported soffit.
// The ground at the east corner is 1.27 m below the west corner.
export function officeArcade(s:Section,detailed:boolean){
  const h=levels[1]-.364
  const west=annexLeft+.067
  s.block(b.left,b.right,11.116,h,b.rear+.169,annexFace,stone,BUFF_BLOCK)
  s.block(west,b.left,11.123,h,b.turn,annexFace,stone,BUFF_BLOCK)
  s.block(b.left,b.right,11.121,h,b.rear,b.rear+.174,stone,BUFF_BLOCK)
  s.block(annexLeft-.422,annexRight+.342,h,levels[1],annexBack-.411,b.turn,cement,FORMED)
  s.block(annexLeft-.214,annexRight+.342,h,levels[1],b.turn,b.east,cement,FORMED)
  s.block(annexLeft-.214,links[3],h,levels[1],b.east,annexFace,cement,FORMED)
  for(let i=1;i<b.back.length;i++){
    const [u,y]=b.back[i-1],[x,t]=b.back[i]
    incline(s,u,x,y,t,b.backZ,b.rear,.41,'#bab3a5',i===2?northRisers:0)
  }
  s.block(3.054,b.left,13.882,14.354,b.rear,b.turn,'#c3bbae',FORMED)
  s.block(b.right,30.834,12.613,13.087,b.rear,-29.346,'#b8aea2',FORMED)
  const east=s.turn(30.834,0,Math.PI/2)
  incline(east,-29.346,-21.373,13.087,14.364,0,30.834-b.right,.48,'#b6af9d')
  s.block(b.right,30.834,13.82,14.364,-21.373,b.east,'#b8ad9e',FORMED)
  const pier=(x:number,z:number,y:number)=>{
    s.block(x-.242,x+.242,y-.355,h+.07,z-.244,z+.244,cement,FORMED)
    if(detailed)s.box(x,y+.154,z,.502,.323,.507,'#99958e')
  }
  for(const x of b.columns)pier(x,-35.178,northPassage(x))
  pier(3.268,-28.382,14.354)
  pier(30.411,-28.382,13.267)
  pier(30.411,-21.556,14.364)
  if(!detailed)return
  blockDoor(s.turn(b.left,-24.728,Math.PI/2),14.354)
  const rear=s.turn(0,b.rear,Math.PI)
  for(const x of [7.931,17.693,26.953]){
    const y=northPassage(x)+2.071
    rear.box(-x,y,.065,.786,1.978,.128,'#8c8377',SANDSTONE)
    rear.box(-x,y,.146,.612,1.853,.061,'#3e5153',ALUMINUM)
    rear.face(-x-.239,-x+.239,y-.873,y+.873,.184,'#4b737b',GLASS)
    rear.box(-x,y-.941,.159,.784,.076,.282,stone)
  }
  for(let i=0;i<8;i++){
    const x=b.columns[0]+(i+.5)*(b.columns[4]-b.columns[0])/8
    s.post(x,h-.051,-34.769,.119,.06,dark,9)
    s.post(x,h-.071,-34.769,.096,.038,light,9,.096,LIGHT)
  }
  for(const x of [3.916,30.031])for(const v of [-33.363,-30.276,-26.691,-23.29]){
    s.post(x,h-.068,v,.098,.068,light,9,.098,LIGHT)
  }
}
