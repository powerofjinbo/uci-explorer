import { Section } from './construction'
import { pier, type Inscriptions } from './craft'
import { GLASS, LIGHT, READING_GLASS, SMOKED_GLASS, type XYZ } from './mesh'

const chalk='#eee8df',trim='#f4efe7',bronze='#433e39'

// A pier divides at the impost. Both the width across the facade and the
// cantilever out from the glazing increase as the head sweeps forwards.
export function arcadePier(s:Section,x:number,pitch:number,base:number,top:number,back:number,
  face:number,nose:number,near:boolean,small=false) {
  const spring=top-(small ? .886 : 1.244)
  const stem=small ? .199 : .245,n=near?(small?5:9):2
  const levels:Parameters<typeof pier>[3]=[[base,stem,back,face],[spring,stem,back,face]]
  for(let i=1;i<=n;i++){
    const t=i*Math.PI/(2*n),f=1-Math.cos(t)
    levels.push([spring+(top-spring)*Math.sin(t),stem+(pitch-stem)*f,back,face+(nose-face)*f])
  }
  const {at,g}=s
  // Derivatives of the swept ellipse give the actual normals at the
  // spring and the soffit. Smoothing is restricted to each cast face.
  const normal=(i:number,side:number):XYZ=>{
    const a=Math.max(0,i-1)*Math.PI/(2*n)
    const dx=side*Math.cos(a)*(top-spring)
    const dy=-(side?(pitch-stem)/2:nose-face)*Math.sin(a)
    const dz=side?0:Math.cos(a)*(top-spring)
    const k=1/Math.hypot(dx,dy,dz)
    return [k*(s.grid.c*dx-s.grid.s*dz),k*dy,k*(s.grid.s*dx+s.grid.c*dz)]
  }
  for(let i=1;i<levels.length;i++){
    const [y,w,d,b]=levels[i-1],[h,k,a,c]=levels[i]
    const l=x-w/2,r=x+w/2,u=x-k/2,v=x+k/2
    const strip=(points:XYZ[],side:number,color:string)=>{
      const lower=normal(i-1,side),upper=normal(i,side)
      g.smoothPanel(points,[lower,lower,upper,upper],color,0,0,y,1,h-y)
    }
    strip([at(l,y,d),at(l,y,b),at(u,h,c),at(u,h,a)],-1,chalk)
    strip([at(r,y,b),at(r,y,d),at(v,h,a),at(v,h,c)],1,chalk)
    strip([at(l,y,b),at(r,y,b),at(v,h,c),at(u,h,c)],0,near?'#c6b69f':chalk)
    if(near&&!small){
      // A dark centre flute runs uninterrupted into the soffit.
      strip([at(l,y,b),at(l+.059,y,b+.039),at(u+.059,h,c+.039),at(u,h,c)],0,trim)
      g.quad(at(l+.059,y,b+.039),at(l+.063,y,b),at(u+.063,h,c),at(u+.059,h,c+.039),'#c5b6a4')
      strip([at(r-.059,y,b+.039),at(r,y,b),at(v,h,c),at(v-.059,h,c+.039)],0,trim)
      g.quad(at(r-.063,y,b),at(r-.059,y,b+.039),at(v-.059,h,c+.039),at(v-.063,h,c),'#c5b6a4')
    }
  }
}

export function scallop(s:Section,x:number,pitch:number,back:number,nose:number,
  rise:number,bottom:number,top:number,near:boolean){
  const {at,g}=s,n=near?7:2
  const point=(t:number,y:number,b=false)=>at(x+pitch*(t/n-.5),y,b?back:nose+rise*4*t*(n-t)/(n*n))
  for(let i=0;i<n;i++){
    const a=point(i,bottom),b=point(i+1,bottom),c=point(i+1,top),d=point(i,top)
    const normal=(j:number):XYZ=>{
      const slope=rise*4*(1-2*j/n)/pitch
      const f=1/Math.hypot(1,slope)
      return [f*(-s.grid.s-slope*s.grid.c),0,f*(s.grid.c-slope*s.grid.s)]
    }
    const m=normal(i),r=normal(i+1)
    g.smoothPanel([a,b,c,d],[m,r,r,m],chalk,0,0,0,1,1)
    g.quad(d,c,point(i+1,top,true),point(i,top,true),'#e2d8c7')
    g.quad(point(i,bottom,true),point(i+1,bottom,true),b,a,'#dbccb6')
  }
  if(near){
    const d=nose+rise
    s.face(x-.012,x+.012,bottom+.009,top-.006,d-.009,'#998978')
  }
}

