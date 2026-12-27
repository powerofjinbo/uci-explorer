import * as T from 'three'
import type { SkyUniforms } from './materials'
import { atlas, groundMaps } from './textures'
import { type PathCover, pathCode } from './paths'
import { contactUniforms, contactFunctions } from './contact'

// When a software renderer is in motion, sample the last completed sun
// frustum. The projection used here must be the one that wrote the depth.
// Discard stale lighting when the visitor changes time or leaves the area.
export class TravelLight {
  uniforms = {
    lastSun: { value: null as T.DepthTexture | null },
    lastProjection: { value: new T.Matrix4() },
    lastDirection: { value: new T.Vector3(0, 1, 0) },
    sunWeight: { value: 0 },
  }
  save(s: T.DirectionalLightShadow, sun: T.Vector3) {
    this.uniforms.lastSun.value = s.map?.depthTexture ?? null
    this.uniforms.lastProjection.value.copy(s.matrix)
    this.uniforms.lastDirection.value.copy(sun)
  }
  sync(s: T.DirectionalLightShadow, sun: T.Vector3) {
    const u = this.uniforms
    if (u.lastSun.value !== s.map?.depthTexture) u.lastSun.value = null
    u.sunWeight.value = u.lastSun.value ? Math.max(0, 1 - 14 * sun.distanceTo(u.lastDirection.value)) : 0
  }
}
const shadowCode = `
  uniform highp sampler2DShadow lastSun;
  uniform mat4 lastProjection;
  uniform float sunWeight;
  float sunAt(vec3 p){
    vec3 q=(lastProjection*vec4(p,1.)).xyz;
    float edgeDistance=max(abs(q.x-.5),abs(q.y-.5));
    float strength=sunWeight*(1.-smoothstep(.36,.498,edgeDistance));
    return mix(1.,texture(lastSun,q-vec3(0.,0.,.000063)),strength);
  }
`

// Keep the signed distance path boundaries, slab seams and the photographed
// grain even while steering. Bump mapping and reflection rays return on rest.
export function travelGround(sky: SkyUniforms, paths: PathCover, light: TravelLight) {
  return new T.ShaderMaterial({
    uniforms: {
      ...sky,
      ...groundMaps,
      ...paths.uniforms,
      ...light.uniforms,
      ...contactUniforms,
      base: { value: atlas.basepaths },
      core: { value: atlas.subsoil },
    },
    vertexShader: `
      varying vec2 st;
      varying vec3 geoPos;
      varying float sun;
      uniform vec3 sunDir;
      uniform float cloud;
      void main(){
        st=uv;
        geoPos=position;
        sun=max(0.,dot(normal,sunDir))*(1.-cloud*.882);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }
    `,
    fragmentShader: `
      ${pathCode}
      ${shadowCode}
      ${contactFunctions}
      varying vec2 st;
      varying vec3 geoPos;
      varying float sun;
      uniform sampler2D base,core,survey,turfMap,roadMap,pavingMap;
      uniform vec3 fogTint;
      uniform float daylight,cloud;
      void main(){
        vec2 p=geoPos.xz;
        vec3 c=texture2D(base,st).rgb;
        vec3 a=texture2D(survey,st).rgb;
        float d=length(cameraPosition-geoPos);
        float haze=clamp(d*.000573,.0,.87);
        float allGrass=greenSurface(c);
        float k=1.-smoothstep(68.,102.,d);
        c*=mix(vec3(1.),vec3(.643,.667,.795),allGrass);
        float lum=dot(a,vec3(.23,.58,.19));
        c=mix(c,a*a*1.18,(.108+.33*allGrass)*smoothstep(40.,236.,d));
        vec2 pixel=abs(fwidth(p));
        if(k>.0){
          float green,road,walk,margin;
          vec3 local=pathsAt(p,texture2D(core,st).rgb,green,road,walk,margin);
          local*=1.-vec3(.354,.307,.206)*green-.138*road;
          vec2 stone=mat2(.7986,-.6018,.6018,.7986)*p;
          vec2 line=abs(fract(stone/1.84-.5)-.5);
          vec2 joint=1.-smoothstep(vec2(.0011),vec2(.0027)+pixel*.345,line);
          float jointFade=1.-smoothstep(.041,.226,max(pixel.x,pixel.y));
          local*=1.-.425*walk*(1.-margin)*max(joint.x,joint.y)*jointFade;
          float grass=dot(texture2D(turfMap,p*.572).rgb,vec3(.92,1.84,.51));
          float gravel=dot(texture2D(roadMap,p*.501).rgb,vec3(1.33,1.88,.91));
          float paving=dot(texture2D(pavingMap,stone*.385).rgb,vec3(.71,1.45,.46));
          float grain=green*grass+road*gravel+walk*paving;
          local*=contactAt(p)*(1.+(grain-1.)*(.86+green*.54));
          c=mix(c,local,k);
        }
        c*=clamp(.951+(.25+(1.-k)*.78)*(lum-.44),.55,1.28);
        float direct=sun*sunAt(geoPos+vec3(0.,.049,0.));
        vec3 light=mix(vec3(.048,.069,.114),vec3(.291,.372,.458)+cloud*.148+
            direct*vec3(.759,.675,.574),daylight);
        gl_FragColor=vec4(mix(max(c*light,vec3(.001)),fogTint,haze*haze),1.);
        #include <colorspace_fragment>
      }
    `,
  })
}

