// Short-range contact light. The static transport atlas resolves the open
// sky and neighbouring buildings. Screen space only supplies the last few
// centimetres around trim, planting, stair nosings and moving objects.
export const cameraDepth = `
uniform sampler2D zMap;
uniform vec2 stepUV;
uniform vec4 lens, crop;
float depthAt(vec2 uv){
  return lens.x/(1.-texture2D(zMap,uv).x*lens.y);
}
vec3 viewAt(vec2 p,float z){
  return vec3((crop.xy+p*crop.zw-.5)*lens.zw*z,-z);
}
`

// Encode logarithmic eye distance in two bytes. The bilateral pass needs
// sub-percent tolerances on both ordinary RGBA8 and HDR frame buffers.
export const contactIntegral = cameraDepth + `
vec4 packVisibility(float visibility,float z){
  float q=clamp(floor(log2(z)*4096.+20480.5),.0,65535.);
  return vec4(visibility,floor(q/256.)/255.,mod(q,256.)/255.,1.);
}
// Choose the half of the derivative on the same face. A cross product
// spanning a silhouette would point away from a thin frame or baluster.
vec3 tangentAt(vec2 uv,vec3 here,vec2 d){
  vec3 lo=here-viewAt(uv-d,depthAt(uv-d));
  vec3 hi=viewAt(uv+d,depthAt(uv+d))-here;
  return abs(lo.z)<abs(hi.z)?lo:hi;
}
float horizon(vec2 uv,vec3 here,vec3 n,vec2 direction,float phase,float radiusPx,float invRange){
  float peak=.0;
  for(int i=0;i<4;i++){
    float k=(float(i)+phase)*.25;
    vec2 tap=uv+floor(direction*(1.65+(radiusPx-1.65)*k*k)+.5)*stepUV;
    if(any(lessThan(tap,vec2(.0)))||any(greaterThan(tap,vec2(1.))))break;
    vec3 d=viewAt(tap,depthAt(tap))-here;
    float r2=dot(d,d)+.0000001;
    float height=(dot(n,d)-.0018)*inversesqrt(r2);
    float w=max(.0,1.-r2*invRange);
    // The angle already accounted for by a close blocker contributes
    // only once, regardless of how many samples land on the same wall.
    peak=max(peak,(height-.069)*w);
  }
  return peak;
}
void main(){
  vec2 pixel=2.*floor(gl_FragCoord.xy)+.5;
  vec2 uv=pixel*stepUV;
  float z=depthAt(uv);
  float radius=min(6.5,.69+z*.031);
  float radiusPx=min(98.,radius/(z*lens.w*stepUV.y*crop.w));
  if(z>480.||z<.08||radiusPx<2.){
    gl_FragColor=packVisibility(1.,z);
    return;
  }
  vec3 p=viewAt(uv,z);
  vec3 dx=tangentAt(uv,p,vec2(stepUV.x,.0));
  vec3 dy=tangentAt(uv,p,vec2(.0,stepUV.y));
  vec3 n=normalize(cross(dx,dy));
  vec2 screen=pixel+crop.xy/(stepUV*crop.zw);
  float random=fract(52.982*fract(dot(screen,vec2(.06711056,.00583715))));
  float spin=.78539816*random;
  vec2 axis=vec2(cos(spin),sin(spin));
  float darkness=.0;
  float invRange=1./(radius*radius);
  for(int j=0;j<4;j++){
    float phase=.21+.78*fract(random+float(j)*.618034);
    darkness+=horizon(uv,p,n,axis,phase,radiusPx,invRange);
    darkness+=horizon(uv,p,n,-axis,1.2-phase,radiusPx,invRange);
    axis=.70710678*vec2(axis.x-axis.y,axis.x+axis.y);
  }
  float fade=1.-smoothstep(230.,480.,z);
  gl_FragColor=packVisibility(max(.35,1.-darkness*.114*fade),z);
}
`

export const contactComposite = `
uniform sampler2D contactMap;
uniform float doAO;
float occlusion(float z){
  if(doAO<.5||z>480.||z<.08)return 1.;
  // Sample centres are at the first full-resolution pixel in each pair,
  // even on odd-sized frames. Use a depth-guided 3x3 reconstruction.
  vec2 p=(uv0/stepUV-.5)*.5;
  ivec2 center=ivec2(floor(p+.5));
  ivec2 last=textureSize(contactMap,0)-1;
  float total=.0,dark=.0;
  float scale=1./(.012+z*(.0031+3.2*lens.w*stepUV.y*crop.w));
  for(int i=0;i<9;i++){
    ivec2 cell=center+ivec2(i%3,i/3)-1;
    vec3 c=texelFetch(contactMap,clamp(cell,ivec2(0),last),0).rgb;
    float depth=exp2(dot(c.gb,vec2(65280.,255.))/4096.-5.);
    vec2 d=p-vec2(cell);
    float dz=(depth-z)*scale;
    float a=max(.0,1.-.312*dot(d,d));
    float w=a*a/(1.+dz*dz*(1.+dz*dz));
    total+=w;
    dark+=w*(1.-c.r);
  }
  // Small geometry may not occupy any texel in the reduced image.
  return 1.-dark/max(.089,total);
}
`
