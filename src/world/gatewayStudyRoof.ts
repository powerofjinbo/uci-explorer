import { Section } from './construction'
import { ALUMINUM, LOUVER, MEMBRANE, PANTILES, type XYZ } from './mesh'

// Heights of transverse seams in the light membrane. There are two
// crests and a central valley. The rear service well cuts the north slope.
const cuts:[number,number][]=[
  [-12.758,13.487],[-11.72,13.663],[-10.643,13.748],[-6.224,14.132],
  [-.612,13.666],[9.19,14.239],
]
const width=15.246,side=18.402,rear=-12.758,front=9.19
const clay='#ab6f5a',sheet='#dfdfd9',strip='#c4c3ba',metal='#a3a39c'
function sheetY(z:number){
  for(let i=1;i<cuts.length;i++){
    const [a,y]=cuts[i-1],[b,h]=cuts[i]
    if(z<=b)return y+(z-a)*(h-y)/(b-a)
  }
  return 14.239
}

function serviceWell(s:Section,near:boolean){
  const x0=-12.024,x1=.114,z0=-10.643,z1=-6.224
  // The white lid beside the exhaust opening is half a metre below
  // the ridge. It is enclosed by upstands, not a raised penthouse.
  s.block(x0,-2.973,12.981,13.564,z0,z1,'#d9d8d0',MEMBRANE)
  s.block(-2.974,x1,12.921,13.016,z0,z1,'#5d5b53',MEMBRANE)
  s.block(x0-.043,x1+.043,13.015,14.128,z1-.054,z1+.032,metal,ALUMINUM)
  s.block(x0-.043,x1+.043,13.014,13.748,z0-.025,z0+.034,'#9c968a',ALUMINUM)
  for(const x of [x0,x1]){
    const k=x<0?-1:1
    const t=s.turn(x,0,k>0?Math.PI/2:-Math.PI/2)
    const [a,b]=k>0?[z0,z1]:[-z1,-z0]
    t.g.quad(t.at(a,13.006,0),t.at(b,13.006,0),t.at(b,sheetY(b*k),0),t.at(a,sheetY(a*k),0),'#9e9786')
    t.pipe([a,sheetY(a*k),0],[b,sheetY(b*k),0],.039,'#d5d0c4')
  }
  s.block(-3.015,-2.932,13.012,13.62,z0,z1,metal)
  s.block(-2.607,-.499,13.018,13.639,-9.437,-7.643,'#777671',LOUVER)
  s.block(-2.688,-.52,13.635,13.702,-9.531,-7.534,'#9a978a',ALUMINUM)
  s.block(-2.088,-1.222,13.693,14.024,-9.284,-7.957,'#aeaa98',LOUVER)
  s.block(-2.12,-1.187,14.022,14.089,-9.314,-7.932,'#d7d0ba',ALUMINUM)
  if(near){
    for(const x of [-2.41,-.624])s.box(x,13.626,-8.33,.104,.328,2.656,'#b7b09c',ALUMINUM)
    for(const z of [-9.886,-9.122,-8.358,-7.594,-6.83])
      s.box(-7.5,13.571,z,8.968,.016,.022,'#b8b7ae')
    s.box(-11.173,13.648,-6.864,1.036,.172,.787,'#b07863',ALUMINUM)
    s.post(-.534,13.014,-6.791,.159,.917,'#716a5a',10)
  }
}

export function gatewayStudyRoof(s:Section,near:boolean){
  const {g,at,box}=s
  // Keep the deeper inner ceiling behind the glass. The cast hoods
  // carry the exterior soffit right up to the window heads.
  box(0,12.889,0,42.322,.235,24.046,'#dbceb6')
  const stripY=(x:number,z:number)=>sheetY(z)+Math.max(0,(Math.abs(x)-7.25)*.00357)
  for(let i=1;i<cuts.length;i++){
    const [a]=cuts[i-1],[b]=cuts[i]
    const xs=[-width,-12.024,-9.135,-8.314,.114,8.314,9.135,width]
    for(let k=1;k<xs.length;k++){
      const x=xs[k-1],u=xs[k]
      if(i===3&&x>=-12.024&&u<=.114)continue
      const finish=(k===3||k===6)&&i>=4?strip:sheet
      g.quad(at(x,stripY(x,a),a),at(x,stripY(x,b),b),at(u,stripY(u,b),b),at(u,stripY(u,a),a),finish,MEMBRANE,u-x,b-a)
    }
  }
  // Half-hips across each side and the long plaza edge. The two short
  // strips at the back stop either side of the plant recess.
  const ridge=14.239
  for(const sign of [-1,1]){
    const x=sign*width,u=sign*side
    for(let i=1;i<cuts.length;i++){
      const [a]=cuts[i-1],[b]=cuts[i]
      const h=(z:number)=>z===rear?13.719:z===front?ridge:13.832
      const sideY=(z:number)=>z===rear?13.736:ridge
      const sheetQuad=(a:XYZ,b:XYZ,c:XYZ,d:XYZ,c0:string)=>{
        if(sign>0)g.quad(a,b,c,d,c0,MEMBRANE)
        else g.quad(d,c,b,a,c0,MEMBRANE)
      }
      const r=x+sign*.207
      const lost=(z:number)=>z===rear?13.507:h(z)
      sheetQuad(at(x,stripY(x,a),a),at(x,stripY(x,b),b),at(r,lost(b),b),at(r,lost(a),a),strip)
      sheetQuad(at(r,lost(a),a),at(r,lost(b),b),at(u,sideY(b),b),at(u,sideY(a),a),sheet)
    }
  }
  const tileEdge:[number,number][]=[
    [0,ridge],[2.905,13.779],[3.524,13.419],
  ]
  for(let j=1;j<tileEdge.length;j++){
    const [a,y]=tileEdge[j-1],[b,h]=tileEdge[j]
    const inner=front+a,outer=front+b
    g.quad(at(-side-a,y,inner),at(-side-b,h,outer),at(side+b,h,outer),at(side+a,y,inner),clay,PANTILES)
    g.mapUV(0,0,-(b-a),Math.hypot(b-a,y-h),2*side+a+b,Math.hypot(b-a,y-h),2*(side+a),0)
    for(const k of [-1,1]){
      const q=at(k*(side+a),y,inner),r=at(k*(side+b),h,outer)
      const v=at(k*(side+a),y,-inner),w=at(k*(side+b),h,-outer)
      if(k>0)g.quad(v,q,r,w,clay,PANTILES)
      else g.quad(q,v,w,r,clay,PANTILES)
      g.mapUV(0,0,inner*2,0,inner+outer,Math.hypot(b-a,y-h),a-b,Math.hypot(b-a,y-h))
      const x=at(k*(side+a),13.736-.08995*a,rear)
      const d=at(k*(side+b),13.736-.08995*b,rear)
      if(k>0)g.quad(x,v,w,d,clay,PANTILES)
      else g.quad(v,x,d,w,clay,PANTILES)
      for(const sign of [-1,1])
        s.pipe([k*(side+a),y+.029,sign*inner],[k*(side+b),h+.029,sign*outer],.078,'#925f51',7)
    }
  }
  for(const k of [-1,1]){
    const r=k*21.928
    box(r,13.195,0,.116,.459,25.51,'#8f6252')
    box(k*side,14.217,0,.091,.111,18.38,'#a3725e')
  }
  box(0,13.193,12.714,43.875,.471,.116,'#805642')
  box(0,13.214,-12.716,43.861,.524,.115,'#ada897')
  box(0,14.246,9.181,36.888,.069,.109,'#a87562')
  serviceWell(s,near)
}
