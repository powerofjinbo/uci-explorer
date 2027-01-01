import * as T from 'three'
import {mirrorFunctions,mirrorUniforms} from './reflection'
import { skyFunctions } from './atmosphere'
import { siteField, fieldFunctions } from './siteField'
import { skyMaps } from './textures'
import { random } from './campus'
import {crawfordHallGrid,plan} from './surveySites'
import {poolU,poolV,width as laneLength,depth as laneWidth,water} from './aquaticsPlan'
import type { SkyUniforms } from './materials'

// All profiles are in metres, with +Y up. The pool has its own depth and
// bottom markings. The normal of the incident ray controls their displacement.
const waterCode = `
varying vec3 poolPosition;
varying vec3 poolWorld;
uniform sampler2D ripples;
uniform vec2 poolBounds;
uniform mat3 poolFrame;
uniform float basin;
${skyFunctions}
${fieldFunctions}
${mirrorFunctions}

// The second-nearest cell boundary produces thin, gently moving caustics.
float caustic(vec2 p,float t) {
  vec2 f=fract(p),cell=floor(p);
  float first=5.,second=5.;
  for(int i=-1;i<=1;i++){
    for(int j=-1;j<=1;j++){
      vec2 d=vec2(float(i),float(j));
      vec2 hash=textureLod(ripples,(cell+d+.5)/512.,0.).rg;
      vec2 q=d+.5+.397*sin(6.283185*hash+vec2(t,-t*.87))-f;
      float v=dot(q,q);
      second=min(second,max(first,v));
      first=min(first,v);
    }
  }
  return 1.-smoothstep(.0,.119,(second-first)/(sqrt(second)+sqrt(first)+.01));
}
float ringWave(vec2 p,float t){
  float d=length(p);
  return sin(d*22.61-t*12.85)/(1.+d*2.95);
}
// Several independent wave trains, impacted locally by both sheets of water.
vec2 waterGradient(vec2 p,float t){
  vec2 a=texture2D(ripples,p*.013+vec2(.0013,.0014)*t).rg-.5;
  vec2 b=texture2D(ripples,p.yx*.043-vec2(.0046,.00063)*t).ba-.5;
  vec2 offset=a*.058+b*.042;
  vec2 g=vec2(sin(p.x*7.136+p.y*4.31+t*2.5),sin(p.x*3.53+p.y*9.28-t*1.4));
  g=g*.029+offset;
  if(basin>1.5){
    float channel=p.x-.814-.127*p.y+.089*abs(p.y)+.762*max(.0,abs(p.y)-1.45);
    float frequency=channel*49.3-11.7*t+sin(5.7*p.y+1.97*t);
    float impact=1.-smoothstep(.0,.481,abs(channel));
    g=g*.54+vec2(.032*sin(frequency),.014*cos(frequency*.77))*exp(-1.65*abs(channel));
    g+=(offset*2.48+vec2(.015*sin(12.8*p.y-15.4*t),.007))*impact;
  }else if(basin>.5){
    vec2 v=vec2(p.x,abs(p.y)-1.69);
    float d=length(v);
    g+=vec2(v.x,v.y*sign(p.y))*ringWave(v+offset,t)*.25/(d+.038);
    g+=offset*.63*(1.-smoothstep(.0,.94,d));
  }
  return g;
}
vec3 waterView(vec2 local,vec3 world){
  float t=windTime;
  float dist=length(world-cameraPosition);
  vec3 eye=(world-cameraPosition)/max(.01,dist);
  vec2 gradient=waterGradient(local,t);
  vec3 n=normalize(poolFrame*vec3(gradient.x,1.,gradient.y));
  vec3 dir=reflect(eye,n);
  vec3 q=refract(eye,n,.75188);
  vec3 localDir=q*poolFrame;
  bool cascade=basin>1.5;
  float depth=basin>.5?.36:mix(2.173,3.916,smoothstep(-5.,23.,local.x));
  float underwater=depth/max(.25,-localDir.y);
  vec2 hit=local+localDir.xz*underwater;
  vec2 edge=poolBounds-abs(local);
  float rim=min(edge.x,edge.y);
  vec3 bottom=basin>.5?vec3(.067,.533,.856):vec3(.029,.432,.647);
  if(cascade){
    bottom=vec3(.058,.178,.174)*(.707+.434*texture2D(ripples,hit*.011).g);
    rim=min(1.94-.212*abs(local.y)-local.x,rim);
  }
  vec2 laid=abs(fract(hit*5.64)-.5);
  float grout=smoothstep(.474,.501,max(laid.x,laid.y));
  bottom*=1.-.12*grout*(1.-smoothstep(5.,28.,dist));
  if(basin<.5){
    // Both orientations of the lane markings are present under the
    // two polo fields. Long-course tees stop before the deep east end.
    float lane=abs(mod(hit.y,2.736)-1.368);
    float crossLane=abs(mod(hit.x+29.112,2.432)-1.216);
    float dx=abs(hit.x+6.974);
    float aa=clamp(fwidth(lane)+fwidth(hit.x)*.36,.008,.48);
    float line=(1.-smoothstep(.09-aa*.5,.09+aa*.5,lane))*step(dx,23.021);
    float tee=(1.-smoothstep(.12-aa*.5,.12+aa*.5,abs(dx-23.021)))*step(lane,.58);
    float crossLine=(1.-smoothstep(.083-aa*.5,.083+aa*.5,crossLane))*step(abs(hit.y),9.431);
    float end=(1.-smoothstep(.091-aa*.5,.091+aa*.5,abs(abs(hit.y)-9.431)))*step(crossLane,.522);
    float training=max(crossLine,end)*smoothstep(-30.24,-28.85,hit.x)*(1.-smoothstep(28.94,29.28,hit.x));
    bottom=mix(bottom,vec3(.008,.046,.088),max(max(line,tee),.81*training));
    bottom*=mix(.66,1.,smoothstep(.061,.43,rim));
  }
  float atten=1.-smoothstep(10.,55.,dist);
  float speck=0.;
  if(atten>.0){
    vec2 a=hit+gradient*.59;
    float tile=caustic(a*4.57,t*.82);
    float overlap=caustic(a.yx*vec2(7.12,6.11)+.45,t*-1.24);
    speck=atten*(.42*tile+.21*overlap+tile*overlap*.69);
  }
  float occlusion=smoothstep(.01,.26,rim);
  bottom*=mix(vec3(.22,.54,.72),vec3(1.),occlusion);
  bottom=mix(bottom,vec3(.073,.368,.531),1.-exp(-underwater*.16));
  vec3 sky=lightSky(dir,1.71);
  vec4 reflected=reflectedSite(world+vec3(.0,.13,.0),dir);
  vec3 scenery=bounceColor(reflected,world.xz+reflected.w*dir.xz,sky);
  float spark=pow(max(0.,dot(dir,sunDir)),795.);
  float facing=clamp(-dot(n,eye),0.,1.);
  float fresnel=.036+.79*pow(1.-facing,4.32);
  if(basin<.5){
    scenery=planarReflection(world,vec3(.0,1.,.0),scenery,gradient*.218,.67);
    fresnel=.07+.836*pow(1.-facing,3.48);
    speck*=.48;
  }
  if(cascade){
    scenery=planarReflection(world,vec3(.0,1.,.0),scenery,gradient*.116,.49);
    fresnel=.163+.764*pow(1.-facing,3.16);
    speck*=.057+.082*max(.0,sunDir.y);
  }
  vec3 light=bottom*(.057+daylight*vec3(.96,1.025,.971)+night*vec3(.026,.093,.144));
  light+=speck*vec3(.574,.865,.95)*daylight*(1.-cloud*.89);
  if(basin<.5){
    // The array on each mast faces out across a half of the playing
    // field. Carry the cooler illumination through to the tiled floor.
    vec2 d=vec2(abs(hit.x)-18.724,hit.y-2.47);
    float cone=1./(1.+dot(d,d)*.0046);
    light+=night*(bottom+speck*.24)*vec3(.243,.441,.472)*cone;
    vec3 reflectedLight=dir*poolFrame;
    vec2 mast=vec2(abs(local.x)-18.724,local.y-21.059);
    vec3 toLamp=normalize(vec3(-sign(local.x)*mast.x,17.611,-mast.y));
    scenery+=vec3(2.01,2.18,2.16)*night*pow(max(.0,dot(reflectedLight,toLamp)),215.);
  }
  float disturbed=0.;
  if(cascade){
    float r=abs(local.y);
    float separation=local.x-.918-.149*local.y+.207*r+.376*max(.0,r-.716)+.383*max(.0,r-1.246);
    float foam=texture2D(ripples,local*.083+vec2(-t*.017,t*.011)).r;
    float scatter=texture2D(ripples,vec2(local.y*.034,t*.003)).g;
    float mask=1.-smoothstep(.018,.256,abs(separation+.064*(foam-.5)));
    disturbed=mask*smoothstep(.29,.814,foam)*(.174+.537*scatter);
    light*=.681+.236*smoothstep(.09,.26,abs(separation));
  }else if(basin>.5){
    vec2 d=vec2(local.x,abs(local.y)-1.69);
    float scatter=texture2D(ripples,local*.046+vec2(.008*t,.06)).r;
    float wave=ringWave(d,t);
    disturbed=(1.-smoothstep(.05,.69,length(d*vec2(.927,1.013)+gradient*1.2)))*(.475+scatter*.56+.11*wave);
    light*=.68+.32*smoothstep(.0,.14,length(hit));
    // A reflected ray can hit either face of the central bronze strap.
    vec3 ray=dir*poolFrame;
    float plane=-local.x/(ray.x+.00001);
    vec2 band=vec2(local.y,0.)+ray.zy*plane;
    float ellipse=length((band-vec2(.0,.828))/vec2(.524,.747));
    float metal=1.-smoothstep(.044,.11,abs(ellipse-1.));
    metal=max(metal,(1.-smoothstep(.031,.078,abs(band.x)))*step(.01,band.y)*step(band.y,1.57));
    if(plane>.0&&plane<6.)scenery=mix(scenery,vec3(.129,.083,.047)*(.16+.84*daylight),metal);
  }
  light=mix(light,scenery,fresnel);
  light=mix(light,vec3(.695,.915,1.04)*(.15+.91*daylight),disturbed*.933);
  light+=spark*(1.-.96*cloud)*vec3(4.24,3.65,2.96)*daylight;
  light+=lampLight(world,vec3(.38,.68,.95))*.73;
  return light;
}
`

