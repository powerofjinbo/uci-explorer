import { Section } from './construction'
import { pier, type Inscriptions } from './craft'
import { GLASS, LIGHT, READING_GLASS, SMOKED_GLASS, type XYZ } from './mesh'

const chalk='#eee8df',trim='#f4efe7',bronze='#433e39'

// Reuse the same sampling on the adjoining corner returns.
export function pierSweep(pitch:number,base:number,top:number,throwLength:number,near:boolean,small=false){
  const rise=small ? .886 : throwLength<.6 ? .732 : 1.196
  const radius=.123*pitch,turn=Math.asin(1-radius/rise)
  const rows=[[base,0,0],[top-rise,0,0]]
  const bend=near?(small?2:5):1,fillet=near?(small?2:3):1
  for(let i=1;i<bend;i++){
    const t=turn*i/bend
    rows.push([top-rise*(1-Math.sin(t)),t,0])
  }
  for(let i=0;i<=fillet;i++){
    const t=Math.PI*.5*i/fillet,h=radius*(1-Math.sin(t))
    rows.push([top-h,Math.asin(1-h/rise),t])
  }
  return {rise,rows,radius}
}

// Each half of the precast unit has a long sweep in section and a much
// smaller radius in elevation. The splayed sides of the opening become
// tangent to a flat soffit well before the centre of the bay.
export function arcadePier(s:Section,x:number,pitch:number,base:number,top:number,back:number,
  face:number,nose:number,near:boolean,small=false) {
  const {at,g}=s,{c,s:sin}=s.grid
  const stem=small ? .0995 : .1225
  const {rise,rows,radius}=pierSweep(pitch,base,top,nose-face,near,small)
  const relief=near&&!small
  // A narrow arris runs into the outer lip. The fillet widens toward
  // the glass, so the revealing side is a ruled surface. Use its two
  // endpoint tangents to keep the changing plane smooth at the crown.
  function unit(u:number,h:number,v:number):XYZ{
    const len=Math.hypot(u,h,v)
    return [(u*c-v*sin)/len,h/len,(u*sin+v*c)/len]
  }
  function profile([h,a,b]:number[]){
    const v=face+(nose-face)*(1-Math.cos(a)),w=stem+radius*(1-Math.cos(b))
    const p=(u:number,d:number)=>at(x+u,h,d)
    const left=[p(-w,back),p(-stem,v)],right=[p(stem,v),p(w,back)]
    // The joint between adjacent casts is recessed all the way to the lip.
    const faceRing=relief?[p(-.044,v),p(-.038,v-.044),p(.038,v-.044),p(.044,v)]:[]
    const dy=-(nose-face)*Math.sin(a),dv=rise*Math.cos(a)
    const taper=(w-stem)/(v-back),tangent=unit(0,dy,dv)
    const jamb=(k:number)=>unit(k*Math.cos(b),-Math.sin(b),taper*Math.cos(b))
    const edge=(k:number)=>unit(k*dv,taper*dy,taper*dv)
    return {points:[...left,...faceRing,...right],tangent,
      l:[jamb(-1),edge(-1)],r:[edge(1),jamb(1)],h}
  }
  let lower=profile(rows[0])
  for(let i=1;i<rows.length;i++){
    const upper=profile(rows[i]),a=lower.points,b=upper.points,end=a.length-2
    for(let j=0;j<=end;j++){
      const quad:[XYZ,XYZ,XYZ,XYZ]=[a[j],a[j+1],b[j+1],b[j]]
      if(relief&&(j===2||j===4)){
        g.quad(...quad,'#b7aa99')
        continue
      }
      const side=j===0?'l':j===end?'r':undefined
      const m=lower.tangent,n=upper.tangent
      const normals=side?[...lower[side],upper[side][1],upper[side][0]]:[m,m,n,n]
      const color=side?chalk:relief&&j===3?'#cec1ae':trim
      g.smoothPanel(quad,normals,color,0,lower.h,0,upper.h-lower.h,1)
    }
    lower=upper
  }
}

