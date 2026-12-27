import type { Campus } from './campus'
import { Batch, CONCRETE,AGGREGATE,MULCH,SOLAR } from './mesh'
import { placement } from './craft'
import { bench,bins } from './fixtures'
import { via,gateway } from './terraces'
import { plazaLip,approaches,edgeSite } from './parkApproach'
import type { Seat } from './streets'

// Retaining parapet, study seats and connecting paths on the Aldrich Park
// side of the plaza. All lengths refer to the shared Gateway station line.
export function parkEntrance(g:Batch,world:Campus,seats:Seat[]){
 const theta=Math.atan2(gateway.s,gateway.c)
 const frame=g.frame(gateway.x,0,gateway.z,theta)
 const point=placement(gateway.x,0,gateway.z,theta)
 for(let j=1;j<plazaLip.length;j++){
   const [a,b]=plazaLip[j-1],[c,d]=plazaLip[j]
   const w=Math.abs(a-c),l=Math.abs(d-b)
   const x=(a+c)*.5,z=(b+d)*.5
   frame(x,1.278,z,w+.395,1.598,l+.395,'#baae99',AGGREGATE)
   frame(x,2.031,z,w+.407,.054,l+.407,'#766f61',CONCRETE)
   frame(x,2.116,z,w+.461,.117,l+.461,'#e5dfd0',CONCRETE)
   const n=Math.ceil((w+l)/3.233)
   for(let i=1;i<n;i++){
      const u=a+(c-a)*i/n,v=b+(d-b)*i/n
      frame(u,2.176,v,w?.012:.451,.003,l?.012:.451,'#988f7c')
   }
 }
 for(const v of [8.651,10.824])bench(g,seats,...seat(153.61,v),theta+Math.PI/2,true)
 for(const v of [-10.319,-7.997,-5.678])bench(g,seats,...seat(152.943,v),theta+Math.PI/2)
 function seat(u:number,v:number):[number,number,number]{
   const [x,z]=via(u,v)
   return [x,1.76,z]
 }
 bins(g,point(160.37,1.76,14.124),theta+.027)
 bins(g,point(159.365,1.76,-13.949),theta+Math.PI)
 // A photovoltaic tabletop on the study-centre side.
 const p=placement(...point(152.6,1.76,-12.88),theta)
 const f=g.frame(...point(152.6,1.76,-12.88),theta)
 const [x,y,z]=p(0,0,0)
 const iron='#394549'
 g.cylinder(x,y,z,.094,2.518,iron,12)
 g.cylinder(x,y+.735,z,.844,.055,'#b3a694',28)
 for(const sign of [-1,1]){
   g.rod(p(0,.093,0),p(sign*.968,.093,0),.053,iron)
   g.rod(p(sign*.968,.093,0),p(sign*.968,.421,0),.056,iron)
   f(sign*.98,.442,0,.472,.058,1.431,'#907a5e')
   f(0,2.451,sign*.765,2.773,.063,.063,iron)
   g.rod(p(0,1.96,0),p(0,2.465,sign*.7),.031,iron)
 }
 f(0,2.525,0,2.91,.086,1.915,'#c8cecc')
 for(let j=0;j<4;j++)f((j-1.5)*.703,2.581,0,.688,.027,1.846,'#222e42',SOLAR)
 const floor=(u:number,v:number,dy:number)=>point(u,world.ground(...via(u,v))+dy,v)
 for(const b of approaches){
   const curb=(k:number,d:number,h:number)=>{
     const [u,v]=edgeSite(b,k,d)
     return floor(u,v,h)
   }
   for(let i=1;i<=86;i++){
     const a=(i-1)/100,c=i/100
     for(const sign of [-1,1]){
       if(i>75&&sign<0)continue
       const d=(b.width*.5+.083)*sign
       const one=d-.082*b.sign,two=d+.082*b.sign
       g.quad(curb(a,one,.047),curb(c,one,.047),curb(c,two,.047),curb(a,two,.047),
         '#aca698',CONCRETE)
     }
   }
 }
 // Leave the road and the adjoining plaza open, and lay the planted
 // slope directly on the same triangulated terrain as the trunks.
 for(let i=0;i<18;i++)for(let j=-54;j<54;j++){
    const at=(k:number,l:number)=>{
      const v=(j+l)*.39
      const a=144.127-.0036*(v+.923)**2
      const u=a+(150.204-a)*(i+k)/18
      return floor(u,v,.027)
    }
    g.quad(at(0,0),at(0,1),at(1,1),at(1,0),'#735337',MULCH)
 }
}

