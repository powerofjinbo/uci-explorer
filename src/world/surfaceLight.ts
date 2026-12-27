// The diffuse pass and the solar reflection must agree on the same
// blocker. This lobe receives linear irradiance, already divided by pi.
// The pi in the GGX distribution therefore cancels out.
export const surfaceLight=`
vec3 reflectedBeam(vec3 N,vec3 V,vec3 L,vec3 irradiance,float shade,float variance,
                   vec3 f0,float roughness){
  float nl=dot(N,L),nv=dot(N,V);
  if(nl<.001||nv<.001||shade<.001)return vec3(0.);
  vec3 H=normalize(L+V);
  float nh=clamp(dot(N,H),0.,1.);
  float vh=clamp(dot(V,H),0.,1.);
  float alpha=roughness*roughness;
  float a2=clamp(alpha*alpha+variance,.0006,1.);
  float denominator=nh*nh*(a2-1.)+1.;
  float distribution=a2/(denominator*denominator);
  float inV=nl*sqrt(nv*nv*(1.-a2)+a2);
  float inL=nv*sqrt(nl*nl*(1.-a2)+a2);
  float smith=.5/max(inV+inL,.00001);
  vec3 fresnel=mix(f0,vec3(1.),pow(1.-vh,5.));
  vec3 energy=distribution*smith*fresnel*nl;
  // Retain headroom above display white without isolated subpixel flashes.
  return irradiance*shade*(energy/(1.+energy*.152));
}

void sampleFinish(float mode,vec3 pigment,float glass,float grain,float wet,
                  out vec3 f0,out float roughness){
  f0=vec3(.031);
  roughness=.724;
  if(mode==26.||mode==32.){
    // Satin anodised columns and rolled sheet are distinct from the
    // uncoated concrete at their bases.
    roughness=mode==26.?.375:.494;
    f0=vec3(.077)+pigment*.137;
  }else if(mode==65.){
    f0=vec3(.617,.439,.287);
    roughness=.231;
  }else if(mode==14.){
    roughness=.414;
    f0=vec3(.331,.21,.071);
  }else if(mode==37.||mode==18.||mode==42.||mode==61.){
    f0=vec3(.054);
    roughness=.322;
  }else if(mode==43.){
    f0=vec3(.036,.034,.031);
    roughness=.213;
  }else if(mode==39.||mode==19.){
    f0=vec3(.048,.043,.041);
    roughness=.491;
  }else if(mode==17.||mode==4.){
    roughness=mode==4.?.258:.302;
    f0=vec3(.046);
  }else if(mode==34.||mode==36.||mode==29.){
    roughness=.562;
  }else if(mode==63.){
    roughness=mix(.891,.341,wet);
    f0=vec3(.027);
  }else if(mode==12.){
    roughness=.603;
  }else if(mode==8.||mode==15.){
    f0=vec3(.014);
    roughness=.936;
  }
  if(mode==11.||mode==13.||mode==16.||mode==36.){
    roughness=mix(roughness,.256,wet*.867);
  }
  roughness=mix(clamp(roughness+.116*grain,.15,.996),.213,glass);
  f0=mix(f0,vec3(.045),glass);
}
`
