import * as T from 'three'
import type { Sky } from './sky'
import { cameraDepth, contactComposite, contactIntegral } from './screenOcclusion'
import { meterPass, meterResponse } from './metering'
import { aerialComposite, aerialIntegral } from './aerialLight'

const vertexShader = `
varying vec2 uv0;
void main(){
  uv0=position.xy*.5+.5;
  gl_Position=vec4(position.xy,0.,1.);
}`

const blur = `
varying vec2 uv0;
uniform sampler2D source;
uniform vec2 stepUV;
uniform float threshold;
vec3 bright(vec2 p){
  vec3 a=texture2D(source,p).rgb;
  float l=max(a.r,max(a.g,a.b));
  float scale=threshold>0.?smoothstep(threshold*.52,threshold*1.4,l):1.;
  return clamp(a*scale,0.,5.);
}
void main(){
  vec2 d=stepUV;
  vec3 color=bright(uv0)*.20;
  color+=(bright(uv0+d)+bright(uv0-d)+bright(uv0+vec2(d.x,-d.y))+bright(uv0+vec2(-d.x,d.y)))*.11;
  color+=(bright(uv0+vec2(d.x,0.))+bright(uv0-vec2(d.x,0.))+bright(uv0+vec2(0.,d.y))+bright(uv0-vec2(0.,d.y)))*.09;
  gl_FragColor=vec4(color,1.);
}`

// Reconstruct positions in metres. A large depth jump is never taken for a
// nearby occluder. This matters at the tips of trees against the bright sky.
const composite = `
varying vec2 uv0;
uniform sampler2D source,bloom,wideBloom;
${cameraDepth}
${contactComposite}
uniform float night;
uniform float daylight;
uniform float indoors;
uniform float soft;
${aerialComposite}
vec3 emulsion(vec3 x){
  // Unit exposure is approximately diffuse white. The rational knee
  // holds detail above white, including glints off metal and glazing.
  return x*(7.24*x+.454)/(x*(7.08*x+2.184)+1.);
}
${meterResponse}
vec3 film(vec3 c){
  c=max(vec3(.0),c);
  const vec3 y=vec3(.2126,.7152,.0722);
  float l=dot(c,y);
  float sun=daylight*(1.-.42*cloud)*(1.-indoors);
  float shade=1.-smoothstep(.032,.258,l);
  // Preserve hue through midtones, allow bright exposures to approach
  // white together, and keep a little colour in open shade.
  vec3 stock=emulsion(c);
  vec3 ratio=c*emulsion(vec3(l)).x/max(l,.00001);
  stock=mix(stock,ratio,.396*(1.-smoothstep(.422,1.83,l)));
  stock=mix(stock,c/(1.+.54*c),night*.34*(1.-smoothstep(.072,.33,l)));
  stock*=1.+sun*mix(vec3(.017,.007,-.019),vec3(-.057,.016,.064),shade);
  stock=1.-pow(max(vec3(.0),1.-stock),vec3(1.+.101*sun));
  stock+=vec3(.00037,.00055,.00078)*(1.-smoothstep(.0,.144,l));
  return clamp(stock,.0,1.);
}
// High resolution displays can exceed the memory budget of multisample
// targets. For these frames blend only along strong, high-contrast edges.
float lightness(vec3 c){return dot(sqrt(max(c,0.)),vec3(.28,.59,.13));}
vec3 sourceColor(){
  vec3 rgb=texture2D(source,uv0).rgb;
  if(soft<.5)return rgb;
  vec2 d=stepUV;
  float nw=lightness(texture2D(source,uv0+vec2(-d.x,d.y)).rgb);
  float ne=lightness(texture2D(source,uv0+d).rgb);
  float sw=lightness(texture2D(source,uv0-d).rgb);
  float se=lightness(texture2D(source,uv0+vec2(d.x,-d.y)).rgb);
  float m=lightness(rgb);
  float lo=min(m,min(min(nw,ne),min(sw,se)));
  float hi=max(m,max(max(nw,ne),max(sw,se)));
  if(hi-lo<max(.045,hi*.13))return rgb;
  vec2 dir=vec2(sw+se-nw-ne,nw+sw-ne-se);
  dir=clamp(dir/(min(abs(dir.x),abs(dir.y))+.025+.023*(nw+ne+sw+se)),vec2(-6.),vec2(6.))*d;
  vec3 a=(texture2D(source,uv0+dir*.1667).rgb+texture2D(source,uv0-dir*.1667).rgb)*.5;
  vec3 b=.5*a+.25*(texture2D(source,uv0+dir*.5).rgb+texture2D(source,uv0-dir*.5).rgb);
  float k=lightness(b);
  return mix(rgb,(k<lo||k>hi)?a:b,.80);
}
void main(){
  vec3 c=sourceColor();
  float z=depthAt(uv0);
  float ao=occlusion(z);
  // Contact primarily attenuates the diffuse sky contribution. Preserve
  // the colour of direct sun and the glint on glass and handrails.
  float key=dot(c,vec3(.2126,.7152,.0722));
  c*=mix(ao,1.,.045+.512*smoothstep(.24,1.19,key));
  c=throughAir(c,z);
  vec3 halo=texture2D(bloom,uv0).rgb*.078+texture2D(wideBloom,uv0).rgb*.152;
  float room=indoors;
  c+=halo*mix(.39,.96,night)*(1.-room*.62);
  float l=dot(c,vec3(.2126,.7152,.0722));
  float near=1.-smoothstep(160.,1700.,z);
  vec3 reflected=vec3(.00061,.00109,.00188)*near*(1.-smoothstep(.04,.27,l));
  c+=reflected*(.46+.54*daylight);
  c*=mix(1.064+night*.68,1.066,room);
  vec3 color=film(c*outdoorExposure(l,z));
  color=mix(vec3(dot(color,vec3(.2126,.7152,.0722))),color,mix(.966,.995,room));
  vec2 edge=crop.xy+uv0*crop.zw-.5;
  color*=1.-.29*pow(dot(edge,edge),1.41);
  gl_FragColor=vec4(color,1.);
  #include <colorspace_fragment>
}`

