import {Section} from './construction'
import type {Inscriptions} from './craft'
import {ALUMINUM,STANDING_SEAM,LOUVER,MEMBRANE,SANDED,type Batch} from './mesh'
import {bisonGrid,type XY} from './surveySites'
import {bisonOutline,bisonWalls,capOutline,coping,court,ends,floor,machines,membrane,rear,soffit} from './bisonPlan'

const panel='#d9cdb7',metal='#b6b2a7',edge='#e3e2d9',skirt='#887f72',seal='#52504a'
const quarter=Math.PI/2

function fascia(s:Section,detail:boolean){
  const {at,g}=s
  s.edges(bisonOutline,(t,i,w)=>{
    t.face(0,w,soffit,coping-.085,0,'#c4bdae',SANDED,w,.82)
    t.face(0,w,coping-.085,coping,0,edge,ALUMINUM)
    const j=(i+1)%bisonOutline.length
    const a=bisonOutline[i],b=bisonOutline[j],c=capOutline[j],d=capOutline[i]
    const p=([u,v]:XY,y:number)=>at(u,y,v)
    // Keep all four outline offsets at the re-entrant corners.
    g.quad(p(a,coping),p(d,coping),p(c,coping),p(b,coping),edge,ALUMINUM)
    g.quad(p(c,12.317),p(c,coping),p(d,coping),p(d,12.317),'#cdcac1',MEMBRANE)
    g.quad(p(a,soffit),p(b,soffit),p(bisonWalls[j],soffit),p(bisonWalls[i],soffit),'#c3baa7')
    if(detail){
      t.face(0,w,soffit+.012,soffit+.059,.012,'#817e73',ALUMINUM)
      const count=Math.round(w/3.688)
      for(let k=1;k<count;k++){
        const x=w*k/count
        t.face(x-.012,x+.012,soffit+.062,coping-.081,.006,'#9e988c')
      }
    }
  })
}

function roof(s:Section,detail:boolean){
  const {at,g}=s
  const p=(u:number,v:number)=>at(u,membrane(u,v),v)
  const pitch=(us:number[],vs:number[])=>{
    for(let i=1;i<us.length;i++)for(let j=1;j<vs.length;j++){
      const l=us[i-1],r=us[i],a=vs[j-1],b=vs[j]
      g.quad(p(l,a),p(l,b),p(r,b),p(r,a),'#e4e3dd',MEMBRANE,r-l,b-a)
    }
  }
  const [l,n]=bisonOutline[0],[r]=bisonOutline[1],[,v]=bisonOutline[2]
  const [e,d]=bisonOutline[4],[,f]=bisonOutline[6],[a,t]=bisonOutline[8]
  const [b]=bisonOutline[9],[w]=bisonOutline[13]
  const ridge=[l,-17.88,-16.73,.43,17.59,18.74,r]
  pitch(ridge,[n,-10.29,v])
  pitch([w,...ridge,e],[v,-7.618,-5.079,-3.19,t])
  for(const row of [[w,l,-12.338,-5.336,b],[a,6.502,13.167,r,e]]){
    pitch(row,[t,5,d])
    pitch(row.filter(x=>x>=l&&x<=r),[d,f])
  }
  fascia(s,detail)
  for(const [u,z,width,depth,h] of machines){
    const l=u-width/2,r=u+width/2,n=z-depth/2,f=z+depth/2
    const base=membrane(u,z)
    s.block(l,r,base+.043,h,n,f,'#b5b2a8',ALUMINUM)
    s.block(l+.041,r-.041,base-.09,base+.047,n+.041,f-.041,'#868175')
    if(!detail)continue
    for(const v of [n-.011,f+.011]){
      const x=l+.062,y=r-.062
      s.face(v<n?y:x,v<n?x:y,base+.173,h-.108,v,'#767871',LOUVER,width,3.8)
    }
    const side=u>0?1:-1
    s.turn(u+side*(width/2+.008),z,-quarter*side)
      .face(-depth*.442,depth*.442,base+.143,h-.092,0,'#88877c',LOUVER,depth,4)
    for(const x of width>2?[u-.789,u-.22]:[u-.144]){
      s.post(x,h,z+.128,.257,.042,'#565751',8)
      s.post(x,h+.042,z+.128,.084,.029,'#d6d4c9',6)
    }
  }
  if(!detail)return
  // Shallow hatch and the two utility runs visible in both recent orthos.
  for(const [u,z,w,d] of [[-4.092,5.629,1.144,1.02],[5.469,-10.257,1.56,1.013]]){
    const y=membrane(u,z)
    s.box(u,y+.052,z,w,.235,d,'#b5b0a3')
    s.box(u,y+.184,z,w+.057,.042,d+.069,'#d1cfc6')
  }
  for(const run of [
    [[-21.1,9.505],[-15.052,3.422],[-12.188,2.382]],
    [[-11.844,4.008],[-2.397,.498],[.238,.182],[3.008,.481],[17.663,3.18],[20.285,5.469]],
  ]){
    for(let i=1;i<run.length;i++){
      const [u,v]=run[i-1],[x,z]=run[i]
      s.pipe([u,membrane(u,v)+.087,v],[x,membrane(x,z)+.087,z],.039,metal,5)
    }
  }
}

