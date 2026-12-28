import type { Section } from './construction'
import { ALUMINUM, WOOD } from './mesh'
import { landing, nosing, steps, timber, tread } from './engineeringLabSite'

const timberFace='#8a7157',endGrain='#67513d'
const steel='#605c50'
const {z,v}=steps

function raker(s:Section,x:number,u:number,a:number,b:number,c:number,width:number,h:number){
  const d=c-width/2,e=c+width/2
  const p=s.at(x,a,d),q=s.at(x,a,e),r=s.at(u,b,e),t=s.at(u,b,d)
  const i=s.at(x,a-h,d),j=s.at(x,a-h,e),k=s.at(u,b-h,e),l=s.at(u,b-h,d)
  s.g.quad(p,q,r,t,timberFace,WOOD)
  s.g.quad(l,k,j,i,endGrain)
  s.g.quad(i,p,t,l,endGrain,WOOD)
  s.g.quad(k,r,q,j,endGrain,WOOD)
  s.g.quad(j,q,p,i,endGrain)
  s.g.quad(l,t,r,k,endGrain)
}

// The public approach from Engineering Service Road is marked wooden
// stairs in the campus directions. All treads, including the two landings,
// land on the same stations used by the pedestrian level query.
export function timberStairs(s:Section){
  for(let j=0;j<timber.length;j++){
    const {first,count,top,low}=timber[j]
    const last=nosing(j,count-1),edge=landing(j)
    for(let i=0;i<count;i++){
      const a=nosing(j,i),b=i===count-1?edge:nosing(j,i+1)
      const h=tread(j,i),up=i>0?tread(j,i-1):top
      const boards=Math.max(2,Math.round((b-a)/.18))
      s.block(a,b,h-.299,h-.043,z,v,endGrain,WOOD)
      s.block(a-.035,a+.032,h-.129,up-.001,z-.006,v+.006,'#795d44',WOOD)
      for(let k=0;k<boards;k++){
        const x=a+(b-a)*k/boards,u=a+(b-a)*(k+1)/boards
        const colour=(i+k)%2?'#9a805f':'#a18667'
        s.block(x,u,h-.059,h,z-.016,v+.016,colour,WOOD)
        if(k)s.lid(x-.003,x+.003,z-.016,v+.016,h+.001,endGrain)
      }
      for(const c of [z+.19,v-.19]){
        s.post(a+.078,h-.005,c,.017,.008,steel,6)
      }
    }
    for(const c of [z+.072,v-.072]){
      const rail=1.045
      raker(s,first,last,top-.042,low-.042,c,.129,.55)
      raker(s,last,edge,low-.042,low-.042,c,.129,.527)
      raker(s,first,last,top+rail,low+rail,c,.109,.083)
      raker(s,last,edge,low+rail,low+rail,c,.109,.083)
      for(const y of [.214,.621]){
        raker(s,first,last,top+y,low+y,c,.061,.086)
        raker(s,last,edge,low+y,low+y,c,.061,.086)
      }
      const n=Math.ceil((last-first)/1.456)
      for(let i=0;i<=n;i++){
        const a=first+(last-first)*i/n,h=top+(low-top)*i/n
        s.box(a,h+.341,c,.104,1.289,.104,timberFace,WOOD)
        for(const y of [.188,.597,.923])
          s.pipe([a,h+y,c-.061],[a,h+y,c+.061],.018,steel,6)
      }
      const offset=(c< -20?.093:-.093)
      s.pipe([first,top+.901,c+offset],[last,low+.901,c+offset],.024,steel,7)
      s.pipe([last,low+.901,c+offset],[edge,low+.901,c+offset],.024,steel,7)
      if(j===0){
        s.box(first-.193,top+rail-.0415,c,.386,.083,.109,timberFace,WOOD)
        s.pipe([first-.374,top+.901,c+offset],[first,top+.901,c+offset],.024,steel,7)
        s.box(first-.344,top+.487,c,.104,1.051,.104,timberFace,WOOD)
      }
      if(j===timber.length-1){
        s.box(edge-.058,low+.46,c,.104,1.115,.104,timberFace,WOOD)
        s.box(edge-.058,low+.024,c,.144,.169,.144,steel,ALUMINUM)
      }
    }
  }
}
