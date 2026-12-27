import {Section} from './construction'
import type {Inscriptions} from './craft'
import {ALUMINUM,GLASS,LIGHT,SANDED,WOOD,type Batch} from './mesh'
import {blue,clay,fascia,glazing,lime,nickel,paint,rail,sand,tar,teak} from './culturalMaterials'
import {entranceFace,entryFloor as y,portalFar,portalNear,toEntrance,entryReturn} from './culturalPlan'

const top=5.458,beam=4.317
// Two pairs of glazed leaves with a single shared transom above each
// pair. Separate curved returns keep the pull off the metal door stile.
function handles(t:Section,u:number){
  for(const d of [-1,1]){
    const x=u+.091*d
    for(const h of [y+.875,y+1.083]){
      const b=h<y+.94?1:-1
      t.pipe([u+.035*d,h,-.031],[x,h,.026],.014,nickel)
      t.pipe([x,h,.026],[x+.012*d,h+.024*b,.026],.014,nickel)
    }
    t.pipe([x+.012*d,y+.898,.026],[x+.012*d,y+1.061,.026],.014,nickel)
  }
}

// Set real surfaces back from the transparent film. These are shallow
// reconstructions of the visible room, not measured interior partitions.
function vestibule(t:Section,a:number,b:number,top:number){
  const w=b-a
  t.block(a-.014,b+.014,y-.144,y,-3.431,-.073,'#bd9979',WOOD)
  t.block(a,b,y,top,-3.536,-3.358,'#eee3d4',SANDED)
  t.block(a,b,top,top+.143,-3.524,-.071,'#d9d2c6')
  for(const x of [a,b])t.box(x,(y+top)/2,-1.734,.085,top-y,3.273,'#e0c7a8')
  for(const z of [-.97,-2.33]){
    t.box((a+b)/2,top-.085,z,w,.152,.169,'#877e72')
    t.box((a+b)/2,top-.168,z,.53*w,.023,.121,'#f7eed9',LIGHT)
  }
  const l=a+w*.177,r=a+w*.639
  t.box((l+r)/2,y+.958,-3.315,r-l,1.912,.161,teak,WOOD)
  t.ribbon(l,r,y,y+2.21,-3.195,2,'#61757b',rail,.06,y+1.71)
  t.box(b-.518,y+.867,-2.124,.94,1.752,.372,'#ae8667',WOOD)
  for(let k=0;k<4;k++){
    t.box(b-.491,y+.382+.309*k,-1.922,.846,.032,.18,'#dbc4a4',WOOD)
    t.box(b-.478,y+.529+.309*k,-1.971,.751,.249,.069,'#e7ded1')
  }
  t.box((a+b)/2,y+.008,-.713,w*.886,.015,1.249,'#524b47')
}

function doors(t:Section,a:number,b:number,pairs:number,detail:boolean,film?:Batch,top=5.458){
  const n=pairs*2
  if(!film){
    if(detail)t.face(a,b,y,top,-.159,glazing,GLASS,n)
    else t.ribbon(a,b,y,top,-.159,n,glazing,tar,.097,beam)
  }else{
    vestibule(t,a,b,top)
    const f=new Section(film,t.grid)
    f.face(a,b,y+.028,beam-.04,-.148,glazing,GLASS,n)
    f.face(a,b,beam+.04,top,-.141,glazing,GLASS,pairs)
  }
  if(!detail)return
  const width=(b-a)/n
  for(let i=0;i<=n;i++){
    const u=a+i*width
    const h=i%2?beam:top
    t.box(u,(y+h)/2,-.127,i%2?.056:.103,h-y,.146,tar,ALUMINUM)
    if(i%2)handles(t,u)
    for(const d of [-1,1]){
      if(i===0&&d<0||i===n&&d>0)continue
      t.box(u+.041*d,(y+beam)/2,-.061,.024,beam-y,.081,blue,ALUMINUM)
    }
  }
  for(const [h,d] of [[y+.09,.176],[beam,.149],[top-.036,.076]]){
    t.box((a+b)/2,h,-.13,b-a+.134,d,.18,tar,ALUMINUM)
  }
  for(const x of [a,b]){
    t.box(x,(top+y)/2,-.046,.07,top-y,.114,rail,ALUMINUM)
  }
  t.block(a-.058,b+.058,y-.043,y+.018,-.213,.067,nickel,ALUMINUM)
}