export function scallop(s:Section,x:number,pitch:number,back:number,nose:number,
  rise:number,bottom:number,top:number,near:boolean){
  const {at,g}=s,n=near?8:2
  const point=(t:number,y:number,b=false)=>at(x+pitch*(t/n-.5),y,b?back:nose+rise*4*t*(n-t)/(n*n))
  const upper=at(x,top,back),lower=at(x,bottom,back)
  for(let i=0;i<n;i++){
    const a=point(i,bottom),b=point(i+1,bottom),c=point(i+1,top),d=point(i,top)
    const normal=(j:number):XYZ=>{
      const slope=rise*4*(1-2*j/n)/pitch
      const f=1/Math.hypot(1,slope)
      return [f*(-s.grid.s-slope*s.grid.c),0,f*(s.grid.c-slope*s.grid.s)]
    }
    const m=normal(i),r=normal(i+1)
    g.smoothPanel([a,b,c,d],[m,r,r,m],chalk,0,0,0,1,1)
    g.tri(upper,d,c,'#e2d8c7')
    g.tri(lower,b,a,'#e9e0d2')
    if(i===0){
      g.tri(upper,point(0,top,true),d,'#e2d8c7')
      g.tri(lower,a,point(0,bottom,true),'#e9e0d2')
    }
    if(i===n-1){
      g.tri(upper,c,point(n,top,true),'#e2d8c7')
      g.tri(lower,point(n,bottom,true),b,'#e9e0d2')
    }
  }
  if(near){
    const d=nose+rise
    s.face(x-.012,x+.012,bottom+.009,top-.006,d+.002,'#998978')
  }
}

// The cast webs hang over the outside of the parapet in the middle of
// each panel. The continuous cap turns the corners above the open slot.
export function galleryGuard(s:Section,a:number,b:number,z:number,y:number,
  pitch:number,near:boolean){
  if(b-a<.05)return
  const n=Math.max(1,Math.round((b-a)/pitch)),step=(b-a)/n
  s.block(a,b,y-.033,y+.624,z-.218,z,chalk)
  s.block(a,b,y+.934,y+1.079,z-.271,z+.053,trim)
  if(near){
    s.block(a,b,y+.604,y+.633,z-.231,z+.008,'#e1d8cb')
    s.face(a,b,y-.06,y-.031,z+.055,'#968775')
  }
  for(let i=0;i<n;i++){
    const x=a+(i+.5)*step
    if(near){
      pier(s.g,s.at,x,[[y+.369,.151,z-.162,z+.045],
        [y+.882,.285,z-.204,z+.053],[y+.951,.374,z-.231,z+.053]],trim)
      if(i)s.face(x-step/2-.007,x-step/2+.007,y-.031,y+.625,z+.003,'#9f9281')
    }else s.face(x-.126,x+.126,y+.624,y+.934,z+.012,chalk)
  }
}

// A shallow drum sits against the exposed soffit of the lower arcade.
export function galleryLamp(s:Section,x:number,z:number){
  const y=5.247,at=s.at
  const edge=(i:number,h:number)=>at(x+.152*Math.cos(i*Math.PI/4),h,z+.152*Math.sin(i*Math.PI/4))
  for(let i=0;i<8;i++){
    const a=edge(i,y),b=edge(i+1,y)
    s.g.quad(a,edge(i,5.356),edge(i+1,5.356),b,'#514b40')
    s.g.tri(at(x,y,z),a,b,'#ffe3b0',LIGHT)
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
    box(x+side*half*.68,y+2.202,z+.113,.314,.099,.133,bronze)
    box(x+side*half/2,y+.152,z+.068,half-.052,.204,.076,metal)
    const u=x+side*.139
    s.pipe([u,y+.779,z+.214],[u,y+1.366,z+.214],.02,'#c1af92')
    for(const h of [.826,1.317])box(u,y+h,z+.152,.033,.035,.122,metal)
    box(x+side*half/2,y+1.432,z+.071,.134,.047,.03,'#e7dcc8')
  }
  if(label){
    s.face(x-half,x+half,y+2.352,y+2.64,z+.069,'#363736')
    text.put(s.at(x,y+2.493,z+.081),s.grid.angle,label,half*1.62,.144,'#f5efe2')
  }
}

// Clear outer glass, opaque backing, ceiling strips and a few visible
// partitions give the door recess and window bays physical depth.
export function galleryGlass(s:Section,pane:Section|undefined,width:number,
  base:number,top:number,z:number,n:number,near:boolean,doorway:(x:number)=>boolean){
  const k=width/n,a=width*.5
  const glass=pane??s
  glass.face(-a,a,base,top,z,pane?'#75837b':'#3b4645',pane?SMOKED_GLASS:READING_GLASS,n)
  if(!near)return
  s.face(-a,a,base,top,z-2.75,'#273133',GLASS,n)
  for(const h of [base+.09,top-.105])s.box(0,h,z+.019,width,.094,.104,bronze)
  for(let j=0;j<n;j+=2){
    const x=(j+.5)*k-a
    s.box(x,top-.019,z-1.275,k*.84,.041,.161,'#ffdfb7',LIGHT)
    if(doorway(x))continue
    if(j%4===0)s.box(x-.49*k,(base+top)/2,z-1.79,.089,top-base,1.91,'#564c41')
    s.box(x,base+.62,z-1.89,k*.87,1.178,.47,'#665242')
    for(const h of [.371,.775,1.158])s.face(x-k*.45,x+k*.45,base+h,base+h+.05,z-1.632,'#9a8165')
  }
}
