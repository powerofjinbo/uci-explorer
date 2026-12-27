import * as T from 'three'
import {skyFunctions} from './atmosphere'
import {random} from './campus'
import type {SkyUniforms} from './materials'
import {drop,jetSetback,ledges,lip,middle,nozzles,pool,poolAxis,sillTop,waterline} from './plazaBasin'
import {reflectingPool} from './reflection'
import {plazaGrid,type XY} from './surveySites'
import {skyMaps} from './textures'
import {waterSurface} from './water'

// All five sheets share a draw call. A short fall leaves the lip
// horizontally and accelerates until it meets the next stone. Horizontal
// film resumes on the wet tread, which stays visible through thin runs.
function curtains(sky:SkyUniforms,grain:T.Texture){
  const pos:number[]=[],profile:number[]=[],triangles:number[]=[]
  const cols=56,rows=9
  const duration=Math.sqrt(2*drop/9.81)
  for(let k=0;k<ledges;k++){
    const base=pos.length/3
    const h=sillTop-waterline-k*drop
    const fall=Math.min(drop,h)
    for(let i=0;i<=cols;i++){
      const s=i/cols*2-1
      const [x,z]=lip(k,s)
      const speed=.283+.123*Math.sin(s*13.14+1.99*k)**2
      for(let j=0;j<=rows;j++){
        const t=j/rows
        const x0=x-poolAxis+.008+speed*duration*t
        const z0=z-middle+s*.037*t
        pos.push(x0,h+.009-(fall+.013)*t*t,z0)
        profile.push(s,t,k)
        if(j<rows&&i<cols){
          const n=base+i*(rows+1)+j
          triangles.push(n,n+1,n+rows+1,n+1,n+rows+2,n+rows+1)
        }
      }
    }
  }
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geometry.setAttribute('fall',new T.Float32BufferAttribute(profile,3))
  geometry.setIndex(triangles)
  const material=new T.ShaderMaterial({
    uniforms:{...sky,...skyMaps,ripples:{value:grain}},
    transparent:true,depthWrite:false,side:T.DoubleSide,
    vertexShader:`
      attribute vec3 fall;
      varying vec3 sheet,worldP;
      uniform float windTime;
      void main(){
        sheet=fall;
        vec3 p=position;
        float s=fall.x,t=fall.y,k=fall.z;
        float w=.53*sin(37.*s+13.*t-7.6*windTime+2.*k)
               +.39*sin(19.*s+7.8*t-5.4*windTime-k);
        p.x+=t*.023*w;
        p.z+=.011*w*t;
        worldP=(modelMatrix*vec4(p,1.)).xyz;
        gl_Position=projectionMatrix*viewMatrix*vec4(worldP,1.);
      }
    `,
    fragmentShader:`
      uniform sampler2D ripples;
      varying vec3 sheet,worldP;
      ${skyFunctions}
      void main(){
        float s=sheet.x,t=sheet.y,k=sheet.z;
        float travel=(t-windTime*4.91+k)*.0127;
        vec4 noise=texture2D(ripples,vec2(s*.124,travel));
        vec4 grain=texture2D(ripples,vec2(s*.416,travel*1.295));
        float search=s+.024*sin(k*.393+windTime*1.06)+.015*(noise.r-.5);
        float streak=texture2D(ripples,vec2(search*.053,.041+k*.031-windTime*.00063)).r;
        float bead=smoothstep(.325,.637,streak+.14*(noise.r-.51));
        float margin=1.-smoothstep(.65,.981,abs(s));
        float spread=.379-.024*k;
        float stream=exp(-pow(abs(abs(search+.028*k)-spread)/(.169+.024*k),2.));
        float lobes=.772*stream+.228*bead;
        float thickness=margin*(.046+.711*lobes)*(.861+.193*noise.b);
        float rim=t*t;
        vec3 n=normalize(cross(dFdx(worldP),dFdy(worldP)));
        n=normalize(n+vec3(grain.rg-.5,noise.b-.5)*(.116+.172*rim));
        vec3 dir=reflect(normalize(worldP-cameraPosition),n);
        float glint=pow(max(.0,dot(sunDir,dir)),119.);
        vec3 sheen=lightSky(dir,2.3);
        float froth=smoothstep(.389,.87,noise.g*.436+grain.b*.564)*(.22+.244*rim);
        vec3 light=mix(vec3(.265,.393,.401)*(.11+.86*daylight),sheen,.297);
        light+=vec3(.676,.818,.835)*(.099+.868*daylight)*froth;
        light+=glint*vec3(1.551,1.41,1.262)*(1.-cloud)*daylight;
        gl_FragColor=vec4(light,clamp(thickness*(.542+.236*froth),.0,.879));
        #include <colorspace_fragment>
      }
    `,
  })
  material.forceSinglePass=true
  const ribbons=new T.Mesh(geometry,material)
  ribbons.renderOrder=4
  ribbons.name='Five stone weirs'
  return ribbons
}

