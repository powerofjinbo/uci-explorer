import {bioTerrace} from './bioStairTerrace'
import {ALUMINUM,CONCRETE,EXPOSED,MULCH,SANDED,TILES,LIGHT,type Batch,type XYZ} from './mesh'
import {Section} from './construction'
import {mcgaughGrid} from './surveySites'
import {paving,cap} from './trevorCourtPaving'
import {
  bioStairField as field,steps,treadY,run,toe,last,turn,returnRun,edge,back,planterA,planterB,
  railXs,railZs,lamp,crest,lipSections,terraceEdge,patioFront,
} from './bioStairPlan'

const pale='#e0dfd5',cream='#ebc87e',cut='#8a847b',steel='#979b99'
const concrete='#beb5a6',coping='#d7cebc'

// Sweep the grab rail tangent to the slope with a radiused corner and
// a separate flat weld plate at the base of each upright. The local
// direction of travel is +v, including on the west return.
export function stairRail(s:Section,x:number,a:number,b:number,h:number,y:number,
    anchors:number[],foot:(p:number)=>number,extension=.33){
  const R=.076,r=.0235,H=.915
  const curve:[number,number,number][]=[]
  for(let i=0;i<=6;i++){
    const t=(i-6)*Math.PI/12
    curve.push([a-extension+R*(1+Math.sin(t)),h+H-R*(1-Math.cos(t)),-t])
  }
  const angle=Math.atan2(y-h,b-a)
  curve.push([a-.008,h+H,angle*.5],[a+.053,h+H+.053*Math.tan(angle),angle],
    [b-.053,y+H-.053*Math.tan(angle),angle],[b+.008,y+H,angle*.5])
  for(let i=0;i<=6;i++){
    const t=i*Math.PI/12
    curve.push([b+extension+R*(Math.sin(t)-1),y+H-R*(1-Math.cos(t)),-t])
  }
  const vertex=(i:number,j:number)=>{
    const [v,t,q]=curve[i],p=j*Math.PI/5
    const dx=Math.cos(p),dy=Math.sin(p)*Math.cos(q),dz=-Math.sin(p)*Math.sin(q)
    const {c,s:sn}=s.grid
    const n:XYZ=[dx*c-dz*sn,dy,dz*c+dx*sn]
    return {p:s.at(x+r*dx,t+r*dy,v+r*dz),n}
  }
  for(let i=1;i<curve.length;i++)for(let j=0;j<10;j++){
    const q=[vertex(i-1,j),vertex(i-1,j+1),vertex(i,j+1),vertex(i,j)]
    s.g.smoothPanel(q.map(k=>k.p),q.map(k=>k.n),steel,ALUMINUM,j*.015,i*.16,.015,.16)
  }
  for(const v of [a-extension,...anchors,b+extension]){
    const u=foot(v),t=Math.min(1,Math.max(0,(v-a)/(b-a)))
    const top=h+(y-h)*t+H-(v<a||v>b?R-.006:.006)
    s.post(x,u-.013,v,r,top-u+.013,steel,10,r,ALUMINUM)
    // Let the foot plate bite into the sloping tread at its low edge.
    s.post(x,u-.005,v,.057,.019,'#727270',12,.057,ALUMINUM)
    s.post(x,u+.013,v,.04,.019,steel,10,.03,ALUMINUM)
  }
}

function rails(s:Section){
  const mid=toe+9*run,high=last+24*run,restart=last+10*run
  for(const x of railXs){
    const level=(v:number)=>field.level(x,v)!
    stairRail(s,x,toe-run,mid,treadY(x,0),treadY(x,10),
      [toe+run*4.53],level)
    stairRail(s,x,restart-run,high,treadY(x,10),treadY(x,25),
      [restart+run*4.53,restart+run*9.53],level)
  }
  for(const z of railZs){
    const t=s.turn(0,z,-Math.PI/2)
    stairRail(t,0,turn-returnRun,turn+18*returnRun,treadY(turn,0),treadY(turn+18*returnRun,19),
      [4.5,9.5,14.5].map(k=>turn+k*returnRun),u=>field.level(u,z)!)
  }
  const x=edge+.057
  const lip:XYZ[]=lipSections.map(([v,y])=>[x,y,v])
  for(let i=1;i<lip.length;i++){
    const a=lip[i-1],b=lip[i]
    cap(s,a,b,.199,.529,concrete,EXPOSED)
    cap(s,[x,a[1]+.014,a[2]],[x,b[1]+.014,b[2]],.223,.049,coping,SANDED)
  }
}

