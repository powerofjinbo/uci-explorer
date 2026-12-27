import * as T from 'three'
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
  const material = new T.MeshBasicMaterial({ transparent: true, depthWrite: false })
  material.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, sky, skyMaps, mirrorUniforms, { siteMap: siteField })
    const vars = `
     varying vec3 worldPoint;
     varying vec3 face;
     varying vec2 coord;
     varying float coated;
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
       coated=step(34.5,finish);
   `
      )
    s.fragmentShader =
      vars +
      skyFunctions +
      fieldFunctions +
      mirrorFunctions +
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
       vec3 env=planarReflection(worldPoint,normalWorld,low,vec2(.0019,-.00047)*warp,.218);
       float mu=clamp(-dot(eye,normalWorld),.0,1.);
       float coating=coated*daylight;
       float f0=.154+.17*coating;
       float f=f0+(.936-f0)*pow(1.-mu,4.1);
       float glint=pow(max(.0,dot(ray,sunDir)),386.)*daylight*(1.-cloud);
       // The upper curtain wall reflects more sky than a clear entrance.
       // Increase the optical path at grazing angles while keeping the
       // transmission, silvering and absorption weights normalised.
       float film=.351+.696*coating+.038*night;
       float soak=(1.-exp(-film/(.37+.63*mu)))*(1.-f);
       float alpha=soak+f;
       vec3 tint=mix(vec3(.84,.91,.967),vec3(.512,.833,1.05),coating);
       vec3 pane=f*(env*tint+vec3(2.78,2.27,1.65)*glint)+soak*vec3(.012,.021,.026);
       outgoingLight=pane/max(.001,alpha);
       diffuseColor.a=alpha;
       #include <opaque_fragment>
    `
      )
  }
  return material
}
