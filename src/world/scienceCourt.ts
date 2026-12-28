import {Section} from './construction'
import {scienceGrid,type XY} from './surveySites'
import {
  AGGREGATE,ALUMINUM,COMPASS,CONCRETE,GRANITE,LIGHT,MULCH,ROSE_STONE,
  SANDSTONE,TILES,TERRAZZO,type Batch,type XYZ,
} from './mesh'
import {arcBand,polar} from './arcs'
import {inner,nose,porch,stone,tau,halfPi,slate,ivory,plum} from './sciencePlan'
import {
  avenue,treeLine,mallEnd,star,northLimit,southLimit,padR,seatR,westEnd,rotunda,stoa,westRamp,
} from './scienceSite'

const flags='#b46d50',tiles='#bc8366',stoneBand='#d1be9e',walk='#d6c7b5',border='#998578'
type Surface=(u:number,v:number)=>number
function floor(s:Section,height:Surface,corners:XY[],colour:string,material:number,extra=0){
  const g=s.g
  const pts=corners.map(([u,v])=>s.at(u,height(u,v)+extra,v))
  if(pts.length===3)g.tri(pts[0],pts[1],pts[2],colour,material)
  else g.quad(pts[0],pts[1],pts[2],pts[3],colour,material)
  if(material===COMPASS)g.mapUV(...corners.flatMap(([u,v])=>[u-star,v+.186]))
  else g.mapUV(...corners.flat())
}
function patch(s:Section,height:Surface,a:number,b:number,c:number,d:number,colour:string,mode:number,h=0){
  floor(s,height,[[a,c],[a,d],[b,d],[b,c]],colour,mode,h)
}
function skirt(s:Section,height:Surface,a:XY,b:XY,depth=.581){
  const foot=(p:XY,h:number):XYZ=>s.at(p[0],height(...p)+h,p[1])
  s.g.quad(foot(a,0),foot(a,-depth),foot(b,-depth),foot(b,0),border,AGGREGATE)
}

function plaza(s:Section){
  const n=168
  const axisY=(u:number)=>u<0?westRamp(u):stoa(u,0)
  for(let i=0;i<n;i++){
    const a=i*tau/n,b=(i+1)*tau/n
    const p=(r:number)=>polar(r,a),q=(r:number)=>polar(r,b)
    floor(s,rotunda,[[0,0],q(4.939),p(4.939)],flags,ROSE_STONE)
    for(const [a,b] of [[4.939,6.641],[6.641,8.527],[8.527,padR],[padR,seatR],[seatR,12.861],[12.861,inner+.117]]){
      const height=(u:number,v:number)=>a>=padR&&u>0?4.465-Math.min(.717,.562*Math.atan2(u,Math.abs(v))):rotunda(u,v)
      floor(s,height,[p(a),q(a),q(b),p(b)],flags,ROSE_STONE)
    }
    // At the two tunnels project the outer edge from the circular wall
    // to a straight line. The grade at the joint is shared by both.
    const f=p(inner+.117),g=q(inner+.117)
    if(Math.abs(f[1])<3.829&&Math.abs(g[1])<3.829){
      const x=Math.sign(f[0])*14.772
      const h=(u:number,v:number)=>u===x?axisY(u):rotunda(u,v)
      floor(s,h,[f,g,[x,g[1]],[x,f[1]]],x<0?stoneBand:tiles,x<0?TERRAZZO:TILES)
    }
  }
  const y=4.835
  arcBand(s,padR-.013,seatR,-halfPi,halfPi,3.487,y,'#af795d',stone,SANDSTONE,.39)
  arcBand(s,padR-.038,seatR+.029,-halfPi,halfPi,y,y+.056,'#c79473','#e0b692',GRANITE,.384)
  for(let i=0;i<=28;i++){
    const t=i*Math.PI/28-halfPi
    const [u,v]=polar(seatR,t)
    const f=s.turn(u,v,t)
    const base=rotunda(u+.081,v)
    f.box(.003,.5*(base+y),0,.008,y-base,.018,'#725142')
    f.box(-.181,y+.057,0,.435,.004,.013,'#855d4d')
  }
  // The pale strip stops at the central red stone floor.
  for(const [a,b] of [[-14.34,-12.86],[-12.86,-10.646],[-10.646,-8.547],[-8.547,-6.552]]){
    patch(s,westRamp,a,b,-3.255,3.255,stoneBand,TERRAZZO,.013)
    for(const sign of [-1,1]){
      const v=sign*3.219
      const q=[a,westRamp(a)+.023,v] as XYZ
      s.pipe(q,[b,westRamp(b)+.023,v],.028,'#b18b52',6)
    }
  }
}

