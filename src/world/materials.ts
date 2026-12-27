import { contactFunctions, contactUniforms } from './contact'
import { skyFunctions } from './atmosphere'
import { skyMaps, atlas } from './textures'
import { fieldFunctions, siteField } from './siteField'
import { roomShader } from './glazing'
import * as T from 'three'
import { random } from './campus'

export type SkyUniforms = {
  daylight: { value: number }
  night: { value: number }
  sunDir: { value: T.Vector3 }
  fogTint: { value: T.Color }
  topColor: { value: T.Color }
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
    Object.assign(s.uniforms, contactUniforms, sky, skyMaps, {
      noiseMap: { value: grain },
      siteMap: siteField,
      concreteMap: { value: atlas.formwork },
      aerialMap: { value: atlas.aerial },
      aggregateMap: { value: atlas.aggregate },
      aggregateNormal: { value: atlas['aggregate-n'] },
      mulchMap: { value: atlas.mulch },
      mulchNormal: { value: atlas['mulch-n'] },
      tileMap: { value: atlas.terra },
      tileNormal: { value: atlas['terra-n'] },
    })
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
      #ifdef USE_INSTANCING
        campusPos=(instanceMatrix*vec4(position,1.)).xyz;
        faceNormal=mat3(instanceMatrix)*normal;
      #endif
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
      uniform sampler2D concreteMap,aerialMap;
      uniform sampler2D mulchMap,mulchNormal;
      uniform sampler2D aggregateMap,aggregateNormal,tileMap,tileNormal;
      ${skyFunctions}
      ${fieldFunctions}
      ${contactFunctions}
      ${roomShader}
      float ruled(vec2 coord,vec2 width) {
        vec2 derivative=max(fwidth(coord),vec2(.00001));
        vec2 signDist=abs(fract(coord-.5)-.5);
        vec2 line=1.-smoothstep(width-derivative*.45,width+derivative*.6,signDist);
        line*=1.-smoothstep(vec2(.12),vec2(.42),derivative);
        return max(line.x,line.y);
      }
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
      vec3 n=normalize(faceNormal);
      vec3 eye=normalize(campusPos-cameraPosition);
      vec2 plane=abs(n.y)>.86?campusPos.xz:vec2(dot(campusPos.xz,vec2(-n.z,n.x)),campusPos.y);
      vec2 grain=texture2D(noiseMap,plane*.056).rg-.5;
      float v=texture2D(noiseMap,plane*.0014).b;
      vec2 fw=max(fwidth(uvTile),vec2(.0001));
      vec3 emitted=vec3(0.);
      vec3 base=diffuseColor.rgb;
      vec3 concrete=texture2D(concreteMap,plane*.253).rgb*vec3(1.593,1.664,1.82);
      float form=dot(concrete,vec3(.23,.64,.13));
      // Cross-grain at two physical scales keeps long precast bays legible.
      float streak=texture2D(noiseMap,plane*vec2(.0071,.00034)).r;
      float age=clamp(1.14*(.54+.43*form+.08*streak)-.06,.67,1.29);
      vec3 reliefN=n;
      float wallWidth=ruled(plane/vec2(3.4,1.84),vec2(.0015,.003));
      float tileLight=1.-.14*wallWidth;
      float lit=0.;
      float glass=0.;
      if(mode==1.||mode==2.||mode==7.||mode==9.||mode==10.) {
        float seed=hash21(floor(uvTile)+floor(n.xz*37.)+vec2(floor(dot(campusPos,n)*1.26+.06)));
        vec2 sz=mode==2.?vec2(.342,.296):mode==7.?vec2(.414,.354):mode==9.?vec2(.319,.407):mode==10.?vec2(.149,.146):vec2(.478,.474);
        vec2 rect=1.-smoothstep(sz-fw*.56,sz+fw*.56,af);
        glass=rect.x*rect.y;
        vec2 jamb=1.-smoothstep(sz+.019-fw*.56,sz+.019+fw*.56,af);
        vec2 exterior=1.-smoothstep(sz+.034-fw*.56,sz+.034+fw*.56,af);
        float reveal=jamb.x*jamb.y;
        float edging=exterior.x*exterior.y;
        if(mode==1.){
          base=mix(vec3(.186,.215,.237),base,.36);
          base*=.76+.44*step(.0,f.y);
        }else{
          base*=age*tileLight;
          float shade=1.-.14*smoothstep(.29,.39,f.y);
          base*=shade*(1.+.25*step(.305,-f.y)*step(-f.y,.348));
          if(mode==7.)base*=mix(vec3(.95),vec3(.62,.835,.94),smoothstep(.53,.98,seed));
          base*=1.-.29*edging+.48*edging*step(f.y,-sz.y);
        }
        base=mix(base,vec3(.067,.092,.098)*(.62+.87*step(f.y,.0)),reveal);
        if(glass>.002){
          vec3 dye=mode==1.?diffuseColor.rgb:vec3(.058,.173,.203);
          vec2 uv=f/sz;
          vec3 pane=glazing(campusPos,n,eye,dye,uv,fw,seed,mode);
          emitted+=glass*pane;
          base*=1.-.973*glass;
        }
      }else if(mode==3.){
        float grooves=smoothstep(.06,.13,abs(dFdx(plane.y))+abs(dFdy(plane.y)));
        base*=.71+.24*sin(plane.y*32.)*(1.-grooves);
      }else if(mode==4.){
        float line=ruled(uvTile,vec2(.014,.011));
        base=mix(vec3(.014,.038,.076)+.018*v,vec3(.36,.39,.41),line);
        base+=.021*ruled(uvTile*vec2(6.,10.),vec2(.047,.033));
        float flash=pow(max(0.,dot(reflect(eye,n),sunDir)),125.);
        emitted+=flash*vec3(1.,.9,.8)*.45*daylight;
      }else if(mode==5.){
        vec2 brick=plane*vec2(3.98,11.4);
        brick.x+=.5*mod(floor(brick.y),2.);
        base*=.81+.34*hash21(floor(brick));
        base=mix(base,vec3(.41,.367,.317),.66*ruled(brick,vec2(.025,.067)));
        base*=age;
      }else if(mode==6.&&n.y>.7){
        vec3 survey=texture2D(aerialMap,campusUV(campusPos.xz)).rgb;
        vec3 photo=pow(survey,vec3(2.02));
        float green=smoothstep(.006,.069,survey.g-survey.r);
        float k=(1.-green)*(.5+.37*smoothstep(22.,146.,length(campusPos-cameraPosition)));
        base=mix(base*.84,mix(photo,base*.74,.17),k);
        base*=age*(1.-ruled(plane/4.18,vec2(.005))*.145);
      }else if(mode==8.) {
        lit=1.;
      }else if(mode==11.){
        // Exposed aggregate slab, weathering and uneven gravel in local metres.
        vec2 sampleUV=uvTile*.58+floor(campusPos.y*.13)*vec2(.071,.033);
        vec3 chips=texture2D(aggregateMap,sampleUV).rgb*vec3(2.032,2.233,2.534);
        float border=1.-smoothstep(.0,.089,min(uvTile.x,uvTile.y));
        base*=mix(chips*chips,vec3(1.),.24+.16*border)*age*(.862+.185*v+.102*grain.x);
        base*=1.-.074*border;
        if(n.y>.9){
          vec2 detail=(texture2D(aggregateNormal,sampleUV).rg-.5);
          reliefN=normalize(n+vec3(detail.x,.0,detail.y)*.81);
        }
      }else if(mode==12.){
        vec2 a=vec2(.0027,.045)*plane;
        base*=.717+.29*texture2D(noiseMap,a).r+.24*texture2D(noiseMap,a*vec2(.19,.53)).g;
      }else if(mode==13.){
        // Tiled paving around the library and the fountain.
        vec2 tileUV=uvTile/3.812;
        vec3 clay=texture2D(tileMap,tileUV).rgb*vec3(2.59,3.155,3.71);
        base*=mix(clay,vec3(1.),.15)*age;
        vec2 rough=texture2D(tileNormal,tileUV).rg-.5;
        reliefN=normalize(n+.93*vec3(rough.x,0.,rough.y));
      }else if(mode==14.){
        vec3 reflection=reflect(eye,n);
        vec4 h=reflectedSite(campusPos+n*.38,reflection);
        float view=pow(1.-clamp(-dot(eye,n),0.,1.),3.);
        vec3 sky=lightSky(reflection,4.9);
        vec3 sampleLight=mix(bounceColor(h,campusPos.xz+h.w*reflection.xz,sky),sky,.33);
        emitted+=sampleLight*vec3(.923,.771,.61)*(.113+.19*view);
        emitted+=vec3(1.,.78,.37)*pow(max(.0,dot(reflection,sunDir)),97.)*daylight*(1.-cloud);
        base*=.57+.186*streak;
      }else if(mode==15.){
        vec2 st=campusPos.xz*.486;
        vec3 chips=texture2D(mulchMap,st).rgb*vec3(3.181,4.559,9.537);
        vec2 bump=texture2D(mulchNormal,st).rg-.5;
        reliefN=normalize(n+vec3(bump.x,.01,bump.y)*1.22);
        base*=chips*chips*.86*(.832+.248*v);
      }else{
        base*=age*tileLight;
      }
      if((mode==11.||mode==13.)&&n.y>.86){
        float liquid=smoothstep(.77,.98,cloud);
        float wetness=liquid*(.42+.58*smoothstep(.12,.88,v));
        vec3 incident=reflect(eye,reliefN);
        float amount=clamp(1.+dot(eye,reliefN),0.,1.);
        float glaze=(mode==13.?.056:.019)*pow(amount,2.)+.61*wetness*pow(amount,3.3);
        float peak=pow(max(.0,dot(incident,sunDir)),mode==13.?92.:25.);
        emitted+=vec3(.93,.75,.47)*peak*daylight*(1.-cloud)*glaze;
        if(wetness>.1&&glaze>.024){
          vec3 origin=campusPos+vec3(.0,.27,.0);
          vec4 hit=reflectedSite(origin,incident);
          vec3 reflection=bounceColor(hit,origin.xz+incident.xz*hit.w,lightSky(incident,3.0));
          emitted+=reflection*glaze;
        }
        base*=1.-.35*wetness;
      }
      if((mode==11.||mode==13.||mode==15.||mode==0.)&&n.y>.815){
        float ground=siteAt(campusPos.xz).a*127.5-24.;
        float stratum=1.-smoothstep(.24,.67,abs(ground-campusPos.y));
        base*=mix(1.,contactAt(campusPos.xz),stratum);
      }
      diffuseColor.rgb=base*(.963+.048*v+grain.x*.058+grain.y*.035);
      emitted+=vec3(1.,.67,.314)*lit*night*1.96;
      emitted+=lampLight(campusPos,base)*(1.-glass);
    `
        )
        .replace(
          '#include <normal_fragment_begin>',
          `
          #include <normal_fragment_begin>
          if((mode==11.||mode==13.||mode==15.)&&n.y>.7)normal=normalize(mat3(viewMatrix)*reliefN);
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
