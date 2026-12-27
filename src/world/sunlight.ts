import { sunFilter } from './penumbra'
import * as T from 'three'
import { clamp } from './campus'

// Use the existing directional shadow samplers. The second light writes
// only depth. Surfaces still receive the energy of a single sun.
const direct=T.ShaderChunk.lights_fragment_begin
const start=direct.indexOf('#if ( NUM_DIR_LIGHTS > 0 )')
const end=direct.indexOf('#if ( NUM_RECT_AREA_LIGHTS',start)
const shadowExtent={value:new T.Vector2(328,53)}
const lightRadius={value:.00465}
const sample=(i:number)=>`solarShadow(directionalShadowMap[${i}],directionalLightShadows[${i}].shadowMapSize,
          directionalLightShadows[${i}].shadowBias,vDirectionalShadowCoord[${i}],shadowExtent[${i}])`
const edge=(i:number)=>`max(abs(vDirectionalShadowCoord[${i}].x-.5),abs(vDirectionalShadowCoord[${i}].y-.5))`
const cascades=direct.slice(0,start)+`
#if defined(RE_Direct) && defined(USE_SHADOWMAP) && defined(SHADOWMAP_TYPE_BASIC) && NUM_DIR_LIGHT_SHADOWS == 2 && NUM_DIR_LIGHTS == 2
  getDirectionalLightInfo(directionalLights[0],directLight);
  bool relight=receiveShadow&&directLight.visible;
  #ifndef CAMPUS_FOLIAGE
    relight=relight&&dot(geometryNormal,directLight.direction)>.0001;
  #endif
  if(relight){
     float innerWeight=1.-smoothstep(.396,.487,${edge(1)});
     float shadowLight=1.;
     if(innerWeight<1.){
       float k=1.-smoothstep(.402,.494,${edge(0)});
       if(k>0.)shadowLight=mix(1.,${sample(0)},k);
     }
     if(innerWeight>0.)shadowLight=mix(shadowLight,${sample(1)},innerWeight);
     directLight.color*=shadowLight;
     #ifdef CAMPUS_SURFACE
       beamVisibility=shadowLight;
     #endif
  }
  #ifdef CAMPUS_FOLIAGE
    // Transmission through the leaf comes from the same side of the
    // shadow map even when the viewer is on the abaxial side.
    leafIrradiance=directLight.color*RECIPROCAL_PI;
  #endif
  RE_Direct(directLight,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);
#else
`+direct.slice(start,end)+'\n#endif\n'+direct.slice(end)
const wired=new WeakSet<T.Material>()
export function connectSunlight(scene:T.Scene){
  if(start<0||end<start)throw Error('Incompatible directional lighting chunk')
  const wire=(m:T.Material)=>{
    if(wired.has(m)||!(m instanceof T.MeshLambertMaterial||m instanceof T.MeshStandardMaterial))return
    wired.add(m)
    const modify=m.onBeforeCompile.bind(m)
    const key=m.customProgramCacheKey()
    m.customProgramCacheKey=()=>key+'-campus-penumbra'
    m.onBeforeCompile=(shader,r)=>{
      modify(shader,r)
      Object.assign(shader.uniforms,{shadowExtent,lightRadius})
      shader.fragmentShader=shader.fragmentShader
        .replace('#include <shadowmap_pars_fragment>','#include <shadowmap_pars_fragment>\n'+sunFilter)
        .replace('#include <lights_fragment_begin>',cascades)
    }
  }
  scene.traverse(part=>{
    if(part instanceof T.Mesh){
      if(Array.isArray(part.material))part.material.forEach(wire)
      else wire(part.material)
    }
  })
}

export function setSolarRadius(angularRadius:number,cloud:number){
  // A weak circumsolar aureole broadens the penumbra in marine haze.
  lightRadius.value=angularRadius*(1.12+cloud*1.37)
}
export function shadowSize(lamp:T.DirectionalLight,size:number){
  const s=lamp.shadow
  if(s.mapSize.width===size)return false
  s.mapSize.set(size,size)
  s.map?.dispose()
  s.map=null
  s.needsUpdate=true
  return true
}

// Quantise only the light-space coordinates parallel to the image plane.
// A small recentering therefore translates the shadow by whole texels.
export function aimSun(lamp:T.DirectionalLight,focus:T.Vector3,dir:T.Vector3,span:number,close:boolean) {
  const s=lamp.shadow
  shadowExtent.value.setComponent(close?1:0,span)
  const step=span/s.mapSize.width
  const forward=dir.clone().normalize()
  const u=new T.Vector3(forward.z,0,-forward.x)
  if(u.lengthSq()<1e-7)u.set(1,0,0)
  u.normalize()
  const v=new T.Vector3().crossVectors(forward,u)
  const target=lamp.target.position.copy(focus)
  for(const axis of [u,v]){
    const projected=axis.dot(focus)
    target.addScaledVector(axis,Math.round(projected/step)*step-projected)
  }
  const reach=span*.752+144
  lamp.position.copy(target).addScaledVector(forward,reach)
  s.normalBias=clamp(step*(close?.487:.439),.007,.189)
  s.bias=-clamp(step*(close?.193:.175),.003,.094)/(reach*2)
  s.radius=close?clamp(.0158/step+.792,1.03,2.23):clamp(.054/step+.808,.857,1.66)
  const half=.5*span
  Object.assign(s.camera,{left:-half,right:half,bottom:-half,top:half,near:1,far:reach*2})
  s.camera.updateProjectionMatrix()
  s.needsUpdate=true
}

