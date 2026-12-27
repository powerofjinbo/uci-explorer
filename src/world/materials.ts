import { mirrorFunctions, mirrorUniforms } from './reflection'
import { contactFunctions, contactUniforms } from './contact'
import { skyFunctions } from './atmosphere'
import { ambientMap } from './skylight'
import { finishNormals, skyMaps, atlas } from './textures'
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
varying vec2 skylightUV;
`
export function facades(sky: SkyUniforms, grain: T.Texture) {
  const m = new T.MeshLambertMaterial({ vertexColors: true })
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, mirrorUniforms, contactUniforms, sky, skyMaps, {
      noiseMap: { value: grain },
      siteMap: siteField,
      concreteMap: { value: atlas.formwork },
      aerialMap: { value: atlas.aerial },
      aggregateMap: { value: atlas.aggregate },
      finishNormals,
      ambientMap,
      mulchMap: { value: atlas.mulch },

      tileMap: { value: atlas.terra },
    })
    s.vertexShader =
      surfaceVertex +
      `
      attribute float finish;
      attribute vec2 dayTexel;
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
      skylightUV=(dayTexel-.5)/4096.;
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
      uniform sampler2D mulchMap,ambientMap;
      uniform sampler2D aggregateMap,tileMap;
      uniform highp sampler2DArray finishNormals;
      ${skyFunctions}
      ${fieldFunctions}
      ${contactFunctions}
      ${mirrorFunctions}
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
      }else if(mode==16.){
        // Trowel lines, contraction joints, worn edges and fine aggregate.
        float joint=ruled(uvTile/1.8288,vec2(.00146));
        float score=ruled(uvTile/1.8288,vec2(.014));
        vec2 uv0=plane*.703+vec2(.22,.61);
        float grit=dot(texture2D(aggregateMap,uv0).rgb,vec3(.66,1.086,.546));
        float brushes=texture2D(noiseMap,uvTile*vec2(.023,.738)).r-.5;
        float age0=mix(.74+.257*form,.873+.141*age,.42);
        float variation=.918+.139*hash21(floor(uvTile/1.8288));
        base*=age0*variation*(.88+.16*grit+.054*brushes);
        base*=1.-.47*joint-.049*score+.108*grain.r+.09*grain.g;
        vec2 bump=texture(finishNormals,vec3(uv0,0.)).rg-.5;
        reliefN=normalize(n+vec3(bump.x,0.,bump.y)*.322);
      }else if(mode==11.){
        // Exposed aggregate slab, weathering and uneven gravel in local metres.
        vec2 sampleUV=uvTile*.58+floor(campusPos.y*.13)*vec2(.071,.033);
        vec3 chips=texture2D(aggregateMap,sampleUV).rgb*vec3(2.032,2.233,2.534);
        float border=1.-smoothstep(.0,.089,min(uvTile.x,uvTile.y));
        base*=mix(chips*chips,vec3(1.),.339+.16*border)*age*(.862+.185*v+.102*grain.x);
        base*=1.-.074*border;
        if(n.y>.9){
          vec2 detail=(texture(finishNormals,vec3(sampleUV,0.)).rg-.5);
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
        vec2 rough=texture(finishNormals,vec3(tileUV,1.)).rg-.5;
        reliefN=normalize(n+.93*vec3(rough.x,0.,rough.y));
      }else if(mode==20.){
        // Lit walls in the recessed lobby. A short highlight on polished
        // surfaces and a soft gradient from the overhead luminaires.
        float low=1.-smoothstep(1.92,3.24,campusPos.y);
        vec2 plan=mat2(.98974,.14291,-.14291,.98974)*(campusPos.xz-vec2(204.046,-333.329));
        vec2 row=fract((plan+vec2(11.,3.818))/vec2(3.128,2.98)+.5)-.5;
        float glow=exp(-9.*dot(row,row));
        float bounce=.389+.24*(1.-low)+.36*glow+.213*max(n.y,.0);
        base*=.86+.12*age;
        emitted+=base*vec3(1.,.663,.344)*night*bounce;
        if(n.y>.82)emitted+=glow*vec3(.249,.164,.091)*night;
      }else if(mode==21.){
        base*=age*(1.+.026*sin(plane.x*26.14));
        float lift=max(.0,campusPos.y-7.71);
        float run=fract(dot(campusPos.xz,vec2(.59884,-.80088))/3.754);
        float narrow=1.-.62*lift/(3.+lift);
        float pool=exp(-16.*pow(narrow*abs(run-.5),2.));
        float fade=smoothstep(6.69,8.032,campusPos.y)*exp(-lift*.194);
        float front=max(0.,dot(n.xz,vec2(.793,.594)));
        emitted+=base*vec3(1.45,1.249,.884)*(.65+.35*front)*(.566+1.351*pool)*fade*night;
      }else if(mode==19.){
        // Moulded clay pans. Staggered laps, water stains and highlights
        // follow the roof fall in metres. Integrate the corrugation in
        // the distance so roof ridges do not flicker in a moving view.
        vec2 tiles=uvTile/vec2(.23,.356);
        vec2 blur=fwidth(tiles);
        float along=1.-smoothstep(.13,.79,blur.x);
        float across=1.-smoothstep(.21,.85,blur.y);
        float shift=sin(floor(tiles.x)*36.91)*.061;
        tiles.y+=shift;
        vec2 uv=fract(tiles);
        float arc=sin(6.2831853*uv.x);
        float cord=.5+.5*cos(6.2831853*uv.x);
        float lap=1.-smoothstep(.009,.125,uv.y);
        float seed=hash21(floor(tiles));
        base*=.94+(.26*seed-.145)*min(along,across)+.202*(cord-.5)*along-.288*lap*across;
        base*=.91+.06*grain.x+.019*streak;
        vec3 tangent=normalize(vec3(n.z,.0,-n.x));
        reliefN=normalize(n+tangent*(arc*.472*along)+cross(tangent,n)*.126*(1.-lap)*across);
        float wet=smoothstep(.77,.98,cloud);
        emitted+=pow(max(.0,dot(reflect(eye,reliefN),sunDir)),59.)*vec3(.107,.074,.045)*(1.-cloud)*daylight;
        base*=1.-.28*wet;
      }else if(mode==18.){
        float grout=ruled(uvTile,vec2(.019));
        base*=.874+.182*hash21(floor(uvTile));
        base=mix(base,vec3(.207,.153,.13),.654*grout);
        vec3 ray=reflect(eye,n);
        vec3 glow=lightSky(ray,4.74)*.057;
        emitted+=(glow+vec3(1.,.687,.345)*pow(max(dot(ray,sunDir),0.),197.)*daylight*(1.-cloud)*.44)*(1.-grout);
      }else if(mode==17.){
        float stipple=texture2D(noiseMap,campusPos.xz*1.607).r;
        vec3 ray=reflect(eye,n);
        float incidence=clamp(1.+dot(n,eye),0.,1.);
        vec3 rough=mix(fogTint*vec3(.09,.146,.071),lightSky(ray,2.85),smoothstep(.093,.46,ray.y));
        vec3 surface=planarReflection(campusPos,n,rough,vec2(.0),.492+.41*stipple);
        emitted+=surface*(.13+.471*pow(incidence,2.7)+.03*grain.y);
        base*=.21+.724*stipple;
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
        vec2 bump=texture(finishNormals,vec3(st,2.)).rg-.5;
        reliefN=normalize(n+vec3(bump.x,.01,bump.y)*1.22);
        base*=chips*chips*.86*(.832+.248*v);
      }else{
        base*=age*tileLight;
      }
      if((mode==11.||mode==13.||mode==16.)&&n.y>.86){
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
          reflection=planarReflection(campusPos,n,reflection,reliefN.xz*vec2(.042,.078),1.17+1.94*(1.-wetness));
          emitted+=reflection*glaze;
        }
        base*=1.-.35*wetness;
      }
      if((mode==11.||mode==13.||mode==16.||mode==15.||mode==0.)&&n.y>.815){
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
          if((mode==11.||mode==13.||mode==16.||mode==15.||mode==19.)&&n.y>.7)normal=normalize(mat3(viewMatrix)*reliefN);
        `
        )
        .replace(
          '#include <aomap_fragment>',
          `
          #include <aomap_fragment>
          // A plate blocks skylight without blocking every sun direction.
          // Keep direct light, emissive fixtures and their glints separate.
          float visibility=(skylightUV.x>0.?texture2D(ambientMap,skylightUV).r:1.);
          float openness=pow(clamp(visibility,.0,1.),1.32);
          reflectedLight.indirectDiffuse*=mix(vec3(.235,.209,.192),vec3(1.04,1.054,1.061),openness);
          reflectedLight.directDiffuse*=.872+.128*visibility;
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
