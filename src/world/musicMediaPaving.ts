import {ALUMINUM,CONCRETE,EXPOSED,MOWN,MULCH,SANDED,ASPHALT,type XYZ} from './mesh'
import type {Section} from './construction'
import type {CourtGrade} from './highBayGrade'
import type {Finish} from './studentGradeField'
import type {XY} from './surveySites'
import {court,upper,underpass,flights} from './musicMediaSite'
import {stairRun,stairX,stairZ,stairTop,stairBottom,lowerLanding} from './musicMediaLanding'
import {rail} from './musicMediaShared'

const palette:Record<Finish,[string,number]>={
  walk:['#cec5b8',CONCRETE],stone:['#91887c',EXPOSED],earth:['#765b44',MULCH],
  curb:['#ccbeac',EXPOSED],road:['#829653',MOWN],gutter:['#bfb6a6',SANDED],
  stall:['#4d4d4e',ASPHALT],red:['#ae8976',EXPOSED],step:['#bdb4a5',EXPOSED],
}

// Draw both surfaces of elevated slabs. The matching soffits remain
// visible from West Peltason underneath the cantilevered lobby.
function surfaces(s:Section,field:CourtGrade){
  const p=([u,h,v]:XYZ,drop=0)=>s.at(u,h-drop,v)
  for(const {a,b,c,finish} of field.faces){
    s.g.tri(p(a),p(b),p(c),...palette[finish])
    if(field===upper||field===court&&a[0]< -34&&a[2]>47.9){
      // The cast underside is continuous even where the tread on top
      // changes height. Both arms of the corner stair meet at its mitre.
      const soffit=(q:XYZ)=>{
        if(finish!=='curb')return p(q,finish==='red'?.484:.447)
        const [u,,v]=q
        const t=field===upper?Math.min(u-stairX,v-stairZ):u-stairX
        const h=field===upper?stairTop:lowerLanding
        return s.at(u,stairBottom-.447+(h-stairBottom)*t/stairRun,v)
      }
      s.g.tri(soffit(a),soffit(c),soffit(b),'#a29784',CONCRETE)
    }
  }
  for(const {a,b,finish,drop} of field.edges){
    const m=palette[finish]
    s.g.quad(p(a,drop),p(a),p(b),p(b,drop),...m)
    s.g.quad(p(b,drop),p(b),p(a),p(a,drop),...m)
  }
}

function joint(s:Section,field:CourtGrade,a:XY,b:XY,w=.015,tint='#817b72') {
  const u=b[0]-a[0],v=b[1]-a[1],len=Math.hypot(u,v)
  const n=Math.ceil(len/.7)
  const p=(j:number,k:number)=>{
    const x=a[0]+j*u/n,z=a[1]+j*v/n,h=field.level(x,z)
    if(h===undefined)throw Error('Off the Arts Plaza pavement '+[x,z])
    return s.at(x-k*v*w/(2*len),h+.005,z+k*u*w/(2*len))
  }
  for(let j=0;j<n;j++)s.g.quad(p(j,-1),p(j,1),p(j+1,1),p(j+1,-1),tint)
}

function rails(s:Section){
  for(const {across,start,end,bottom,top,n,rails} of flights){
    for(const line of rails){
      const t=across?s.turn(0,line):s.turn(line,0,Math.PI/2)
      const span=end-start,tread=span/n
      const m=Math.max(2,Math.ceil(span/1.479))
      for(let j=0;j<=m;j++){
        const u=start+tread*(.5+(n-1)*j/m),h=bottom+(top-bottom)*(u-start)/span
        t.post(u,h-.177,0,.029,1.141,rail,7,.029,ALUMINUM)
      }
      for(const h of [.578,.971]){
        t.pipe([start,bottom+h,0],[end,top+h,0],.029,rail,7)
        for(const [u,y,w] of [[start,bottom,-.264],[end,top,.264]]){
          t.pipe([u,y+h,0],[u+w,y+h,0],.029,rail,7)
          if(h>.9)t.post(u+w,y+.578,0,.027,.393,rail,7)
        }
      }
    }
  }
  // A shared diagonal rail follows the mitre of the two top flights.
  const step=(j:number,lift:number):XYZ=>[stairX+j*stairRun,stairBottom+j*(stairTop-stairBottom)+lift,stairZ+j*stairRun]
  for(const h of [.571,.967])s.pipe(step(0,h),step(1,h),.032,rail,8)
  for(let j=0;j<=5;j++)s.pipe(step(j/5,-.076),step(j/5,.971),.03,rail)
}

export function plazaPavement(s:Section){
  for(const field of [underpass,court,upper])surfaces(s,field)
  rails(s)
  for(const x of [-28.171,-25.143,-22.494,-18.691,-15.471,-12.249,-9.018,-5.189,-2.493,.244])
    joint(s,court,[x,23.711],[x,25.792])
  for(const x of [-24.975,-22.589,-5.075,-2.611])
    joint(s,court,[x,20.57],[x,23.62])
  for(const v of [22.928,25.247,27.558,29.869,32.175,34.491,36.745])
    joint(s,court,[-53.963,v],[-48.266,v])
  for(const u of [-52.44,-50.419])joint(s,court,[u,20.586],[u,36.745])
  for(const v of [39.211,41.94,44.87,47.824,50.77,53.72,56.674,59.624]){
    joint(s,upper,[-57.203,v],[-54.032,v],.074,'#d7c9b2')
    const x=v>57?-51.628:v>40?-51.101:-44.36
    joint(s,v>40?upper:court,[-53.964,v],[x,v],.074,'#d7c9b2')
  }
  for(const x of [-56.248,-54.032,-52.644]){
    joint(s,upper,[x,stairZ+.012],[x,60.965],.074,'#d5bd9f')
  }
  for(const v of [25.807,28.988,32.196,35.404,38.612,41.82,45.028])
    joint(s,court,[33.422,v],[36.209,v])
  for(const v of [20.523,23.741,27.053,30.553,34.055,37.554,41.057,44.554,48.057,51.522,55.018,58.533])
    joint(s,court,[v<50?46.619:47.611,v],[49.868,v])
}
