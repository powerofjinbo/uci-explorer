import * as T from 'three'
import {canvas} from './paint'
import {type Campus, type Path, clamp} from './campus'
import {atlas} from './textures'

// Station along the closed road, edge of the pedestrian lane, divider
// between the two cycle lanes, and outer limit of the walkway. Positive
// transverse offsets are on the park side, facing clockwise.
const profile=[
  [0,-.881,.386,-2.05],[37,-.836,.397,-2.067],[65,-.789,.436,-2.092],
  [85,-.61,.595,-2.61],[122,-.289,.928,-2.612],
  [173,-.097,1.121,-2.575],[214,.056,1.268,-2.575],[241,.065,1.296,-2.575],
  [266,-.373,.873,-2.575],[312,-.17,1.063,-2.575],[343,.028,1.263,-2.575],
  [367,-.086,1.132,-2.574],[391,-.227,1.113,-2.11],
  [422,-.16,1.238,-2.122],[456,-.158,1.023,-2.149],[468,.016,1.236,-2.8],
  [491,.889,2.128,-2.99],[516,.924,2.176,-2.99],[538,.616,1.907,-2.99],
  [569,.629,1.859,-2.986],[615,.608,1.834,-2.978],[633,.657,1.864,-2.984],
  [657,.113,1.364,-2.698],[686,-.031,1.213,-2.97],[709,.284,1.524,-2.987],
  [733,.57,1.852,-2.972],[777,.725,1.953,-2.981],[802,.482,1.717,-2.972],
  [817,-.119,1.092,-2.389],[836,-.711,.541,-2.081],[892,-.881,.386,-2.05]
]
export function ringSection(s:number){
  let i=1
  while(i<profile.length-1&&profile[i][0]<s)i++
  const a=profile[i-1],b=profile[i]
  const k=clamp((s-a[0])/(b[0]-a[0]))
  const mix=(j:number)=>a[j]+k*(b[j]-a[j])
  return {white:mix(1),gold:mix(2),outside:mix(3)}
}

const broken=[
 [180.55,196.44],[232.56,240.93],[286.94,291.94],[334.41,340.172],[462.257,483.3],
 [522.32,538.76],[616.803,630.56],[689.554,719.055],[776.26,792.714],[810.81,813.57]
]
const stations=[30.23,167.38,212.391,314.716,358.74,404.962,447.613,512.72,604.917,650.358,697.32,789.176,835.559]
function strip(s:number){
  if(s>836.58||s<27.241)return 0
  for(const [a,b]of broken)if(s>=a&&s<b)return (s-a)%1.832<.953?1:0
  return 1
}

// The emblems are original vector stencils. Each occupies its own row,
// padded far enough from the next one for the grazing-angle mip levels.
function marks(){
  const c=canvas(1024,1024)
  c.fillStyle=c.strokeStyle='#ffffff'
  c.lineJoin='round'
  c.lineCap='round'
  const line=(r:number,...pts:number[])=>{
    c.beginPath()
    c.lineWidth=r
    c.moveTo(pts[0],pts[1])
    for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1])
    c.stroke()
  }
  c.save()
  c.translate(512,126)
  c.scale(164,164)
  for(const sign of [-1,1]){
    c.save()
    c.scale(sign,1)
    c.fillRect(1.386,-.059,.881,.118)
    c.beginPath();c.moveTo(2.616,0);c.lineTo(2.205,-.199);c.lineTo(2.21,.198);c.fill()
    c.restore()
  }
  c.beginPath();c.ellipse(-1.021,-.016,.183,.147,0,0,Math.PI*2);c.fill()
  line(.28,-.653,-.03,.004,.021)
  line(.151,-.62,-.112,-.418,-.31,-.158,-.35)
  line(.144,-.309,.271,-.613,.199,-.693,.06)
  line(.181,-.051,.012,.856,-.293,1.086,-.27)
  line(.183,.052,.028,.536,.243,1.05,.257)
  c.restore()
  c.save()
  c.translate(512,385);c.scale(344,206)
  for(const side of [-1,1]){
    c.beginPath()
    c.ellipse(side*.672,.138,.372,.28,0,0,Math.PI*2)
    c.lineWidth=.078;c.stroke()
  }
  line(.083,-.674,.15,-.322,-.284,.377,-.234,-.122,.125,-.683,.14)
  line(.083,-.112,.143,-.368,-.42)
  line(.072,-.528,-.422,-.245,-.422)
  line(.073,.674,.14,.299,-.432,.539,-.42)
  line(.068,-.116,.146,-.072,.264,.041,.264)
  c.restore()
  c.save()
  c.translate(512,644);c.scale(362,206)
  c.fillRect(-.103,-.427,.206,.854)
  c.beginPath();c.moveTo(.219,-.161);c.lineTo(.526,0);c.lineTo(.219,.161);c.fill()
  c.restore()
  c.fillRect(0,808,1024,176)
  const tex=new T.CanvasTexture(c.canvas)
  tex.flipY=false
  tex.anisotropy=8
  tex.wrapS=T.ClampToEdgeWrapping
  return tex
}


