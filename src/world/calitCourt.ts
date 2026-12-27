import {Section} from './construction'
import {calGrid,northTurn,northFace,northEnd} from './surveySites'
import {type Batch,INLAY,ALUMINUM,MULCH,AGGREGATE,CONCRETE,LIGHT} from './mesh'
import {arcBand,radial,polar} from './arcs'
import {courtX,courtZ,firstStep,landing,spanStart,spanEnd,archLow,archTop,
  boundary,lowerWalk,courtDeck,myrtles} from './calitSite'
import {type flight} from './plazas'
import {boulder} from './gardenHardscape'
import {cafe} from './terraceFurniture'
import {bins} from './fixtures'
import {TAU} from './campus'

const limestone='#d0bda6',plinth='#b89f82',cap='#d8c5a5',gravel='#846346',steel='#9ea4a1'
const dark='#5a5650'
function treads(a:Section){
  const s=a.turn(courtX,courtZ),g=s.g
  const depth=(landing-firstStep)/3
  for(let j=0;j<3;j++){
    const r=firstStep+j*depth
    const y=archLow+(archTop-archLow)*(j+1)/3
    arcBand(s,r,r+depth+.002,spanStart,spanEnd,14.067,y,plinth,limestone,AGGREGATE,.337)
    arcBand(s,r+.048,r+.084,spanStart,spanEnd,y,y+.004,'#af8d68','#af8d68')
  }
  for(const t of [spanStart+.072,1.616,spanEnd-.063]){
    const at=(r:number,h:number)=>radial(s,r,t,h)
    const b=at(firstStep-.26,archLow+.947)
    const c=at(landing-.145,archTop+.93)
    const a=at(firstStep-.58,archLow+.947),d=at(landing+.261,archTop+.93)
    const points=[b,c,d]
    for(const [r0,h,side]of [[landing+.261,archTop+.93,1],[firstStep-.58,archLow+.947,-1]]){
      const u=radial(s,r0,t,h)
      let last=u
      for(let k=1;k<=7;k++){
        const p=k*Math.PI/7
        const q=at(r0+side*.135*Math.sin(p),h+.135*(Math.cos(p)-1.))
        g.rod(last,q,.033,steel,6)
        last=q
      }
      g.rod(last,at(r0-side*.467,h-.27),.034,steel,6)
    }
    let p=a
    for(const q of points){g.rod(p,q,.035,steel,7);p=q}
    for(const [r,h] of [[firstStep-.117,archLow],[landing+.046,archTop]]){
      const [x,z]=polar(r,t)
      s.post(x,h-.177,z,.035,1.129,steel,7)
      s.post(x,h-.05,z,.094,.071,'#78766c',9)
    }
  }
  for(const [lo,hi] of [[.116,spanStart],[spanEnd,3.139]]){
    arcBand(s,firstStep-.071,landing+.628,lo,hi,13.746,15.402,plinth,cap,AGGREGATE)
    arcBand(s,firstStep+.155,landing+.257,lo+.057,hi-.043,15.392,15.415,gravel,gravel,MULCH)
  }
  // Each strip follows the same circular cut. Local UVs align the slate
  // bands continuously from the entrance to the brick colonnade.
  const strips=[16.449]
  for(let j=0;j<=84;j++)strips.push(courtX-landing*Math.cos(j*Math.PI/84))
  strips.push(40.137)
  for(let j=1;j<strips.length;j++){
    const x=strips[j-1],b=strips[j],za=boundary(x)-.058,zb=boundary(b)-.058
    const edge=-2.816
    const pt=(u:number,z:number,h=archTop)=>a.at(u,h,z)
    g.quad(pt(x,za),pt(x,edge),pt(b,edge),pt(b,zb),'#c5ac92',INLAY)
    g.mapUV(x-18.628,za+8.139,x-18.628,edge+8.139,b-18.628,edge+8.139,b-18.628,zb+8.139)
    g.quad(pt(b,zb,13.672),pt(b,zb),pt(x,za),pt(x,za,13.672),plinth,AGGREGATE)
  }
}

