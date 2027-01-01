import type {Section} from './construction'
import {ALLOY_SCREEN,ALUMINUM,FORMED,LOUVER,ROOF,type Batch,type Tint,type XYZ} from './mesh'
import {banks,southBank,type Group} from './centralPlantPlan'

const casing='#c4bfae',edge='#e0dccc',vanes='#d8d6cc',steel='#827f75',voidTint='#272a2d'
const tau=2*Math.PI

// A hollow, splayed fan stack. The inner reveal, lip, outer shell and
// sloped blades are visible from Ring Road's upper storeys and in flight.
function cell(s:Section,b:Group,u:number,v:number,detail:boolean,film?:Batch){
  const {deck,skirt,cap,centre,r,guard}=b,g=s.g,sides=detail?24:12
  const point=(a:number,d:number,y:number):XYZ=>s.at(u+d*Math.cos(a),y,v-d*Math.sin(a))
  const strip=(r0:number,y0:number,r1:number,y1:number,t:Tint)=>{
    for(let i=0;i<sides;i++){
      const a=i*tau/sides,c=(i+1)*tau/sides
      g.quad(point(a,r0,y0),point(c,r0,y0),point(c,r1,y1),point(a,r1,y1),t,ALUMINUM)
    }
  }
  if(detail){
    strip(r+.423,deck,r+.201,skirt,'#978f80')
    strip(r+.201,skirt,r+.047,cap-.095,casing)
    strip(r+.047,cap-.095,r+.084,cap,edge)
  }else strip(r+.357,deck,r+.084,cap,casing)
  strip(r+.084,cap,r-.094,cap,edge)
  strip(r-.094,cap,r-.058,deck+.046,'#6c6961')
  s.post(u,deck+.011,v,r-.049,.041,voidTint,sides)
  const phase=(u*.221+v*.104)%1
  for(let i=0;i<b.blades;i++){
    const a=tau*(i+phase)/b.blades
    const blade=(d:number,side:number)=>point(a+.084*d/r+side*(.265+.054*d)/d,d,
      centre-.069-d*.082+side*(.168-.028*d))
    const R=r-.129,t=b.guard?'#afada2':vanes
    if(detail){
      const mid=r*.581
      for(const [l,h] of [[.402,mid],[mid,R]]){
        g.quad(blade(l,-1),blade(h,-1),blade(h,1),blade(l,1),t,ALUMINUM)
        const down=(d:number)=>point(a+.084*d/r-(.265+.054*d)/d,d,centre-.269-d*.054)
        g.quad(blade(l,-1),down(l),down(h),blade(h,-1),steel,ALUMINUM)
      }
    }else g.quad(blade(.46,-1),blade(R,-1),blade(R,1),blade(.46,1),t,ALUMINUM)
  }
  s.post(u,deck+.051,v,.694,centre-deck-.094,'#b8b6ad',detail?14:7,.628,ALUMINUM)
  if(detail){
    s.post(u,centre-.054,v,.631,.112,edge,14,.518,ALUMINUM)
    s.post(u,centre+.053,v,.151,.123,steel,10,.124,ALUMINUM)
    for(let i=0;i<8;i++){
      const a=i*tau/8
      g.rod(point(a,r+.212,skirt),point(a,r+.088,cap),.021,steel,4)
    }
  }
  if(!guard)return
  // The eight older cells have a pitched wire crown carried by radial
  // ribs. Leave air between them so the rotors read through the screen.
  const peak=cap+.359
  // Gauze stays in the clear pass, never a solid cap in the daylight
  // mesh. Use continuous plan UVs across all the triangular sectors.
  if(film){
    const uv=(a:number)=>[r*Math.cos(a),-r*Math.sin(a)] as const
    for(let i=0;i<sides;i++){
      const a=i*tau/sides,b=(i+1)*tau/sides
      const l=point(a,r-.065,cap+.016),h=point(b,r-.065,cap+.016)
      const apex=s.at(u,peak,v)
      film.tri(l,h,apex,'#a9a99c',ALLOY_SCREEN)
      film.mapUV(...uv(a),...uv(b),0,0)
    }
  }
  s.post(u,peak-.046,v,.172,.082,steel,detail?8:5,.136)
  for(let i=0,n=detail?12:4;i<n;i++){
    const a=i*tau/n
    g.rod(point(a,r,cap+.018),point(a,.12,peak),detail?.019:.024,steel,4)
  }
  if(detail)for(const ratio of [.359,.675]){
    const y=peak-.345*ratio
    strip(r*ratio+.014,y,r*ratio-.014,y,'#a5a398')
  }
}

