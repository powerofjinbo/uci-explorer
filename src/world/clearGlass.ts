import * as T from 'three'
import { atriumReflection } from './atriumReflection'
import { skyFunctions } from './atmosphere'
import { skyMaps } from './textures'
import { siteField, fieldFunctions } from './siteField'
import { mirrorFunctions, mirrorUniforms } from './reflection'
import type { SkyUniforms } from './materials'

// Transparent film for windows backed by a modelled room. Alpha blending
// happens in the linear HDR target before bloom and exposure. The thin
// absorption layer is separate from the surface reflection. The latter
// uses the same reflected camera as the surrounding opaque façades.
export function clearGlazing(sky: SkyUniforms) {
  const material = new T.MeshBasicMaterial({ transparent: true, depthWrite: false, vertexColors: true })
  material.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, sky, skyMaps, mirrorUniforms, { siteMap: siteField })
    const vars = `
     varying vec3 worldPoint;
     varying vec3 face;
     varying vec2 coord;
     varying float coated;
     varying float grille;
     varying float coloured;
     varying vec3 laminate;
   `
    s.vertexShader =
      'attribute float finish;\n'+vars +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `
       #include <begin_vertex>
       worldPoint=position;
       face=normal;
       coord=uv;
       coated=step(34.5,finish)+step(65.5,finish)+step(66.5,finish);
       grille=step(39.5,finish)*(1.-step(40.5,finish));
       coloured=1.-step(.5,abs(finish-49.));
       laminate=color.rgb;
   `
      )
    s.fragmentShader =
      vars +
      skyFunctions +
      fieldFunctions +
      mirrorFunctions +
      atriumReflection +
      s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
       vec3 eye=normalize(worldPoint-cameraPosition);
       vec3 normalWorld=normalize(face);
       vec3 ray=reflect(eye,normalWorld);
       vec3 start=worldPoint+normalWorld*.926;
       vec3 skyRGB=lightSky(ray,1.38);
       vec4 hit=reflectedSite(start,ray);
       vec3 low=bounceColor(hit,start.xz+ray.xz*hit.w,skyRGB);
       float warp=sin(6.2831853*coord.x)*sin(3.14159*coord.y);
       vec2 campus=worldPoint.xz-rotundaCenter;
       float radius2=dot(campus,campus);
       bool court=radius2>225.41&&radius2<229.28&&worldPoint.y>8.54&&worldPoint.y<28.166&&dot(campus,normalWorld.xz)<-14.90;
       bool fold=false;
       if(court){
         low=courtReflection(worldPoint,ray,skyRGB);
       }else if(radius2<3532.&&coated>.5&&worldPoint.y>16.1&&worldPoint.y<28.15){
         vec2 local=roomLocal*campus;
         fold=local.x>44.36||local.x< -40.3;
       }
       vec3 env=planarReflection(worldPoint,normalWorld,low,vec2(.0019,-.00047)*warp,.218);
       float mu=clamp(-dot(eye,normalWorld),.0,1.);
       bool smoked=coated>1.5;
       float coating=min(1.,coated)*daylight;
       float f0=.154+.17*coating;
       // Smoke-tinted vision glass has much weaker front reflection
       // than the silver low-e coating. Keep stair rails visible behind
       // it at normal incidence and let the sky return at grazing angles.
       if(smoked)f0=.093+.029*daylight;
       if(court)f0+=.114*daylight;
       if(fold)f0-=.111*daylight;
       float f=f0+(.936-f0)*pow(1.-mu,4.1);
       float glint=pow(max(.0,dot(ray,sunDir)),386.)*daylight*(1.-cloud);
       // The upper curtain wall reflects more sky than a clear entrance.
       // Increase the optical path at grazing angles while keeping the
       // transmission, silvering and absorption weights normalised.
       float film=.351+.696*coating+.038*night;
       if(smoked)film=.526+.302*daylight;
       if(court)film+=.405*daylight;
       if(fold)film-=.192*daylight;
       float soak=(1.-exp(-film/(.37+.63*mu)))*(1.-f);
       float alpha=soak+f;
       vec3 tint=mix(vec3(.84,.91,.967),vec3(.512,.833,1.05),coating);
       if(smoked)tint=vec3(.664,.782,.786);
       if(court)tint=mix(tint,vec3(.797,.937,.946),daylight);
       if(fold)tint=mix(tint,vec3(.402,.637,.824),daylight);
       vec3 pane=f*(env*tint+vec3(2.78,2.27,1.65)*glint)+soak*vec3(.012,.021,.026);
       outgoingLight=pane/max(.001,alpha);
       diffuseColor.a=alpha;
       if(coated>2.5){
         // Interior guard panels are uncoated. The ceiling and handrail
         // temper the reflected daylight behind the tinted outer pane.
         float edge=pow(1.-mu,4.3);
         outgoingLight=.247*env+vec3(.055,.116,.103)*(.42+.58*daylight);
         diffuseColor.a=.131+.456*edge;
       }
       if(coloured>.5){
         // Suspended two-sided filters under the SBSG canopy. Preserve
         // views through the film and shift the colour at grazing angles.
         float edge=pow(1.-mu,1.72);
         vec3 hue=mix(laminate,laminate.gbr,.51*edge);
         vec3 radiance=skyFill*.414+earthFill*.116+directLightColor*.192*abs(dot(sunDir,normalWorld));
         vec3 dye=mix(hue,hue*hue,.316);
         float opacity=.531+.338*edge;
         vec3 surface=env*(vec3(.236)+.712*hue)+vec3(.86,1.,.97)*glint;
         outgoingLight=mix(dye*(radiance+vec3(.172)*daylight),surface,.281+.581*edge);
         diffuseColor.a=opacity;
       }
       if(grille>.5){
         // A perforated outer skin on the top gallery at ALP. Resolve
         // the individual holes only while they cover at least a pixel.
         vec2 pitch=vec2(.021,.026);
         vec2 cell=coord/pitch;
         cell.x+=.5*mod(floor(cell.y),2.);
         vec2 d=fract(cell)-.5;
         float radial=length(d);
         float footprint=clamp(length(fwidth(coord/pitch)),.001,1.);
         float opening=smoothstep(.418-.431*footprint,.418+.431*footprint,radial);
         float coverage=mix(opening,.426,smoothstep(.214,.89,footprint));
         float edge=pow(1.-mu,2.);
         vec3 incident=skyFill*.432+earthFill*.221+directLightColor*.718*max(.0,dot(normalWorld,sunDir));
         vec3 mesh=vec3(.751,.763,.747)*incident+env*.155+night*vec3(.044,.053,.062);
         outgoingLight=mesh;
         diffuseColor.a=clamp(coverage*(1.+.961*edge),.013,.982);
       }
       #include <opaque_fragment>
    `
      )
  }
  return material
}
