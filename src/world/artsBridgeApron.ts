import type {Section} from './construction'
import {artsApron,artsAxis,artsGrade,humanitiesEnd} from './artsBridgeSite'
import {ALUMINUM,ARTS_PAVING,BOND,EXPOSED,FORMED,MULCH,SANDED,type XYZ} from './mesh'

const {left,right,back}=artsApron
const stone='#c9b8a1',dirt='#58443b',wall='#bd835f'
const floor=(s:Section,u:number,v:number,h=0)=>s.at(u,artsGrade(v)+h,v)
// The centre pairs are on a different spacing to the bridge piers.
export const approachWells=[[-60.09,117.43],[-50.69,117.43],[-60.09,124.41],[-50.69,124.41]] as const
function treeCollar(s:Section,u:number,v:number){
  const p=(r:number,a:number,h:number)=>floor(s,u+Math.cos(a)*r,v+Math.sin(a)*r,h)
  const a=p(0,0,.02)
  // A flush soil pocket bounded by a segmented light stone ring.
  for(let i=0;i<24;i++){
    const b=i*Math.PI/12,c=b+Math.PI/12
    s.g.tri(a,p(.862,c,.019),p(.862,b,.019),dirt,MULCH)
    s.g.quad(p(.856,b,.031),p(.856,c,.031),p(1.132,c,.031),p(1.132,b,.031),
      i%5?stone:'#c3af97',SANDED)
    s.g.quad(p(.856,b,.009),p(.856,c,.009),p(.856,c,.032),p(.856,b,.032),'#967e69')
    s.g.quad(p(1.128,b,.032),p(1.128,c,.032),p(1.128,c,-.005),p(1.128,b,-.005),'#b5a188')
  }
}

function railing(s:Section,a:number,b:number){
  const y=artsGrade(humanitiesEnd)
  const m=(a+b)/2,n=Math.ceil((b-a)/1.6),pitch=(b-a)/n
  for(let i=0;i<=n;i++){
    const u=a+pitch*i
    s.box(u,y+.53,humanitiesEnd,.082,1.111,.096,'#3e6363',ALUMINUM)
    s.box(u,y+.079,humanitiesEnd,.129,.158,.153,'#527b78',ALUMINUM)
  }
  for(const h of [.183,.565,.93,1.073])
    s.box(m,y+h,humanitiesEnd,b-a,.044,.065,'#416b68',ALUMINUM)
  for(let i=1;i<n*10;i++){
    const u=a+i*pitch/10
    s.pipe([u,y+.18,humanitiesEnd],[u,y+.951,humanitiesEnd],.012,'#41605e',4)
  }
}

function endWall(s:Section){
  const v=humanitiesEnd,x=artsAxis(v),y=artsGrade(v)
  // Clad retaining face beside the lower north pavilion. Leave a seam
  // either side of the steel beam bearing on the portal.
  for(const [a,b] of [[left,x-2.984],[x+2.984,right]]){
    s.block(a,b,-5.234,y-.032,v-.136,v+.25,wall,BOND)
    s.block(a,b,y-.216,y-.021,v-.164,v+.213,stone,FORMED)
    railing(s,a+.033,b-.033)
  }
  s.block(x-3.004,x+3.004,-5.234,y-.039,v+.162,v+.532,'#b57c59',BOND)
  s.block(left-.231,left+.052,-4.97,1.543,v-.162,back,'#b6957f',FORMED)
  s.block(left-.268,left+.069,1.542,1.642,v-.209,back,stone,SANDED)
  s.block(right-.135,right+.112,-5.189,y-.048,v,back,wall,FORMED)
}

export function artsBridgeApron(s:Section){
  const start=humanitiesEnd
  const stations=[start,start+.064,start+.244,116,117.315,117.545,120,124,124.295,124.525,back-.117,back]
  const axis=artsAxis(start)
  const runs=[left,-60.175,-59.995,axis-1.64,axis-1.446,axis+1.446,axis+1.64,-50.782,-50.602,right]
  for(let j=1;j<stations.length;j++){
    const a=stations[j-1],b=stations[j]
    const p=(u:number,v:number):XYZ=>floor(s,u,v)
    for(let i=1;i<runs.length;i++){
      const l=runs[i-1],r=runs[i]
      const band=r-l<.2||b-a<.26
      const tint=band?stone:i===5&&b<116.1?'#8b5d54':'#a67d70'
      s.g.quad(p(l,a),p(l,b),p(r,b),p(r,a),tint,band?EXPOSED:ARTS_PAVING)
    }
  }
  for(const [x,z] of approachWells)treeCollar(s,x,z)
  s.block(left,right,-5.08,-.235,start+.182,back,'#b69c83',FORMED)
  endWall(s)
}
