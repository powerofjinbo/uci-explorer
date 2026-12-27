import * as T from 'three'
import { atlas } from './textures'
import type { SkyUniforms } from './materials'

// The colour and depth paths use exactly the same deformation, including
// in reflected views. The trunk stays registered to its point on the ground.
const profile = `
uniform float windTime;
attribute vec4 treeFit;
attribute vec4 radiiA;
attribute vec4 radiiB;
attribute vec4 weightA;
attribute vec4 weightB;
attribute vec2 branchBlend;
#ifndef CANOPY
  attribute vec3 stemDelta;
#endif
`
const flex=`
#include <begin_vertex>
#ifndef CANOPY
  transformed+=stemDelta*(treeFit.w-1.);
#endif
vec2 origin=instanceMatrix[3].xz;
float warp=dot(weightA,radiiA)+dot(weightB,radiiB);
float h=clamp(position.y,0.,1.);
float stretch=branchBlend.x;
float phase=dot(origin,vec2(.873,1.742));
float twist=.213*sin(phase+6.242*h)*stretch;
vec2 knot=position.xz*vec2(13.07,12.39)+vec2(h*9.445,-h*7.617);
float weight=smoothstep(.041,.425,h);
vec2 shift=sin(knot.yx+phase*vec2(.793,1.13));
transformed.xz+=weight*(.0237*shift+.0162*cos(phase-knot*.721));
transformed.y+=.0362*weight*shift.y*clamp(3.74*length(position.xz),0.,1.);
transformed.xz=mat2(1.,twist,-twist,1.)*transformed.xz;
transformed.xz*=mix(1.,warp,stretch);
transformed.xz+=treeFit.xy*stretch;
transformed.y+=treeFit.z*branchBlend.y;
vec3 p=(instanceMatrix*vec4(transformed,1.)).xyz;
vec2 gust=vec2(sin(p.x*.18+p.z*.28+windTime*1.47),cos(p.x*.47+windTime*1.94));
transformed.xz+=gust*vec2(.0051,.00342)*h*h;
#ifdef CANOPY
  float flutter=sin(p.z*2.135+p.y*1.56+windTime*3.79);
  transformed.x+=.00127*flutter*h;
  transformed.y+=.00091*gust.x*flutter*h;
#endif
`

function wire(material:T.MeshLambertMaterial,sky:SkyUniforms,leaf:boolean){
  const depth=new T.MeshDepthMaterial({
    depthPacking:T.RGBADepthPacking,
    side:T.DoubleSide,
    map:material.map,
    alphaTest:material.alphaTest,
  })
  depth.customProgramCacheKey=()=>leaf?'canopy-depth':'bark-depth'
  depth.onBeforeCompile=(s)=>{
    s.uniforms.windTime=sky.windTime
    s.vertexShader=(leaf?'#define CANOPY\n':'')+profile+s.vertexShader.replace('#include <begin_vertex>',flex)
  }
  return {material,depth}
}

