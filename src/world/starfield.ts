import * as T from 'three'
import stars from '../content/stars.json'
import type { Ephemeris } from './ephemeris'

// Catalogue vectors in the mean J2000 frame. The observer rotation is
// independent of heading, so turning a full circle preserves the sky.
export function starField(orbit:Ephemeris){
  const geometry=new T.BufferGeometry()
  const dir:number[]=[],spectrum:number[]=[]
  const rad=Math.PI/180
  for(const [ra,dec,mag,bv] of stars){
    const d=dec*rad
    dir.push(Math.cos(ra*rad)*Math.cos(d),Math.sin(ra*rad)*Math.cos(d),Math.sin(d))
    spectrum.push(mag,bv)
  }
  geometry.setAttribute('position',new T.Float32BufferAttribute(dir,3))
  geometry.setAttribute('spectrum',new T.Float32BufferAttribute(spectrum,2))
  const material=new T.ShaderMaterial({
    uniforms:{
      orientation:{value:orbit.earthToWorld},
      moon:{value:orbit.moon},
      darkness:{value:0},
      pixelScale:{value:1}
    },
    depthWrite:false,
    transparent:true,
    blending:T.AdditiveBlending,
    vertexShader:`
       uniform mat3 orientation;
       uniform vec3 moon;
       uniform float darkness,pixelScale;
       attribute vec2 spectrum;
       varying vec3 tint;
       void main(){
         vec3 d=orientation*position;
         float m=spectrum.x;
         float bv=spectrum.y;
         float intensity=clamp(exp(-.686*(m-.63)),.011,2.37);
         vec3 warm=mix(vec3(.584,.742,1.),vec3(.97,.988,.979),smoothstep(-.27,.47,bv));
         vec3 c=mix(warm,vec3(1.,.556,.289),smoothstep(.47,1.72,bv));
         float extinction=smoothstep(.033,.427,d.y)*(1.-smoothstep(.99997,.999988,dot(moon,d)));
         tint=darkness*intensity*extinction*c;
         vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*d,1.);
         gl_Position=p.xyww;
         gl_PointSize=pixelScale*(3.231+.917*sqrt(intensity));
       }
    `,
    fragmentShader:`
       varying vec3 tint;
       void main(){
         vec2 q=gl_PointCoord*2.-1.;
         float r2=dot(q,q);
         gl_FragColor=vec4(tint*(exp(-r2*7.82)+.026*exp(-r2*2.82)),1.);
         #include <colorspace_fragment>
       }
    `
  })
  const points=new T.Points(geometry,material)
  points.name='Bright stars over Irvine'
  points.frustumCulled=false
  points.renderOrder=12
  const viewport=new T.Vector4()
  points.onBeforeRender=(renderer,_scene,camera)=>{
    renderer.getCurrentViewport(viewport)
    const crop=camera instanceof T.PerspectiveCamera?camera.view:null
    const height=viewport.w*(crop?.enabled?crop.fullHeight/crop.height:1)
    material.uniforms.pixelScale.value=T.MathUtils.clamp(height/1030,.71,3.54)
  }
  return points
}
