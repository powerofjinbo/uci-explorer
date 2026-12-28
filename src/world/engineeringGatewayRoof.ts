import type {Section} from './construction'
import {ALUMINUM,MEMBRANE,SOLAR,LOUVER,type XYZ} from './mesh'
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
  const uv=[t(x,z),t(x,b),t(a,b),t(a,z)]
  s.g.quad(...uv as [XYZ,XYZ,XYZ,XYZ],membrane,cap,b-z,a-x)
  for(let i=0;i<4;i++){
    const p=uv[i],q=uv[(i+1)%4],w=i%2?a-x:b-z
    s.g.quad([p[0],y,p[2]],[q[0],y,q[2]],q,p,walls,mat,w,(p[1]+q[1])/2-y,.86)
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
    const depth=.779,modules=Math.round((end-x)/.86),a=z-depth,b=z+depth
    const high=y+slope*depth,low=y-slope*depth
    s.g.quad(s.at(x,high,a),s.at(x,low,b),s.at(end,low,b),s.at(end,high,a),
      '#35414c',SOLAR,1,modules)
    if(!near)return
    for(const [v,h] of [[a,high],[b,low]])s.block(x-.028,end+.028,h-.074,h+.008,v-.029,v+.029,metal,ALUMINUM)
    for(let j=0;j<=modules;j++){
      const u=x+(end-x)*j/modules
      if(j===0||j===modules||j%3===0){
        s.block(u-.034,u+.034,base(u,a)-.012,high-.028,a-.035,a+.035,zinc,ALUMINUM)
        s.block(u-.034,u+.034,base(u,b)-.014,low-.026,b-.035,b+.035,zinc,ALUMINUM)
      }
      const k=j%4===0?.024:.011
      s.g.quad(s.at(u-k,high+.01,a),s.at(u-k,low+.01,b),s.at(u+k,low+.01,b),s.at(u+k,high+.01,a),metal,ALUMINUM)
    }
  }
  for(const z of [26.665,29.028,31.767,34.145])bank(-101.765,-68.403,z,31.301,.36,cross)
  for(let i=0;i<13;i++){
    const z=34.016+2.393*i
    bank(i===12?-52.524:-59.31,i===0?-55.071:i<5?-52.363:i===12?-49.08:-48.561,
      z,i<5?30.924:30.884,.375,panelWing)
  }
}

function services(s:Section){
  // The pipe racks dogleg behind the arrays. Supports descend to the
  // individual membrane elevations on opposite ends of the link.
  function rack(points:[number,number][],y:number,count:number,pitch:number){
    for(let i=1;i<points.length;i++){
      const [x,z]=points[i-1],[a,b]=points[i],width=Math.hypot(a-x,b-z)
      const angle=Math.atan2(b-z,a-x),r=s.turn(x,z,angle),span=Math.ceil(width/3.05)
      for(let j=0;j<count;j++){
        const v=(j-(count-1)/2)*pitch
        r.pipe([-.15,y,v],[width+.15,y,v],pitch*.32,j%2?metal:'#c1bfb7',8)
      }
      for(let k=0;k<span;k++){
        const u=width*(k+.1)/span,offset=x+(a-x)*u/width
        const t=z+(b-z)*u/width,level=offset<courtWest?terrace(offset,t):offset>courtEast?30.098:cross(offset,t)
        r.box(u,y-pitch*.394,0,.121,.079,count*pitch+.164,'#85837b',ALUMINUM)
        for(const e of [-1,1])r.box(u,(y+level-.16)/2,e*(count*pitch-.065)/2,.071,y-level-.112,.071,zinc)
      }
    }
  }
  rack([[-112.33,22.91],[-112.33,32.84],[-102.74,32.84],[-102.74,24.07],[-57.14,24.07]],31.097,3,.399)
  rack([[-111.2,23.01],[-111.2,30.97],[-104.41,30.97],[-104.41,23.25],[-62.59,23.25]],30.991,2,.306)
  rack([[-62.04,23.07],[-62.04,25.36],[-50.69,25.36],[-50.69,30.65],[-49.22,32.12],[-45.25,32.12]],31.065,3,.38)
  rack([[-69.37,23.05],[-59.98,32.15],[-50.03,32.15]],31.124,2,.411)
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
  const [, ,sw,se]=towers,returnX=sw.x+stairSize
  prism(s,-125.223,-109.423,-16.796,23.087,labDeck-.23,westShed)
  prism(s,-125.223,returnX,23.087,27.105,labDeck-.24,westShed)
  prism(s,-62.46,-46.695,-10.426,23.09,labDeck-.23,eastShed)
  prism(s,returnX,courtWest,23.087,35.419,26.306,terrace)
  prism(s,courtWest,courtEast,front,rear,29.07,cross)
  prism(s,courtEast,-46.688,23.09,36.467,26.307,(x,z)=>30.013+.013*(z-23)-.005*(x+56))
  prism(s,-62.927,-45.01,36.467,se.z,26.307,panelWing)
  prism(s,se.x+stairSize,-45.01,se.z,71.003,26.297,(x,z)=>30.153-.0051*(x+51)+.01161*(z-67))
  prism(s,east,horiba.edge,horiba.north,horiba.south,21.175,(_,z)=>20.413+.02046*z)
  s.curb(east,horiba.edge,horiba.north,horiba.south,21.54,22.027,offWhite,zinc,.228)
  s.curb(courtWest,courtEast,front,rear,30.09,bridgeCoping-.054,offWhite,'#888b8b',.262)
  exhaust(s,near)
  photovoltaic(s,near)
  if(near)services(s)
}