export function foliageMaterial(sky:SkyUniforms,flowerKind=0) {
  const m=new T.MeshLambertMaterial({
    map:atlas.leaves,alphaTest:.433,alphaToCoverage:true,side:T.DoubleSide,
    vertexColors:true,shadowSide:T.DoubleSide,
  })
  // Reflections and large render targets can be single-sampled even when
  // the main view uses MSAA. Cut each leaf at the same contour in both.
  const leafCoverage={value:false}
  m.onBeforeRender=renderer=>{
    leafCoverage.value=(renderer.getRenderTarget()?.samples??0)>1
  }
  m.customProgramCacheKey=()=>'leaf-blades'
  m.onBeforeCompile=s=>{
    Object.assign(s.uniforms,sky,{flowerKind:{value:flowerKind},leafCoverage})
    s.vertexShader=`#define CANOPY
    varying vec3 leafEye;
    varying vec3 leafSky;
    uniform vec3 sunDir;
    // Optical length from a blade to the outside of the crown, along
    // a world-space ray expressed in the scaled local ellipsoid.
    float foliagePath(vec3 p, vec3 d){
      float l=max(.0001,length(d));
      float t=dot(p,d)/l;
      return max(.0,sqrt(max(0.,t*t+1.-dot(p,p)))-t)/l;
    }
    `+profile+s.vertexShader.replace('#include <begin_vertex>',flex+`
       leafEye=p-cameraPosition;
       vec3 radii=vec3(.479,.361,.479);
       vec3 crown=(position-vec3(.0,.647,.0))/radii;
       vec3 sx=instanceMatrix[0].xyz,sy=instanceMatrix[1].xyz,sz=instanceMatrix[2].xyz;
       vec3 axis=vec3(dot(sunDir,sx),dot(sunDir,sy),dot(sunDir,sz));
       vec3 q=axis/(radii*max(vec3(.01),vec3(dot(sx,sx),dot(sy,sy),dot(sz,sz))));
       float sunPath=foliagePath(crown,q);
       float skyPath=foliagePath(crown,vec3(0.,1./max(.01,sy.y*radii.y),0.));
       leafSky=vec3(exp(-.374*sunPath),exp(-.333*skyPath),smoothstep(.47,1.02,length(crown)));
    `)
    s.fragmentShader=`
      #define CAMPUS_FOLIAGE
      varying vec3 leafEye;
      varying vec3 leafSky;
      uniform vec3 directLightColor,skyFill;
      uniform vec4 bloomCycle,springFlowers;
      uniform float flowerKind;
      uniform bool leafCoverage;
      uniform vec3 sunDir;
      uniform float cloud;
      uniform float daylight;
    `+s.fragmentShader.replace('#include <alphatest_fragment>',`
      // Partial multisample coverage on cut leaf edges. The centre of the
      // transition remains at the same alpha as the shadow silhouette.
      float width=clamp(fwidth(diffuseColor.a),.042,.469);
      diffuseColor.a=smoothstep(alphaTest-.5*width,alphaTest+.5*width,diffuseColor.a);
      if(diffuseColor.a<(leafCoverage?.015:.5))discard;
      if(!leafCoverage)diffuseColor.a=1.;
    `).replace('#include <map_fragment>',`
       #include <map_fragment>
       vec2 cell=floor(vec2(vMapUv.x,1.-vMapUv.y)*6.);
       float channel=cell.x+cell.y*6.;
       bool purple=channel==4.||channel==12.;
       bool gold=channel==5.||channel==13.;
       if(purple||gold){
         vec3 c=sampledDiffuseColor.rgb;
         float bloom=purple?bloomCycle.x:bloomCycle.y;
         float filterHue=purple?smoothstep(.0,.073,c.b-c.g):smoothstep(.0,.115,c.r-c.g);
         float grey=dot(diffuseColor.rgb,vec3(.266,.623,.111));
         vec3 foliage=vec3(.711,1.,.398)*clamp(.416*grey,.013,.163);
         vec3 petals=diffuseColor.rgb;
         if(flowerKind>.5){
           vec3 pigment;
           if(flowerKind<1.5){
             pigment=vec3(1.71,.649,1.214);
             bloom=springFlowers.x;
           }else if(flowerKind<2.5){
             pigment=vec3(1.979,1.345,.071);
             bloom=springFlowers.y;
           }else if(flowerKind<3.5){
             pigment=vec3(1.712,.149,.081);
             bloom=springFlowers.z;
           }else{
             pigment=vec3(1.524,.472,1.227);
             bloom=springFlowers.w;
             if(flowerKind>4.5){
               pigment=vec3(1.813,.511,.839);
               bloom=smoothstep(.732,.996,bloomCycle.w)*.861;
             }
           }
           petals=grey*pigment;
         }
         diffuseColor.rgb=mix(diffuseColor.rgb,mix(foliage,petals,bloom),filterHue);
       }
    `).replace('#include <normal_fragment_begin>',`
       #include <normal_fragment_begin>
       normal*=faceDirection;
    `).replace('#include <lights_fragment_begin>',`
       vec3 leafIrradiance=directLightColor;
       #include <lights_fragment_begin>
    `).replace('#include <opaque_fragment>',`
      vec3 eye=normalize(leafEye);
      float chroma=dot(outgoingLight,vec3(.26,.61,.13));
      outgoingLight=mix(outgoingLight,vec3(chroma),.093);
      // Cool skylight reaches the outer leaves. Deeper in the crown,
      // repeated transmission favours green over red and blue.
      vec3 leafShade=mix(vec3(.712,.832,.788),vec3(1.083,1.042,1.013),leafSky.y);
      float spill=leafSky.x*(.37+.63*leafSky.z)*daylight*(1.-.64*cloud);
      vec3 secondary=skyFill*(.147+.214*leafSky.z)*vec3(.763,1.13,.664);
      secondary+=directLightColor*spill*vec3(.182,.139,.036)*smoothstep(-.04,.17,sunDir.y);
      outgoingLight=outgoingLight*leafShade+diffuseColor.rgb*secondary;
      vec3 N=inverseTransformDirection(normal,viewMatrix);
      float backlight=max(dot(eye,sunDir),.0);
      float cosSun=dot(sunDir,N);
      float halfWrap=1.-smoothstep(-.45,.28,cosSun);
      float glint=max(dot(reflect(eye,N),sunDir),0.);
      // Thin laminae scatter green and yellow light in transmission.
      // Thick overlapping foliage stays cool and dark in the umbra.
      float broad=.5+.5*pow(backlight,2.5);
      float tip=pow(backlight,9.);
      float veil=((.056+.424*halfWrap)*broad+tip*(.517+.639*halfWrap))*(.712+.489*leafSky.x);
      vec3 trans=diffuseColor.rgb*vec3(1.427,1.126,.548);
      if(purple||gold)trans=mix(trans,diffuseColor.rgb,.65);
      outgoingLight+=leafIrradiance*(trans*veil+vec3(.065,.066,.057)*pow(glint,18.)*max(.0,cosSun))*daylight;
      #include <opaque_fragment>
    `)
  }
  return wire(m,sky,true)
}