function approach(s:Section){
  for(const [a,b]of [[westEnd,-54.129],[-54.129,-48.447],[-48.447,-42],[-42,-40.881],[-40.881,-31.488],[-31.488,-24.832],[-24.832,-14.772]]){
    const width=a< -41?10.311:3.431
    patch(s,westRamp,a,b,-width,width,a< -41?walk:stoneBand,TERRAZZO)
    if(a< -41)for(const sign of [-1,1]){
      const d=sign*3.275
      patch(s,westRamp,a,b,d-.135,d+.135,tiles,TILES,.009)
      const v=sign*width
      skirt(s,westRamp,[sign>0?a:b,v],[sign>0?b:a,v])
    }
    if(a===westEnd)skirt(s,westRamp,[a,-width],[a,width])
  }
  for(const [a,b]of [[14.772,26.943],[26.943,34],[34,nose]]){
    const width=a===14.772?3.492:porch+.179
    patch(s,stoa,a,b,-width,width,tiles,TILES)
    for(const sign of [-1,1]){
      const z=sign*3.439
      patch(s,stoa,a,b,z-.117,z+.119,stoneBand,TERRAZZO,.009)
      if(a===14.772)continue
      patch(s,stoa,a,b,sign>0?4.447:-8.9,sign>0?8.9:-4.447,stoneBand,TERRAZZO,.012)
      for(let j=0;j<4;j++){
        const u=a+(b-a)*j/4,v=sign*6.644
        s.box(u,stoa(u,v)+.016,v,.018,.013,4.431,border)
      }
    }
  }

  // Rectangular panels change grade and crossfall at each row of oak wells.
  const steps=[nose,47.744,50.637,51,51.994,54.675,58.526,60.731,63.734,66.2,69.877,72.913,75.44,78.923,81.662,83.262,84.857,86.424,88,91.559,95.911,star,99.511,103.881,108.347,mallEnd]
  const bands=[northLimit,-15.331,-12.24,-9.973,-6.116,-4.278,-3.441,-1.693,0,1.693,3.441,4.278,6.116,9.973,12.24,southLimit]
  for(let i=1;i<steps.length;i++){
    const a=steps[i-1],b=steps[i]
    for(let k=1;k<bands.length;k++){
      const v=bands[k-1],d=bands[k]
      const east=a>=78.923,edge=Math.abs((v+d)/2)
      const border=edge>=15.3||edge>3.442&&edge<4.273
      // The library tile field ends short of the lecture hall canopy.
      const apron=a>=50.637&&v>=9.973&&!east
      const ground=apron?'#c6b9aa':east?walk:border?stoneBand:edge>6.11?'#bc8566':'#c58a69'
      const mode=apron?CONCRETE:east?COMPASS:border?TERRAZZO:TILES
      patch(s,stoa,a,b,v,d,ground,mode)
      if(a===nose)skirt(s,stoa,[a,v],[a,d])
      if(b===mallEnd)skirt(s,stoa,[b,d],[b,v])
      if(v===northLimit)skirt(s,stoa,[b,v],[a,v])
      if(d===southLimit)skirt(s,stoa,[a,d],[b,d])
    }
  }
}

function plants(s:Section){
  for(const x of avenue){
    for(const sign of [-1,1]){
      const z=treeLine*sign,y=stoa(x,z)
      const dx=1.519,dz=1.34
      s.box(x,y+.061,z,dx*2,.109,dz*2,'#6d5942',MULCH)
      s.curb(x-dx,x+dx,z-dz,z+dz,y-.173,y+.217,'#ac957b',ivory,.216)
      const q=s.turn(x,z,sign>0?Math.PI:0)
      const v=1.947,h=stoa(x,z-sign*v)
      if(x<60)continue
      for(const side of [-1,1]){
        const u=1.153*side
        q.post(u,h-.11,v,.081,.514,slate,10)
        q.post(u,h+.401,v,.084,.143,'#ffedce',10,.084,LIGHT)
        q.post(u,h+.544,v,.099,.052,slate,10,.071,ALUMINUM)
      }
    }
  }
  const a=s.turn(85.296,-16.068)
  const y=stoa(85.296,-16.068)
  arcBand(a,3.687,4.491,-.038,Math.PI+.274,y-.43,6.314,stone,stoneBand,SANDSTONE)
  arcBand(a,3.658,4.523,-.038,Math.PI+.274,6.314,6.399,ivory,ivory,GRANITE)
  a.post(0,y-.156,0,2.518,.318,'#635646',30,2.518,MULCH)
  arcBand(a,2.364,2.649,0,tau,y-.18,y+.206,border,ivory,CONCRETE)
  for(const [x,v]of [[87.19,12.09],[109.44,10.63],[106.95,-17.0]]){
    const y=stoa(x,v)
    s.post(x,y-.112,v,2.432,.256,'#655440',24,2.432,MULCH)
    arcBand(s.turn(x,v),2.384,2.671,0,tau,y-.251,y+.167,border,ivory,CONCRETE)
  }
  for(const [u,v]of [[-49.798,-4.66],[-49.91,4.05],[-49.89,9.18],[-59.53,-4.73],
    [-60.31,4.389],[-54.47,9.74],[-54.277,4.247]]){
    const p=s.turn(u,v)
    const y=westRamp(u)
    p.post(0,y-.145,0,1.144,.245,'#645240',16,1.144,MULCH)
    arcBand(p,1.07,1.197,0,tau,y-.114,y+.123,plum,ivory,SANDSTONE)
  }
  for(const sign of [-1,1]){
    const x=92.86+sign*.508,v=-3.396
    s.box(x,stoa(x,v)+.014,v,.983,.023,2.016,'#7a7770',ALUMINUM)
  }
}

export function scienceCourt(g:Batch){
  const s=new Section(g,scienceGrid)
  plaza(s)
  approach(s)
  plants(s)
}
