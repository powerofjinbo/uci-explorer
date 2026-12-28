import {Section} from './construction'
import {ALUMINUM,EXPOSED,PERFORATED_STEEL,SAIL,WOOD,type XYZ} from './mesh'
import {auditoriumGrid} from './surveySites'
import {rockwellField,rockwellLevel} from './rockwellSite'

const lacquer='#153965',steel='#222d36',stone='#c6b296',ash='#a89a81'
const top=(u:number,v:number)=>rockwellField.level(u,v)!
const feet=(t:Section,u:number,v:number)=>{
  const [x,,z]=t.at(u,0,v)
  return rockwellLevel(x,z)!
}
const tables=[
  [15.823,21.542,.064],[18.444,21.588,.178],[21.213,21.659,.027],
  [24.084,21.774,.12],[26.011,23.688,.096],
]

// The dark blue tables have a perforated round top, four individual
// seats, and folded sled bases. The ends of each base touch the sloping
// paving independently. Keep the seat and tabletop horizontal.
function table(t:Section,y:number){
  t.post(0,y+.706,0,.49,.053,lacquer,20,.487,PERFORATED_STEEL)
  t.post(0,y+.696,0,.494,.019,lacquer,20,.494,ALUMINUM)
  t.post(0,y+.759,0,.043,.009,steel,8)
  for(let i=0;i<4;i++){
    const a=t.turn(0,0,Math.PI*.5*i),b=y+.419
    a.box(0,b,.777,.426,.047,.395,lacquer,PERFORATED_STEEL)
    a.box(0,b-.039,.777,.435,.037,.069,steel)
    for(const x of [-.151,.151]){
      const h=feet(a,x,.73),g=feet(a,x,.294)
      const leg:XYZ[]=[[x,y+.71,.277],[x,g+.081,.277],[x,g+.024,.336],
        [x,h+.024,.719],[x,h+.093,.78],[x,b-.023,.78]]
      for(let j=1;j<leg.length;j++)a.pipe(leg[j-1],leg[j],.022,steel,5)
    }
    // The back leans away from the seat and wraps at both shoulders.
    const back=(x:number,z:number,h:number):XYZ=>[x,b+h,.949+.086*h+z]
    for(const k of [-1,1]){
      a.pipe([k*.16,b-.023,.783],back(k*.204,-.025,.054),.017,lacquer)
      a.pipe(back(k*.204,-.025,.054),back(k*.204,-.025,.321),.018,lacquer)
      a.pipe(back(k*.204,-.025,.321),back(k*.159,-.009,.363),.018,lacquer)
    }
    a.pipe(back(-.159,-.009,.363),back(.159,-.009,.363),.018,lacquer)
    for(let j=-1;j<=1;j++){
      const u=(j-.5)*.133,w=u+.133
      const p=(x:number,h:number)=>a.at(...back(x,.011-.85*x*x,h))
      for(const [x,z] of [[u,w],[w,u]])
        a.g.quad(p(x,.087),p(z,.087),p(z,.335),p(x,.335),lacquer,PERFORATED_STEEL)
    }
  }
}

// Two square café umbrellas at the east end of the tables in the
// recent orthophoto. The fabric sags between the four corner ribs.
function shade(s:Section,u:number,v:number,angle:number){
  const t=s.turn(u,v,angle),y=top(u,v)
  t.post(0,y-.03,0,.312,.091,'#514c46',10,.264,ALUMINUM)
  t.post(0,y+.047,0,.037,2.833,'#514942',8)
  for(let j=0;j<4;j++){
    const f=t.turn(0,0,j*Math.PI/2)
    const c=f.at(0,y+2.835,0)
    for(const k of [-1,1]){
      const a=f.at(.536*(k-1),y+(k<0?2.243:2.174),1.072)
      const b=f.at(.536*(k+1),y+(k>0?2.243:2.174),1.072)
      f.g.tri(a,b,c,'#ede0c2',SAIL)
      f.g.tri(b,a,c,'#b5a282',SAIL)
    }
    f.pipe([0,y+2.791,0],[1.067,y+2.219,1.067],.023,'#6a5d4e',5)
    f.pipe([0,y+2.137,0],[.614,y+2.447,.614],.012,'#6a5d4e',5)
  }
}

function bins(t:Section){
  for(const k of [-1,1]){
    const u=k*.318,y=feet(t,u,0),tint=k>0?'#007bc1':'#a57961'
    t.post(u,y-.047,0,.296,.865,stone,12,.297,EXPOSED)
    t.post(u,y+.811,0,.312,.093,tint,12,.311,ALUMINUM)
    if(k>0){
      t.post(u,y+.902,0,.291,.182,tint,12,.339)
      t.post(u,y+1.081,0,.172,.009,steel,12)
    }else{
      t.box(u,y+.964,0,.466,.124,.421,steel)
      for(const x of [-.229,.229])t.box(u+x,y+.986,0,.039,.185,.396,tint)
      t.box(u,y+1.08,0,.492,.057,.442,tint)
    }
  }
}

function bench(t:Section,w:number){
  const y=feet(t,0,0)
  t.box(0,y+.394,0,w,.115,.482,'#d0c3a8',EXPOSED)
  for(const k of [-1,1])t.box(k*(w/2-.115),y+.151,0,.224,.387,.469,'#b8ac94',EXPOSED)
}

function racks(s:Section){
  for(const x of [-19.819,-18.181])for(let i=0;i<5;i++){
    const z=-3.007+1.072*i,y=top(x,z)
    const f=s.turn(x,z,.173)
    for(const k of [-1,1]){
      const u=k*.407
      f.post(u,y-.044,0,.076,.087,steel,7)
      f.post(u,y+.021,0,.024,.618,'#707879',7)
      f.pipe([u,y+.635,0],[k*.321,y+.732,0],.025,'#767e83',7)
    }
    f.pipe([-.321,y+.732,0],[.321,y+.732,0],.025,'#767e83',7)
  }
}

function backBench(s:Section,x:number,z:number){
  const y=top(x,z)
  for(const u of [-.747,.747])s.box(x+u,y+.163,z,.089,.441,.42,steel)
  for(const d of [-.181,-.061,.061,.181])s.box(x,y+.415,z+d,1.968,.075,.105,'#8c694b',WOOD)
}

export function rockwellFurnishings(s:Section){
  for(const [u,v,a] of tables)table(s.turn(u,v,a),top(u,v))
  shade(s,22.068,20.941,.028)
  shade(s,25.695,22.063,.169)
  bins(s.turn(13.678,19.39,-Math.PI*.5))
  bins(s.turn(-35.75,17.672,.117))
  const b=new Section(s.g,auditoriumGrid)
  bench(b.turn(17.814,-5.894,-Math.PI/2),1.882)
  bench(b.turn(15.376,.037),1.644)
  const pot=b.turn(17.856,-1.341),y=feet(pot,0,0)
  pot.post(0,y-.031,0,.421,.507,ash,14,.476,EXPOSED)
  pot.post(0,y+.476,0,.413,.012,'#504538',14)
  backBench(s,-36.331,16.474)
  backBench(s,-31.512,16.474)
  racks(s)
}
