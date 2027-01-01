import {Section} from './construction'
import {ALUMINUM,STANDING_SEAM,LOUVER,SANDED,type Batch,type XYZ} from './mesh'
import {bisonGrid,type XY} from './surveySites'
import {bank,bisonField as field,enclosure,treadY} from './bisonSite'
import {centre,inside,stopMarks} from './bisonDrive'
import {court,floor,stairs,tread} from './bisonPlan'
import {courtPaving} from './highBayPaving'
import {roadStencil} from './studentStreet'

const grey='#706d64',rail='#7d8484',chalk='#dbd6c7',ochre='#ceb065'

function rails(s:Section){
  for(const [j,{u,v,turn,count,width,depth}] of stairs.entries()){
    const t=s.turn(u,v,turn),d=(count-1)*tread,a=width/2-.06
    const low=treadY(j,count-1)
    for(const sign of [-1,1]){
      const k=sign*a,outside=(j===0||j===3?1:-1)===sign
      for(const [x,y] of [[-depth,floor],[0,floor],[d,low]]){
        t.box(x,y+.48,k,.042,.97,.044,rail,ALUMINUM)
      }
      for(const h of [.52,.948]){
        t.pipe([0,floor+h,k],[d,low+h,k],.026,rail,5)
        if(outside)t.box(-depth/2,floor+h,k,depth,.044,.048,rail,ALUMINUM)
      }
      if(outside)t.box(-depth/2,floor+.081,k,depth,.112,.042,grey,ALUMINUM)
    }
    for(const h of [.091,.52,.948])t.box(-depth,floor+h,0,.043,.056,width,rail,ALUMINUM)
    for(let i=0;i<count;i++){
      const x=i*tread
      t.lid(x-.043,x,-a,a,treadY(j,i)+.006,grey)
    }
  }
  // One long handrail separates the west ramp from the lower parking lot.
  const slope=[5.98,7.571,10.17,12.63,13.52]
  for(const [i,v] of slope.entries()){
    const x=-23.151,y=field.level(x,v)!
    s.box(x,y+.486,v,.05,1,.048,rail,ALUMINUM)
    if(!i)continue
    const z=slope[i-1]
    for(const h of [.493,.967])
      s.pipe([x,field.level(x,z)!+h,z],[x,y+h,v],.025,rail,5)
  }
}

function services(s:Section){
  // Two adjoining enclosures, one open to the car park and one against
  // the building. Their high returns are thin rings, not solid roofs.
  for(const [line,h] of [[enclosure,11.021],[bank,10.193]] as const){
    for(let i=1;i<line.length;i++){
      const [u,v]=line[i-1],[x,z]=line[i]
      s.run(u,v,x,z,(8.117+h)/2,.124,h-8.117,'#b0a999',SANDED)
      s.run(u,v,x,z,h+.038,.175,.076,'#d8d0ba',ALUMINUM)
    }
  }
  s.block(23.39,24.897,8.713,10.694,3.557,5.106,'#75857a',STANDING_SEAM)
  s.block(23.36,24.923,10.694,10.747,3.526,5.141,'#9fa9a0',ALUMINUM)
  s.face(23.49,24.784,9.457,10.538,5.114,'#485b56',LOUVER)
  // The lowest section by the west return of the walk is a retaining
  // wall. Keep the cap below the platform so its end is visible in plan.
  for(const [a,b] of [[-23.235,-21.404],[-21.404,-18],[-18,-16.863]]){
    const y=(x:number)=>field.level(x,15.8)!
    const p=(x:number,v:number,h:number)=>s.at(x,y(x)+h,v)
    s.g.quad(p(a,15.813,.044),p(a,15.962,.044),p(b,15.962,.044),p(b,15.813,.044),'#beb2a1',SANDED)
    s.g.quad(p(a,15.962,-.564),p(b,15.962,-.564),p(b,15.962,.044),p(a,15.962,.044),'#ac9e88',SANDED)
  }
  // A low rectangular fitting appears near the rear wall in both surveys.
  s.block(23.23,24.025,7.822,8.971,-14.573,-12.416,'#bcbaa7',ALUMINUM)
}