function beds(s:Section){
  for(const [l,r,v,z,h] of [[turn,-30.632,back,planterA,8.765],[-46.295,-24.564,planterA,planterB,9.049]]){
    const a=h+.137
    for(const k of [v+.069,z-.069]){
      s.block(l,r,h-.56,a-.05,k-.067,k+.067,concrete,EXPOSED)
      s.block(l-.008,r+.008,a-.051,a,k-.078,k+.078,coping,SANDED)
    }
    for(const x of [l+.066,r-.066]){
      s.block(x-.064,x+.064,h-.61,a-.05,v+.136,z-.136,concrete,EXPOSED)
      s.block(x-.076,x+.076,a-.051,a-.001,v+.145,z-.145,coping,SANDED)
    }
  }
  // Return across the full difference in grade at the west corner.
  // The adjacent lower walk stands nearly four metres below this bed.
  s.block(-46.29,-43.376,4.766,9.369,-36.864,-36.716,concrete,EXPOSED)
  s.block(-46.339,-43.41,9.338,9.422,-36.9,-36.71,coping,SANDED)
  const y=9.53
  cap(s,[-46.29,y,-40.082],[-46.29,y,-36.714],.185,4.656,concrete,EXPOSED)
  cap(s,[-46.29,y+.011,-40.082],[-46.29,y+.011,-36.714],.211,.047,coping,SANDED)
}

// The split beds abut both the high window walk and the low path.
// Formwork seams and the narrow base course break up the exposed return.
function border(s:Section){
  const c='#9d9281',d='#b4a895'
  const at=(u:number,v:number,h=.004):XYZ=>[u,field.level(u,v)!+h,v]
  for(const [l,r,v,h] of [[turn,-36.7,back,8.765],[-46.295,turn,planterA,9.049]]){
    const n=Math.ceil((r-l)/1.34)
    for(let i=1;i<n;i++){
      const u=l+(r-l)*i/n,y=field.level(u,v-.016)!
      s.pipe([u,y-.041,v-.003],[u,h-.045,v-.003],.007,c,4)
    }
    if(v===planterA){
      s.block(l,r,5.405,5.757,v-.049,v+.012,d,EXPOSED)
      for(const u of [-45.65,-43.634]){
        const q=s.turn(u,v-.052,Math.PI)
        q.box(0,5.67,.002,.242,.147,.015,'#867e72',ALUMINUM)
        for(let j=0;j<4;j++)q.box(0,5.627+.028*j,.01,.192,.009,.006,'#474742')
      }
    }
  }
  for(const v of [-40.721,-39.368,-38.018]){
    s.pipe([-46.4,5.34,v],[-46.4,9.48,v],.008,c,4)
  }
  // The hedge separates the low return from the brick ribbon of Ring Mall.
  const turnPoints=[-49.81,-47.21,-44.69,-42,-40,-38,-36.714]
  for(let i=1;i<turnPoints.length;i++)
    cap(s,at(-48.29,turnPoints[i-1],.078),at(-48.29,turnPoints[i],.078),.147,.193,concrete,EXPOSED)
  for(const v of [-52.77,-50.106,-47.12,-44.17,-42.1]){
    const a=v< -50?-50.28:-48.24
    cap(s,at(a,v),at(turn-.003,v),.014,0,c)
  }
  cap(s,at(-46.29,-40.118,.126),at(-43.52,-40.118,.124),.163,.184,coping)
  cap(s,at(-43.52,-40.118,.124),at(-43.52,-36.72,.12),.16,.198,coping)
  // Offset the joints just above the top landing. The expansion strips
  // turn through the recess between McGaugh's two round-ended towers.
  for(const u of [-42.052,-39.007,-35.968,-32.924,-29.882,-26.845,-23.806,
    -20.766,-17.726,-14.686,-11.647,-8.609,-5.568,-2.53]){
    cap(s,at(u,-39.334),at(u,-37.186),.014,0,c)
    if(u< -11.618&&u> -16.325)cap(s,at(u,-37.179),at(u,-30.985),.014,0,c)
  }
  for(const u of [-15.876,-13.811,-11.693])
    cap(s,at(u,-36.689),at(u,-31.072),.015,0,c)
  // Formed edges on the Schneiderman bed. The upper walk is on the
  // far side of the planting rather than an extension of the stairs.
  const y=9.54
  cap(s,[crest-.017,y,patioFront],[crest-.017,y,back],.146,.26,coping)
  cap(s,[crest-.017,y,patioFront],[8.22,y,patioFront],.146,.22,coping)
  cap(s,[edge+.19,9.522,back],[crest,9.523,back],.16,.256,coping)
  for(const v of [-56.3,-54.52,-52.635,-50.114,-47.895,-45.71,-43.734,-41.61,-39.37]){
    const u=terraceEdge(v)-.014
    cap(s,at(crest+.081,v),at(u,v),.014,0,'#795b4d')
  }
  for(const v of [-34.428,-31.082,-27.551,-24.186,-20.759,-17.002]){
    cap(s,at(crest+.018,v),at(terraceEdge(v)-.012,v),.013,0,'#7b6659')
    cap(s,at(-5.946,v),at(crest-.018,v),.014,0,c)
  }
  // Keep mulch below the short retaining toe on the plaza side.
  const vs=[-59.48,-56.21,toe-.91]
  for(let i=1;i<vs.length;i++)
    cap(s,at(edge+.051,vs[i-1],.099),at(edge+.051,vs[i],.099),.169,.24,concrete,EXPOSED)
}