const barkMaps=['bark-dark','bark','bark-pine','bark-palm','bark'] as const
const strength=[.714,.457,.77,.599,.172]
const means=[[.342,.299,.212],[.351,.301,.25],[.402,.326,.252],[.612,.565,.505],[.351,.301,.25]]
export function trunkMaterial(sky:SkyUniforms,kind:number){
  const map=barkMaps[kind]
  const m=new T.MeshLambertMaterial({
    map:atlas[map],
    normalMap:atlas[`${map}-n`],
    normalScale:new T.Vector2(strength[kind],strength[kind]),
    vertexColors:true,
    shadowSide:T.DoubleSide,
  })
  m.customProgramCacheKey=()=>'trunk-fibres'
  m.onBeforeCompile=s=>{
    s.uniforms.windTime=sky.windTime
    s.uniforms.repeatLength={value:[2.07,1.821,2.014,2.616,2.477][kind]}
    // Smooth fig bark has softer fissures and low-contrast mottling.
    s.uniforms.fibreContrast={value:kind===4?.416:1}
    s.uniforms.reciprocal={value:new T.Vector3().fromArray(means[kind].map(x=>1/x))}
    s.vertexShader='uniform float repeatLength;\n'+profile+s.vertexShader
      .replace('#include <begin_vertex>',flex)
      .replace('#include <uv_vertex>',`
        #include <uv_vertex>
        float meters=length(instanceMatrix[1].xyz)/repeatLength;
        vMapUv.y*=meters;
        vNormalMapUv.y*=meters;
      `)
    s.fragmentShader='uniform float fibreContrast;uniform vec3 reciprocal;\n'+s.fragmentShader.replace('#include <map_fragment>',`
      vec3 coarse=clamp(reciprocal*texture2D(map,vMapUv).rgb,.147,2.3);
      vec3 fine=reciprocal*texture2D(map,vMapUv*vec2(3.73,2.94)).rgb;
      float detail=clamp(dot(fine,vec3(.271,.567,.162)),.34,1.96);
      diffuseColor.rgb*=mix(vec3(1.),coarse*mix(.35+coarse*.65,vec3(detail),.304),fibreContrast);
    `)
  }
  return wire(m,sky,false)
}