function sunken(a:Section,stairs:typeof flight){
  const {g}=a
  const at=(x:number,v:number,h=0)=>a.at(x,lowerWalk(v)+h,v)
  for(let i=0;i<7;i++){
    const l=18.029+i*3.022,r=l+3.022
    for(let j=0;j<7;j++){
      const f=-30.688+j*2.544,b=f+2.544
      g.quad(at(l,f),at(l,b),at(r,b),at(r,f),j%3===0?'#c8b39f':'#c9b6a2',CONCRETE)
      g.mapUV(l,f,l,b,r,b,r,f)
    }
  }
  const step=a.turn(28.721,0,Math.PI*.5)
  stairs(g,step.at,[-32.275,-30.685,13.917,14.38,3,8.167],8.167,[-7.988,-3.329,3.329,7.988],false,steel)
  step.block(-33.345,-32.274,13.409,13.917,-8.167,8.167,limestone,AGGREGATE)
  for(const [x,z]of myrtles){
    const h=courtDeck(x,z)!
    const s=a.turn(x,z)
    s.post(0,h-.112,0,.818,.135,dark,18)
    s.post(0,h+.019,0,.718,.022,gravel,18,.718,MULCH)
    for(let i=0;i<20;i++){
      const t=i*TAU/20
      s.run(...polar(.231,t),...polar(.791,t),h+.052,.031,.032,'#47453d')
    }
    for(const r of [.278,.537,.774])arcBand(s,r,r+.024,0,TAU,h+.034,h+.061,dark,dark,0,.271)
  }
  for(const [x,z,t]of [[31.527,-25.579,.37],[31.482,-20.834,.62],[31.955,-17.22,.71]]){
    cafe(a,x,lowerWalk(z),z,t)
  }
  bins(g,a.at(37.359,archTop,-10.628),-.318)
}

export function calitCourt(g:Batch,stairs:typeof flight){
  const a=new Section(g,calGrid),wing=a.turn(0,0,northTurn)
  treads(a)
  sunken(a,stairs)
  // Sandstone planters with two breaks for maintenance access and the
  // large field stones that line the base of the auditorium wall.
  const s=wing.turn(northEnd,0,-Math.PI*.5)
  const topY=14.876
  s.block(14.092,27.17,13.808,topY,-.128,2.241,plinth,AGGREGATE)
  s.lid(14.179,27.012,.072,2.176,topY+.009,gravel,MULCH)
  for(const [x,b]of [[14.066,18.884],[19.386,23.171],[23.732,27.264]]){
    s.block(x,b,14.054,15.053,2.13,2.419,plinth,AGGREGATE)
    s.block(x-.036,b+.036,15.041,15.107,2.091,2.453,cap,AGGREGATE)
    s.box((x+b)*.5,14.818,2.421,.231,.105,.041,dark)
    s.box((x+b)*.5,14.818,2.446,.177,.068,.016,'#f8d59f',LIGHT)
  }
  for(const [x,w,h]of [[15.377,1.06,.788],[17.607,.873,.627],[19.261,1.366,1.128],[21.259,.773,.497],
                          [22.417,.879,.588],[24.02,1.124,.718],[25.181,.657,.479]]){
    boulder(s,x,topY,1.271,w,w*.816,h,'#c2af98',Math.round(x*711))
  }
  // A strip of gravel and shrubs returns under the north windows.
  wing.block(1.673,northEnd,13.024,14.389,northFace-1.472,northFace+.1,gravel,MULCH)
  wing.box(12.774,14.373,northFace-1.478,22.275,.238,.191,plinth)
  a.block(36.84,40.127,13.241,14.74,-31.32,-22.299,plinth,AGGREGATE)
  a.lid(36.989,40.044,-31.139,-22.469,14.757,gravel,MULCH)
  // A double-headed campus light between the entry doors and the tables.
  const x=20.091,z=-10.394
  a.post(x,archTop,z,.067,4.904,'#514d46',8,.044)
  a.post(x,archTop,z,.14,.345,dark,8,.088)
  for(const sign of [-1,1]){
    a.box(x+sign*.267,19.835,z,.564,.069,.11,dark)
    a.post(x+sign*.485,19.648,z,.239,.186,dark,12)
    a.post(x+sign*.485,19.627,z,.197,.026,'#fff4e0',10,.197,LIGHT)
  }
  const banner=a.turn(x,z,-1.579)
  for(const h of [17.449,19.41])banner.box(.653,h,0,1.345,.033,.039,steel)
  banner.box(.683,18.427,0,.997,1.943,.028,'#195387',ALUMINUM)
  banner.box(.681,18.962,.018,.994,.1,.024,'#e4b451')
  banner.box(.681,17.713,.018,.761,.553,.02,'#307593')
}