function lantern(s:Section){
  const [u,v]=lamp,y=field.level(u,v)!
  const e=s.turn(u,v),ink='#333336'
  e.block(-.241,.241,y-.176,y+.038,-.241,.241,'#bdb2a0',EXPOSED)
  e.post(0,y+.025,0,.146,.22,'#a99e86',12,.136,EXPOSED)
  e.post(0,y+.22,0,.092,2.802,'#9b9586',12,.068,EXPOSED)
  for(const h of [.414,1.95,2.727])e.post(0,y+h,0,.089,.022,'#c2b9a3',12,.087,ALUMINUM)
  e.post(0,y+2.996,0,.082,.089,ink,8,.152,ALUMINUM)
  e.post(0,y+3.072,0,.164,.054,ink,8,.165,ALUMINUM)
  e.post(0,y+3.116,0,.151,.763,'#f3f0e6',8,.151,LIGHT)
  for(let j=0;j<8;j++){
    const a=j*Math.PI/4
    e.post(.153*Math.sin(a),y+3.104,.153*Math.cos(a),.014,.788,ink,6)
  }
  e.post(0,y+3.874,0,.174,.053,ink,8,.17,ALUMINUM)
  e.post(0,y+3.922,0,.155,.063,ink,8,.027,ALUMINUM)
}

export function bioStairs(g:Batch,film?:Batch){
  const s=new Section(g,mcgaughGrid)
  paving(s,field,(_,v,m)=>m==='earth'?['#76614c',MULCH]:m==='red'?['#a47e67',TILES]:
    m==='walk'?['#c7beae',CONCRETE]:m==='curb'?['#b7ad98',SANDED]:[v<toe?'#c5bcac':'#afa99d',EXPOSED])
  for(const {left:l,right:r,a,b,level:i,across} of steps){
    // The two long diagonal breaks are staggered junctions between
    // rectangular pours. Continue the inlay along both arms of the L.
    const line=(u:number,v:number,x:number,z:number,w:number,tint:string)=>{
      cap(s,[u,treadY(u,i)+.004,v],[x,treadY(x,i)+.004,z],w,0,tint,SANDED)
    }
    line(l,a+.063,r,a+.063,.06,pale)
    line(l,a+.026,r,a+.026,.014,cut)
    // A narrow shadow line behind the projecting aggregate nosing.
    const at=(u:number,d:number)=>s.at(u,treadY(u,i)-d,a-.002)
    g.quad(at(l,.018),at(r,.018),at(r,.034),at(l,.034),'#776f65',SANDED)
    if(across){
      line(l+.063,a+.092,l+.063,b,.06,pale)
      line(l+.026,a+.033,l+.026,b,.014,cut)
    }
    if(b-a>1.14)line(l,b-.086,r,b-.086,.045,cream)
    if(r-l>1.3){
      line(l+.012,a+.106,l+.012,b-.004,.013,cut)
    }
  }
  for(let i=0;i<=11;i++){
    const x=-39.734+i*3.034
    cap(s,[x,field.level(x,-59.48)!+.003,-59.48],[x,field.level(x,-56.211)!+.003,-56.211],.014,0,cut)
    cap(s,[x,field.level(x,-56.21)!+.003,-56.21],[x,field.level(x,toe-.01)!+.003,toe-.01],.014,0,cut)
  }
  beds(s)
  rails(s)
  border(s)
  lantern(s)
  bioTerrace(s,field,stairRail,film&&new Section(film,mcgaughGrid))
}
