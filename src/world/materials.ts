import { hedgeFinish, gravelFinish } from './gardenFinish'
import { interiorLight } from './interiorLight'
import { mirrorFunctions, mirrorUniforms } from './reflection'
import { contactFunctions, contactUniforms } from './contact'
import { skyFunctions } from './atmosphere'
import { skyDirection } from './skyDistribution'
import { ambientMap, hasSolarPaths, skyMoments } from './skylight'
import { edgeFinish } from './edgeFinish'
import {lectureFinish} from './pslhFinish'
import {ringFinish} from './croulFinish'
import { yardFinish } from './studentYardFinish'
import { surfaceLight } from './surfaceLight'
import { sunExchange } from './solarExchange'
import { groundMaps, finishNormals, skyMaps, atlas, facadeColor, facadeSamples } from './textures'
import { fieldFunctions, siteField } from './siteField'
import { roomShader } from './glazing'
import * as T from 'three'
import { random } from './campus'

export type SkyUniforms = {
  lightDir: { value: T.Vector3 }
  directLightColor: { value: T.Color }
  skyFill: { value: T.Color }
  skyDistribution: {value:T.Matrix3}
  solarWeightA: {value:T.Vector4}
  solarWeightB: {value:T.Vector4}
  earthFill: { value: T.Color }
  airDensity: { value: number }
  bloomCycle: { value:T.Vector4 }
  springFlowers:{value:T.Vector4}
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
// A multisample pixel may straddle two unrelated atlas charts. Keep
// the lookup inside the covered triangle even along a shared edge.
centroid varying vec2 skylightUV;
centroid varying vec2 exchangeUV;
`
export function facades(sky: SkyUniforms, grain: T.Texture) {
  const m = new T.MeshLambertMaterial({ vertexColors: true })
  // The upper walk and the soffit share a shadow map with the pier
  // caps. A backface-only depth test can fall through at a beam joint
  // and light the seam from above. Record the first solid skin in
  // both directions, without changing the visible faces.
  m.shadowSide = T.DoubleSide
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, mirrorUniforms, contactUniforms, sky, skyMaps, {
      noiseMap: { value: grain },
      siteMap: siteField,
      aerialMap: { value: atlas.aerial },
      facadeColor,
      finishNormals,
      ambientMap, hasSolarPaths, skyMoments,
      pavingColor: groundMaps.groundColor,

    })
    s.vertexShader =
      surfaceVertex +
      `
      attribute float finish;
      attribute vec2 dayTexel, bounceTexel;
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
      exchangeUV=(bounceTexel-.5)/4096.;
      finishType=finish;
    `
      )
    s.fragmentShader =
      surfaceVertex +
      `
      #define CAMPUS_SURFACE
      varying float finishType;
      varying vec3 faceNormal;
      uniform vec3 lightDir;
      uniform sampler2D noiseMap;
      uniform vec3 directLightColor,skyFill;
      uniform sampler2D aerialMap;
      uniform sampler2D ambientMap;
      uniform highp sampler2DArray pavingColor;
      ${facadeSamples}
      uniform highp sampler2DArray finishNormals;
      ${skyFunctions}
      ${fieldFunctions}
      ${contactFunctions}
      ${mirrorFunctions}
      ${roomShader}
      ${interiorLight}
      ${sunExchange}
      ${skyDirection}
      ${surfaceLight}
      ${yardFinish}
      ${edgeFinish}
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
      ${hedgeFinish}
      ${gravelFinish}
      ${ringFinish}
      ${lectureFinish}
    ` +
      s.fragmentShader
        .replace(
          '#include <color_fragment>',
          `
      #include <color_fragment>
      float mode=floor(finishType+.5);
      // Keep the same reflection and weather response as the adjacent
      // lawn and bitumen. These two finishes carry road-relative UVs.
      bool cyclePath=mode==73.,groundCover=mode==74.;
      if(cyclePath)mode=63.;
      if(groundCover)mode=51.;
      vec2 f=fract(uvTile)-.5;
      vec2 af=abs(f);
      vec3 n=normalize(faceNormal);
      vec3 eye=normalize(campusPos-cameraPosition);
      // A smoothed lawn normal changes at each fragment. Project the sod
      // from above, even on the steep face of a bank, so normal changes
      // never rotate the texture around the campus origin.
      vec2 plane=mode==58.?uvTile:(mode==51.||abs(n.y)>.86?campusPos.xz:
        vec2(dot(campusPos.xz,vec2(-n.z,n.x)),campusPos.y));
      vec2 grain=texture2D(noiseMap,plane*.056).rg-.5;
      float v=texture2D(noiseMap,plane*.0014).b;
      vec2 fw=max(fwidth(uvTile),vec2(.0001));
      vec3 emitted=vec3(0.);
      vec3 environmentSpec=vec3(0.);
      float beamVisibility=1.;
      vec3 base=diffuseColor.rgb;
      vec3 concrete=texture(pavingColor,vec3(plane*.253,4.)).rgb*vec3(1.593,1.664,1.82);
      float form=dot(concrete,vec3(.23,.64,.13));
      // Cross-grain at two physical scales keeps long precast bays legible.
      float streak=texture2D(noiseMap,plane*vec2(.0071,.00034)).r;
      float age=clamp(1.14*(.54+.43*form+.08*streak)-.06,.67,1.29);
      vec3 reliefN=n;
      float wallWidth=ruled(plane/vec2(3.4,1.84),vec2(.0015,.003));
      float tileLight=1.-.14*wallWidth;
      float lit=0.;
      float glass=0.;
      if(mode==57.||mode==60.||mode==62.){
        // Large display bays have their own physical gaskets and stops.
        float seed=hash21(floor(uvTile)+floor(n.xz*37.));
        glass=1.;
        emitted+=glazing(campusPos,n,eye,base,f*2.,fw,seed,mode);
        base*=.006;
      }else if(mode==1.||mode==2.||mode==7.||mode==9.||mode==10.||(mode==22.&&abs(n.y)<.8)) {
        float seed=hash21(floor(uvTile)+floor(n.xz*37.)+vec2(floor(dot(campusPos,n)*1.26+.06)));
        vec2 sz=mode==2.?vec2(.342,.296):mode==7.?vec2(.414,.354):mode==9.?vec2(.319,.407):mode==10.?vec2(.149,.146):vec2(.478,.474);
        vec2 rect=1.-smoothstep(sz-fw*.56,sz+fw*.56,af);
        glass=rect.x*rect.y;
        vec2 jamb=1.-smoothstep(sz+.019-fw*.56,sz+.019+fw*.56,af);
        vec2 exterior=1.-smoothstep(sz+.034-fw*.56,sz+.034+fw*.56,af);
        float reveal=jamb.x*jamb.y;
        float edging=exterior.x*exterior.y;
        if(mode==1.||mode==22.){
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
          vec3 dye=(mode==1.||mode==22.)?diffuseColor.rgb:vec3(.058,.173,.203);
          vec2 uv=f/sz;
          vec3 pane=glazing(campusPos,n,eye,dye,uv,fw,seed,mode);
          emitted+=glass*pane;
          base*=1.-.973*glass;
        }
      }else if(mode==33.){
        // Square sandstone walk panels with a double course of variegated
        // slate inlay at the line of each pier. UVs are in local metres.
        vec2 q=uvTile/2.957;
        vec2 edge=abs(fract(q+.5)-.5);
        float dist=min(edge.x,edge.y);
        float slate=1.-smoothstep(.069,.077,dist);
        vec2 tile=q*14.;
        float lip=ruled(tile,vec2(.011));
        vec3 dark=mix(vec3(.109,.123,.142),vec3(.235,.14,.093),hash21(floor(tile)));
        float score=ruled(.5+q*2.,vec2(.0021))*.35;
        float grain0=aggregateTex(uvTile*.661).g;
        base=mix(base*(1.-score),dark*(1.-.37*lip),slate);
        base*=age*(.762+.594*grain0);
        vec2 bump=texture(finishNormals,vec3(uvTile*.667,4.)).rg-.5;
        reliefN=normalize(n+.32*vec3(bump.x,.0,bump.y));
      }else if(mode==34.){
        // Granitic field stone. Blend three projections across the crown
        // of the stone so the granular texture continues over the shoulder.
        vec3 w=pow(abs(n),vec3(2.75));
        w/=max(.0001,w.x+w.y+w.z);
        vec3 a=aggregateTex(campusPos.zy*.596).rgb*w.x
            +aggregateTex(campusPos.xz*.596).rgb*w.y
            +aggregateTex(campusPos.xy*.596).rgb*w.z;
        base*=.347+1.437*a;
        base*=.819+.224*grain.x+.224*v;
        reliefN=normalize(n+.314*vec3(grain.x-.5,grain.y-.5,v-.5));
      }else if(mode==39.){
        // Narrow fired-clay units laid vertically around the lecture halls.
        // Arc length, rather than a world planar projection, drives the joints.
        vec2 course=uvTile/vec2(.0794,.305);
        vec2 cell=floor(course);
        float body=hash21(cell);
        float batch=hash21(floor(course/vec2(12.,4.)));
        float line=ruled(course,vec2(.026,.009));
        float film=texture2D(noiseMap,uvTile*vec2(.544,.032)).r;
        float resolved=1.-smoothstep(.56,1.53,fwidth(course.x));
        body=mix(.48,body,resolved);
        vec3 fired=mix(vec3(.833,.843,.936),vec3(1.011,1.196,1.356),body);
        base*=fired*(.798+.226*film+.127*streak+.078*batch)*age;
        vec2 clayUV=uvTile*vec2(.867,.721);
        vec3 clay=tileTex(clayUV).rgb*vec3(2.59,3.155,3.71);
        vec2 claySlope=texture(finishNormals,vec3(clayUV,1.)).rg-.5;
        base*=mix(vec3(1.),clay,.238);
        base=mix(base,vec3(.394,.291,.246),.487*line);
        float flute=sin(6.2831853*course.x)*(1.-smoothstep(.128,.756,fwidth(course.x)));
        vec3 along=normalize(vec3(-n.z,.001,n.x));
        reliefN=normalize(n+along*(.048*flute+.014*(body-.5))+
                         .346*(along*claySlope.x+vec3(.0,claySlope.y,.0)));
      }else if(mode==38.){
        // The eight inlaid points are cut out of a continuous sloping
        // field of exposed aggregate. Both materials share its tangent.
        vec2 w=abs(uvTile);
        float radius=length(w);
        float forward=max(w.x,w.y),side=min(w.x,w.y);
        float point=(17.43-forward)*.154-side;
        vec2 diagonal=vec2(forward+side,forward-side)*.70710678;
        point=max(point,(15.031-diagonal.x)*.248-diagonal.y);
        float shape=max(.211-abs(radius-7.323),.116-abs(radius-3.538));
        shape=max(shape,min(point,radius-7.207));
        float fade=clamp(fwidth(shape)*.618,.002,.18);
        float red=smoothstep(-fade,fade,shape);
        float core=1.-smoothstep(7.224,7.424,radius);
        vec2 sampleUV=uvTile*.67;
        vec3 chips=aggregateTex(sampleUV).rgb*vec3(2.032,2.233,2.534);
        vec3 stone=mix(vec3(.982,.944,.913),vec3(.651,.64,.604),core);
        stone=mix(stone,vec3(.723,.255,.202),red);
        float joints=ruled(uvTile/3.047,vec2(.0019));
        float lip=1.-smoothstep(fade*.25,fade+.025,abs(shape));
        base*=stone*age*mix(chips*chips,vec3(1.),.415)*(.986+.092*v+.056*grain.x-.243*joints-.267*lip);
        vec2 detail=texture(finishNormals,vec3(sampleUV,0.)).rg-.5;
        reliefN=normalize(n+vec3(detail.x,0.,detail.y)*.657);
      }else if(mode==36.||mode==37.){
        // Stone courses and glazed mosaics are registered in the actual
        // surface coordinates. The coursing wraps the library drum.
        bool glazed=mode==37.;
        bool paving=n.y>.78;
        vec2 tileSize2=glazed?vec2(1.513,1.478):(paving?vec2(.467,.309):vec2(1.212,.608));
        vec2 cell=uvTile/tileSize2;
        if(!glazed)cell.x+=.5*mod(floor(cell.y),2.);
        vec2 ij=floor(cell);
        float seed=hash21(ij);
        float grout=ruled(cell,glazed?vec2(.0058):vec2(.0042,.0073));
        vec2 fine=uvTile*vec2(.732,.905)+.401*vec2(seed,hash21(ij+1.));
        vec3 grit=aggregateTex(fine).rgb*vec3(1.89,2.16,2.46);
        float flake=dot(grit,vec3(.244,.665,.091));
        float small=glazed?ruled(cell*vec2(9.,9.),vec2(.009)):0.;
        float variation=glazed?.959+.071*seed:.835+.269*seed;
        float profile=glazed?.079:.238;
        base*=variation*(1.+profile*(flake-.985))*(.938+.091*age);
        base*=1.-grout*(glazed?.664:.291)-.128*small+.065*grain.g;
        vec2 slope=texture(finishNormals,vec3(fine,0.)).rg-.5;
        vec3 tangent=paving?vec3(1.,.0,.0):vec3(-n.z,.0,n.x);
        vec3 perturbed=normalize(n+profile*(tangent*slope.x+cross(n,tangent)*slope.y));
        reliefN=perturbed;
        if(glazed){
          vec3 r=reflect(eye,perturbed);
          environmentSpec+=lightSky(r,4.72)*.047*(1.-grout);
        }
      }else if((mode>=43.&&mode<=46.)||mode==50.||mode==54.||mode==64.||mode==68.||mode==69.||mode==70.){
        // Broken aggregate at three scales, with rougher stone on the
        // vertical kerbs. The wet ledges are sawn, iron-rich stone.
        bool wetStone=mode==43.;
        vec2 st=abs(n.y)>.86?vec2(.99055*plane.x-.13715*plane.y,.13715*plane.x+.99055*plane.y):plane;
        bool hall=mode==46.,gallery=mode==50.,terrace=mode==54.,ring=mode==64.,lecture=mode==68.,fork=mode==69.,lab=mode==70.;
        bool apron=hall||gallery||terrace||ring||lecture||fork||lab||mode==45.;
        vec2 uv0=st*(wetStone?.948:.636);
        vec3 gravel=aggregateTex(uv0).rgb*vec3(2.04,2.217,2.416);
        float gems=aggregateTex(uv0.yx*2.584).r;
        vec2 fine=texture(finishNormals,vec3(uv0,0.)).rg-.5;
        vec3 east=abs(n.y)>.86?vec3(.99055,0.,-.13715):vec3(-n.z,0.,n.x);
        vec3 up=abs(n.y)>.86?vec3(.13715,0.,.99055):vec3(0.,1.,0.);
        if(wetStone){
          vec2 q=st/vec2(.339,.269);
          float tile=hash21(floor(q));
          vec2 cut=q+grain*.22;
          float veins=texture2D(noiseMap,(cut+tile*13.8)*.0164).g;
          float oxide=smoothstep(.35,.816,.547*veins+.453*tile+.217*(gravel.g-1.));
          base=mix(vec3(.096,.041,.017),base*vec3(1.263,1.294,.944),oxide);
          base*=(.798+.382*gems+.144*grain.y)*(.769+.257*gravel);
          base*=1.-.497*ruled(q,vec2(.0051,.0053));
          reliefN=normalize(n+.207*(east*fine.x+up*fine.y));
        }else if(apron){
          // The expansion joints on the lower court cut diagonally into
          // the stair fan. Lines are filtered over a pixel footprint so
          // even distant slab edges keep their physical width.
          vec2 pt=plane-(hall?vec2(269.88234,-131.55829):vec2(294.9431,-123.1082));
          vec2 axis=hall?vec2(.79833,.60222):vec2(.99055,-.13715);
          vec2 local=vec2(dot(pt,axis),dot(pt,vec2(-axis.y,axis.x)));
          if(gallery){
            vec2 a=vec2(.8818931,.4714494);
            vec2 u=plane-vec2(340.94,-160.59);
            local=vec2(dot(a,u),dot(vec2(-a.y,a.x),u))-vec2(4.151,8.931);
            east=vec3(a.x,.0,a.y);
            up=vec3(-a.y,.0,a.x);
          }
          if(terrace){
            vec2 a=vec2(.1368951,.99058555);
            vec2 u=plane-vec2(25.6316,-354.4192);
            local=vec2(dot(a,u),dot(vec2(-a.y,a.x),u))-vec2(47.002,0.);
            east=vec3(a.x,.0,a.y);
            up=vec3(-a.y,.0,a.x);
          }
          if(ring||lecture){
            local=lecture?toLecture(campusPos.xz):toCroul(campusPos.xz)-ringCentre;
            east=vec3(.485990652,0.,-.873964007);
            up=vec3(.873964007,0.,.485990652);
          }
          if(fork){
            // The two walks turn away from the building grid. The pale
            // crossbands are 2 ft wide and recur about every 30 ft.
            vec2 p=toCroul(campusPos.xz)-vec2(49.42,-6.43);
            vec2 a=vec2(.98744063,.15799050);
            local=vec2(dot(a,p),dot(vec2(-a.y,a.x),p));
            east=vec3(.6180,0.,-.7862);
            up=vec3(.7862,0.,.6180);
          }
          if(lab){
            // Natural Sciences I has two independent centres of curvature.
            // The concrete bands return to the rotunda from the drive.
            vec2 p=campusPos.xz-vec2(-277.06,164.39);
            east=vec3(.807614909,0.,-.589710233);
            up=vec3(.589710233,0.,.807614909);
            local=vec2(dot(p,east.xz),dot(p,up.xz));
          }
          bool diagonal=!lab&&!fork&&!lecture&&!ring&&!terrace&&!gallery&&!hall&&local.x>12.68&&local.y>13.83&&local.y<41.;
          vec2 court=diagonal?mat2(.81915,.57358,-.57358,.81915)*(local-vec2(25.671,31.786)):local;
          if(lab){
            if(local.x>51.8||local.y>18.1)
              court=vec2(local.x-.069*(local.y-13.)-54.42,
                         length(local-vec2(60.31,33.27))-12.68);
            else court=local-vec2(41.5,4.72);
          }
          vec2 repeat=lab?vec2(2.537,2.057):lecture?vec2(2.682,3.6576):fork||ring||terrace?vec2(3.048):gallery?vec2(4.572,4.998):hall?vec2(3.048,2.4384):vec2(3.6576);
          // The old 20-foot pours meet halfway between oxide squares.
          // Keep the younger 10-foot crosswalk joints off those squares.
          bool oldPour=ring&&oldMall(local+ringCentre);
          if(oldPour)repeat=vec2(6.096);
          vec2 coord=(lecture?court-vec2(.316,-22.32):court)/repeat+(oldPour?.5:0.);
          vec2 dist=(fract(coord+.5)-.5)*repeat;
          vec2 fw=max(fwidth(court),vec2(.0005));
          vec2 gap=clamp((min(dist+.5*fw,vec2(.006))-max(dist-.5*fw,vec2(-.006)))/fw,0.,1.);
          vec2 band=1.-smoothstep(vec2(.023)-fw*.5,vec2(.035)+fw*.5,abs(dist));
          vec2 broad=1.-smoothstep(vec2(.067)-fw*.5,vec2(.086)+fw*.5,abs(dist));
          if(fork){
            // Longitudinal joints are formed by the two ruled borders.
            gap.x=0.;band.x=0.;broad.x=0.;
          }
          float seam=max(gap.x,gap.y);
          float bevel=max(band.x,band.y);
          float ageLine=max(broad.x,broad.y);
          float stone=hash21(fork?vec2(step(-5.,court.x),floor(coord.y)):floor(coord));
          float batch=texture2D(noiseMap,court*.007).g;
          float scuff=texture2D(noiseMap,(court+grain*.116)*.026).r;
          // Pale trowelled panels below the terrace have a finer
          // surface than the exposed aggregate of the steps.
          bool smoothSlab=ring||lecture||fork||lab||terrace&&campusPos.y< -5.47;
          float grit=mix(.668,.293,bevel)*(smoothSlab?.454:1.);
          base*=mix(gravel*gravel,vec3(1.),1.-grit);
          base*=mix(1.,age,.72)*(.69+.444*(smoothSlab?mix(.48,gems,.35):gems)+.108*grain.g+.129*batch+.087*scuff);
          base*=(.899+.166*stone)*(1.-.638*seam+.092*bevel-.079*ageLine);
          if(lecture)base=lecturePaver(base,local,fw,scuff);
          if(fork){
            float mid=abs(mod(court.y+4.572,9.144)-4.572);
            float strip=1.-smoothstep(.296-.5*fw.y,.314+.5*fw.y,mid);
            // Only the iron-rich central pour changes colour at a band.
            float oxide=smoothstep(1.37,1.62,base.r/max(.003,base.b));
            base*=mix(vec3(1.),vec3(1.332,1.756,1.93),strip*oxide);
            fine*=mix(.736,.42,strip);
          }
          if(lab){
            float circle=length(local-vec2(41.5,4.72));
            vec2 bands=abs(mod(court+repeat,2.*repeat)-repeat);
            float stripe=min(bands.x,bands.y);
            bool approach=local.x>51.8||local.y>18.1;
            float broadBand=approach?stripe:abs(circle-8.784);
            float edgeDist=min(broadBand,abs(circle-3.772));
            if(local.y>10.&&local.x<50.)edgeDist=min(edgeDist,abs(dot(local-vec2(46.421,10.782),vec2(.40,.916515))));
            float span=min(.147,max(fw.x,fw.y));
            float grout=1.-smoothstep(.345-span,.368+span,edgeDist);
            base*=mix(vec3(1.),vec3(1.328,1.733,2.081),grout);
            base*=1.-.266*(1.-smoothstep(.003,.017+span,abs(edgeDist-.356)))*.016/(.016+span);
            fine*=.714-.242*grout;
          }
          if(ring){
            float wear=texture2D(noiseMap,local*.034).r;
            base=ringTint(base,local+ringCentre,fw,scuff,wear);
            fine*=.74;
          }
          if(gallery){
            // Pale edging around darker, rose-coloured exposed aggregate.
            float border=max(1.-smoothstep(.052-fw.x*.54,.062+fw.x*.55,abs(dist.x)),
                             1.-smoothstep(.052-fw.y*.54,.062+fw.y*.55,abs(dist.y)));
            base=mix(base,base*vec3(1.31,1.69,1.883),.742*border);
            bevel=max(bevel,border*.79);
          }
          if(terrace){
            float wearing=texture2D(noiseMap,local*.051+vec2(.48,.32)).r;
            float barley=.547*batch+.337*scuff+.116*stone;
            float salt=smoothstep(.48,.71,barley)*smoothstep(.351,.75,wearing);
            base=mix(base,vec3(.647,.487,.374),salt*.321);
            base*=1.-.103*ageLine;
            if(smoothSlab){
              vec2 mid=abs(.5*repeat-abs(dist));
              vec2 saw=1.-smoothstep(vec2(.0),.003+.88*fw,mid);
              base*=1.019-.212*max(saw.x,saw.y)*min(1.,.016/max(fw.x,fw.y));
              fine*=.473;
            }
          }
          if(diagonal){
            float inlay=1.-smoothstep(.058-fw.x*.5,.09+fw.x*.5,abs(dist.x));
            base*=mix(vec3(1.),vec3(.795,.762,.733),inlay);
          }
          vec2 crease=sign(dist)*band;
          vec2 tilt=(1.-bevel*.764)*.436*fine-.137*crease;
          reliefN=normalize(n+east*tilt.x+up*tilt.y);
        }else{
          base*=mix(gravel*gravel,vec3(1.),n.y>.86?.51:.186);
          base*=age*(.783+.473*gems+.156*grain.g);
          reliefN=normalize(n+(.567+.317*(1.-max(.0,n.y)))*(east*fine.x+up*fine.y));
        }
      }else if(mode==55.){
        // The small round perforations in the outdoor tables reduce
        // to an open-area fraction instead of aliasing into dark stripes.
        vec2 a=vec2(.1368951,.99058555);
        vec2 q=vec2(dot(a,plane),dot(vec2(-a.y,a.x),plane))/.016;
        float width=max(.002,max(fwidth(q.x),fwidth(q.y)));
        q.x+=.5*mod(floor(q.y),2.);
        vec2 r=fract(q)-.5;
        float hole=1.-smoothstep(.30-width*.49,.30+width*.49,length(r));
        float vis=1.-smoothstep(.32,1.07,width);
        float cut=mix(.2827,hole,vis);
        if(n.y>.82)reliefN=normalize(n+.56*vis*vec3(r.x,0.,r.y)*hole);
        base*=.996-.828*cut+.098*grain.y;
        vec3 gloss=lightSky(reflect(eye,reliefN),1.41);
        environmentSpec+=gloss*(.046+.241*pow(1.-max(.0,-dot(eye,reliefN)),4.))*(1.-cut);
      }else if(mode==53.){
        // Blue and ochre checked headers on the Student Center arcades.
        // Integrate both square waves over the fragment footprint to
        // keep alternating half-courses from moiréing in oblique views.
        vec2 a=uvTile-.5*fw,b=uvTile+.5*fw;
        vec2 integral=(abs(mod(b,2.)-1.)-abs(mod(a,2.)-1.))/fw;
        float blend=.5+.5*integral.x*integral.y;
        vec2 d=.5-af;
        vec2 near=vec2(1.)-smoothstep(vec2(.196),vec2(.84),fw);
        vec2 gap=mix(vec2(.039),clamp((min(d+.5*fw,.0195)-max(d-.5*fw,-.0195))/fw,0.,1.),near);
        float joint=1.-(1.-gap.x)*(1.-gap.y);
        vec2 shoulder=(1.-smoothstep(vec2(.02),vec2(.065)+fw*.25,d))*sign(f);
        vec3 tangent=vec3(n.z,0.,-n.x);
        reliefN=normalize(n+.34*(shoulder.x*near.x*tangent+vec3(0.,shoulder.y*near.y,0.)));
        base=mix(vec3(.019,.039,.126),base,blend);
        base=mix(base,vec3(.268,.215,.14),joint);
        vec3 rim=lightSky(reflect(eye,reliefN),1.87);
        environmentSpec+=rim*(.053+.213*pow(1.-max(.0,-dot(eye,reliefN)),4.))*(1.-joint);
      }else if(mode==72.){
        // Pressed glass in the four bridge lanterns. The inset face
        // and rounded shoulder bend the sky in opposite directions.
        vec2 distanceToBed=.5-af;
        float depth=min(distanceToBed.x,distanceToBed.y);
        float width=max(.002,max(fw.x,fw.y));
        float sharp=1.-smoothstep(.18,.89,width);
        float bed=mix(.093,1.-smoothstep(.024-.5*width,.024+.5*width,depth),sharp);
        vec2 crest=smoothstep(vec2(.022),vec2(.071),distanceToBed)*
                   (1.-smoothstep(vec2(.072),vec2(.161),distanceToBed));
        vec2 rolled=sign(f)*crest-.34*f+grain*.34;
        vec3 tangent=vec3(n.z,0.,-n.x);
        reliefN=normalize(n+(rolled.x*tangent+vec3(0.,rolled.y,0.))*.49*sharp*(1.-bed));
        float clarity=1.-smoothstep(.012,.201,depth);
        vec3 sky=lightSky(reflect(eye,reliefN),1.67+1.17*clarity);
        float edge=pow(1.-clamp(-dot(eye,reliefN),0.,1.),3.);
        base*=.581+.068*grain.x-.141*clarity*sharp;
        base=mix(base,vec3(.545,.531,.488),bed);
        environmentSpec+=sky*(.27+.35*edge)*(.9+.14*grain.x)*(1.-bed);
        emitted+=vec3(.047,.068,.076)*(1.-bed);
        emitted+=night*vec3(1.42,1.241,.85)*(1.-bed)*(.92+.173*grain.y);
      }else if(mode==77.||mode==71.||mode==41.||mode==42.||mode==52.||mode==58.||mode==59.||mode==61.){
        // Project every brick course in metres so the joints continue
        // from the spandrels onto the piers and into the window reveals.
        bool glazed=mode==42.||mode==61.;
        bool buff=mode==77.||mode==52.||mode==58.||mode==59.;
        // Modular face brick on the Student Center measures about
        // twelve by four inches. The base uses eight-inch CMU courses.
        vec2 size=mode==42.?vec2(.1524):mode==59.?vec2(.4064,.2032):
          vec2(buff||mode==61.?.3048:.2032,.1016);
        // Run the brick straight through both portals in the survey
        // grid, independently of the floor's changes of slope.
        vec2 bridgeU=vec2(.89192489,-.45218359);
        vec2 bridgeV=vec2(-bridgeU.y,bridgeU.x);
        vec2 unitPos=mode==71.?vec2(dot(plane,bridgeU),dot(plane,bridgeV)):plane;
        vec2 cell=unitPos/size;
        if(buff&&abs(n.y)<.86)cell.y+=.036;
        if(mode==61.)cell.y=.5;
        vec2 pixel=max(1.016*fwidth(cell),vec2(.021));
        // The vertical joints in AIRB's stack bond continue through its
        // contrasting bands and the brick headers between the windows.
        if(!glazed&&mode!=77.)cell.x+=.5*mod(floor(cell.y),2.);
        vec2 fcell=fract(cell)-.5;
        vec2 dist=.5-abs(fcell);
        vec2 cut=(glazed?.00247:.00468)/size;
        vec2 mortar=clamp((min(dist+.5*pixel,cut)-max(dist-.5*pixel,-cut))/pixel,0.,1.);
        vec2 farField=smoothstep(vec2(.361),vec2(.842),pixel);
        mortar=mix(mortar,2.*cut,farField);
        float joint=1.-(1.-mortar.x)*(1.-mortar.y);
        float randomUnit=(hash21(floor(cell))-.5)*(1.-max(farField.x,farField.y));
        vec2 texturePos=plane*vec2(.662,.862);
        float dust=aggregateTex(texturePos).g-.5;
        vec3 east=abs(n.y)>.86?vec3(1.,0.,0.):vec3(-n.z,0.,n.x);
        vec3 up=abs(n.y)>.86?vec3(0.,0.,1.):vec3(0.,1.,0.);
        vec2 relief=texture(finishNormals,vec3(texturePos,.0)).rg-.5;
        // The two faces of a recessed bed joint have opposite slopes.
        // Fade the relief at distance while preserving mean mortar coverage.
        if(mode==71.){east=vec3(bridgeU.x,0.,bridgeU.y);up=vec3(bridgeV.x,0.,bridgeV.y);}
        vec2 lip=1.-smoothstep(cut+.0009/size,cut+.0049/size+.42*pixel,dist);
        vec2 bevel=sign(fcell)*max(mortar,lip*(1.-mortar))*(1.-farField);
        if(mode==59.){
          // Ground-face block exposes the grains below the cement skin.
          // The two scales use the same registered albedo and normal
          // maps. Filter the small pits out before the surface recedes.
          vec2 uv=mat2(.8,-.6,.6,.8)*plane*1.714;
          float grit=dot(aggregateTex(uv).rgb,vec3(.47,.97,.826))-.982;
          float nearFace=1.-smoothstep(.006,.027,max(pixel.x*size.x,pixel.y*size.y));
          // Sub-centimetre pores are independent of the larger flecks.
          // Sample them before the mortar, using the same metric grid.
          vec2 pores=texture2D(noiseMap,plane*.341).gb-.5;
          float marked=1.-smoothstep(-.304,-.067,pores.x+.218*pores.y+.124*grit);
          float speckle=clamp(1.079+grit*.601+dust*.339+pores.y*.345-marked*.47,.19,1.381);
          base*=mix(1.,speckle,nearFace*(1.-.925*joint));
          vec2 small=texture(finishNormals,vec3(uv,.0)).rg-.5;
          relief=relief*.34+pores*.18*nearFace+mat2(.8,.6,-.6,.8)*small*(.682*nearFace);
          // Resolve the paired lips only when the bed joint is wide
          // enough on screen to see their opposite slopes.
          relief+=bevel*.243*(1.-smoothstep(vec2(.056),vec2(.263),pixel));
        }else{
          relief=relief*(glazed?.104:.354)+bevel*(glazed?.423:.327);
        }
        reliefN=normalize(n+relief.x*east+relief.y*up);
        if(buff){
          float fleck=dot(aggregateTex(plane*1.963).rgb,vec3(.643,1.267,.834));
          float sandStreak=(texture2D(noiseMap,plane*vec2(.013,.005)).x-.5);
          base*=mix(1.,age,.684)*(.952+.124*randomUnit+.082*dust+.1*sandStreak+.05*fleck);
          base=mix(base,base*vec3(.568,.583,.604)+vec3(.076,.065,.055),joint);
        }else if(glazed){
          base*=.973+.245*randomUnit+.076*grain.y;
          base=mix(base,vec3(.235,.191,.152),.728*joint);
        }else{
          float firing=hash21(floor(cell)+vec2(31.,-7.))-.5;
          vec3 clayUnit=vec3(.056,.021,-.038)*firing*(1.-max(farField.x,farField.y));
          base*=mix(1.,age,.76)*(1.012+.136*randomUnit+.158*dust+.051*grain.x+clayUnit);
          vec3 binder=.239*base+vec3(.123,.107,.092)*(.955+.384*dust);
          base=mix(base,binder,joint);
        }
      }else if(mode==31.){
        // Sandblasted precast. Colour follows the fine aggregate and
        // shallow vertical weather streaks below the sill flashings.
        vec2 st=plane*.476;
        vec3 fines=aggregateTex(st).rgb*vec3(1.99,2.183,2.391);
        float pores=dot(fines,vec3(.258,.601,.141));
        float dust=texture2D(noiseMap,plane*vec2(.053,.0027)).g;
        float water=texture2D(noiseMap,plane*vec2(.002,.00032)).r;
        vec3 along=vec3(-n.z,0.,n.x);
        vec2 bump=texture(finishNormals,vec3(st,0.)).rg-.5;
        reliefN=normalize(n+.394*(along*bump.x+vec3(0.,bump.y,0.)));
        float rose=smoothstep(.168,.252,base.r-base.g);
        vec2 joint=vec2(plane.x/2.573,plane.y/4.087);
        float streaking=texture2D(noiseMap,plane*vec2(.171,.013)).b-.5;
        float drip=.064*streaking+.084*(dust-.5)+.135*(water-.5);
        base*=mix(.684+.316*pores,age,.395)*(.966+drip);
        base*=mix(vec3(1.),vec3(.807,.825,.926),rose);
        base*=1.-rose*.141*ruled(joint,vec2(.00145,.00117));
      }else if(mode==32.){
        // Rolled metal ribs follow the barrel in its own coordinate frame.
        float seam=ruled(uvTile/vec2(.465,480.),vec2(.029,.00001));
        float cap=ruled((uvTile+vec2(.017,0.))/vec2(.465,480.),vec2(.021,.00001));
        base*=.893+.108*streak+.083*grain.r-.39*seam+.231*cap;
        environmentSpec+=.254*lightSky(reflect(eye,n),4.41)*base;
      }else if(mode==76.){
        gravel(base,reliefN,campusPos,n,grain);
      }else if(mode==75.){
        hedge(base,reliefN,campusPos,n,grain);
      }else if(mode==51.){
        vec2 grass=plane*.572;
        vec2 cut=texture(finishNormals,vec3(grass,3.)).rg-.5;
        vec2 clump=texture(finishNormals,vec3(grass.yx*.646,3.)).rg-.5;
        float turf=dot(texture(pavingColor,vec3(grass,0.)).rgb,vec3(.92,1.84,.51));
        float straw=texture2D(noiseMap,plane*.0067).r;
        float back=texture2D(noiseMap,plane*.00092).b;
        float dry=smoothstep(.39,.827,straw*.324+back*.385+.249*grain.y+.131);
        float value=.626+.171*grain.x+.154*straw+.101*abs(cut.y)+.131*clump.y;
        value*=max(.345,1.+.994*(turf-1.));
        base*=mix(vec3(.717,.813,.614),vec3(1.376,1.043,.833),dry)*value;
        vec3 slope=vec3(.711*cut.x+.436*clump.y,0.,.711*cut.y-.436*clump.x);
        if(groundCover){
          // The two planted banks meet the asphalt asymmetrically.
          // A strip of mown turf runs past the lamp on the west side.
          float verge=uvTile.x<0.?1.77:1.03;
          float reach=smoothstep(4.6,7.,uvTile.y)*(1.-smoothstep(38.,46.9,uvTile.y));
          float bed=1.-smoothstep(11.8,14.1,uvTile.y);
          float row=smoothstep(verge-.15,verge+.11,abs(uvTile.x)+.22*grain.x);
          float cover=reach*max(bed,row);
          vec2 vine=texture(finishNormals,vec3(plane*.111,3.)).rg-.5;
          vec2 floret=texture(finishNormals,vec3(plane.yx*.179,2.)).gr-.5;
          float buds=dot(vine,vec2(-1.,.56))+.86*floret.y+.51*clump.x;
          float bloom=clamp(.535+buds,.0,1.);
          vec3 foliage=mix(vec3(.233,.38,.203),vec3(1.164,1.07,.764),bloom);
          float east=smoothstep(1.,1.36,uvTile.x)*smoothstep(14.,20.,uvTile.y);
          foliage*=mix(vec3(.846,1.,.87),vec3(1.37,1.24,.813),east);
          base*=mix(vec3(1.),foliage,cover);
          slope+=cover*vec3(vine.x+.84*floret.x,0.,vine.y+.84*floret.y);
        }
        reliefN=normalize(n+slope-n*dot(slope,n));
      }else if(mode==48.){
        // The architectural concrete at SBSG has a pair of circular
        // shuttering sockets in each lift. Register them to the jambs
        // and lintels, preserving the pattern on the short return walls.
        vec2 grid=fract(uvTile);
        vec2 scale=clamp(vec2(length(dFdx(plane)),length(dFdy(plane))),.00001,2.);
        float footprint=clamp(.74*max(scale.x,scale.y),.00065,.33);
        vec2 a=abs(grid-.5);
        float pocket=length((a-vec2(.241,0.))*vec2(1.36,.942));
        float rim=1.-smoothstep(.024-footprint,.026+footprint,pocket);
        float hole=1.-smoothstep(.015-footprint,.016+footprint,pocket);
        float fade=1.-smoothstep(.028,.139,footprint);
        float grout=ruled(uvTile,vec2(.004,.0055));
        float lip=ruled(uvTile+vec2(0.,.012),vec2(.006,.0076));
        float lift=hash21(floor(uvTile)+floor(dot(campusPos,n)*1.728));
        vec2 grit=texture(finishNormals,vec3(plane*.624,0.)).rg-.5;
        float bleed=texture2D(noiseMap,plane*vec2(.161,.0037)).r;
        float wind=texture2D(noiseMap,plane*vec2(.0141,.0011)).g;
        float soot=smoothstep(.51,.85,.24*bleed+.41*wind+.35*streak);
        base*=(.839+.127*bleed+.091*wind+.065*lift-.167*soot)*(.86+.14*form);
        base*=(1.-.604*grout+.119*lip+fade*(.165*rim-.819*hole));
        vec3 tangent=vec3(-n.z,.0,n.x);
        vec2 rough=.245*grit+.056*(grain-.15);
        reliefN=normalize(n+tangent*rough.x+vec3(.0,rough.y-.105*lip,.0));
      }else if(mode==47.){
        // A fine sand finish over the concrete. The panel reveals are
        // geometry, so keep the mortar-free surface continuous at corners.
        vec2 q=plane*vec2(.537,.573);
        vec2 relief=texture(finishNormals,vec3(q,0.)).rg-.5;
        vec2 ripple=texture(finishNormals,vec3(plane*2.874,0.)).rg-.5;
        vec3 rough=aggregateTex(q).rgb;
        float sand=dot(rough,vec3(.23,.56,.21));
        float rain=texture2D(noiseMap,plane*vec2(.067,.0026)).r;
        float stain=texture2D(noiseMap,plane*vec2(.0097,.00114)).g;
        float drag=smoothstep(.37,.804,.74*stain+.26*rain);
        base*=mix(age,1.,.47)*(.858+.223*sand+.14*rain-.105*drag);
        vec2 bump=.301*relief+.296*ripple;
        reliefN=normalize(n+vec3(-n.z,0.,n.x)*bump.x+vec3(.0,bump.y,.0));
      }else if(mode==27.){
        // Pigmented cast-in-place walls. Recessed panel joints and form
        // ties are small enough to need derivative filtering at street level.
        vec2 q=plane/vec2(1.524,2.085);
        float dividers=ruled(q,vec2(.0024,.0018));
        vec2 dist=abs(fract(q-.5)-.5)*vec2(1.524,2.085);
        vec2 delta=dist-vec2(.197,.283);
        float radius=length(delta),pixel=max(fwidth(radius),.0003);
        float tie=(1.-smoothstep(.016-pixel*.59,.018+pixel*.6,radius))*(1.-smoothstep(.018,.128,pixel));
        float rim=(1.-smoothstep(.022-pixel*.5,.023+pixel*.6,radius))*(1.-smoothstep(.027,.138,pixel));
        float stains=texture2D(noiseMap,plane*vec2(.024,.0012)).r;
        float binder=texture2D(noiseMap,plane*vec2(.004,.0008)).g;
        float grey=dot(concrete,vec3(.303,.541,.156));
        base*=mix(.68+.331*grey,age,.64)*(.964+.075*hash21(floor(q)));
        base*=.888+.147*stains+.082*binder-.236*dividers+.13*rim-.623*tie;
        vec2 relief=texture(finishNormals,vec3(plane*.629,0.)).rg-.5;
        reliefN=normalize(n+.208*(vec3(-n.z,0.,n.x)*relief.x+vec3(.0,relief.y,.0)));
      }else if(mode==28.){
        vec2 st=plane*vec2(12.43,4.033);
        base*=age*(.767+.437*hash21(floor(st)));
        base=mix(base,vec3(.452,.382,.32),.543*ruled(st,vec2(.044,.012)));
      }else if(mode==30.){
        // Short fibres transmit some warm sunlight through the shaded
        // underside. The exposed face is lit by the same direct light.
        float textureWeight=1.-smoothstep(.003,.032,length(fwidth(plane)));
        float yarn=.5+.5*cos(plane.y*348.)*cos(plane.x*261.);
        float fleck=texture2D(noiseMap,plane*.32).r;
        float fibre=mix(.897+.196*fleck,.861+.274*yarn,textureWeight);
        float incidence=max(.0,-dot(n,sunDir));
        base*=fibre;
        emitted+=base*vec3(1.,.803,.641)*daylight*(1.-cloud*.82)*(.053+.273*incidence);
      }else if(mode==29.){
        vec2 q=uvTile/1.2192;
        float line=ruled(q,vec2(.0034));
        float slab=hash21(floor(q));
        float marks=aggregateTex(plane*.65).g;
        base*=age*(.818+.374*slab)*(.831+.388*marks-.33*line);
        reliefN=normalize(n+vec3(.029*grain.x,.0,.023*grain.y));
      }else if(mode==24.){
        // Sand-coloured masonry. The mortar follows 8 by 16 inch courses.
        vec2 block=plane/vec2(.4064,.2032);
        vec2 dBlock=max(fwidth(block),vec2(.0001));
        block.x+=.5*mod(floor(block.y),2.);
        vec2 edge=abs(fract(block-.5)-.5);
        vec2 recess=1.-smoothstep(vec2(.009,.016)-dBlock*.44,vec2(.009,.016)+dBlock*.61,edge);
        recess*=1.-smoothstep(vec2(.14),vec2(.62),dBlock);
        float joint=max(recess.x,recess.y);
        vec2 uv0=plane*vec2(.738,.722);
        float grains=dot(aggregateTex(uv0).rgb,vec3(.671,1.067,.613));
        vec2 relief=texture(finishNormals,vec3(uv0,0.)).rg-.5;
        vec3 tangent=vec3(-n.z,0.,n.x);
        vec2 bevel=sign(fract(block)-.5)*recess;
        reliefN=normalize(n+.546*(tangent*relief.x+vec3(.0,relief.y,.0))+.265*(tangent*bevel.x+vec3(.0,bevel.y,.0)));
        float faceSeed=hash21(floor(block));
        base*=age*(.953+.094*faceSeed)*(.822+.166*grains+.052*grain.x);
        base*=1.-.305*joint;
      }else if(mode==25.){
        // Granular rolled roofing, overlapping seams and weathered patches.
        vec2 uv0=uvTile/vec2(1.046,8.16);
        float seam=ruled(uv0,vec2(.014,.002));
        float dust=texture2D(noiseMap,plane*.0046).b;
        float chip=dot(aggregateTex(plane*.59).rgb,vec3(.773,1.099,.611));
        base*=age*(.856+.152*chip+.088*grain.x+.049*grain.y)*(.927+.129*dust);
        base*=1.-.143*seam+.074*(hash21(floor(uv0))-.5);
        reliefN=normalize(n+.18*vec3(grain.x,0.,grain.y));
      }else if(mode==26.){
        vec3 ray=reflect(eye,n);
        vec3 skySpec=lightSky(ray,4.35);
        float grazing=pow(1.-clamp(-dot(eye,n),0.,1.),3.);
        float brush=texture2D(noiseMap,plane*vec2(.0014,.158)).g;
        base*=.756+.146*streak+.096*brush;
        environmentSpec+=skySpec*base*(.147+.59*grazing)*(.87+.298*brush);
      }else if(mode==23.){
        // The exposed aggregate behind the library's recessed windows.
        vec2 grainUV=plane*.75+vec2(.35,.554);
        vec3 chips=aggregateTex(grainUV).rgb*vec3(1.94,2.11,2.47);
        base*=mix(vec3(1.),chips*chips,.664)*age*(.899+.164*v+.186*grain.x);
        float edge=1.-smoothstep(.0,.126,min(uvTile.x,1.-uvTile.x));
        base*=1.-.128*edge;
        vec3 tangent=vec3(n.z,0.,-n.x);
        vec2 relief=texture(finishNormals,vec3(grainUV,0.)).rg-.5;
        reliefN=normalize(n+.737*(tangent*relief.x+vec3(.0,relief.y,.0)));
      }else if(mode==3.){
        float grooves=smoothstep(.06,.13,abs(dFdx(plane.y))+abs(dFdy(plane.y)));
        base*=.71+.24*sin(plane.y*32.)*(1.-grooves);
      }else if(mode==4.){
        float line=ruled(uvTile,vec2(.014,.011));
        base=mix(vec3(.014,.038,.076)+.018*v,vec3(.36,.39,.41),line);
        base+=.021*ruled(uvTile*vec2(6.,10.),vec2(.047,.033));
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
        float grit=dot(aggregateTex(uv0).rgb,vec3(.66,1.086,.546));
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
        vec3 chips=aggregateTex(sampleUV).rgb*vec3(2.032,2.233,2.534);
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
        vec3 clay=tileTex(tileUV).rgb*vec3(2.59,3.155,3.71);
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
        base*=1.-.28*wet;
      }else if(mode==18.){
        float grout=ruled(uvTile,vec2(.019));
        base*=.874+.182*hash21(floor(uvTile));
        base=mix(base,vec3(.207,.153,.13),.654*grout);
        vec3 ray=reflect(eye,n);
        vec3 glow=lightSky(ray,4.74)*.057;
        environmentSpec+=glow*(1.-grout);
      }else if(mode==17.){
        float stipple=texture2D(noiseMap,campusPos.xz*1.607).r;
        vec3 ray=reflect(eye,n);
        float incidence=clamp(1.+dot(n,eye),0.,1.);
        vec3 rough=mix(fogTint*vec3(.09,.146,.071),lightSky(ray,2.85),smoothstep(.093,.46,ray.y));
        vec3 surface=planarReflection(campusPos,n,rough,vec2(.0),.492+.41*stipple);
        emitted+=surface*(.13+.471*pow(incidence,2.7)+.03*grain.y);
        base*=.21+.724*stipple;
      }else if(mode==56.){
        // Patinated bronze. Directional grooves follow the sculpted
        // contours. Polished raised ridges pick up reflected skylight.
        vec2 comb=vec2(uvTile.x-.317*uvTile.y,uvTile.y+.364*uvTile.x);
        vec2 brush=comb*vec2(.544,1.391);
        vec3 worn=texture2D(noiseMap,brush).rgb;
        float edge=texture2D(noiseMap,vec2(brush.x*.53+brush.y*.37,brush.y*2.1)).r;
        float rub=smoothstep(.229,.797,.592*worn.g+.408*edge);
        float oxidized=smoothstep(.486,.77,texture2D(noiseMap,plane*.617).g-.119*rub);
        base=mix(base*(.429+.898*rub),vec3(.031,.074,.065),oxidized*.863);
        float grooves=comb.y*48.+worn.g*1.7+sin(comb.x*49.)*.132;
        float ridge=sin(grooves*6.2831853)*(1.-smoothstep(.2,.628,fwidth(grooves)));
        base*=.772+.46*edge+.186*ridge;
        vec3 tangent=cross(n,vec3(.816,.541,.204));
        reliefN=normalize(n+tangent*(ridge*.123+.419*(worn.r-.5))+
          cross(n,tangent)*(.47*(edge-.5)));
        vec3 dir=reflect(eye,reliefN);
        vec3 sky=lightSky(dir,1.759);
        vec4 surface=reflectedSite(campusPos+n*.267,dir);
        vec3 env=mix(bounceColor(surface,campusPos.xz+surface.w*dir.xz,sky),sky,.22);
        float graze=pow(1.-clamp(-dot(eye,n),0.,1.),3.25);
        environmentSpec+=env*vec3(.962,.813,.628)*(.089+.247*graze)*(.531+.837*rub);
      }else if(mode==65.){
        // The burnished face and its bevel reflect opposite sides of
        // the horizon. Leave the deeper bronze returns comparatively dull.
        vec3 ray=reflect(eye,n);
        vec4 hit=reflectedSite(campusPos+n*.17,ray);
        vec3 sky=lightSky(ray,2.1);
        vec3 reflected=bounceColor(hit,campusPos.xz+ray.xz*hit.w,sky);
        vec3 fresnel=mix(vec3(.617,.439,.287),vec3(1.),pow(1.-clamp(-dot(eye,n),0.,1.),5.));
        environmentSpec+=mix(reflected,sky,.095)*fresnel*(.813+.097*grain.x);
        base*=.137+.112*streak;
      }else if(mode==14.){
        vec3 reflection=reflect(eye,n);
        vec4 h=reflectedSite(campusPos+n*.38,reflection);
        float view=pow(1.-clamp(-dot(eye,n),0.,1.),3.);
        vec3 sky=lightSky(reflection,4.9);
        vec3 sampleLight=mix(bounceColor(h,campusPos.xz+h.w*reflection.xz,sky),sky,.33);
        emitted+=sampleLight*vec3(.923,.771,.61)*(.113+.19*view);
        base*=.57+.186*streak;
      }else if(mode==63.){
        // Use the same colour and normal-map registration as the campus
        // roads, including the cross slope of the loading court.
        vec2 st=campusPos.xz*.501;
        vec3 aggregate=texture(pavingColor,vec3(st,2.)).rgb;
        vec2 bump=texture(finishNormals,vec3(st,5.)).rg-.5;
        vec2 fine=texture(finishNormals,vec3(st.yx*2.13,5.)).gr-.5;
        float macadam=dot(aggregate,vec3(1.334,1.926,1.131));
        float repairs=texture2D(noiseMap,plane*.0043+grain*.0002).r;
        float mottling=.928+.119*(repairs-.5)+.102*grain.x+.067*(v-.5);
        base*=mottling*(.432+.533*macadam+.12*(macadam-1.));
        if(cyclePath){
          float reach=smoothstep(8.,18.,uvTile.y)*(1.-smoothstep(42.8,46.99,uvTile.y));
          float distanceToEdge=1.-abs(uvTile.x)+grain.x*.069+bump.x*.117;
          float grit=1.-smoothstep(.01,.102,distanceToEdge);
          float tyre=smoothstep(.102,.58,distanceToEdge);
          float weather=texture2D(noiseMap,vec2(uvTile.x*.007,uvTile.y*.00084)).b;
          base*=mix(vec3(1.),vec3(1.10,1.051,.967)*(.99+.253*tyre+.482*(weather-.5)),reach);
          // Exposed grit and a few worn dashes in the park approach.
          float dash=1.-smoothstep(.095,.147,abs(fract(uvTile.y/2.88)-.5));
          float line=1.-smoothstep(.006,.023+fw.x,abs(uvTile.x+.014));
          float wear=smoothstep(.225,.56,grain.x+.73*bump.y+.305*weather);
          float edge=smoothstep(.06,.45,grain.y+.44*fine.x+.171);
          base=mix(base,vec3(.313,.24,.105),reach*(grit*edge*.68+dash*line*wear*.54));
        }else base=servicePaint(base,uvTile-vec2(98.,52.),macadam,grain,repairs);
        reliefN=normalize(n+vec3(bump.x,0.,bump.y)*.732+vec3(fine.x,0.,fine.y)*.128);
      }else if(mode==15.){
        vec2 st=campusPos.xz*.486;
        vec3 chips=texture(pavingColor,vec3(st,3.)).rgb*vec3(3.181,4.559,9.537);
        vec2 bump=texture(finishNormals,vec3(st,2.)).rg-.5;
        reliefN=normalize(n+vec3(bump.x,.01,bump.y)*1.22);
        base*=chips*chips*.86*(.832+.248*v);
      }else{
        base*=age*tileLight;
      }
      if((mode==11.||mode==13.||mode==16.||mode==36.||mode==63.)&&n.y>.86){
        float liquid=smoothstep(.77,.98,cloud);
        float wetness=liquid*(.42+.58*smoothstep(.12,.88,v));
        vec3 incident=reflect(eye,reliefN);
        float amount=clamp(1.+dot(eye,reliefN),0.,1.);
        float glaze=(mode==13.?.056:.019)*pow(amount,2.)+.61*wetness*pow(amount,3.3);
        if(wetness>.1&&glaze>.024){
          vec3 origin=campusPos+vec3(.0,.27,.0);
          vec4 hit=reflectedSite(origin,incident);
          vec3 reflection=bounceColor(hit,origin.xz+incident.xz*hit.w,lightSky(incident,3.0));
          reflection=planarReflection(campusPos,n,reflection,reliefN.xz*vec2(.042,.078),1.17+1.94*(1.-wetness));
          emitted+=reflection*glaze;
        }
        base*=1.-.35*wetness;
      }
      if((mode==11.||mode==13.||mode==16.||mode==15.||mode==0.||mode==63.)&&n.y>.815){
        float ground=siteAt(campusPos.xz).a*127.5-24.;
        float stratum=1.-smoothstep(.24,.67,abs(ground-campusPos.y));
        base*=mix(1.,contactAt(campusPos.xz),stratum);
      }
      bool rounded=(mode==0.||mode==47.||mode==31.||mode==27.||mode==26.||mode==41.||mode==42.||mode==52.||mode==59.||mode==61.)&&
                   max(uvTile.x,uvTile.y)<.0&&min(uvTile.x,uvTile.y)>-1.001;
      if(rounded)roundedEdge(-uvTile,campusPos,n,mode,grain,streak,reliefN,base);
      diffuseColor.rgb=base*(.963+.048*v+grain.x*.058+grain.y*.035);
      emitted+=vec3(1.,.67,.314)*lit*night*1.96;
      emitted+=(lampLight(campusPos,base)+base*entranceIrradiance(campusPos,n))*(1.-glass);
    `
        )
        .replace(
          '#include <normal_fragment_begin>',
          `
          #include <normal_fragment_begin>
          if(rounded||mode==77.||mode==76.||mode==75.||mode==72.||mode==71.||mode==70.||mode==69.||mode==68.||mode==64.||mode==63.||mode==58.||mode==59.||mode==61.||(mode>=43.&&mode<=55.)||mode==41.||mode==42.||mode==39.||mode==36.||mode==37.||mode==33.||mode==34.||mode==31.||mode==23.||mode==24.||mode==25.||mode==27.||mode==29.||((mode==11.||mode==13.||mode==16.||mode==15.||mode==19.)&&n.y>.7))normal=normalize(mat3(viewMatrix)*reliefN);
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
          vec3 indirect=reflectedLight.indirectDiffuse;
          reflectedLight.indirectDiffuse*=mix(vec3(.235,.209,.192),vec3(1.04,1.054,1.061),openness);
          if(exchangeUV.x>0.){
            vec4 t0=texture2D(ambientMap,exchangeUV);
            vec4 t1=texture2D(ambientMap,exchangeUV+vec2(.5,0.));
            vec4 t2=texture2D(ambientMap,exchangeUV+vec2(.0,.5));
            vec4 t3=texture2D(ambientMap,exchangeUV+.5);
            vec3 flux=vec3(t0.g,t1.g,t2.g);
            float projected=t3.g;
            // The transfer integral already includes the colour and
            // projected area of the first hit. Bring back the chromatic
            // contribution of the sky and the current solar irradiance.
            flux=flux*flux*.671141;
            vec3 solar=bounceSun(flux,vec4(t0.b,t1.b,t2.b,t3.b),vec4(t0.a,t1.a,t2.a,t3.a));
            vec3 bounced=skyFill*flux+directLightColor*solar;
            // Each transfer ray was already occluded at both reflections.
            // Retain some fine contact attenuation at very short range.
            vec3 diffuse=skyFill*(.998*windowSky(exchangeUV,projected)+.012)+bounced*(.876+.124*visibility);
            // The coarse transfer and the finer contact visibility have
            // different sampling scales. Blend smoothly at deep reveals.
            float fine=mix(.678,1.032,sqrt(visibility));
            vec3 fill=diffuseColor.rgb*diffuse*fine+indirect*(.064+.078*openness);
            reflectedLight.indirectDiffuse=mix(reflectedLight.indirectDiffuse,fill,.936-.512*night);
          }
          vec3 f0;
          float roughness;
          sampleFinish(mode,base,glass,grain.x,smoothstep(.731,.981,cloud),f0,roughness);
          vec3 dn=fwidth(reliefN);
          float variance=min(.023,dot(dn,dn)*.116);
          vec3 specular=reflectedBeam(reliefN,-eye,lightDir,directLightColor,
                                      beamVisibility,variance,f0,roughness);
          vec3 conservation=1.-min(vec3(.27),f0)*(.93-.49*roughness);
          reflectedLight.directDiffuse*=conservation*(.884+.116*visibility);
          reflectedLight.indirectDiffuse*=conservation;
          totalEmissiveRadiance+=specular+environmentSpec*(.147+.853*openness);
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
