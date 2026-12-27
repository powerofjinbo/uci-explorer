// Integrate the sunlit part of each sight line in the same district
// projection as the shadow receiver. This includes the actual gaps in the
// tree canopies and the underside of a colonnade, even outside the frame.
//
// The two optical depths are independent of the sun angle. Preserve them
// until after the edge-aware upsample so the small-angle scattering lobe
// is evaluated at the full resolution of the image.
export const aerialIntegral = `
varying vec2 uv0;
uniform sampler2D zMap;
uniform highp sampler2D sunMap;
uniform mat4 eyeToWorld,worldToSun;
uniform vec4 lens,crop;
uniform float cloud;
void main(){
  vec2 xy=crop.xy+uv0*crop.zw;
  vec3 view=vec3((xy-.5)*lens.zw,-1.);
  vec3 ray=mat3(eyeToWorld)*normalize(view);
  float z=lens.x/(1.-texture2D(zMap,uv0).r*lens.y);
  float distanceToPoint=min(248.,z*length(view));
  vec3 origin=eyeToWorld[3].xyz;
  vec3 p0=(worldToSun*vec4(origin,1.)).xyz;
  vec3 delta=mat3(worldToSun)*ray;
  vec2 pixels=vec2(textureSize(zMap,0))/crop.zw;
  float jitter=fract(52.982*fract(dot(xy*pixels,vec2(.06711056,.00583715))));
  float optical=0.,lightPath=0.;
  // Use more samples near the eye, where even a single tree can occupy
  // a large solid angle. Integrate using the actual length of each bin.
  for(int i=0;i<24;i++){
    float q=(float(i)+.5)/24.;
    float width=distanceToPoint*(.42+1.16*q)/24.;
    float t=distanceToPoint*q*(.42+.58*q)+width*(jitter-.5);
    vec3 p=p0+delta*t;
    float altitude=origin.y+t*ray.y;
    float air=.228+.772*exp(-max(.0,altitude-4.)*.029);
    float weight=width*air;
    float inBounds=1.-smoothstep(.421,.499,max(abs(p.x-.5),abs(p.y-.5)));
    float visible=step(p.z-.000032,textureLod(sunMap,p.xy,.0).r);
    // The unobserved section beyond the shadow map approaches the
    // average free path at the local altitude.
    visible=mix(.594+.406*smoothstep(4.,41.,altitude),visible,inBounds);
    lightPath+=weight*visible;
    optical+=weight;
    jitter=fract(jitter+.618034);
  }
  float tau=optical*mix(.00074,.00114,cloud);
  float opacity=1.-exp(-tau);
  gl_FragColor=vec4(opacity,opacity*lightPath/max(.001,optical),distanceToPoint/248.,1.);
}
`

export const aerialComposite = `
uniform sampler2D atmosphere;
uniform mat4 eyeToWorld;
uniform vec3 sunDir,directLightColor,fogTint;
uniform float aerial,cloud;
vec2 scatterAt(float distanceToPoint){
  vec2 dims=vec2(textureSize(atmosphere,0));
  vec2 pixel=uv0*dims-.5;
  vec2 first=floor(pixel),f=fract(pixel);
  float total=0.;
  vec2 integral=vec2(.0);
  // Cross-bilateral reconstruction. Keep the background from spilling
  // through the silhouette of a near frond, beam or mullion.
  for(int i=0;i<4;i++){
    vec2 offset=vec2(i%2,i/2);
    vec3 cell=texture2D(atmosphere,(first+offset+.5)/dims).rgb;
    vec2 lerp=1.-abs(f-offset);
    float difference=abs(cell.b*248.-distanceToPoint);
    float dz=difference/(.71+.083*distanceToPoint);
    float w=(lerp.x*lerp.y+.052)/(1.+dz*dz*dz);
    integral+=cell.rg*w;
    total+=w;
  }
  vec2 local=integral/max(total,.000001);
  // A subpixel grille may miss every low resolution sample.
  vec2 fallback=vec2(.000634,.000361)*distanceToPoint;
  return mix(fallback,local,smoothstep(.0002,.023,total));
}
vec3 throughAir(vec3 color,float z){
  if(aerial<.5)return color;
  vec3 view=vec3((crop.xy+uv0*crop.zw-.5)*lens.zw,-1.);
  vec3 ray=mat3(eyeToWorld)*normalize(view);
  float distanceToPoint=min(248.,z*length(view));
  vec2 integral=scatterAt(distanceToPoint);
  float mu=clamp(dot(ray,sunDir),-1.,1.);
  float g=.793-.103*cloud;
  float phase=(1.-g*g)*pow(1.+g*g-2.*g*mu,-1.5);
  vec3 scattering=directLightColor*(.242*phase+.067*(1.+mu*mu))*integral.g;
  float sky=1.-smoothstep(1320.,4800.,z);
  vec3 dome=fogTint*(.24+.37*daylight)*integral.r;
  // At infinity the photographed sky already contains aerial perspective.
  float weight=sky*(.11+.89*daylight)*(1.-.3*cloud);
  return color + (scattering+dome-color*integral.r)*weight;
}
`
