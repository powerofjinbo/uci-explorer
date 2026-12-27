import { type Section } from './construction'
import { type Tint, shade, WOOD, SOLAR, ALUMINUM } from './mesh'
import { TAU } from './campus'

const charcoal='#474b49', stainless='#a9aea8', umber='#403b36'

// An offset patio shade with a counterweight, a hinged boom and stitched
// gores. The lower and upper surfaces are distinct at the scalloped hem.
export function umbrella(s:Section,u:number,y:number,v:number,r:number,angle:number,tint:Tint,
  offset=1.461,closed=false,height=3.226){
  const arm=s.turn(u,v,angle)
  const {at,box,g}=arm
  const high=y+height
  if(offset>0){
    box(0,y+.112,0,1.07,.201,1.072,'#bebdb5')
    box(0,y+.218,0,.376,.047,.375,'#868781')
    box(0,y+.274,0,.174,.126,.185,charcoal)
    box(0,y+1.723,0,.087,3.119,.102,'#978d79')
    box(0,y+2.216,.021,.132,.343,.159,'#53524d')
    const f=closed?.221:offset
    arm.pipe([0,y+2.27,.032],[0,high+.05,f],.05,'#aaa799',5)
    arm.pipe([0,high-.018,.009],[0,high+.023,f],.036,'#928977',5)
  }else arm.post(0,y,0,.043,height-.039,'#87816e',7)
  if(closed){
    const x=.217
    for(let j=0;j<12;j++){
      const a=j*TAU/12,b=(j+1)*TAU/12
      const atD=(theta:number,d:number,h:number)=>at(d*Math.sin(theta),y+h,x+d*Math.cos(theta)+.08*(3.2-h))
      const k=j%2===0
      const p=atD(a,.055,3.23),q=atD(b,.055,3.23)
      const l=atD(a,k?.208:.284,2.12),m=atD(b,k?.284:.208,2.12)
      const low=atD(a,k?.241:.382,k?1.3:1.076),next=atD(b,k?.382:.241,k?1.076:1.3)
      const c=shade(tint,k?.926:.718)
      g.quad(p,l,m,q,c)
      g.quad(l,low,next,m,c)
    }
    arm.post(0,y+2.122,x+.082,.294,.067,'#756455',10)
    return
  }
  const profile=(a:number,d:number,h:number)=>at(d*r*Math.sin(a),high+h,offset+d*r*Math.cos(a))
  for(let j=0;j<8;j++){
    const a=j*TAU/8,b=a+TAU/8
    const c=shade(tint,[.95,.976,.93,1][j%4])
    const p=profile(a,.128,-.096),q=profile(b,.128,-.096)
    const l=profile(a,1,-.548),m=profile(b,1,-.548)
    const a0=profile(a,.23,-.043),a1=profile(b,.23,-.043)
    const bottom=shade(c,.815)
    g.tri(at(0,high+.073,offset),a0,a1,c)
    g.tri(at(0,high+.045,offset),a1,a0,bottom)
    g.quad(p,l,m,q,c)
    g.quad(q,m,l,p,bottom)
    g.quad(l,profile(a,1,-.612),profile(b,1,-.612),m,shade(c,.88))
    g.rod(at(0,high-.086,offset),profile(a,.998,-.563),.015,stainless,4)
    g.rod(at(0,high-.417,offset),profile(a,.474,-.309),.013,stainless,4)
  }
  arm.post(0,high-.516,offset,.051,.626,charcoal,7)
}

// Woven lounge chairs sit on a short plinth, in pairs facing a low table.
export function lounge(s:Section,x:number,y:number,z:number,yaw:number,double=false){
  const a=s.turn(x,z,yaw),w=double?1.883:.968
  const fabric='#d8c6a5'
  a.box(0,y+.127,0,w-.193,.138,.687,'#2b2e2c')
  a.box(0,y+.255,0,w,.282,.863,umber,WOOD)
  a.box(0,y+.571,-.383,w,.508,.147,umber,WOOD)
  for(const sign of [-1,1])a.box(sign*(w*.5-.061),y+.518,.052,.136,.313,.763,umber,WOOD)
  for(const side of double?[-1,1]:[0]){
    const u=side*(w-.263)*.25,depth=double?w*.5-.156:w-.285
    a.box(u,y+.455,.08,depth,.149,.688,fabric)
    a.box(u,y+.623,-.193,depth,.313,.162,shade(fabric,.871))
    a.box(u,y+.779,-.201,depth-.028,.044,.155,fabric)
  }
}

