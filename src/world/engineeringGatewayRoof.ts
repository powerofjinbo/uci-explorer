import type {Section} from './construction'
import {ALUMINUM,MEMBRANE,SOLAR,LOUVER,STANDING_SEAM,type XYZ} from './mesh'
import {courtWest,courtEast,front,rear,bridgeCoping,labDeck,east,horiba,towers,stairSize} from './engineeringGatewayPlan'

const metal='#b4b5b2',zinc='#aaa9a4',offWhite='#dfded4',roof='#d7d5cc'
type Plane=(x:number,z:number)=>number

// Each sloping top runs out to its wall. A level crown on the pitched
// equipment housings loses almost 1.5 m of fall across each laboratory.
export const westShed:Plane=(x,z)=>41.8521+.09070*x-.00042*z
export const eastShed:Plane=(x,z)=>26.4575-.09095*x+.00018*z
const terrace:Plane=(x,z)=>30.059+.01094*(x+111.4)+.0189*(z-29.35)
const cross:Plane=(x,z)=>30.551+.00621*(z-30)-.02127*Math.max(0,x+83.5)
const panelWing:Plane=(x,z)=>30.129-.00598*(x+55)-.00152*(z-51)
function prism(s:Section,x:number,a:number,z:number,b:number,y:number,h:Plane,
               walls=offWhite,membrane=roof,mat=0,cap=MEMBRANE){
  const at=s.at,t=(x:number,z:number)=>at(x,h(x,z),z)
  const uv:[XYZ,XYZ,XYZ,XYZ]=[t(x,z),t(x,b),t(a,b),t(a,z)]
  s.g.quad(...uv,membrane,cap,b-z,a-x)
  for(let i=0;i<4;i++){
    const p=uv[i],q=uv[(i+1)%4],w=i%2?a-x:b-z
    const folded=mat===STANDING_SEAM
    s.g.quad([p[0],y,p[2]],[q[0],y,q[2]],q,p,walls,mat,w,(p[1]+q[1])/2-y,.86)
    if(folded){
      // On upright sheet metal the rib coordinate follows the length
      // of the elevation, independent of the height at either end.
      const u=Math.round(w/.139)*.465
      s.g.mapUV(0,0,u,0,u,q[1]-y,0,p[1]-y)
      s.g.rod([p[0],p[1]-.058,p[2]],[q[0],q[1]-.058,q[2]],.048,metal,5)
    }
  }
}

export const vents=[
  [-123.42,-13.38,.74],[-120.81,-13.38,.945],[-117.31,-13.38,.79],[-113.65,-13.38,.94],
  [-110.87,-13.38,.87],...Array.from({length:5},(_,i)=>[-120.98+i*1.715,-6.635,.658]),
  [-60.49,-4.71,.97],[-52.65,-4.71,1.035],[-48.74,-4.71,.967],
]
function exhaust(s:Section,near:boolean){
  for(const [x,z,r] of vents){
    const n=near?18:9,top=x>-50?33.865:33.932
    const bottom=(x<-100?westShed:eastShed)(x,z)-.125
    const rim=top-r*.47
    s.post(x,bottom,z,r*.545,rim-bottom,'#9d9d99',n,r*.545,ALUMINUM)
    s.post(x,rim,z,r*.545,top-rim,metal,n,r,ALUMINUM)
    if(near){
      s.post(x,bottom+.205,z,r*.64,.081,zinc,n,r*.64,ALUMINUM)
      s.post(x,rim-.069,z,r*.594,.122,'#7b8181',n,r*.594,ALUMINUM)
      s.post(x,top-.052,z,r+.012,.052,'#dbdcd6',n,r+.012,ALUMINUM)
    }
    s.post(x,top,z,r*.501,.01,'#353933',n)
  }
}

function photovoltaic(s:Section,near:boolean){
  // Four parallel banks over the bridge and the stepped array around
  // the equipment court. The latter steps back a second time at the toe.
  function bank(x:number,end:number,z:number,y:number,slope:number,base:Plane){
    const depth=.728,modules=Math.round((end-x)/.86),a=z-depth,b=z+depth
    const h=(u:number,v:number)=>y-slope*(v-z)-(x<-65?.00791*(u+84.6):.00319*(u+56))
    const point=(u:number,v:number,offset=0)=>s.at(u,h(u,v)+offset,v)
    s.g.quad(point(x,a),point(x,b),point(end,b),point(end,a),'#35414c',SOLAR,1,modules)
    if(!near)return
    for(const v of [a,b]){
      s.pipe([x,h(x,v)-.026,v],[end,h(end,v)-.026,v],.034,metal,5)
    }
    for(let j=0;j<=modules;j++){
      const u=x+(end-x)*j/modules
      if(j===0||j===modules||j%3===0){
        for(const v of [a,b])s.block(u-.034,u+.034,base(u,v)-.012,h(u,v)-.026,v-.035,v+.035,zinc,ALUMINUM)
      }
      const k=j%4===0?.024:.011
      s.g.quad(point(u-k,a,.009),point(u-k,b,.009),point(u+k,b,.009),point(u+k,a,.009),metal,ALUMINUM)
    }
  }
  for(const z of [26.62,29.002,31.768,34.143])bank(-101.765,-68.403,z,31.299,.348,cross)
  for(let i=0;i<13;i++){
    const z=34.016+2.393*i
    bank(i===12?-52.524:-59.31,i===0?-55.071:i<5?-52.363:i===12?-49.08:-48.561,
      z,30.944-.00574*i,.357,panelWing)
  }
}

