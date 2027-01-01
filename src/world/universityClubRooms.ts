import type {Section} from './construction'
import {ALUMINUM, LIGHT, SANDED, TERRAZZO, WOOD} from './mesh'
import {
  ballroom,bistro,bronze,clubFloor,entryGlass,entryU,gardenGlass,hallHip,ivory,
  leftJamb,light,linkSoffit,rightJamb,sill,steel,trim,westHip,type Hip,
} from './universityClubPlan'

const tau=Math.PI*2
const y=clubFloor

// The interior is seen through the garden glazing. Behind the level band
// around the windows, the ceiling follows the four pitches up to the light.
function vault(s:Section,r:Hip){
  const t=s.turn(r.u,r.v),a=r.r-1.7,b=r.neck-.338,top=r.apex-.749
  const lo=top-a*r.pitch,hi=top-b*r.pitch
  for(let j=0;j<4;j++){
    const q=t.turn(0,0,j*tau/4),{at:p,g}=q
    q.face(a,-a,r.soffit,lo,a,ivory,SANDED)
    g.quad(p(-a,lo,a),p(-b,hi,b),p(b,hi,b),p(a,lo,a),'#ebe4d7',SANDED)
    q.pipe([a,lo-.128,a],[b,hi-.102,b],.138,steel,4)
    q.face(b,-b,hi-.2,hi+.701,b,trim,SANDED)
    for(const x of [-.54,.54])for(const f of [.63,.817]){
      const d=a*f,h=top-d*r.pitch-.02,u=x*d
      const pt=(k:number)=>p(u+.079*Math.cos(k*tau/6),h-.033*Math.sin(k*tau/6),d+.079*Math.sin(k*tau/6))
      for(let i=1;i<5;i++)g.tri(pt(0),pt(i),pt(i+1),light,LIGHT)
    }
  }
  const {at:p,g}=t,h=hi+.697
  g.quad(p(-b,h,b),p(-b,h,-b),p(b,h,-b),p(b,h,b),'#ebeddf',LIGHT)
}

function pendant(t:Section,ceiling:number,head:number,r:number,tiers:number){
  t.pipe([0,ceiling,0],[0,head,0],.021,bronze,5)
  const brass='#b49660'
  for(let i=0;i<tiers;i++){
    const a=r*(tiers-i)/tiers,h=head-.233*i
    t.post(0,h-.221,0,a*.722,.218,'#f3dbc1',10,a,LIGHT)
    t.post(0,h-.032,0,a+.013,.053,brass,10,a+.013,ALUMINUM)
  }
}

// Only silhouettes visible from the lawn are furnished. Keep the aisle and
// door sightlines empty without baking a particular event setup into them.
function tables(s:Section){
  for(const x of [-4.531,4.963])for(const z of [-13.896,-9.68,-5.319]){
    const t=s.turn(x,z)
    t.post(0,y+.065,0,.979,.717,'#d7cdbb',10,.81)
    for(let j=0;j<6;j++){
      const q=t.turn(0,0,j*tau/6)
      q.box(0,y+.442,1.04,.424,.073,.412,sill)
      for(const k of [-1,1])q.box(k*.192,y+.447,1.225,.033,.894,.039,steel)
      for(const h of [.629,.883])q.box(0,y+h,1.225,.398,.033,.039,steel)
    }
  }
}

function bar(s:Section){
  // Recessed dark serving counter, two wall shelves, parquet and the pair
  // of folding door frames beyond the bistro's north windows.
  const t=s.turn(-16.731,.462,Math.PI/2)
  t.face(-4.127,-.492,y,16.466,.012,'#4e4339',WOOD)
  t.face(-3.931,-.688,y+.964,16.25,.039,'#e6d9c4',SANDED)
  for(const h of [15.096,15.66,16.174])t.box(-2.32,h,.172,3.477,.051,.295,steel)
  for(let j=0;j<12;j++){
    const u=-3.65+j*.231
    t.post(u,15.689,.144,.049,.19+(j%3)*.03,j%3===0?bronze:'#5b5538',5,.029)
  }
  t.block(-4.175,-.436,y,y+1.046,.962,1.498,'#34312f',WOOD)
  t.block(-4.258,-.368,y+1.046,y+1.112,.924,1.598,'#d8d7ce',TERRAZZO)
  for(const u of [1.087,3.847]){
    t.face(u-1.142,u+1.142,y,16.465,.011,'#948674',SANDED)
    for(const k of [-1,1])t.box(u+k*1.029,y+1.303,.143,.24,2.606,.303,steel,WOOD)
    t.box(u,16.44,.082,2.304,.099,.138,bronze,WOOD)
  }
}

export function clubRooms(s:Section){
  const h=ballroom,b=bistro
  s.block(h.left+.34,h.right-.34,11.094,y,h.back+.34,h.front,'#b6aa96',TERRAZZO)
  s.block(h.left,h.right,11.17,hallHip.soffit,h.front-.436,h.front,ivory,SANDED)
  s.block(h.left,h.left+.56,11.17,hallHip.soffit,gardenGlass,h.front,ivory,SANDED)
  s.block(b.left+.34,b.right-.34,11.357,y,b.back+.34,b.front-.34,'#b4926f',WOOD)
  s.block(leftJamb,rightJamb,11.802,y,gardenGlass,entryGlass,'#d7cab4',TERRAZZO)
  for(const v of [gardenGlass,entryGlass])s.box(entryU,linkSoffit+.142,v,4.589,.304,.178,ivory,SANDED)
  for(const r of [westHip,hallHip])vault(s,r)
  for(const v of [1.857,10.532])pendant(s.turn(entryU,v),linkSoffit+.291,17.24,.429,2)
  pendant(s.turn(hallHip.u,hallHip.v),21.236,18.625,.602,5)
  bar(s)
  tables(s)
}