// The nozzles sit just above the wet top tread. Integrate a narrow core
// and the branches peeling off it separately from the flying droplets.
function jets(sky:SkyUniforms,grain:T.Texture){
  const pos:number[]=[],flow:number[]=[],triangles:number[]=[]
  const r=random(14386),rings=14,sides=6
  for(const v of nozzles){
    const [x,z]=lip(0,v)
    for(let branch=0;branch<5;branch++){
      const index=pos.length/3
      const a=branch*1.577+.342*r(),speed=branch?1.18+.72*r():1.902+.135*r()
      const distance=branch?.107+.103*r():.084
      const dx=(branch?Math.cos(a):1)*distance,dz=(branch?Math.sin(a):.213)*distance
      const seed=r()*6.283,flight=2*speed/9.81
      const unit=new T.Vector3(-dz,0,dx).normalize()
      for(let j=0;j<=rings;j++){
        const t=j/rings,dt=flight*t
        const axis=new T.Vector3(dx,(speed-9.81*dt)*flight,dz).normalize()
        const side=axis.cross(unit)
        const radius=(branch?.008:.026)*(1.+.18*Math.sin(t*15.+seed)-.31*t)
        for(let i=0;i<sides;i++){
          const angle=i*2*Math.PI/sides
          const offset=unit.clone().multiplyScalar(radius*Math.cos(angle)).addScaledVector(side,radius*Math.sin(angle))
          pos.push(x-poolAxis-jetSetback+dx*t+offset.x,
            sillTop-waterline+.007+speed*dt-4.905*dt*dt+offset.y,
            z-middle+dz*t+offset.z)
          flow.push(t,seed,branch?0:1)
          if(j===rings)continue
          const k=index+j*sides,m=k+i,n=k+(i+1)%sides
          triangles.push(m,n,m+sides,n,n+sides,m+sides)
        }
      }
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('flow',new T.Float32BufferAttribute(flow,3))
  g.setIndex(triangles)
  const m=new T.ShaderMaterial({
    uniforms:{...sky,...skyMaps,ripples:{value:grain}},
    transparent:true,side:T.DoubleSide,depthWrite:false,
    vertexShader:`
      uniform float windTime;
      attribute vec3 flow;
      varying vec3 stream,worldP;
      void main(){
        stream=flow;
        vec3 p=position;
        float k=flow.y+flow.x*19.-windTime*11.8;
        float h=flow.x*(1.-flow.x);
        p+=h*vec3(.038*sin(k),.067*sin(k*.54+flow.y),.036*cos(k));
        worldP=(modelMatrix*vec4(p,1.)).xyz;
        gl_Position=projectionMatrix*viewMatrix*vec4(worldP,1.);
      }
    `,
    fragmentShader:`
      uniform sampler2D ripples;
      varying vec3 stream,worldP;
      ${skyFunctions}
      void main(){
        vec3 grain=texture2D(ripples,vec2(stream.x*.043-windTime*.107,stream.y*.171+worldP.z*.516)).rgb;
        vec3 n=normalize(cross(dFdx(worldP),dFdy(worldP)));
        n=normalize(n+.64*(grain-.5));
        vec3 dir=reflect(normalize(worldP-cameraPosition),n);
        float glint=pow(max(.0,dot(dir,sunDir)),74.);
        float white=smoothstep(.274,.71,grain.r);
        vec3 c=mix(lightSky(dir,1.64),vec3(.784,.893,.969)*(.076+.955*daylight),.328+.565*white);
        c+=glint*vec3(2.1,1.99,1.86)*(1.-cloud)*daylight;
        gl_FragColor=vec4(c,(.232+.271*stream.z+.183*white)*(1.-.5*stream.x));
        #include <colorspace_fragment>
      }
    `,
  })
  m.forceSinglePass=true
  const result=new T.Mesh(g,m)
  result.renderOrder=5
  result.name='Five nozzle jets'
  return result
}

function bubbles(sky:SkyUniforms){
  const g=new T.InstancedBufferGeometry(),quad=new T.PlaneGeometry(1,1)
  g.setAttribute('position',quad.attributes.position)
  g.setAttribute('uv',quad.attributes.uv)
  g.setIndex(quad.index)
  const randomValue=random(212198)
  const values:number[]=[],source:number[]=[]
  for(let i=0;i<1174;i++){
    const spout=i<486,k=spout?0:i%ledges
    const t=spout?nozzles[i%nozzles.length]:1.587*(randomValue()-.5)
    const [x,z]=lip(k,t)
    source.push(x-poolAxis+(spout?-jetSetback:.084),Math.max(0,sillTop-waterline-(spout?0:k+1)*drop),
      z-middle,spout?1:0)
    values.push(randomValue(),randomValue(),randomValue(),randomValue())
  }
  g.instanceCount=values.length/4
  g.setAttribute('seed',new T.InstancedBufferAttribute(new Float32Array(values),4))
  g.setAttribute('source',new T.InstancedBufferAttribute(new Float32Array(source),4))
  g.boundingSphere=new T.Sphere(new T.Vector3(0,.51,0),3.638)
  const m=new T.ShaderMaterial({
    uniforms:{...sky},
    transparent:true,depthWrite:false,
    vertexShader:`
      uniform float windTime;
      attribute vec4 seed,source;
      varying vec2 disk;
      varying float opacity;
      void main(){
        float jet=source.w;
        float speed=mix(.179+.899*seed.x,1.023+1.127*seed.x,jet);
        float flight=max(.057,2.*speed/9.81);
        float t=fract(windTime/flight+seed.w);
        float a=seed.y*6.2831853;
        vec3 p=source.xyz;
        p.xz+=vec2(cos(a),sin(a))*(.015+t*seed.z*mix(.053,.147,jet));
        p.x+=t*.057;
        p.y+=.014+speed*flight*t-4.905*flight*flight*t*t;
        vec4 point=modelViewMatrix*vec4(p,1.);
        float size=mix(.005+.017*seed.z,.006+.022*seed.z,jet);
        point.xy+=position.xy*size*vec2(1.,1.12+jet*abs(1.-2.*t)*.67);
        disk=uv*2.-1.;
        opacity=(.928-.628*t)*mix(.231,.619,jet);
        gl_Position=projectionMatrix*point;
      }`,
    fragmentShader:`
      uniform float daylight;
      varying vec2 disk;
      varying float opacity;
      void main(){
        float r2=dot(disk,disk);
        vec3 c=vec3(.781,.894,.941)*(.091+.934*daylight);
        gl_FragColor=vec4(c,(1.-smoothstep(.02,1.,r2))*opacity);
        #include <colorspace_fragment>
      }`,
  })
  const spray=new T.Mesh(g,m)
  spray.renderOrder=5
  spray.name='Spouts and impacts'
  return spray
}

export function schonfeldWater(sky:SkyUniforms,grain:T.Texture){
  const group=new T.Group()
  group.name='Schonfeld Memorial Fountain'
  group.position.copy(reflectingPool)
  group.rotation.y=-plazaGrid.angle
  const outline=pool.map(([x,z]):XY=>[x-poolAxis,z-middle])
  group.add(waterSurface(sky,grain,4.32,5.42,plazaGrid.angle,true,outline),
    curtains(sky,grain),jets(sky,grain),bubbles(sky))
  return group
}
