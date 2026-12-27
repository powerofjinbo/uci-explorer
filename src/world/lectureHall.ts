import { Batch, AGGREGATE, ALUMINUM, LIGHT, MASONRY, MEMBRANE, MULCH, shade } from './mesh'
import { Section } from './construction'
import { engineeringGrid } from './surveySites'
import { Inscriptions,lobby } from './craft'
import { bikeBank } from './fixtures'
import { hallGrade,rackGrade } from './engineeringSite'
import { exhaust } from './roofWorks'

const stone='#e3c39a',cap='#ddd3bf',sand='#cfb999',rose='#a96760',shadow='#5c493b'

// The upper membrane falls diagonally inwards to a trough. The dark strips
// follow the maintenance routes, interrupted where the parapet steps back.
function surface(s:Section){
  const {g,at}=s
  const height=(u:number,v:number)=>16.743+.0203*(29.3-u)+Math.max(0,39.5-v,v-49)*(.022+.0028*(u-5))
  function panel(l:number,r:number,v:number,b:number,colour:string,dy=0) {
    const p=(x:number,z:number)=>at(x,height(x,z)+dy,z)
    g.quad(p(l,v),p(l,b),p(r,b),p(r,v),colour,MEMBRANE,r-l,b-v)
  }
  const strip='#774848'
  const breaks=[32.48,39.5,49,56.517]
  for(let i=0;i<3;i++) {
    const v=breaks[i],z=breaks[i+1]
    panel(5.238,29.105,v,z,rose)
    for(const x of [5.589,11.58,21.31,28.624])panel(x-.346,x+.346,v,z,strip,.016)
  }
  for(const v of [32.904,39.991,49.571,55.987])panel(5.31,29.069,v-.344,v+.344,strip,.029)
  for(const [x,v]of [[6.818,34.28],[7.73,34.31],[28.314,41.786],[28.552,47.754]]) {
    s.post(x,height(x,v)-.015,v,.107,.173,'#79736d',7)
    s.post(x,height(x,v)+.123,v,.157,.066,'#a9a298',7)
  }
  s.box(24.213,17.118,32.227,11.149,.235,.741,rose,MEMBRANE)
  s.box(29.478,17.013,37.33,.75,.478,10.437,rose,MEMBRANE)
  s.curb(5.131,29.28,32.278,56.712,16.678,17.492,stone,cap,.24)
  for(const [u,v,x,z]of [[-11.98,38.796,5.081,52.815],[1.771,52.815,12.27,59.707]]) {
    s.block(u,x,13.513,13.897,v,z,rose,MEMBRANE)
    s.curb(u,x,v,z,13.75,14.173,stone,cap,.189)
    for(const a of [u+.664,(u+x)*.5,x-.664])s.lid(a-.336,a+.336,v+.189,z-.189,13.914,strip,MEMBRANE)
    for(const b of [v+.703,z-.66])s.lid(u+.188,x-.188,b-.362,b+.362,13.929,strip,MEMBRANE)
  }
  exhaust(s,-1.862,39.873,13.947,.337,.716)
  exhaust(s,1.663,46.371,13.89,.144,.372)
}

function fret(s:Section,left:number,right:number,y:number,v:number,n:number){
  const w=(right-left)/n
  for(let i=0;i<=n;i++) {
    const u=left+w*i
    for(const j of [-1,1])for(const k of [-1,1]) {
      const x=u+.104*j,h=y+.105*k
      s.box(x,h,v+.022,.163,.162,.069,'#fbf1d9')
    }
  }
}
function letters(s:Section,text:Inscriptions,u:number,y:number,v:number){
  text.put(s.at(u,y,v+.026),s.grid.angle,'ENGINEERING',1.747,.222,'#4b3b30')
  text.put(s.at(u,y-.273,v+.026),s.grid.angle,'LECTURE HALL',1.815,.204,'#4b3b30')
}

