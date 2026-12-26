import * as T from 'three'
import { random } from './campus'

export type SkyUniforms = {
  daylight: { value: number }
  night: { value: number }
  sunDir: { value: T.Vector3 }
  fogTint: { value: T.Color }
  cloud: { value: number }
  windTime: { value: number }
}

export function grainTexture() {
  const rng = random(1919)
  const n = 512,
    data = new Uint8Array(n * n * 4)
  for (let i = 0; i < data.length; i += 4) {
    data[i] = rng() * 255
    data[i + 1] = rng() * 255
    data[i + 2] = rng() * 255
    data[i + 3] = 255
  }
  const tex = new T.DataTexture(data, n, n)
  tex.magFilter = T.LinearFilter
  tex.minFilter = T.LinearMipmapLinearFilter
  tex.wrapS = tex.wrapT = T.RepeatWrapping
  tex.generateMipmaps = true
  tex.needsUpdate = true
  return tex
}

export const surfaceVertex = `
varying vec3 campusPos;
varying vec2 uvTile;
`
export function facades(sky: SkyUniforms, grain: T.Texture) {
  const m = new T.MeshLambertMaterial({ vertexColors: true })
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, sky, { noiseMap: { value: grain } })
    s.vertexShader =
      surfaceVertex +
      `
      attribute float finish;
      varying float finishType;
      varying vec3 faceNormal;
    ` +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `
      #include <begin_vertex>
      faceNormal=normal;
      campusPos=position;
      uvTile=uv;
      finishType=finish;
    `
      )
    s.fragmentShader =
      surfaceVertex +
      `
      varying float finishType;
      varying vec3 faceNormal;
      uniform sampler2D noiseMap;
      uniform float night;
      uniform vec3 sunDir;
      uniform float daylight;
      uniform vec3 fogTint;
      float hash21(vec2 p){
        vec3 h=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
        h+=dot(h,h.yzx+33.33);
        return fract((h.x+h.y)*h.z);
      }
    ` +
      s.fragmentShader
        .replace(
          '#include <color_fragment>',
          `
      #include <color_fragment>
      float mode=floor(finishType+.5);
      vec2 f=fract(uvTile)-.5;
      vec2 af=abs(f);
      vec3 n=faceNormal;
      vec2 plane=abs(n.y)>.9?campusPos.xz:vec2(dot(campusPos.xz,vec2(-n.z,n.x)),campusPos.y);
      vec2 grain=texture2D(noiseMap,plane*.056).rg-.5;
      float v=texture2D(noiseMap,plane*.0014).b;
      vec2 fw=max(fwidth(uvTile),vec2(.0001));
      float lit=0.;
      vec3 emitted=vec3(0.);
      vec3 base=diffuseColor.rgb;
      if(mode==1.||mode==2.||mode==7.||mode==9.||mode==10.) {
        float seed=hash21(floor(uvTile)+floor(campusPos.yy*.05)+floor(n.xz*37.));
        vec2 sz=mode==2.?vec2(.342,.285):mode==7.?vec2(.424,.34):mode==9.?vec2(.31,.395):mode==10.?vec2(.14,.149):vec2(.477,.469);
        vec2 rect=1.-smoothstep(sz-fw*.51,sz+fw*.51,af);
        float glass=rect.x*rect.y;
        if(mode==1.){
          base=diffuseColor.rgb*.42;
        }else{
          // The lower lip catches sun while the inset and top spandrel stay darker.
          float shade=1.-.13*smoothstep(.29,.39,f.y);
          base*=shade*(1.+.28*step(.305,-f.y)*step(-f.y,.341));
          if(mode==7.)base*=mix(vec3(.95),vec3(.6,.91,.94),smoothstep(.5,.92,seed));
        }
        vec3 eye=normalize(campusPos-cameraPosition);
        vec3 refl=reflect(eye,n);
        float skyFactor=smoothstep(-.08,.39,refl.y+grain.x*.018+.024*(seed-.5));
        vec3 windowColor=mode==1.?diffuseColor.rgb:vec3(.038,.102,.135);
        vec3 pane=mix(windowColor*.39,windowColor*1.6+vec3(.055,.106,.135),skyFactor);
        pane=mix(pane,vec3(.18,.195,.188),step(.79,seed)*step(.05+seed*.34,f.y)*.7);
        float glint=pow(max(0.,dot(refl,sunDir)),54.);
        float seam=1.-smoothstep(.008-fw.x*.22,.013+fw.x*.2,af.x);
        if(mode==2.||mode==7.)pane=mix(pane,base*.5,seam*.68);
        pane*=(.64+seed*.56)*(.87-.33*f.y);
        base=mix(base,pane,glass);
        emitted+=glass*(vec3(.88,.76,.51)*glint*daylight+pane*.23*daylight);
        lit=glass*smoothstep(.42,.54,seed)*(.3+.7*seed);
      }
      if(mode==3.)base*=.76+.23*sin(plane.y*32.);
      if(mode==4.){
        float line=max(step(.483,af.x),step(.484,af.y));
        base=mix(vec3(.015,.043,.089)+.018*v,vec3(.44,.48,.52),line);
        base+=.015*step(.4,abs(fract(uvTile.y*8.)-.5));
      }
      if(mode==5.){
        vec2 brick=plane*vec2(3.8,11.);
        brick.x+=.5*mod(floor(brick.y),2.);
        vec2 ch=fract(brick);
        base*=.83+.28*hash21(floor(brick));
        base=mix(base,vec3(.55,.44,.32),.25*max(step(.91,ch.y),step(.96,ch.x)));
      }
      if(mode==6.){
        vec2 dv=fract(plane/4.);
        base*=.985+.03*v-.065*max(step(.99,dv.x),step(.99,dv.y));
      }
      if(mode==8.)lit=1.;
      diffuseColor.rgb=base*(.972+.056*v+grain.x*.072+grain.y*.037);
      emitted+=vec3(1.,.64,.275)*lit*night*1.16;
    `
        )
        .replace(
          '#include <emissivemap_fragment>',
          `
      #include <emissivemap_fragment>
      totalEmissiveRadiance+=emitted;
    `
        )
  }
  return m
}
