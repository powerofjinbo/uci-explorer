import {Section} from './construction'
import type {Placement} from './craft'
import {ALUMINUM,MEMBRANE,type XYZ} from './mesh'
import {channelLetters} from './studentLetters'
import {stencil} from './rockwellDetails'
import {barrel,canopyPost,lobby,marquee,radius,ridge,vaultStart,vaultWidth} from './rockwellAuditoriumPlan'

const lacquer='#774b40',brown='#673f36',rib='#61443b',dark='#493532',soffit='#55413c'
const depth=.817,frame=.063
const atAngle=(u:number,p:number)=>p*vaultWidth(u)
export const vaultRails=[-5,-4,-3,-2,-1,0,1,2,3,4,5]

// Wrap the glyph outlines in the plane of the end arch. The centres
// of the strokes, their flanks and their far edges are all on the arc.
class ArchFace extends Section {
  override readonly at:Placement=(u,y,d)=>{
    const r=radius+y,angle=u/(radius-.511)
    return this.host.at(marquee+d,ridge(marquee)-radius+r*Math.cos(angle),-r*Math.sin(angle))
  }
  constructor(private host:Section){super(host.g,host.grid)}
}

function arch(s:Section,x:number,end:number,thickness:number,sections:number,skin:boolean){
  const p=(t:number,k:number,h:number)=>{
    const v=atAngle(t,k)
    return s.at(t,barrel(t,v)-h,v)
  }
  for(let j=0;j<sections;j++){
    const a=-1+2*j/sections,b=-1+2*(j+1)/sections
    s.g.quad(p(x,a,0),p(x,b,0),p(end,b,0),p(end,a,0),skin?'#aaa9a3':brown,skin?MEMBRANE:ALUMINUM)
    s.g.quad(p(x,b,thickness),p(x,a,thickness),p(end,a,thickness),p(end,b,thickness),soffit,ALUMINUM)
    s.g.quad(p(end,a,0),p(end,b,0),p(end,b,thickness),p(end,a,thickness),rib,ALUMINUM)
    s.g.quad(p(x,a,thickness),p(x,b,thickness),p(x,b,0),p(x,a,0),brown,ALUMINUM)
    if(!skin){
      for(const h of [0,thickness-frame]){
        const x0=x-.071,x1=end+.067
        s.g.quad(p(x1,a,h),p(x1,b,h),p(x1,b,h+frame),p(x1,a,h+frame),dark,ALUMINUM)
        s.g.quad(p(x0,a,h-.009),p(x0,b,h-.009),p(x1,b,h-.009),p(x1,a,h-.009),dark,ALUMINUM)
        s.g.quad(p(x0,b,h+frame),p(x0,a,h+frame),p(x1,a,h+frame),p(x1,b,h+frame),dark,ALUMINUM)
      }
    }
  }
  for(const k of [-1,1]){
    const [a,b]=k>0?[x,end]:[end,x]
    s.g.quad(p(a,k,thickness),p(b,k,thickness),p(b,k,0),p(a,k,0),brown,ALUMINUM)
  }
}

// Longitudinal slats on both sides of a second transverse rib. The
// inner series terminates at the silver-clad connector. The gaps remain
// open all the way down to the paved approach.
function slat(s:Section,x:number,end:number,index:number){
  const edge=Math.abs(index)===5
  const p=(t:number,k:number,d:number)=>{
    const half=vaultWidth(t),pitch=half/5.832
    const w=edge?Math.sign(index)*(k===Math.sign(index)?half:4.842*pitch)
      :index*pitch+k*.319
    // Under the bow the webs lean towards the centre. The increasing
    // inward cant gives the narrow strips of sky in the oblique view.
    const radial=Math.abs(index)*.145
    const z=w*(1-d*radial/radius)
    return s.at(t,barrel(t,w)-d*Math.sqrt(1-(w*radial/radius)**2),z)
  }
  const h=edge?.899:.705
  // The two outer members are deeper than the transverse ribs. Their
  // lower flanges and web continue below the rib at either end.
  s.g.quad(p(end,-1,0),p(end,1,0),p(end,1,h),p(end,-1,h),rib,ALUMINUM)
  s.g.quad(p(x,-1,h),p(x,1,h),p(x,1,0),p(x,-1,0),rib,ALUMINUM)
  s.g.quad(p(x,-1,0),p(x,1,0),p(end,1,0),p(end,-1,0),'#988b80',ALUMINUM)
  s.g.quad(p(x,1,h),p(x,-1,h),p(end,-1,h),p(end,1,h),soffit,ALUMINUM)
  for(const k of [-1,1]){
    const [a,b]=k>0?[x,end]:[end,x]
    s.g.quad(p(a,k,h),p(b,k,h),p(b,k,0),p(a,k,0),edge&&k===Math.sign(index)?brown:'#a19a91',ALUMINUM)
  }
}