export function waterSurface(
  sky: SkyUniforms,
  grain: T.Texture,
  width: number,
  depth: number,
  theta: number,
  basin: boolean,
  outline?:[number,number][]
) {
  const m = new T.MeshLambertMaterial({ color: '#bce8ee' })
  const transform = new T.Matrix3().setFromMatrix4(new T.Matrix4().makeRotationY(-theta))
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, sky, skyMaps, mirrorUniforms, {
      ripples: { value: grain },
      siteMap: siteField,
      poolBounds: { value: new T.Vector2(width * 0.5, depth * 0.5) },
      poolFrame: { value: transform },
      basin: { value: outline?2:basin?1:0 },
    })
    s.vertexShader =
      `
      varying vec3 poolPosition;
      varying vec3 poolWorld;
      uniform float windTime;
    ` +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `
      #include <begin_vertex>
      poolPosition=position;
      transformed.y+=.0057*sin(position.x*4.72+position.z*2.344+windTime*1.82)
             +.0031*cos(position.z*7.339-windTime*2.7);
      poolWorld=(modelMatrix*vec4(transformed,1.)).xyz;
    `
      )
    s.fragmentShader =
      waterCode +
      s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
      vec3 body=waterView(poolPosition.xz,poolWorld);
      float shadow=clamp(dot(reflectedLight.directDiffuse,vec3(.23,.63,.14)),.0,1.);
      outgoingLight=body*(1.-.446*daylight*(1.-shadow)*(1.-.8*cloud));
      #include <opaque_fragment>
    `
      )
  }
  let geometry:T.BufferGeometry
  if(outline){
    const ring=outline.map(([x,z])=>new T.Vector2(x,z))
    geometry=new T.BufferGeometry()
    geometry.setAttribute('position',new T.Float32BufferAttribute(outline.flatMap(([x,z])=>[x,0,z]),3))
    geometry.setIndex(T.ShapeUtils.triangulateShape(ring,[]).flatMap(([i,j,k])=>[i,k,j]))
    geometry.computeVertexNormals()
  }else{
    geometry=new T.PlaneGeometry(width,depth,basin?48:93,basin?48:42)
    geometry.rotateX(-Math.PI*.5)
  }
  const surface = new T.Mesh(geometry, m)
  surface.receiveShadow = true
  surface.name = outline?'Schonfeld basin':basin ? 'McWilliams basin' : 'Aquatics pool'
  return surface
}

export function aquaticsWater(sky:SkyUniforms,grain:T.Texture){
  const [x,z]=plan(crawfordHallGrid,poolU,poolV)
  const surface=waterSurface(sky,grain,laneLength,laneWidth,crawfordHallGrid.angle,false)
  surface.position.set(x,water,z)
  surface.rotation.y=-crawfordHallGrid.angle
  return surface
}

// Water leaves the top through a narrow opening, thins, accelerates and
// breaks into separate drops near each impact point.
const flight = `
vec3 arc(float t,float across,float direction){
  float s=1.671*t;
  float lift=1.561+.298*t-1.862*t*t;
  float spread=.108+.072*t+.19*t*t;
  return vec3(across*spread,lift,s*direction);
}
`
export function flowingWater(sky: SkyUniforms, grain: T.Texture) {
  const group = new T.Group()
  group.name = 'Infinity water arcs and spray'
  const geometry = new T.PlaneGeometry(1, 1, 19, 58)
  geometry.boundingSphere = new T.Sphere(new T.Vector3(0, 0.91, 0), 2.32)
  for (const direction of [-1, 1]) {
    const sheet = new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      uniforms: { ...sky, ...skyMaps, ripples: { value: grain }, direction: { value: direction } },
      vertexShader: `
        varying vec2 flowUV;
        varying vec3 waterPosition;
        uniform float windTime,direction;
        ${flight}
        void main(){
          flowUV=uv;
          float t=uv.y;
          vec3 p=arc(t,2.*uv.x-1.,direction);
          float wave=sin(uv.x*14.92+t*7.81-windTime*7.9)+.5*sin(uv.x*25.5+windTime*3.);
          p.y+=t*wave*(.029+.046*t);
          p.z+=wave*t*(.017+.031*t);
          p.x*=1.+.142*wave*t;
          waterPosition=(modelMatrix*vec4(p,1.)).xyz;
          gl_Position=projectionMatrix*viewMatrix*vec4(waterPosition,1.);
        }
      `,
      fragmentShader: `
        uniform sampler2D ripples;
        varying vec2 flowUV;
        varying vec3 waterPosition;
        ${skyFunctions}
        void main(){
          vec2 uv=flowUV;
          float t=uv.y;
          vec4 stream=texture2D(ripples,vec2(uv.x*.064,(t-windTime*1.21)*.032));
          vec4 grain=texture2D(ripples,vec2(uv.x*.133,(t-windTime*1.491)*.24));
          float mesh=(stream.r+grain.g+stream.b)/3.;
          float edge=1.-smoothstep(.28,.5,abs(uv.x-.5));
          float taper=smoothstep(.17,.92,t)*.24;
          float cover=smoothstep(.04,.29,mesh-taper-.153*(1.-edge));
          vec3 normal=normalize(cross(dFdx(waterPosition),dFdy(waterPosition)));
          vec3 eye=normalize(waterPosition-cameraPosition);
          normal=normalize(normal+(vec3(grain.rb,stream.g)-.5)*(.52+.71*t));
          vec3 dir=reflect(eye,normal);
          vec3 reflected=lightSky(dir,2.5);
          vec3 blue=vec3(.117,.49,.658)*(.27+.86*daylight);
          float glint=pow(max(.0,dot(sunDir,dir)),114.);
          float whiten=smoothstep(.54,.89,mesh)*(.73+.72*t);
          vec3 light=mix(blue,reflected,.315)+vec3(.764,.945,1.046)*whiten*(.16+.74*daylight);
          light+=vec3(2.9,2.36,1.96)*glint*(1.-cloud)*daylight;
          gl_FragColor=vec4(light,cover*(.47+.31*mesh)*(.69+.31*edge));
          #include <colorspace_fragment>
        }
      `,
    })
    sheet.forceSinglePass = true
    const stream = new T.Mesh(geometry, sheet)
    stream.renderOrder = 4
    group.add(stream)
  }
  const drops = 1424
  const g = new T.InstancedBufferGeometry()
  const unit = new T.PlaneGeometry(1, 1)
  g.setAttribute('position', unit.attributes.position)
  g.setAttribute('uv', unit.attributes.uv)
  g.setIndex(unit.index)
  g.instanceCount = drops
  const values: number[] = []
  const rnd = random(1997)
  for (let i = 0; i < drops; i++) values.push(rnd(), rnd(), rnd(), rnd())
  g.setAttribute('droplet', new T.InstancedBufferAttribute(new T.Float32BufferAttribute(values, 4).array, 4))
  g.boundingSphere = geometry.boundingSphere
  const spray = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { daylight: sky.daylight, windTime: sky.windTime },
    vertexShader: `
      attribute vec4 droplet;
      varying vec2 shape;
      varying float alpha;
      uniform float windTime;
      ${flight}
      void main(){
        float direction=droplet.w>.5?1.:-1.;
        float t=fract(windTime*(1.186+droplet.x*.466)+fract(droplet.z*71.399));
        vec3 p;
        float size=.006+.017*droplet.x;
        vec2 lengths=vec2(1.,1.);
        if(droplet.z<.518){
          p=arc(t,droplet.y*2.37-1.185,direction);
          p.z+=t*(droplet.w*2.-floor(droplet.w*2.)-.5)*.413;
          p.y+=t*t*(droplet.x-.5)*.304;
          lengths.y=1.+t*2.8;
          alpha=smoothstep(.08,.79,t)*.616;
        }else{
          float a=droplet.y*6.283185;
          float r=.042+t*(.14+.322*droplet.x);
          p=vec3(r*sin(a),4.*(.04+.23*fract(droplet.w*2.))*t*(1.-t),direction*1.689+r*cos(a));
          alpha=(1.-smoothstep(.65,.975,t))*.812;
        }
        vec4 mv=modelViewMatrix*vec4(p,1.);
        mv.xy+=position.xy*lengths*size;
        gl_Position=projectionMatrix*mv;
        shape=uv-.5;
      }
    `,
    fragmentShader: `
      varying vec2 shape;
      varying float alpha;
      uniform float daylight;
      void main(){
        float mask=1.-smoothstep(.24,.5,length(shape));
        gl_FragColor=vec4(vec3(1.37,1.746,2.046)*(.181+.886*daylight),alpha*mask);
        #include <colorspace_fragment>
      }
    `,
  })
  const mist = new T.Mesh(g, spray)
  mist.renderOrder = 5
  group.add(mist)
  return group
}