function enclosure(s:Section,b:Group,detail:boolean,film?:Batch){
  const [l,h,a,e]=b.bounds
  const top=b.deck,bottom=b===southBank?1.54:-1.594
  const foot=bottom-3.25,w=h-l,d=e-a
  s.block(l+.141,h-.141,foot,top-.308,a+.111,e-.111,'#a39c8e',FORMED)
  s.block(l,h,top-.315,top,a,e,casing,ROOF)
  for(const sign of [-1,1]){
    const t=s.turn(sign>0?h:l,(a+e)*.5,-sign*Math.PI/2)
    const y=bottom+.806
    t.face(-d*.5+.146,d*.5-.146,y,top-1.693,-.078,'#676963',LOUVER)
    t.box(0,top-.981,-.004,d,1.387,.299,'#b6b2a5',ALUMINUM)
    t.box(0,y-.096,-.061,d,.211,.345,casing,ALUMINUM)
    if(detail){
      for(let j=0;j<=b.count;j++){
        const x=(d-.197)*(j/b.count-.5)
        t.box(x,(top+y-1.71)*.5,.016,.165,top-y-1.48,.257,'#9c9b91',ALUMINUM)
        t.box(x,top-.967,.156,.118,1.512,.078,edge,ALUMINUM)
      }
      for(let j=1;j<4;j++)t.box(0,y+(top-1.693-y)*j/4,.048,d-.106,.092,.127,steel)
    }
    const end=s.turn((l+h)*.5,sign>0?e:a,sign>0?0:Math.PI)
    end.face(-w*.5+.11,w*.5-.11,y,top-1.687,-.079,'#63625c',LOUVER)
    end.box(0,top-.98,-.003,w,1.406,.254,'#bcb9af',ALUMINUM)
    if(detail)for(let j=-3;j<=3;j++)
      end.box((w-.267)*j/6,(y+top-.28)*.5,.034,.158,top-y-.22,.251,steel,ALUMINUM)
  }
  // The pale rims rise well above the recessed fan deck. They step
  // again at the first transverse divider between the three sections.
  const high=b===southBank,lip=high?10.038:9.003
  const wl=high?.575:b===banks[0]?.861:.796,wr=high?.603:.923
  const railed=(q:Section,span:number,end:number,z:number)=>{
    if(!detail)return
    const n=Math.ceil(span/2.322)
    for(const y of [end+.29,end+.623])q.box(0,y,z,span,.052,.051,steel,ALUMINUM)
    for(let j=0;j<=n;j++)q.box(span*(j/n-.5),end+.306,z,.057,.688,.069,steel,ALUMINUM)
  }
  for(const sign of [-1,1]){
    const wall=sign>0?wr:wl,x=sign>0?h-wall*.5:l+wall*.5
    const q=s.turn(x,(a+e)*.5,-sign*Math.PI/2)
    q.box(0,(top+lip)*.5,0,d,lip-top,wall,'#bdb8aa',ALUMINUM)
    q.box(0,lip-.028,0,d,.073,wall+.058,edge,ALUMINUM)
    railed(q,d-.126,lip,wall*.5-.17)
  }
  for(const sign of [-1,1]){
    if(sign>0&&b===banks[0])continue
    const divider=sign<0&&b===banks[1]
    const wall=high?.556:sign<0&&b===banks[0]?.927:divider?.762:.488
    const y=divider?9.588:lip,z=sign>0?e-wall*.5:a+wall*.5
    const q=s.turn((l+h+wl-wr)*.5,z,sign>0?0:Math.PI)
    q.box(0,(top+y)*.5,0,w-wl-wr,y-top,wall,casing,ALUMINUM)
    q.box(0,y-.031,0,w-wl-wr,.077,wall+.036,edge,ALUMINUM)
    if(!divider)railed(q,w-wl-wr,y,wall*.5-.155)
  }
  if(b.v.length===2)s.box((l+h)*.5,top+.138,(b.v[0]+b.v[1])*.5,w-.766,.304,.131,casing,ALUMINUM)
  for(const x of b.x)for(const z of b.v)cell(s,b,x,z,detail,film)
}

export function coolingBank(s:Section,detail:boolean,high=false,film?:Batch){
  if(high)enclosure(s,southBank,detail)
  else for(const b of banks)enclosure(s,b,detail,film)
}
