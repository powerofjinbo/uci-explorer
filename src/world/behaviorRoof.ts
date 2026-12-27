import type {Section} from './construction'
import {ALUMINUM,LOUVER,MEMBRANE,SANDED} from './mesh'
import type {XY} from './surveySites'
import {cap,roofY,crownPlan,eastUpper,westUpper,sw,nw,se,ne,meet,corner,
  plantRooms,canopyPlan,southSlope,white,zinc,almond,clay,shadow} from './behaviorPlan'

// Two separate membrane roofs drain towards their inner valleys.
// Heights were sampled away from the screens and perimeter flashings.
const join=-4.247,valleyWest=.238,valleyEast=-.162
export function membrane(x:number,z:number,w:boolean){
  const v=z-(w?valleyWest:valleyEast)
  const rise=w?(v<0?.0328:.0172):(v<0?.0223:.0301)
  const longFall=w?Math.max((-34.31-x)*.0254,(x+13.01)*.028):Math.max((2.05-x)*.032,(x-35.717)*.049)
  return (w?27.177:27.193)+Math.max(longFall,Math.abs(v)*rise)
}
function pan(s:Section,ux:number[],vz:number[],w:boolean){
  const p=(x:number,z:number)=>s.at(x,membrane(x,z,w),z)
  for(let i=1;i<ux.length;i++)for(let j=1;j<vz.length;j++){
    const a=ux[i-1],b=ux[i],v=vz[j-1],d=vz[j]
    s.g.quad(p(a,v),p(a,d),p(b,d),p(b,v),'#c8c4b9',MEMBRANE,b-a,d-v)
  }
}

function railRun(s:Section,d:number){
  const count=Math.max(2,Math.round((d-1.278)/3.056))
  for(let i=0;i<=count;i++){
    const x=.632+(d-1.264)*i/count
    s.box(x,cap+.228,-.608,.03,1.083,.033,zinc,ALUMINUM)
    s.box(x,cap-.244,-.608,.16,.178,.209,shadow)
  }
  for(const h of [.392,.731])s.box(d*.5,cap+h,-.607,d-1.213,.018,.022,zinc)
}
function enclosure(s:Section,a:number,b:number,v:number,d:number,top:number,detail:boolean){
  const c=(a+b)*.5,u=(v+d)*.5
  s.block(a+.139,b-.139,roofY-.334,top-.049,v+.129,d-.129,'#745c4f',LOUVER)
  s.box(c,top-.033,u,b-a,.067,d-v,'#b38461',ALUMINUM)
  s.edges([[a,v],[b,v],[b,d],[a,d]],(t,_i,len)=>{
    const n=Math.round(len/1.372)
    t.face(0,len,27.513,top-.078,-.038,'#bfa996',LOUVER)
    for(let i=0;i<=n;i++)t.box(len*i/n,(top+27.331)/2,.015,.098,top-27.264,.118,'#d4beaa',ALUMINUM)
    if(!detail)return
    for(const h of [27.537,28.414,top-.121])
      t.box(len*.5,h,.032,len,.089,.122,almond,ALUMINUM)
    for(let i=0;i<n;i++)if(i%4===1){
      const x=(i+.5)*len/n
      t.box(x,28.327,.103,.506,1.392,.218,'#9c8973',ALUMINUM)
      t.face(x-.173,x+.173,28.116,28.901,.217,'#695e53',LOUVER)
    }
  })
  if(!detail)return
  const n=Math.round((b-a)/.294)
  for(let i=0;i<=n;i++)s.box(a+i*(b-a)/n,top+.008,u,.025,.028,d-v,'#d5a87c',ALUMINUM)
  for(const z of [v+.384,d-.384])s.box(c,top+.031,z,b-a,.04,.057,'#957054',ALUMINUM)
}

function canopy(s:Section,detail:boolean){
  const p=(i:number,y=0)=>{
    const [x,z]=canopyPlan[i]
    return s.at(x,southSlope(x,z)+y,z)
  }
  const top='#ddd6c9'
  s.g.tri(p(0),p(2),p(1),top,MEMBRANE)
  s.g.tri(p(0,-.256),p(1,-.256),p(2,-.256),'#b8835c',SANDED)
  for(let i=0;i<3;i++){
    const j=(i+1)%3
    s.g.quad(p(i,-.256),p(i,-.05),p(j,-.05),p(j,-.256),clay)
    s.g.quad(p(i,-.05),p(i,.032),p(j,.032),p(j,-.05),white,ALUMINUM)
    if(!detail)continue
    const [a,b]=canopyPlan[i],[x,z]=canopyPlan[j]
    const c:XY=[-2.789,13.638]
    for(const f of [.14,.315,.489,.664,.838]){
      const u=a+(x-a)*f,v=b+(z-b)*f
      s.pipe([c[0],southSlope(...c)-.263,c[1]],[u,southSlope(u,v)-.263,v],.008,'#8f684d',4)
    }
  }
}
export function behaviorRoof(s:Section,detail:boolean){
  pan(s,[westUpper,-41,-37,-34.31,-20,-13.01,-9,-6.25,join],
    [nw-.732,-7,-4,valleyWest,3.7,8.3,11.6,sw+.851],true)
  pan(s,[join,-.39,2.05,15,25.5,35.717,38.27,40.2,eastUpper],
    [ne-.779,-10,-6,-3,valleyEast,3,5.5,se+.818],false)
  pan(s,[meet-.752,join],[ne-.779,nw-.732],false)
  pan(s,[join,corner+.723],[se+.818,sw+.851],true)
  s.box(join,27.363,-.211,.148,.437,se-ne+1.612,almond)
  s.box((corner+.723+join)/2,27.342,se+3.43,.348,.421,sw-se,almond)
  s.edges(crownPlan,(t,i,d)=>{
    t.box(d/2,27.142,-.486,d,.109,.983,almond,SANDED)
    t.box(d/2,27.352,-.074,d,.473,.162,'#b18967',SANDED)
    t.box(d/2,cap-.036,-.084,d+.049,.075,.247,white,ALUMINUM)
    if(detail&&d>6){
      railRun(t,d)
      const n=Math.round(d/2.291)
      for(let j=1;j<n;j++)t.face(j*d/n-.01,j*d/n+.01,27.124,27.589,.01,'#7f6553')
    }
    if(i%2===0&&detail){
      const n=Math.ceil(d/1.12)
      for(let j=1;j<n;j++)t.box(j*d/n,27.075,-.489,.025,.036,.922,'#8f6d54')
    }
  })
  for(const p of plantRooms)enclosure(s,p.a,p.b,p.v,p.d,p.top,detail)
  for(const [x,z,a] of [[-3.34,-6.87,-.625],[-.415,-1.605,-.624],[-3.565,-.473,-.621],[-.64,6.483,-.122]]){
    const t=s.turn(x,z,a)
    t.box(0,27.716,0,1.289,.679,1.789,'#837b6a',ALUMINUM)
    t.box(0,28.096,0,1.444,.09,1.946,zinc,ALUMINUM)
    t.face(-.498,.498,27.591,27.953,.903,shadow,LOUVER)
  }
  canopy(s,detail)
}
