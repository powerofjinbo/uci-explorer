import { Batch, AGGREGATE } from './mesh'
import { Section } from './construction'
import { engineeringGrid } from './surveySites'
import type { Inscriptions } from './craft'
import { bikeBank } from './fixtures'
import { hallGrade,rackGrade } from './engineeringSite'
import { channelLetters } from './studentLetters'
import { facades,fittings,panels,shell,tileWalls } from './lectureHallWalls'
import { lowRoof,mainRoof } from './lectureHallRoof'
import { canopies,planting,trellis } from './lectureHallCanopy'
import { front,signs,west } from './lectureHallPlan'

const cap='#ddd3bf',sand='#cfb999',ink='#2f2c31'

// Dark serif capitals stand just clear of the stucco on two corners.
function lettering(s:Section){
  const line=(q:Section,title:string,width:number,y:number)=>
    channelLetters(q,title,width,y,signs.height,.004,ink,'#25232a','#25232a',.022)
  const mall=s.turn(signs.mall.u,front,0)
  const corner=s.turn(west,signs.corner.v,Math.PI/2)
  for(const {title,width,y}of signs.mall.rows)line(mall,title,width,y)
  for(const {title,width,y}of signs.corner.rows)line(corner,title,width,y)
  line(s.turn(west,signs.number.v,Math.PI/2),'305',signs.number.width,signs.number.y)
}

function forecourt(s:Section){
  const {at:p,g}=s
  const base=(x:number,z:number)=>p(x,hallGrade(x,z),z)
  g.quad(base(-15.515,43.811),base(-15.515,60.217),base(15.1,60.217),base(15.1,43.811),'#bcb5a9',AGGREGATE)
  // The top of the curb follows the crossfall. Keep it flush at
  // the southern end where the passage joins the cycle path.
  for(const u of [-15.428,14.991]){
    const a=43.817,b=60.207
    const edge=(x:number,v:number,down=0)=>p(x,hallGrade(x,v)+.016+.123*(b-v)/(b-a)-down,v)
    const l=u-.098,r=u+.098
    g.quad(edge(l,a),edge(l,b),edge(r,b),edge(r,a),sand)
    for(const sign of [-1,1]){
      const x=u+sign*.098,z=sign===1?b:a,end=sign===1?a:b
      g.quad(edge(x,z),edge(x,z,.84),edge(x,end,.84),edge(x,end),sand,AGGREGATE)
    }
    g.quad(edge(r,b,.468),edge(r,b),edge(l,b),edge(l,b,.468),sand)
  }
  const slab=(x:number,z:number,h=0)=>p(x,rackGrade(x,z)+h,z)
  const a=-11.64,b=2.34,c=63.728,d=70.772
  const pad=[slab(a,c),slab(a,d),slab(b,d),slab(b,c)]
  g.quad(pad[0],pad[1],pad[2],pad[3],'#bc927e',AGGREGATE,b-a,d-c)
  for(let i=0;i<4;i++){
    const l=pad[i],r=pad[(i+1)%4]
    g.quad(l,[l[0],l[1]-.475,l[2]],[r[0],r[1]-.475,r[2]],r,cap)
  }
  for(let j=0;j<7;j++){
    const u=a+(b-a)*(j+.5)/7
    g.quad(slab(u-.017,c,.002),slab(u-.017,d,.002),slab(u+.017,d,.002),slab(u+.017,c,.002),'#866755')
  }
  for(const v of [66.216,69.364])bikeBank(g,slab(-4.247,v),s.grid.angle,14,.0226)
}

// Two lecture halls under one square roof and a lower, planted wing. Both
// levels of detail share the shell, so openings keep their real depth.
export function lectureHall(g:Batch,text?:Inscriptions) {
  const s=new Section(g,engineeringGrid),detail=!!text
  shell(s,detail)
  tileWalls(s,detail)
  panels(s,detail)
  mainRoof(s,detail)
  lowRoof(s,detail)
  canopies(s,detail)
  if(!detail)return
  fittings(s)
  lettering(s)
  trellis(s)
  planting(s)
  forecourt(s)
}
export { facades as lectureHallFacades }