export function cafe(s:Section,x:number,y:number,z:number,yaw=0){
  const a=s.turn(x,z,yaw)
  a.post(0,y,0,.178,.062,charcoal,8)
  a.post(0,y,0,.069,.767,charcoal,8)
  a.post(0,y+.751,0,.589,.054,'#595955',12)
  for(let j=0;j<4;j++){
    const theta=j*Math.PI*.5
    const chair=a.turn(-.899*Math.sin(theta),.899*Math.cos(theta),theta)
    chair.box(0,y+.443,0,.448,.046,.459,charcoal)
    chair.box(0,y+.695,.217,.438,.248,.043,'#525553')
    for(const sign of [-1,1]){
      chair.box(sign*.196,y+.423,.198,.036,.833,.046,charcoal)
      chair.box(sign*.196,y+.232,-.182,.036,.427,.042,charcoal)
    }
  }
}

// The four east tables share a pole with their parasol. Small clearances
// between the slats and a reclining back keep the chairs legible in shade.
export function courtyardTable(s:Section,x:number,y:number,z:number,yaw:number,
    surface:(x:number,z:number)=>number){
  const table=s.turn(x,z,yaw)
  const graphite='#737771',brim='#a6aaa1',seat='#8a8880'
  table.post(0,y-.005,0,.21,.064,graphite,12,.15,ALUMINUM)
  table.post(0,y+.059,0,.068,.669,graphite,9,.055,ALUMINUM)
  table.post(0,y+.691,0,.123,.041,graphite,12,.211,ALUMINUM)
  table.post(0,y+.729,0,.551,.041,brim,24,.558,ALUMINUM)
  table.post(0,y+.769,0,.532,.009,'#878883',24)
  table.post(0,y+.778,0,.093,.016,brim,12,.081,ALUMINUM)
  for(let j=0;j<4;j++){
    const phi=j*Math.PI*.5+(j%2?.044:-.051)
    const u=-.894*Math.sin(phi),v=.894*Math.cos(phi)
    const chair=table.turn(u,v,phi+.034*(j-1.5))
    const k=surface(x+u*Math.cos(yaw)-v*Math.sin(yaw),z+u*Math.sin(yaw)+v*Math.cos(yaw))
    for(const side of [-1,1]){
      const a=side*.198,b=side*.218
      chair.pipe([b,k-.008,-.195],[a,k+.42,-.169],.017,graphite,5)
      chair.pipe([b,k-.008,.227],[a,k+.427,.181],.018,graphite,5)
      chair.pipe([a,k+.417,.181],[a,k+.842,.259],.017,graphite,5)
      chair.pipe([a,k+.407,-.213],[a,k+.407,.211],.017,graphite,5)
      chair.pipe([a,k+.309,-.178],[a,k+.309,.187],.011,graphite,5)
    }
    for(let i=0;i<5;i++)chair.box(0,k+.433,-.169+i*.086,.451,.026,.074,seat,ALUMINUM)
    for(let i=0;i<4;i++)chair.box(0,k+.585+i*.072,.197+i*.0132,.435,.058,.029,seat,ALUMINUM)
    chair.pipe([-.218,k+.836,.259],[.218,k+.836,.259],.019,brim,6)
  }
}

export function shadeBench(s:Section,x:number,y:number,z:number){
  const a=s.turn(x,z,Math.PI*.5)
  a.box(0,y+2.429,0,3.393,.132,1.62,'#f0ede5')
  a.g.quad(a.at(-1.552,y+2.507,-.606),a.at(-1.552,y+2.507,.606),a.at(1.552,y+2.507,.606),a.at(1.552,y+2.507,-.606),'#203848',SOLAR,3,1)
  a.box(0,y+.782,0,2.749,.108,.793,'#979a95')
  for(const sign of [-1,1]){
    a.box(sign*1.061,y+1.174,0,.126,2.381,.17,charcoal)
    a.box(sign*1.062,y+.163,0,.142,.155,1.821,charcoal)
    a.box(0,y+.467,sign*.839,2.749,.112,.423,'#b8bcb6')
    for(const k of [-1,1])a.box(k*1.065,y+.312,sign*.839,.106,.324,.134,charcoal)
  }
}
