import type { Section } from './construction'
import { ALUMINUM, SANDED, type Tint } from './mesh'
import { soffit } from './crawfordHallCast'
import { deck, gymU, hallAt, hallV } from './crawfordHallPlan'

// A bumper plate on its bar, with two flat sides.
function plate(s:Section,u:number,y:number,v:number,r:number,tint:Tint){
  const n=10,p=s.at,rim=(i:number,k:number)=>p(u+k*.04,y+r*Math.sin(2*Math.PI*i/n),v+r*Math.cos(2*Math.PI*i/n))
  s.pipe([u-.04,y,v],[u+.04,y,v],r,tint,n)
  for(let i=0;i<n;i++){
    s.g.tri(p(u-.04,y,v),rim(i,-1),rim(i+1,-1),tint)
    s.g.tri(p(u+.04,y,v),rim(i+1,1),rim(i,1),tint)
  }
}

// A strength room lies behind the bronze windows. The renovation photograph
// fixes the finishes and equipment, but not which end of the hall it shows.
export function crawfordSantoraRoom(s:Section){
  const y=deck+.012,left=-6.95,right=gymU-.32,v0=hallAt-hallV+.42,v1=hallAt+hallV-.42,top=5.05
  s.lid(-gymU+.32,right,v0,v1,y,'#77777a')
  soffit(s,-gymU+.32,right,v0,v1,top,'#33353a')
  // Cream partition with the dark figures of the athletic mural.
  s.box(left,(y+top)/2,hallAt,.2,top-y,v1-v0,'#ddd3bc',SANDED)
  const wall=s.turn(left+.1,hallAt,-Math.PI/2)
  for(const [u,h,w,t] of [[-4.6,1.1,.52,.18],[-3.1,1.9,.5,-.22],[-1.55,1.45,.58,.1],[.2,2.05,.62,-.08],[1.9,1.5,.55,.2],[3.6,2.0,.6,-.16]]){
    const p=wall.at,b=y+.75
    wall.g.quad(p(u+w/2,b,.012),p(u+w/2+t,b+h,.012),p(u-w/2+t,b+h,.012),p(u-w/2,b,.012),'#4b4e52')
  }
  // Steel racks on the south side, benches and platforms opposite.
  for(let i=0;i<9;i++){
    const u=-3.6+i*3.5,v=v1-1.5
    for(const a of [-.62,.62])for(const b of [-.55,.55])s.box(u+a,y+1.2,v+b,.08,2.4,.08,'#2c3036',ALUMINUM)
    for(const b of [-.55,.55])s.box(u,y+2.36,v+b,1.32,.08,.08,'#2c3036',ALUMINUM)
    for(const a of [-.62,.62])s.box(u+a,y+2.36,v,.08,.08,1.1,'#2c3036',ALUMINUM)
    s.pipe([u-1.05,y+1.12,v-.52],[u+1.05,y+1.12,v-.52],.018,'#b8b9b6',6)
    for(const a of [-.92,.92])plate(s,u+a,y+1.12,v-.52,.22,i%2?'#2f6b4a':'#2b5487')
    s.box(u,y+.02,hallAt,2.1,.04,1.5,'#4d4a48')
    s.box(u+.5,y+.24,hallAt-3.9,.6,.48,.5,'#b98d5a')
    s.box(u-.6,y+.46,v0+1.35,1.25,.1,.32,'#24262a')
    s.box(u-.6,y+.22,v0+1.35,.1,.42,.26,'#565a5e',ALUMINUM)
  }
  for(let i=0;i<6;i++)for(const k of [-1,1])s.box(-3+i*5.6,top-.42,hallAt+k*2.9,1.5,.07,.12,'#f3efe2')
  // Offices fill the bays west of the partition.
  for(const u of [-21.7,-14.4])s.box(u,(y+top)/2,hallAt,.14,top-y,v1-v0,'#cdc4b2',SANDED)
  s.box((left-gymU)/2,(y+top)/2,hallAt,gymU+left-.5,top-y,.14,'#c4baa7',SANDED)
}