// A single scene draw supplies both linear colour and depth. We keep the
// textures between frames and use the direct renderer on constrained devices.
export class Optics {
  private image?: T.WebGLRenderTarget
  private small?: T.WebGLRenderTarget
  private wide?: T.WebGLRenderTarget
  private contacts?: T.WebGLRenderTarget
  private meter: T.ShaderMaterial
  private luminance: T.WebGLRenderTarget
  private measured=false
  private visibility: T.ShaderMaterial
  private atmosphere?: T.WebGLRenderTarget
  private aerialLight: T.ShaderMaterial
  private triangle: T.Mesh<T.BufferGeometry, T.ShaderMaterial>
  private camera = new T.Camera()
  private down: T.ShaderMaterial
  private finish: T.ShaderMaterial
  private size = new T.Vector2()
  private type: T.TextureDataType
  private msaa = 0
  constructor(
    private renderer: T.WebGLRenderer,
    private sky: Sky,
    private software: boolean
  ) {
    this.type =
      renderer.extensions.has('EXT_color_buffer_float') && renderer.extensions.has('OES_texture_float_linear')
        ? T.HalfFloatType
        : T.UnsignedByteType
    const gl = renderer.getContext() as WebGL2RenderingContext
    const msaa = gl.getInternalformatParameter(
      gl.RENDERBUFFER,
      this.type === T.HalfFloatType ? gl.RGBA16F : gl.RGBA8,
      gl.SAMPLES
    ) as Int32Array
    if (msaa?.length && msaa[0] >= 4) this.msaa = 4
    const geometry = new T.BufferGeometry()
    geometry.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3))
    const base = { depthWrite: false, depthTest: false, toneMapped: false, vertexShader }
    this.meter = new T.ShaderMaterial({
      ...base,
      fragmentShader: meterPass,
      uniforms: { source: { value: null } },
    })
    this.luminance = new T.WebGLRenderTarget(128, 128, {
      type:this.type,
      depthBuffer:false,
      minFilter:T.LinearMipmapLinearFilter,
      generateMipmaps:true,
    })
    this.down = new T.ShaderMaterial({
      ...base,
      fragmentShader: blur,
      uniforms: {
        source: { value: null },
        stepUV: { value: new T.Vector2() },
        threshold: { value: 0.93 },
      },
    })
    const shared = {
      zMap: { value: null },
      stepUV: { value: new T.Vector2() },
      lens: { value: new T.Vector4() },
      crop: { value: new T.Vector4(0, 0, 1, 1) },
      eyeToWorld: { value: new T.Matrix4() },
      cloud: sky.uniforms.cloud,
    }
    this.visibility = new T.ShaderMaterial({
      ...base,
      fragmentShader: contactIntegral,
      uniforms: { ...shared },
    })
    this.aerialLight = new T.ShaderMaterial({
      ...base,
      fragmentShader: aerialIntegral,
      uniforms: {
        ...shared,
        sunMap: { value: null },
        worldToSun: { value: sky.light.shadow.matrix },
      },
    })
    this.finish = new T.ShaderMaterial({
      ...base,
      fragmentShader: composite,
      uniforms: {
        source: { value: null },
        reading: { value: this.luminance.texture },
        metered: { value: 0 },
        bloom: { value: null },
        wideBloom: { value: null },
        ...shared,
        atmosphere: { value: null },
        aerial: { value: 0 },
        sunDir: sky.uniforms.sunDir,
        directLightColor: sky.uniforms.directLightColor,
        fogTint: sky.uniforms.fogTint,
        contactMap: { value: null },
        doAO: { value: 1 },
        indoors: { value: 0 },
        night: sky.uniforms.night,
        daylight: sky.uniforms.daylight,
        soft: { value: 0 },
      },
    })
    this.triangle = new T.Mesh(geometry, this.down)
    this.triangle.frustumCulled = false
  }
  private prepare(compact: boolean, singleSample=false) {
    const { renderer: r } = this
    r.getDrawingBufferSize(this.size)
    let { x: w, y: h } = this.size
    const samples = singleSample || w * h > 3260000 || (this.software && compact) ? 0 : this.msaa
    if (this.image && this.image.samples !== samples) {
      this.image.dispose()
      this.image = undefined
    }
    if (!this.image) {
      const options = { type: this.type, depthBuffer: false }
      this.image = new T.WebGLRenderTarget(w, h, {
        ...options,
        depthBuffer: true,
        samples,
        depthTexture: new T.DepthTexture(w, h, T.UnsignedIntType),
      })
      this.small ??= new T.WebGLRenderTarget(1, 1, options)
      this.wide ??= new T.WebGLRenderTarget(1, 1, options)
      this.contacts ??= new T.WebGLRenderTarget(1, 1, {
        depthBuffer: false,
        type: T.UnsignedByteType,
        minFilter: T.NearestFilter,
        magFilter: T.NearestFilter,
      })
      this.atmosphere ??= new T.WebGLRenderTarget(1, 1, {
        ...options,
        minFilter: T.NearestFilter,
        magFilter: T.NearestFilter,
      })
    }
    const frame = this.image
    frame.setSize(w, h)
    this.small!.setSize(Math.ceil(w / 4), Math.ceil(h / 4))
    this.wide!.setSize(Math.ceil(w / 14), Math.ceil(h / 14))
    return frame
  }
  draw(scene: T.Scene, camera: T.PerspectiveCamera, indoors: boolean, ao: boolean, compact = false, economy=false) {
    const frame = this.prepare(compact,economy),
      small = this.small!,
      wide = this.wide!,
      r = this.renderer
    const { x: w, y: h } = this.size
    const save = r.info.autoReset
    if (save) r.info.reset()
    r.info.autoReset = false
    r.setRenderTarget(frame)
    r.render(scene, camera)
    // A cropped render reuses the last full-frame reading. A local
    // measurement in each crop would introduce seams on continuous walls.
    if(!indoors && !camera.view?.enabled){
      this.meter.uniforms.source.value=frame.texture
      this.triangle.material=this.meter
      r.setRenderTarget(this.luminance)
      r.render(this.triangle,this.camera)
      this.measured=true
    }
    const down = this.down.uniforms
    this.triangle.material = this.down
    down.source.value = frame.texture
    down.stepUV.value.set(1.5 / w, 1.5 / h)
    down.threshold.value = indoors ? 0.94 : 0.88
    r.setRenderTarget(small)
    r.render(this.triangle, this.camera)
    down.source.value = small.texture
    down.stepUV.value.set(5.5 / w, 5.5 / h)
    down.threshold.value = 0
    r.setRenderTarget(wide)
    r.render(this.triangle, this.camera)
    r.setRenderTarget(null)
    const u = this.finish.uniforms
    const f = 2 * Math.tan((camera.fov * Math.PI) / 360)
    u.source.value = frame.texture
    u.zMap.value = frame.depthTexture
    u.lens.value.set(camera.near, 1 - camera.near / camera.far, f * camera.aspect, f)
    const view = camera.view
    if (view?.enabled)
      u.crop.value.set(
        view.offsetX / view.fullWidth,
        1 - (view.offsetY + view.height) / view.fullHeight,
        view.width / view.fullWidth,
        view.height / view.fullHeight
      )
    else u.crop.value.set(0, 0, 1, 1)
    const sun = this.sky.light.shadow
    const depth = sun.map?.depthTexture
    const air = !indoors && (!economy||ao) && depth && r.shadowMap.enabled && this.sky.uniforms.daylight.value > .015
    u.aerial.value = air ? 1 : 0
    if (air) {
      const target = this.atmosphere!
      const divide = compact || w * h > 2680000 ? 4 : 3
      target.setSize(Math.ceil(w / divide), Math.ceil(h / divide))
      u.eyeToWorld.value.copy(camera.matrixWorld)
      this.aerialLight.uniforms.sunMap.value = depth
      this.triangle.material = this.aerialLight
      r.setRenderTarget(target)
      r.render(this.triangle, this.camera)
      r.setRenderTarget(null)
      u.atmosphere.value = target.texture
    }
    u.soft.value = frame.samples === 0 ? 1 : 0
    u.stepUV.value.set(1 / w, 1 / h)
    if (ao) {
      const target = this.contacts!
      target.setSize(Math.ceil(w / 2), Math.ceil(h / 2))
      this.triangle.material = this.visibility
      r.setRenderTarget(target)
      r.render(this.triangle, this.camera)
      r.setRenderTarget(null)
      u.contactMap.value = target.texture
    }
    u.bloom.value = small.texture
    u.wideBloom.value = wide.texture
    u.metered.value = +(this.measured && !indoors)
    u.indoors.value = +indoors
    u.doAO.value = +ao
    this.triangle.material = this.finish
    r.render(this.triangle, this.camera)
    r.info.autoReset = save
  }
}