function pavement(s:Section){
  const point=(u:number,v:number,h:number):XYZ=>{
    const y=field.level(u,v)
    if(y===undefined)throw RangeError('Marking outside Biological Court '+u+','+v)
    return s.at(u,y+h,v)
  }
  function stripe([x,z]:XY,[u,v]:XY,width=.015,paint='#928777',lift=.007){
    const l=Math.hypot(u-x,v-z),n=Math.ceil(l/1.821)
    const du=width*(v-z)/(2*l),dv=width*(x-u)/(2*l)
    function p(i:number,j:number){
      const a=x+(u-x)*i/n,b=z+(v-z)*i/n
      return point(a+j*du,b+j*dv,lift)
    }
    for(let i=1;i<=n;i++)s.g.quad(p(i-1,1),p(i-1,-1),p(i,-1),p(i,1),paint)
  }
  for(const v of [3.444,6.32,9.16,12.03,14.89])
    stripe([court.w+.04,v],[court.e-.04,v])
  for(const u of [-.78,1.343])stripe([u,court.n+.04],[u,16.71])
  // Dark mats against the north and east walls, readable in the 2025 view.
  stripe([1.354,1.013],[2.983,1.013],1.057,'#534f47',.014)
  stripe([3.109,6.03],[3.109,7.435],.911,'#555049',.014)
  for(const x of [-20,-15,-11,-7,-3,1,11.873,16,19.75,23,51,56,61,66,71,76,81,86,91,96,101,106,111,116]){
    const v=inside(x)
    stripe([x,v+.053],[x,v+1.789])
  }

  for(const x of [5.44,8.281])stripe([x-.316,19.89],[x+.316,27.446],.122,ochre,.027)
  for(let x=-24;x<24;x+=3)
    stripe([x,centre(x)],[x+3,centre(x+3)],.088,'#b09960',.016)
  for(let i=0;i<6;i++){
    const x=34.284+i*1.251
    stripe([x,12.151-(x-34)*.175],[x+2.826,14.17-(x-34)*.175],.109,ochre,.018)
  }
  for(const v of [12.24,14.717])stripe([33.913,v],[40.743,v-1.175],.103,ochre,.021)
  // Reuse the campus street stencil on the three photographed stop bars.
  for(const [[x,z],angle] of stopMarks){
    const c=Math.cos(angle),r=Math.sin(angle)
    const local=(a:number,b:number):XY=>[x+c*a-r*b,z+r*a+c*b]
    for(const [i,ch] of [...'STOP'].entries()){
      const point=(a:number,b:number)=>local((i*5+a-9.3)*.112,(b-3)*.33)
      for(const row of roadStencil[ch]){
        for(let j=2;j<row.length;j+=2){
          stripe(point(row[j-2],row[j-1]),point(row[j],row[j+1]),.099,chalk,.015)
        }
      }
    }
    stripe(local(-1.532,-1.673),local(1.532,-1.673),.212,chalk,.022)
  }
  stripe([-22.639,-15.129],[23.78,-15.129],.095,chalk,.018)
  stripe([-23.772,-15.129],[-22.637,-15.129],.095,chalk,.018)
  stripe([-23.772,-15.129],[-23.772,-8.113],.095,chalk,.018)
  for(let i=0;i<5;i++){
    const v=-14.963+i*1.395
    stripe([-23.753,v+1.158],[-22.769,v],.1,chalk,.019)
  }
  for(let i=0;i<4;i++){
    const u=-34.362+i*2.572
    stripe([u,10.404],[u+.12,5.396],.093,chalk,.019)
  }
  for(let x=-22.612;x<22.7;x+=1.694)
    stripe([x,-14.085],[x+1.128,-15.118],.099,chalk,.019)
}

export function bisonCourt(g:Batch){
  const s=new Section(g,bisonGrid)
  courtPaving(s,field,(u,v)=>v>11&&Math.abs(u)<22.38)
  pavement(s)
  rails(s)
  services(s)
}