// Subdivide across both axes. The paint follows the height field as the
// road changes grade and never casts a second, raised shadow.
export function laneMarkings(world:Campus,p:Path){
  const line=p.p,st=[0]
  for(let j=2;j<line.length;j+=2)st.push(st.at(-1)!+Math.hypot(line[j]-line[j-2],line[j+1]-line[j-1]))
  const len=st.at(-1)!
  function at(t:number) {
    let i=0,j=st.length-1
    while(j>i+1){
      const k=(i+j)>>1
      if(st[k]<t)i=k
      else j=k
    }
    const f=(t-st[i])/(st[j]-st[i])
    return {x:line[i*2]*(1-f)+line[j*2]*f,z:line[i*2+1]*(1-f)+line[j*2+1]*f}
  }
  const pos:number[]=[],uv:number[]=[],index:number[]=[],colors:number[]=[]
  const paint=new T.Color('#f4f1df'), yellow=new T.Color('#e6bb5e')
  function stencil(a:number,b:number,row:number,centre:(s:ReturnType<typeof ringSection>)=>number,width:number,paintColor:T.Color,reverse=false,fade=1) {
    const nu=Math.ceil((b-a)/.317),nv=Math.ceil(width/.362)
    const initial=pos.length/3
    for(let i=0;i<=nu;i++){
      const t=i/nu,s=a+(b-a)*t
      const m=at(s)
      const head=at(s+.983),back=at(s-.983)
      const ang=Math.atan2(head.z-back.z,head.x-back.x)
      const o=centre(ringSection(s))
      for(let j=0;j<=nv;j++){
        const v=j/nv
        const d=o+(v-.5)*width
        const x=m.x-d*Math.sin(ang),z=m.z+d*Math.cos(ang)
        pos.push(x,world.ground(x,z)+.0164,z)
        const u0=row===3?.1+.8*t:t
        uv.push(reverse?1-u0:u0,(row+(reverse?1-v:v))*.25)
        colors.push(paintColor.r*fade,paintColor.g*fade,paintColor.b*fade)
        if(!i||!j)continue
        const l=initial+i*(nv+1)+j,k=l-nv-1
        index.push(k-1,k,l,k-1,l,l-1)
      }
    }
  }
  let start=-1
  for(let i=0;i<=Math.ceil(len*12);i++){
    const at=i/12
    if(strip(at)){
      if(start<0)start=at
    }else if(start>=0){
      stencil(start,at,3,(s)=>s.white,.192,paint)
      stencil(start,at,3,(s)=>s.gold,.145,yellow,false,.916)
      start=-1
    }
  }
  for(const at of stations){
    stencil(at-3.118,at+3.118,0,(s)=>(s.outside+s.white)*.5,1.306,paint)
    for(const sign of [-1,1]){
      stencil(at-1.029,at+1.029,1,
        (s)=>s.gold+sign*.609,1.138,paint,sign<0,.839)
    }
  }
  for(const at of [188.792,241.422,287.156,333.885,340.511,489.615,535.997,627.958,720.275,812.812]){
    for(const sign of [-1,1]) {
      const t=at+sign*.296
      stencil(t-.751,t+.751,2,(s)=>s.gold+sign*.592,1.106,paint,sign<0)
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.setIndex(index)
  g.computeVertexNormals()
  const material=new T.MeshLambertMaterial({
    vertexColors:true,map:marks(),transparent:true,depthWrite:false,polygonOffset:true,
    polygonOffsetFactor:-1,polygonOffsetUnits:-2
  })
  material.onBeforeCompile=s=>{
    s.uniforms.aggregate={value:atlas.bitumen}
    s.vertexShader='varying vec3 spot;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      spot=position;
    `)
    s.fragmentShader='varying vec3 spot;uniform sampler2D aggregate;\n'+s.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      float grit=dot(texture2D(aggregate,spot.xz*.501).rgb,vec3(1.33,1.88,.91));
      float erosion=dot(texture2D(aggregate,spot.xz*.1083).rgb,vec3(1.33,1.88,.91));
      float wear=clamp((grit-.88)*.811+(erosion-.85)*1.361,.0,.87);
      float dist=distance(spot,cameraPosition);
      diffuseColor.a*=clamp(.599+wear,.25,.856)*(1.-smoothstep(91.,172.,dist));
      if(diffuseColor.a<.005)discard;
    `)
  }
  const m=new T.Mesh(g,material)
  m.name='Inner Ring lane markings'
  m.receiveShadow=true
  return m
}