// The stair tops, two sloped walks and dark entry mats locate the leaves.
// No elevation photograph resolves frame colours, glazing or lettering.
function leaf(s:Section,u:number,v:number,angle:number,detail:boolean){
  const t=s.turn(u,v,angle),h=floor+2.106
  t.face(-.546,.546,floor-.012,h,.035,seal)
  t.face(-.476,.476,floor+.009,h-.061,.051,'#6e7876',ALUMINUM)
  if(!detail)return
  for(const x of [-.525,.525])t.box(x,floor+1.05,.074,.073,2.1,.089,metal,ALUMINUM)
  t.block(-.568,.568,h-.067,h+.032,.047,.14,edge,ALUMINUM)
  t.block(-.537,.537,floor-.04,floor+.014,.042,.141,'#a19988',ALUMINUM)
  t.face(-.457,.457,floor+.025,floor+.207,.062,'#a8a89d',ALUMINUM)
  t.block(.326,.408,floor+.871,floor+1.104,.053,.092,'#414745')
  t.box(.303,floor+.981,.14,.164,.045,.108,metal,ALUMINUM)
}

function walls(s:Section,detail:boolean){
  s.edges(bisonWalls,(t,_i,w)=>{
    t.face(0,w,6.75,floor-.137,0,skirt,STANDING_SEAM,w,2.46)
    t.face(0,w,floor-.137,floor+.014,.016,'#ab9f87',ALUMINUM)
    t.face(0,w,floor+.014,soffit,0,panel,SANDED,w,2.92)
    if(!detail)return
    t.face(0,w,soffit-.095,soffit-.011,.013,metal)
    // Module joints have very shallow cover strips under the soffit.
    const count=Math.round(w/1.221)
    for(let i=0;i<count;i++){
      const x=i*w/count
      t.face(x,x+.032,floor+.016,soffit-.095,.009,'#c2b8a4')
      t.face(x+.02,x+.038,floor+.016,soffit-.095,.012,edge)
    }
  })
  for(const u of [-9.122,9.466])leaf(s,u,rear,Math.PI,detail)
  for(const v of [-3.024,6.874]){
    leaf(s,ends.w,v,quarter,detail)
    leaf(s,ends.e,v,-quarter,detail)
  }
  leaf(s,2.158,court.n,0,detail)
  leaf(s,court.e,6.732,quarter,detail)
  // A truncated projection on the shaded wall persists from 2022 to
  // 2026. Its plan is distinct from the rectangular mats opposite.
  const t=s.turn(court.w,8.939,-quarter),p=t.at
  const a=-1.012,b=1.012,c=1.778,h=11.632
  leaf(s,court.w,8.939,-quarter,detail)
  for(const y of [h,h+.163]){
    const l=y===h?b:a,r=-l
    s.g.quad(p(l,y,.017),p(l*.49,y,c),p(r*.49,y,c),p(r,y,.017),'#9a9386',ALUMINUM)
  }
  for(const [l,z,r,f] of [[a,0,a*.49,c],[a*.49,c,b*.49,c],[b*.49,c,b,0]]){
    s.g.quad(p(l,h,z),p(r,h,f),p(r,h+.163,f),p(l,h+.163,z),'#716c5f',ALUMINUM)
  }
  for(const x of [a*.52,b*.52])t.box(x,(floor+h)/2,1.381,.08,h-floor,.078,metal,ALUMINUM)
}

export function bisonModular(g:Batch,text?:Inscriptions,glass?:Batch){
  const s=new Section(g,bisonGrid),detail=!!(text||glass)
  roof(s,detail)
  walls(s,detail)
}
