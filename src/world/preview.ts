import { soilCode } from './soil'
import { ambientMap } from './skylight'
import { fieldFunctions, siteField } from './siteField'
import * as T from 'three'
import type { SkyUniforms } from './materials'
import { atlas, groundMaps } from './textures'
import { contoursGLSL,type contourField } from './terrainGrid'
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
  uniform highp sampler2D lastSun;
  uniform mat4 lastProjection;
  uniform float sunWeight;
  float sunAt(vec3 point){
    vec3 q=(lastProjection*vec4(point,1.)).xyz;
    float edgeDistance=max(abs(q.x-.5),abs(q.y-.5));
    float strength=sunWeight*(1.-smoothstep(.36,.498,edgeDistance));
    if(strength<=.0001)return 1.;
    vec2 wh=vec2(textureSize(lastSun,0));
    vec2 ij=q.xy*wh-.5;
    vec2 p=(floor(ij)+.5)/wh,f=fract(ij);
    vec4 z=vec4(texture(lastSun,p).x,texture(lastSun,p+vec2(1./wh.x,0.)).x,
       texture(lastSun,p+vec2(0.,1./wh.y)).x,texture(lastSun,p+1./wh).x);
    vec4 lit=step(vec4(q.z-.000063),z);
    return mix(1.,mix(mix(lit.x,lit.y,f.x),mix(lit.z,lit.w,f.x),f.y),strength);
  }
`

// Keep the signed distance path boundaries, slab seams and the photographed
// grain even while steering. Bump mapping and reflection rays return on rest.
export function travelGround(sky: SkyUniforms, paths: PathCover, light: TravelLight,field:ReturnType<typeof contourField>,grain:T.Texture) {
  return new T.ShaderMaterial({
    uniforms: {
      ...sky,
      ...field,
      ...groundMaps,
      ...paths.uniforms,
      ...light.uniforms,
      ...contactUniforms,
      ambientMap,
      siteMap: siteField,
      noiseMap: { value: grain },
      base: { value: atlas.basepaths },
      core: { value: atlas.subsoil },
    },
    vertexShader: contoursGLSL+`
      varying vec2 st;
      varying vec3 geoPos;
      varying float sun;
      uniform vec3 lightDir;
      void main(){
        st=landUV(position.xz);
        ivec2 k=gridCell(position.xz);
        vec3 p=vec3(position.x,landY(k),position.z);
        geoPos=p+modelMatrix[3].xyz;
        sun=max(0.,dot(landNormal(k),lightDir));
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }
    `,
    fragmentShader: `
      ${pathCode}
      ${shadowCode}
      ${contactFunctions}
      varying vec2 st;
      varying vec3 geoPos;
      varying float sun;
      uniform sampler2D base;
      uniform vec3 fogTint,skyFill,directLightColor;
      uniform float daylight,cloud,night,airDensity;
      ${fieldFunctions}
      ${soilCode}
      void main(){
        vec2 p=geoPos.xz;
        float dist=length(cameraPosition-geoPos);
        Soil soil=soilAt(p,st,texture2D(base,st).rgb,dist);
        float direct=sun*sunAt(geoPos+vec3(0.,.049,0.));
        vec3 light=skyFill*groundShade(p)+direct*directLightColor;
        vec3 color=soil.color*light+lampLight(geoPos,soil.color);
        float skyAmount=1.-clamp((cameraPosition.y-geoPos.y)/max(.01,dist),.0,1.);
        color+=fogTint*(.123+.58*pow(skyAmount,4.))*soil.wet;
        float haze=1.-exp(-dist*dist*airDensity*airDensity);
        gl_FragColor=vec4(mix(max(color,vec3(.001)),fogTint,haze),1.);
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
      uniform vec3 lightDir,topColor,fogTint,skyFill,earthFill,directLightColor;
      uniform float airDensity;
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
        n=normalize(n);
        float sun=max(0.,dot(n,lightDir));
        vec3 fill=mix(earthFill,skyFill,n.y*.5+.5);
        geoPos=p.xyz;
        nrm=n;
        direct=sun*directLightColor*color;
        albedo=fill*color+direct;
        if(finish==8.)albedo+=night*vec3(1.,.637,.29);
        float angle=reflect(normalize(eye),n).y;
        tint=mix(vec3(.019,.062,.082),.44*mix(fogTint,topColor,max(.0,angle)),smoothstep(-.06,.37,angle));
        tint*=.25+.75*daylight;
        repeats=uv;
        matId=finish;
        haze=1.-exp(-dot(eye,eye)*airDensity*airDensity);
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
        gl_FragColor=vec4(mix(c,fogTint,haze),1.);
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
  const kept = src instanceof Uint16Array?new Uint16Array(src.length):new Uint32Array(src.length)
  let n=0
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
    if (nx * nx + ny * ny + nz * nz > limit){
      kept[n++]=src[i]
      kept[n++]=src[i+1]
      kept[n++]=src[i+2]
    }
  }
  return n===src.length?geometry.index!:new T.BufferAttribute(kept.slice(0,n),1)
}