function pergola(t:Section,x:number,z:number,u:number,v:number,n:number,detail:boolean){
  const mx=(x+u)/2,mz=(z+v)/2
  // Beams, joists and channel lips are separate so that sunlight can
  // pass all the way between the blades, including onto the vestibule.
  for(const a of [x,u]){
    t.box(a,5.794,mz,.175,.365,v-z,fascia,ALUMINUM)
    t.box(a,5.975,mz,.21,.031,v-z,'#ce9d8c',ALUMINUM)
    if(detail)t.box(a,5.612,mz,.2,.028,v-z,paint,ALUMINUM)
  }
  for(const b of [z,mz,v]){
    t.box(mx,5.692,b,u-x,.188,.189,paint,ALUMINUM)
    for(const h of [5.591,5.788])t.box(mx,h,b,u-x+.088,.036,.253,teak,ALUMINUM)
    if(detail)for(const w of [x+.085,u-.085]){
      t.box(w,5.697,b,.221,.22,.27,fascia,ALUMINUM)
    }
  }
  const d=(u-x)/n
  for(let i=1;i<n;i++){
    const a=x+i*d
    t.box(a,5.882,mz,d*.682,.152,v-z,'#b88772',ALUMINUM)
    if(detail)t.box(a,5.806,mz,d*.81,.021,v-z,'#dab39c',ALUMINUM)
  }
  if(!detail)return
  for(const b of [(z+mz)/2,(v+mz)/2])for(const a of [x+d*3,u-d*3]){
    t.box(a,5.759,b,.201,.077,.345,paint)
    t.box(a,5.712,b,.158,.027,.281,'#eddfcc',LIGHT)
  }
}

export function culturalEntry(p:Section,text?:Inscriptions,film?:Batch){
  const t=p.turn(entranceFace,0,Math.PI/2)
  const l=-6.427,r=-2.686
  t.block(portalNear,portalFar,-.29,y,-.442,.004,lime,SANDED)
  t.block(portalNear,l,y,top,-.333,0,clay,SANDED)
  t.block(r,portalFar,y,top,-.363,0,clay,SANDED)
  t.block(portalNear,portalFar,top,6.302,-.372,0,clay,SANDED)
  doors(t,l,r,2,!!text,film)
  const [,end]=toEntrance(...entryReturn)
  const inner=.237,outer=end-.281
  const s=t.turn(0,.024)
  s.block(.181,end,-.536,y,-.566,0,lime,SANDED)
  s.block(.181,inner,y,top,-.294,0,clay)
  s.block(outer,end,y,top,-.274,0,clay,SANDED)
  s.block(.181,end,top,6.271,-.431,0,sand,SANDED)
  s.block(inner,outer,5.044,top,-.251,-.058,sand,SANDED)
  doors(s,inner,outer,2,!!text,film,5.044)
  text?.put(s.at((inner+outer)/2,5.263,-.037),s.grid.angle,'CROSS-CULTURAL CENTER',outer-inner-.313,.181,rail)
  pergola(p,.324,portalNear,3.779,portalFar,12,!!text)
  pergola(p,1.588,.18,3.78,end-.29,8,!!text)
  if(!text)return
  t.box(-1.911,4.86,.032,.115,.114,.062,blue,ALUMINUM)
  for(const x of [-.935,-.464]){
    t.box(x,y+.425,.368,.454,.853,.444,'#414043',ALUMINUM)
    t.box(x,y+.893,.368,.456,.132,.456,tar)
    t.box(x,y+.945,.405,.299,.043,.266,'#151720')
  }
  t.box(-4.03,6.048,3.605,.178,.154,.257,'#e3d6c4')
  t.pipe([-4.03,5.995,3.453],[-4.03,6.085,3.59],.031,nickel)
}
