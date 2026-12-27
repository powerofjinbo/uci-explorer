// Project the whole frame onto a small log-luminance field. Mip reduction
// gives one exposure for the scene, including areas outside an open arcade.
// Keep the measurement in linear light before bloom or the film response.
export const meterPass=`
varying vec2 uv0;
uniform sampler2D source;
vec2 valueAt(vec2 uv){
  vec3 rgb=texture2D(source,uv).rgb;
  float light=dot(rgb,vec3(.2126,.7152,.0722));
  float ev=clamp((log2(max(light,.0078125))+7.)/7.,0.,1.);
  return vec2(ev,smoothstep(.385,.98,light));
}
void main(){
  vec2 d=vec2(.25,-.25)/128.;
  vec2 samplePair=.25*(valueAt(uv0+d.xx)+valueAt(uv0+d.xy)+valueAt(uv0+d.yx)+valueAt(uv0+d.yy));
  vec2 p=uv0-vec2(.5,.472);
  float weight=1./(1.+6.35*dot(p,p));
  gl_FragColor=vec4(weight*samplePair,weight,1.);
}
`

// A single, softly centre-weighted exposure value. The brightness cap
// prevents a dark alcove or a reflection of the sun from driving the rest
// of the scene far from the daylight reference. A centre without sky gets
// a little more latitude, with a gradual roll-off above diffuse white.
export const meterResponse=`
uniform sampler2D reading;
uniform float metered;
float outdoorExposure(float l,float z){
  float day=daylight*(1.-.68*night)*(1.-indoors)*(1.-.29*cloud);
  vec3 samples=textureLod(reading,vec2(.5),7.).rgb;
  vec2 stats=samples.rg/max(.01,samples.b);
  float meanEV=7.*stats.x-7.;
  float shift=clamp((log2(.127)-meanEV)*.438,-.237,.982);
  float safeguard=1.-.546*smoothstep(.055,.457,stats.y);
  float gain=exp2(metered*shift*mix(1.,safeguard,step(.0,shift)));
  float toe=smoothstep(.018,.137,l);
  float shoulder=smoothstep(.141,.72,l);
  float scene=.837+.544*toe+.217*shoulder;
  // Keep true blacks out of the gain used on textured shadows.
  float lower=.54+.46*smoothstep(.001,.025,l);
  float upper=1.-.843*smoothstep(.19,1.54,l)*step(.0,shift);
  scene*=mix(1.,gain,lower*upper);
  // A shaded arcade may include a patch of full sun. Increase shadow
  // exposure according to the whole frame, then ease back before the
  // specular highlights. The response remains monotone through the knee.
  float shadeField=1.-smoothstep(-5.408,-3.232,meanEV);
  float detail=smoothstep(.00029,.0047,l)/(1.+pow(max(l,.000001)/.069,1.339));
  float bright=smoothstep(.218,.861,l);
  scene*=exp2(metered*shadeField*(1.811*detail-.252*bright));
  return mix(1.,mix(scene,1.076,smoothstep(780.,3300.,z)),day);
}
`