function forecourt(s:Section){
  const {at:p,g}=s
  const base=(x:number,z:number)=>p(x,hallGrade(x,z),z)
  g.quad(base(-15.515,43.811),base(-15.515,60.217),base(15.1,60.217),base(15.1,43.811),'#c2b8a9',AGGREGATE)
  // The top of the curb follows the crossfall. Keep it flush at
  // the southern end where the passage joins the cycle path.
  for(const u of [-15.428,14.991]){
    const a=43.817,b=60.207
    const edge=(x:number,v:number,down=0)=>p(x,hallGrade(x,v)+.016+.123*(b-v)/(b-a)-down,v)
    const l=u-.098,r=u+.098
    g.quad(edge(l,a),edge(l,b),edge(r,b),edge(r,a),sand)
    for(const sign of [-1,1]){
      const x=u+sign*.098,z=sign===1?b:a,end=sign===1?a:b
      g.quad(edge(x,z),edge(x,z,.84),edge(x,end,.84),edge(x,end),sand,AGGREGATE)
    }
    g.quad(edge(r,b,.468),edge(r,b),edge(l,b),edge(l,b,.468),sand)
  }
  for(const [u,v,w,d] of [[-4.524,57.661,6.384,3.933],[19.916,57.832,8.564,1.712]]){
    const y=hallGrade(u,v)
    s.box(u,y+.052,v,w,1.025,d,'#d9d1be',AGGREGATE)
    s.box(u,y+.568,v,w+.123,.102,d+.123,'#e4d1b4')
    s.lid(u-w/2+.132,u+w/2-.132,v-d/2+.132,v+d/2-.132,y+.632,'#48331d',MULCH)
  }
  // Slender steel trellis, nearly enclosed by climbing plants.
  for(let i=0;i<6;i++){
    const x=3.149+4.632*i
    const v=i<3?59.936:57.127
    s.box(x,12.119,v,.112,3.539,.112,shadow,ALUMINUM)
    s.box(x,13.731,v-.146,.113,.144,1.714,shadow)
    s.box(x,10.649,v,.511,.365,.487,sand)
    if(i<5)s.box(x+2.316,13.718,i<2?v:57.476,4.646,.148,.113,shadow)
    if(i===2)s.box(x,13.729,58.493,.139,.131,2.978,shadow)
  }
  for(let j=0;j<3;j++){
    const x=-13.393+7.309*j
    s.box(x,11.911,53.551,.126,3.543,.126,shadow)
    s.box(x,10.517,53.551,.434,.302,.413,sand)
  }
  s.box(-5.941,13.613,53.621,15.433,.141,.132,shadow)
  s.box(-13.431,13.616,46.189,.141,.141,14.943,shadow)
  for(let j=0;j<5;j++)s.box(-13.431,11.659,38.894+3.653*j,.152,3.997,.131,shadow)
  const slab=(x:number,z:number,h=0)=>p(x,rackGrade(x,z)+h,z)
  const a=-11.64,b=2.34,c=63.728,d=70.772
  const pad=[slab(a,c),slab(a,d),slab(b,d),slab(b,c)]
  g.quad(pad[0],pad[1],pad[2],pad[3],'#bc927e',AGGREGATE,b-a,d-c)
  for(let i=0;i<4;i++){
    const l=pad[i],r=pad[(i+1)%4]
    g.quad(l,[l[0],l[1]-.475,l[2]],[r[0],r[1]-.475,r[2]],r,cap)
  }
  for(let j=0;j<7;j++){
    const u=a+(b-a)*(j+.5)/7
    g.quad(slab(u-.017,c,.002),slab(u-.017,d,.002),slab(u+.017,d,.002),slab(u+.017,c,.002),'#866755')
  }
  for(const v of [66.216,69.364])bikeBank(g,slab(-4.247,v),s.grid.angle,14,.0226)
}

export function lectureHall(g:Batch,text?:Inscriptions) {
  const s=new Section(g,engineeringGrid)
  // A sloping site exposes the rear of the larger lecture hall.
  s.block(5.162,29.25,6.023,16.728,32.364,49.751,stone,MASONRY)
  s.block(12.065,29.25,8.674,16.728,49.751,56.655,stone,MASONRY)
  s.block(18.761,29.858,6.117,17.356,31.904,42.658,stone,MASONRY)
  s.block(-11.866,1.437,8.141,13.595,38.877,52.795,stone,MASONRY)
  s.block(1.438,5.147,7.944,13.555,38.898,48.899,shade(stone,.904),MASONRY)
  s.block(5.162,12.065,14.61,16.728,49.751,56.655,stone,MASONRY)
  s.box(5.593,12.434,56.241,.842,4.466,.844,stone,MASONRY)
  // Cut corner with doors facing the inside of the covered walk.
  const diagonal=s.turn(8.615,53.203,Math.PI/4)
  diagonal.block(-4.921,4.935,9.901,14.719,-.849,.013,stone,MASONRY)
  s.box(7.019,13.671,56.197,10.513,.371,6.825,stone)
  if(!text){
    s.box(17.231,16.864,44.524,24.072,.312,23.932,rose)
    s.box(-3.277,13.748,45.805,17.132,.284,13.939,rose)
    return
  }
  surface(s)
  lobby(g,diagonal.at,diagonal.grid.angle,.267,10.524,.076,5.894,2.589,6)
  diagonal.box(.268,13.213,.074,6.087,.326,.141,'#5f4a37')
  text.put(diagonal.at(.286,13.178,.172),diagonal.grid.angle,'ELH 100',1.142,.235,'#e9e1c8')
  lobby(g,s.at,s.grid.angle,-9.383,10.291,52.852,3.882,2.352,4)
  s.box(-8.981,12.941,52.891,1.047,.408,.157,'#24465b')
  text.put(s.at(-8.967,12.944,52.997),s.grid.angle,'ELH 110',.88,.179,'#f3e8d2')
  for(const x of [3.354,7.539,10.684]){
    s.box(x,13.49,54.633,.313,.083,.317,'#857662')
    s.box(x,13.441,54.633,.252,.034,.252,'#f9e9ca',LIGHT)
  }
  // Pairs of small projecting tiles and a thin course below the coping.
  const left=s.turn(0,0,Math.PI*.5)
  const right=s.turn(0,0,-Math.PI*.5)
  fret(s,5.881,28.656,16.491,56.664,5)
  fret(left,32.914,55.967,16.486,-5.157,5)
  fret(right,-55.858,-43.144,16.5,29.26,3)
  s.box(17.195,16.942,56.736,24.093,.123,.119,'#efd8be')
  s.box(5.076,16.949,44.497,.115,.116,24.314,'#efd8be')
  letters(s,text,26.538,15.539,56.668)
  letters(left,text,54.82,15.962,-5.15)
  forecourt(s)
}