// The open handrail stands on a deeper, continuous balustrade, with
// separately cast sloping webs visible from the occupied gallery.
export function galleryGuard(s:Section,a:number,b:number,z:number,y:number,
  pitch:number,near:boolean){
  if(b-a<.05)return
  const n=Math.max(1,Math.round((b-a)/pitch)),step=(b-a)/n
  s.block(a,b,y-.033,y+.624,z-.218,z,chalk)
  s.block(a,b,y+.934,y+1.079,z-.271,z+.03,trim)
  if(near)s.block(a,b,y+.603,y+.633,z-.231,z+.015,'#e1d8cb')
  for(let i=0;i<=n;i++){
    const x=a+i*step
    if(near){
      pier(s.g,s.at,x,[[y+.612,.198,z-.181,z],[y+.954,.144,z-.217,z-.021]],chalk)
      if(i>0&&i<n)s.face(x-.006,x+.006,y-.02,y+.6,z+.002,'#b8ab98')
    }else s.face(x-.082,x+.082,y+.624,y+.934,z-.03,chalk)
  }
}

// These are full-size pairs of doors within the arcade, behind the
// projecting heads. The narrow name is on the transom, below the soffit.
export function galleryDoors(s:Section,x:number,z:number,y:number,pitch:number,
  text:Inscriptions|undefined,label?:string) {
  const half=pitch/2-.082
  const box=s.box
  const metal='#786d61'
  box(x,y+.028,z+.146,half*2,.056,.327,'#afa593')
  box(x,y+2.296,z+.049,half*2,.109,.14,bronze)
  if(!text)return
  for(const d of [-half,0,half])box(x+d,y+1.147,z+.064,.052,2.287,.125,bronze)
  for(const side of [-1,1]){
    box(x+side*half/2,y+.152,z+.068,half-.052,.204,.076,metal)
    const u=x+side*.139
    s.pipe([u,y+.779,z+.214],[u,y+1.366,z+.214],.02,'#c1af92')
    for(const h of [.826,1.317])box(u,y+h,z+.152,.033,.035,.122,metal)
    box(x+side*half/2,y+1.432,z+.071,.134,.047,.03,'#e7dcc8')
  }
  if(label){
    s.face(x-half,x+half,y+2.352,y+2.64,z+.069,'#363736')
    text.put(s.at(x,y+2.493,z+.081),s.grid.angle,label,half*1.87,.151,'#f5efe2')
  }
}

// Clear outer glass, opaque backing, ceiling strips and a few visible
// partitions give the door recess and window bays physical depth.
export function galleryGlass(s:Section,pane:Section|undefined,width:number,
  base:number,top:number,z:number,n:number,near:boolean){
  const k=width/n,a=width*.5
  const glass=pane??s
  glass.face(-a,a,base,top,z,pane?'#75837b':'#3b4645',pane?SMOKED_GLASS:READING_GLASS,n)
  if(!near)return
  s.face(-a,a,base,top,z-2.75,'#273133',GLASS,n)
  for(const h of [base+.09,top-.105])s.box(0,h,z+.019,width,.094,.104,bronze)
  for(let j=0;j<n;j+=2){
    const x=(j+.5)*k-a
    s.box(x,top-.205,z-1.275,k*.84,.041,.161,'#ffdfb7',LIGHT)
    if(j%4===0)s.box(x-.49*k,(base+top)/2,z-1.79,.089,top-base,1.91,'#564c41')
    s.box(x,base+.62,z-1.89,k*.87,1.178,.47,'#665242')
    for(const h of [.371,.775,1.158])s.face(x-k*.45,x+k*.45,base+h,base+h+.05,z-1.632,'#9a8165')
  }
}
