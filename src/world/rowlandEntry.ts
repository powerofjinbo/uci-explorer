import {Section} from './construction'
import {bikeBank,bins} from './fixtures'
import {AGGREGATE,EXPOSED,TILES,type Batch} from './mesh'
import {rowlandGrid} from './surveySites'
import {arcade,mall,stands} from './rowlandPlan'

// The 2026 flight resolves a single strip down the walk and a second,
// checkered field under the glass wing. The west corner of this field
// stops at the arc of the old path beside the short bicycle parking row.
export function rowlandEntry(g:Batch){
  const t=new Section(g,rowlandGrid),p=t.at
  for(const {u,v,y,a,slope,n} of stands)bikeBank(g,p(u,y,v),t.grid.angle+a,n,slope)
  bins(g,p(-66.266,arcade,-16.746),t.grid.angle)
  const strip=(a:number,b:number,v:number,z:number,c:string)=>{
    t.lid(a,b,v,z,arcade+.011,c,TILES)
  }
  strip(mall.edge,mall.top,-.46,4.286,'#b56654')
  for(const v of [-.521,4.294])strip(mall.edge,mall.top,v,v+.061,'#884638')

  const left=(v:number)=>v<-12.86?mall.edge:
    -75.53+(.743-.031*(v+12.86))*(v+12.86)
  const colors=['#be856a','#ce967b','#b57d62','#c78d70','#bd8a72','#d09875','#bc8166']
  const x0=-75.436,x1=-34.409
  for(let i=0;i<7;i++)for(let j=0;j<8;j++){
    const z=-18.225+i*2.017,u=x0+j*5.971
    // The lighter exposed bands between groups of nine tiles are
    // finished flush with the alternating salmon squares.
    const bottom=z+(i%3===2?1.26:2.017)
    for(let k=0;k<3;k++){
      const a=u+k*1.723,b=Math.min(x1,a+1.723)
      const west=Math.max(a,left(z)),end=Math.max(a,left(bottom))
      if(b<=Math.min(west,end))continue
      const y=arcade+.016,color=colors[(5*i+3*j+k)%colors.length]
      if(b>Math.max(end,west)){
        g.quad(p(west,y,z),p(end,y,bottom),p(b,y,bottom),p(b,y,z),color,EXPOSED)
        g.mapUV(west,z,end,bottom,b,bottom,b,z)
      }else{
        const cut=z+(bottom-z)*(b-west)/(end-west)
        if(cut>z+.003)g.tri(p(west,y,z),p(b,y,cut),p(b,y,z),color,EXPOSED)
      }
    }
  }
  for(let i=1;i<7;i++){
    const x=x0+i*5.971
    const top=i===1?-6.428:-4.142
    t.lid(x-.783,x,-17.312,top,arcade+.012,'#bfa68f',AGGREGATE)
  }
  for(const v of [-12.931,-6.88]){
    const a=left(v+.749)
    t.lid(a,x1,v,v+.749,arcade+.013,'#c7ad91',AGGREGATE)
  }
}