function services(s:Section,near:boolean){
  // The pipe racks dogleg behind the arrays. Supports descend to the
  // individual membrane elevations on opposite ends of the link.
  function rack(points:[number,number][],y:number,count:number,pitch:number){
    for(let i=1;i<points.length;i++){
      const [x,z]=points[i-1],[a,b]=points[i],width=Math.hypot(a-x,b-z)
      const angle=Math.atan2(b-z,a-x),r=s.turn(x,z,angle),span=Math.ceil(width/3.05)
      if(!near){
        r.box(width/2,y,0,width+.19,pitch*.87,count*pitch-.073,metal,ALUMINUM)
        continue
      }
      for(let j=0;j<count;j++){
        const v=(j-(count-1)/2)*pitch
        r.pipe([-.15,y,v],[width+.15,y,v],pitch*.469,j%2?metal:'#c1bfb7',8)
      }
      for(let k=0;k<span;k++){
        const u=width*(k+.1)/span,offset=x+(a-x)*u/width
        const t=z+(b-z)*u/width,level=offset<courtWest?terrace(offset,t):offset>courtEast?30.098:cross(offset,t)
        r.box(u,y-pitch*.394,0,.121,.079,count*pitch+.164,'#85837b',ALUMINUM)
        for(const e of [-1,1])r.box(u,(y+level-.16)/2,e*(count*pitch-.065)/2,.071,y-level-.112,.071,zinc)
      }
    }
  }
  rack([[-111.856,23.17],[-111.856,29.923]],31.121,4,.425)
  for(const z of [30.273,31.954,33.406])rack([[-112.311,z],[-105.672,z]],31.168,2,.4)
  rack([[-106.367,29.924],[-106.367,33.846]],31.16,3,.383)
  rack([[-103.091,33.507],[-103.091,24.11],[-101.56,24.11]],30.83,2,.316)
  rack([[-101.757,24.145],[-67.447,24.145]],31.117,4,.376)
  rack([[-67.447,24.393],[-51.569,24.393],[-51.569,30.399],
        [-49.886,32.082],[-45.272,32.082]],31.214,4,.362)
  rack([[-67.129,23.957],[-59.142,31.943],[-50.211,31.943]],31.122,2,.397)
  rack([[-56.689,23.079],[-56.689,25.977],[-52.03,25.977]],31.16,2,.344)
  if(!near)return
  for(const [x,z,r,h] of [[-61.24,32.63,.64,.78],[-50.17,34.62,.391,.52],[-60.79,34.08,.211,.41]]){
    s.post(x,30.099,z,r,h,zinc,12,r,ALUMINUM)
    s.post(x,30.099+h,z,r*.731,.02,'#5b5c54')
  }
  for(const [x,z,w,h,d] of [[-61.84,39.47,1.34,.78,1.18],[-48.39,35.19,1.886,.62,.91],
    [-48.81,69.459,.92,.47,.936],[-53.874,31.016,1.201,.361,.655]]){
    s.box(x,30.088+h/2,z,w,h,d,'#a7a8a0',LOUVER)
    s.box(x,30.119+h,z,w+.045,.062,d+.045,metal)
  }
}

export function gatewayRoof(s:Section,near:boolean){
  const [,,sw,se]=towers,returnX=sw.x+stairSize
  prism(s,-125.223,-109.379,-16.865,23.087,labDeck-.23,westShed,'#a3afb3',roof,STANDING_SEAM)
  prism(s,-125.223,returnX,23.087,27.105,labDeck-.24,westShed,'#a3afb3',roof,STANDING_SEAM)
  prism(s,-62.452,-46.621,-10.467,23.09,labDeck-.23,eastShed,'#a3afb3',roof,STANDING_SEAM)
  prism(s,returnX,courtWest,23.087,35.419,26.306,terrace)
  prism(s,courtWest,-83.5,front+.111,rear-.111,29.07,cross)
  prism(s,-83.5,courtEast,front+.111,rear-.111,29.07,cross)
  prism(s,courtEast,-62.452,23.09,rear,26.307,()=>30.153)
  prism(s,-62.452,-46.621,23.09,36.467,26.307,(_,z)=>29.992+.013*(z-23))
  prism(s,-62.987,-45.01,36.467,se.z,26.307,panelWing)
  prism(s,se.x+stairSize,-45.01,se.z,71.003,26.297,(x,z)=>30.153-.0051*(x+51)+.01161*(z-67))
  prism(s,east,horiba.edge-.061,horiba.north+.061,horiba.south-.061,21.175,(_,z)=>20.413+.02046*z)
  s.curb(east,horiba.edge,horiba.north,horiba.south,21.54,22.027,offWhite,zinc,.228)
  s.curb(courtWest,courtEast,front+.094,rear-.094,30.09,bridgeCoping-.054,offWhite,'#888b8b',.262)
  exhaust(s,near)
  photovoltaic(s,near)
  services(s,near)
}
