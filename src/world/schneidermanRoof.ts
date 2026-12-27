import type {Section} from './construction'
import {ALUMINUM,LOUVER,PANTILES} from './mesh'
import {fall,halfRidge,long,ridge,roofY,short,soffit,tileX,tileZ} from './schneidermanPlan'

const clay='#997061',ridgeClay='#805748',gutter='#504442'
const edge=roofY(tileX,0)
const slope=Math.hypot(1,fall)
const lengthAt=(x:number)=>halfRidge+(tileZ-halfRidge)*x/tileX

// The two end hips are considerably steeper than the side fields. The
// bright strip on the east pitch is flush with the old tile in the scan.
function slopeField(s:Section,east:boolean,detail:boolean){
  const {g,at}=s
  const field=(l:number,r:number,tint:string)=>{
    const a=lengthAt(l),b=lengthAt(r)
    const y=roofY(l,0),h=roofY(r,0)
    g.quad(at(r,h,b),at(r,h,-b),at(l,y,-a),at(l,y,a),tint,PANTILES)
    g.mapUV(tileZ+b,(tileX-r)*slope,tileZ-b,(tileX-r)*slope,
      tileZ-a,(tileX-l)*slope,tileZ+a,(tileX-l)*slope)
  }
  if(!east)field(0,tileX,clay)
  else {
    field(0,1.095,'#986456')
    field(1.095,3.51,'#c3886d')
    field(3.51,tileX,'#966e60')
  }
  const h=ridge,z=halfRidge
  g.tri(at(-tileX,edge,tileZ),at(tileX,edge,tileZ),at(0,h,z),
    east?'#be856d':'#986d5d',PANTILES)
  g.mapUV(0,0,tileX*2,0,tileX,Math.hypot(tileZ-z,h-edge))
  for(const d of [-1,1]){
    s.pipe([d*tileX,edge+.012,tileZ],[0,h+.014,z],.059,ridgeClay,detail?9:5)
  }
  // The shadow line is a narrow metal gutter inboard of the concrete fin.
  for(const [frame,w,b,width,bottom] of [[s,tileX,tileZ,short,long],
      [s.turn(0,0,-Math.PI/2),tileZ,tileX,long,short]] as const){
    const p=frame.at
    frame.face(-w,w,edge-.105,edge,b,gutter,ALUMINUM)
    g.quad(p(-w,edge-.105,b),p(-width-.272,14.481,bottom+.272),
      p(width+.272,14.481,bottom+.272),p(w,edge-.105,b),'#c8bda9',ALUMINUM)
    if(detail){
      frame.box(0,edge-.061,b+.045,w*2+.12,.068,.104,'#654c40',ALUMINUM)
      frame.box(0,edge-.175,b+.064,w*2,.115,.15,'#443835',ALUMINUM)
      frame.box(0,edge-.207,b+.098,w*2,.05,.078,'#a0907d',ALUMINUM)
    }
  }
}

export function schneidermanRoof(s:Section,detail:boolean){
  slopeField(s,true,detail)
  slopeField(s.turn(0,0,Math.PI),false,detail)
  s.pipe([0,ridge+.017,-halfRidge],[0,ridge+.017,halfRidge],.081,ridgeClay,detail?10:5)
  s.block(-short,short,soffit,14.451,-long,long,'#efe4cf')
  // One isolated cap at the northwest, resolved in both aerials. There
  // is no central mechanical penthouse or glazed strip above the ridge.
  const u=-2.974,v=-9.716
  s.box(u,16.346,v,1.08,.334,.939,'#90887e',LOUVER)
  s.box(u,16.515,v,1.159,.059,1.014,'#d6cabc',ALUMINUM)
  if(detail){
    s.box(u-.145,16.551,v,.562,.019,.808,'#beb6a9',ALUMINUM)
    s.box(u+.307,16.552,v,.045,.022,1.014,'#8b857c',ALUMINUM)
    s.post(u-.212,16.552,v-.094,.109,.06,'#a4998c',10)
  }
}