function pylon(s:Section,detail:boolean){
  const [a,x,w,z]=canopyPost,low=12.077,b=17.292,peak=19.573
  s.block(a,x,low,b,w,z,lap(2),ALUMINUM)
  s.block(a,x,b,peak,6.285,7.247,lap(1),ALUMINUM)
  if(detail){
    const f=s.turn(x,0,-Math.PI/2)
    for(let j=0;j<9;j++){
      const y=b+(j-6)*.849
      const r=j>=6?-6.285:-w,end=j>=6?7.247:z
      f.face(-end,r,y+.007,Math.min(peak-.005,y+.842),.003,lap(j),ALUMINUM)
      if(j)s.block(a-.006,x+.009,y-.009,y+.007,-r,end+.007,dark,ALUMINUM)
    }
    const t=f.turn(-(z+w)/2)
    for(const [line,y,width] of [['MCDONNELL',16.832,1.971],['DOUGLAS',16.47,1.547],
      ['ENGINEERING',16.107,2.034],['AUDITORIUM',15.743,1.963]] as const)
      channelLetters(t,line,width,y,.229,.013,...stencil,.044,0,false,17)
  }
  // The projecting leg of the Y runs across the entrance, between
  // the edge of the pylon and the crown of the foremost bow.
  brace(s,[x-.594,17.173,5.737],[marquee-.464,21.971,-.191],.857,1.007)
  brace(s,[a+.072,17.262,6.766],[16.496,19.041,6.734],.738,.949)
}
const lap=(n:number)=>[lacquer,'#845144','#825044','#8b5446','#855044'][n%5]
function brace(s:Section,a:XYZ,b:XYZ,width:number,height:number){
  const dx=b[0]-a[0],dz=b[2]-a[2],l=Math.hypot(dx,dz)
  const t=s.turn(a[0],a[2],Math.atan2(dz,dx)),p=t.at
  for(const [x,h,w] of [[0,a[1],-width/2],[l,b[1],width/2]]){
    t.g.quad(p(x,h+height/2,-w),p(x,h+height/2,w),p(x,h-height/2,w),p(x,h-height/2,-w),brown,ALUMINUM)
  }
  for(const k of [-1,1]){
    const z=k*width/2,u=k>0?0:l,v=k>0?l:0
    const h=k>0?a[1]:b[1],y=k>0?b[1]:a[1]
    t.g.quad(p(u,h-height/2,z),p(v,y-height/2,z),p(v,y+height/2,z),p(u,h+height/2,z),brown,ALUMINUM)
    t.g.quad(p(0,a[1]+k*height/2,-z),p(0,a[1]+k*height/2,z),
      p(l,b[1]+k*height/2,z),p(l,b[1]+k*height/2,-z),k>0?rib:dark,ALUMINUM)
  }
}

export function auditoriumVault(s:Section,detail:boolean){
  const n=detail?46:24
  arch(s,vaultStart,lobby,.204,n,true)
  arch(s,lobby-.163,lobby+.472,depth,n,false)
  arch(s,17.551,18.261,depth,n,false)
  arch(s,22.367,marquee,depth,n,false)
  for(const i of vaultRails){
    if(i>=-1)slat(s,lobby+.451,17.575,i)
    else slat(s,16.328,17.575,i)
    slat(s,18.24,22.382,i)
  }
  pylon(s,detail)
  if(detail){
    channelLetters(new ArchFace(s),'HENRY SAMUELI SCHOOL OF ENGINEERING',13.269,-.613,.329,.013,
      '#eceade','#a6a397','#867969',.064,0,false,27)
    for(const x of [-9.63,-5.213,-.796,3.621,8.038]){
      for(let j=0;j<22;j++){
        const p=(k:number):XYZ=>{
          const z=atAngle(x,-1+k/11)
          return [x,barrel(x,z)+.016,z]
        }
        s.pipe(p(j),p(j+1),.019,'#838380',4)
      }
    }
  }
}