// During a drag or long walk on a software rasterizer, keep the same material
// categories and time of day without running reflections for every glass pane.
export function travelMaterial(sky: SkyUniforms, light: TravelLight) {
  return new T.ShaderMaterial({
    uniforms: {
      ...sky,
      ...light.uniforms,
      ...contactUniforms,
      aggregateMap: { value: atlas.aggregate },
      tileMap: { value: atlas.terra },
      roof: { value: atlas.aerial },
      concrete: { value: atlas.formwork },
    },
    vertexColors: true,
    vertexShader: `
      attribute float finish;
      uniform vec3 sunDir,topColor,fogTint;
      uniform float daylight,night,cloud;
      varying vec3 albedo,tint,geoPos,nrm,direct;
      varying vec2 repeats;
      varying float matId;
      varying float haze;
      void main(){
        vec4 p=vec4(position,1.);
        vec3 n=normal;
        #ifdef USE_INSTANCING
          p=instanceMatrix*p;
          n=mat3(instanceMatrix)*normal;
        #endif
        vec3 eye=p.xyz-cameraPosition;
        float sun=max(0.,dot(n,sunDir))*(1.-cloud*.81);
        vec3 fill=mix(vec3(.343,.318,.294),vec3(.362,.41,.511),n.y*.5+.5);
        vec3 light=mix(vec3(.044,.063,.117),fill+sun*vec3(.745,.668,.56),daylight);
        geoPos=p.xyz;
        nrm=n;
        direct=sun*vec3(.745,.668,.56)*daylight*color;
        albedo=light*color;
        if(finish==8.)albedo+=night*vec3(1.,.637,.29);
        float angle=reflect(normalize(eye),n).y;
        tint=mix(vec3(.019,.062,.082),.44*mix(fogTint,topColor,max(.0,angle)),smoothstep(-.06,.37,angle));
        tint*=.25+.75*daylight;
        repeats=uv;
        matId=finish;
        haze=clamp(length(eye)*.000412,.0,.7);
        gl_Position=projectionMatrix*viewMatrix*p;
      }
    `,
    fragmentShader: `
      uniform vec3 fogTint;
      uniform float night,daylight;
      uniform sampler2D aggregateMap,tileMap,roof,concrete;
      ${shadowCode}
      ${contactFunctions}
      varying vec3 albedo,tint,geoPos,nrm,direct;
      varying vec2 repeats;
      varying float matId;
      varying float haze;
      void main(){
        vec3 c=albedo-direct*(1.-sunAt(geoPos+.042*nrm));
        float m=floor(matId+.5);
        vec2 p=abs(fract(repeats)-.5);
        if(m==1.||m==2.||m==7.||m==9.||m==10.){
          vec2 inset=m==1.?vec2(.473):m==7.?vec2(.417,.361):m==10.?vec2(.158):m==9.?vec2(.305,.427):vec2(.325,.302);
          vec2 glass=1.-smoothstep(inset-.025,inset+.025,p);
          float value=fract(dot(floor(repeats),vec2(.36813,.88729)));
          vec3 lit=vec3(.58,.357,.196)*night*step(.56,value);
          c=mix(c,tint*(.74+value*.39)+lit,glass.x*glass.y*.925);
        }else if(m==3.)c*=.698;
        else if(m==4.)c*=vec3(.21,.38,.46);
        else if(m==6.&&nrm.y>.7){
          vec2 uv=(geoPos.xz+vec2(1280.,1152.))/vec2(3072.,2304.);
          vec3 a=texture2D(roof,vec2(uv.x,1.-uv.y)).rgb;
          c=mix(c,a*a*daylight,.63*(1.-smoothstep(.011,.074,a.g-a.r)));
        }else if(m==16.){
          vec2 v=geoPos.xz;
          float grain=texture2D(concrete,v*.253).g;
          c*=.709+.381*grain;
          if(nrm.y>.86)c*=contactAt(v);
        }else if(m==11.){
          vec3 chip=texture2D(aggregateMap,repeats*.58+floor(geoPos.y*.13)*vec2(.071,.033)).rgb*vec3(2.032,2.233,2.534);
          c*=mix(chip*chip,vec3(1.),.36);
          if(nrm.y>.86)c*=contactAt(geoPos.xz);
          else c*=.81;
        }else if(m==13.){
          vec3 clay=texture2D(tileMap,repeats/3.812).rgb*vec3(2.59,3.155,3.71);
          c*=mix(clay,vec3(1.),.17)*contactAt(geoPos.xz);
        }else if(m==0.){
          vec2 uv=nrm.y>.8?geoPos.xz:vec2(dot(geoPos.xz,vec2(nrm.z,-nrm.x)),geoPos.y);
          float grain=texture2D(concrete,uv*.253).g;
          c*=.576+.673*grain;
        }
        gl_FragColor=vec4(mix(c,fogTint,haze*haze),1.);
        #include <colorspace_fragment>
      }
    `,
  })
}

// Coarse index buffers share attributes with the detailed mesh. These keep the
// architectural planes and railings while skipping bolts, spokes and thin trim.
export function travelIndex(geometry: T.BufferGeometry, area: number) {
  const src = geometry.getIndex()!.array
  const p = geometry.attributes.position.array
  const kept: number[] = []
  const limit = 4 * area * area
  for (let i = 0; i < src.length; i += 3) {
    const a = src[i] * 3,
      b = src[i + 1] * 3,
      c = src[i + 2] * 3
    const ux = p[b] - p[a],
      uy = p[b + 1] - p[a + 1],
      uz = p[b + 2] - p[a + 2]
    const vx = p[c] - p[a],
      vy = p[c + 1] - p[a + 1],
      vz = p[c + 2] - p[a + 2]
    const nx = uy * vz - uz * vy,
      ny = uz * vx - ux * vz,
      nz = ux * vy - vx * uy
    if (nx * nx + ny * ny + nz * nz > limit) kept.push(src[i], src[i + 1], src[i + 2])
  }
  return src instanceof Uint16Array
    ? new T.Uint16BufferAttribute(kept, 1)
    : new T.Uint32BufferAttribute(kept, 1)
}
