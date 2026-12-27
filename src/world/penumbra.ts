// Depth is measured in metres along the light direction. On the ground,
// the sun disc subtends a radius of roughly 4.65 mm per metre between
// occluder and receiver. The outer map covers the rest of the district.
export const sunFilter = `
#if defined(USE_SHADOWMAP) && defined(SHADOWMAP_TYPE_BASIC) && NUM_DIR_LIGHT_SHADOWS >= 2
uniform vec3 shadowExtent;
uniform float lightRadius;
const mat2 stepDisc=mat2(-.737368878,.675490294,-.675490294,-.737368878);

float signedBlocker(sampler2D depths,ivec2 ij,vec2 offset,vec3 origin,vec2 slope){
  return origin.z+dot(slope,offset)-texelFetch(depths,ij,0).r;
}
float softTap(sampler2D depths,vec2 xy,vec3 origin,vec2 slope){
  // Four comparisons followed by interpolation keep millimetre contact
  // shadows continuous even with the coarser district projection.
  vec2 p=xy-.5;
  ivec2 ij=ivec2(floor(p));
  vec2 f=fract(p),s=floor(p)+.5-origin.xy;
  vec4 shadow=vec4(signedBlocker(depths,ij,s,origin,slope),
    signedBlocker(depths,ij+ivec2(1,0),s+vec2(1.,.0),origin,slope),
    signedBlocker(depths,ij+ivec2(0,1),s+vec2(.0,1.),origin,slope),
    signedBlocker(depths,ij+ivec2(1,1),s+1.,origin,slope));
  vec4 lit=step(shadow,vec4(.0));
  return mix(mix(lit.x,lit.y,f.x),mix(lit.z,lit.w,f.x),f.y);
}

float solarShadow(sampler2D depths,vec2 resolution,float bias,vec4 coord,float extent){
  vec3 q=coord.xyz/coord.w;
  vec3 origin=vec3(q.xy*resolution,q.z+bias);
  // Receiver-plane depth bias. Sample the projected tangent plane even
  // when a vertical wall or a sloping plaza cuts obliquely across a texel.
  vec3 dx=dFdx(origin),dy=dFdy(origin);
  float det=dx.x*dy.y-dy.x*dx.y;
  vec2 slope=(dx.z*vec2(dy.y,-dy.x)+dy.z*vec2(-dx.y,dx.x));
  slope=abs(det)<1.e-8?vec2(.0):slope/det;
  float range=extent*1.504+287.;
  float pixel=extent/resolution.x;
  slope*=min(1.,5.2*pixel/max(.0000005,length(slope)*range));
  if(q.z<=0.||q.z>=1.)return 1.;
  float contact=softTap(depths,origin.xy,origin,slope);
  // A pixel seen along the ground can span many depth texels in one
  // direction. Integrate along the long axis of that footprint. Keep the
  // taps in the receiver plane, including on steps and sloping pathways.
  vec2 major=dot(dx.xy,dx.xy)>dot(dy.xy,dy.xy)?dx.xy:dy.xy;
  // The economy projection uses a short receiver-plane filter in
  // place of the variable-radius blocker search. Three interpolated
  // comparisons cover a footprint elongated by a grazing view.
  if(resolution.x<1025.){
    float reach=max(1.,length(major));
    vec2 tap=major*min(.312,2.37/reach);
    if(reach<1.8)tap+=vec2(.409,.381);
    return .4*contact+.3*(softTap(depths,origin.xy+tap,origin,slope)+
                          softTap(depths,origin.xy-tap,origin,slope));
  }
  float width=length(major);
  vec2 segment=vec2(0.);
  float coverage=contact,weight=0.;
  #ifndef CAMPUS_FOLIAGE
  if(width>1.19){
    vec2 screen=normalize(vec2(dot(dx.xy,major),dot(dy.xy,major)));
    major=dx.xy*screen.x+dy.xy*screen.y;
    width=length(major);
    segment=major*min(1.,18./width);
    weight=smoothstep(1.19,2.47,width);
    vec2 inc=segment*.1111111;
    if(width>6.91){
      for(int i=1;i<5;i++){
        vec2 d=inc*float(i);
        coverage+=softTap(depths,origin.xy+d,origin,slope)+softTap(depths,origin.xy-d,origin,slope);
      }
      coverage*=.1111111;
    }else{
      for(int i=1;i<3;i++){
        vec2 d=segment*(.2*float(i));
        coverage+=softTap(depths,origin.xy+d,origin,slope)+softTap(depths,origin.xy-d,origin,slope);
      }
      coverage*=.2;
    }
  }
  #endif
  float reach=clamp(lightRadius*26./pixel,1.31,10.3);
  float blocked=0.,sum=0.,distanceWeight=0.;
  float rotation=6.2831853*fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  // On the tight projection the disc often covers a hundred texels of
  // foliage. Limit the random turn to part of one angular interval so
  // neighbouring receivers see the same silhouette, including in motion.
  bool macro=extent<15.;
  if(macro)rotation=.419+.036*rotation;
  vec2 axis=vec2(cos(rotation),sin(rotation));
  vec2 ray=axis;
  int searches=macro?15:9;
  for(int i=0;i<searches;i++){
    float r=reach*(float(i)+.139)/(float(searches)-.463);
    vec2 t=floor(origin.xy+ray*r);
    float separation=range*signedBlocker(depths,ivec2(t),t+.5-origin.xy,origin,slope);
    float hit=step(.0001,separation);
    // A surface which only grazes the wide search circle cannot blur
    // the contact shadow of an object much nearer the ground.
    float w=hit*(1.-smoothstep(.48,1.422,r/(.86+lightRadius*max(.0,separation)/pixel)));
    blocked+=hit;
    sum+=clamp(separation,.0,57.)*w;
    distanceWeight+=w;
    ray=stepDisc*ray;
  }
  if(blocked<.5&&contact>.999&&coverage>.999)return 1.;
  float radius=clamp(lightRadius*sum/(pixel*max(.0001,distanceWeight)),.0,11.6);
  if(blocked>float(searches)-.5&&contact<.001&&coverage<.001&&radius<reach*.87)return .0;
  // Reconstruct the narrow edge with a compact tent. A single bilinear
  // comparison follows the shadow texel grid at grazing angles, most
  // visibly where a long rail meets pale concrete. Use the same projected
  // receiver plane for all four corners so sloped treads do not self-shadow.
  if(radius<1.28){
    vec2 offset=vec2(.52,.52);
    float local=softTap(depths,origin.xy+offset,origin,slope)
               +softTap(depths,origin.xy-offset,origin,slope);
    offset.x=-offset.x;
    local+=softTap(depths,origin.xy+offset,origin,slope)
          +softTap(depths,origin.xy-offset,origin,slope);
    contact=mix(.12*contact+.22*local,coverage,weight);
    if(radius<.72)return contact;
  }
  // A Vogel disc approximates the solar disc. Narrow penumbrae use
  // continuous taps, and wide ones stratify over the same disc.
  float light=contact;
  vec2 v=vec2(axis.y,-axis.x);
  // Densify only the soft portion of the third map. Hard contact on
  // small raised lettering has already been resolved by the tent.
  int taps=(macro&&radius>2.18)?36:12;
  for(int j=0;j<taps;j++){
    float r=radius*sqrt((float(j)+.947)/(float(taps)+.5));
    float along=(fract(float(j)*.4166667+.0416667)-.5)*weight;
    light+=softTap(depths,origin.xy+v*r+segment*along,origin,slope);
    v=stepDisc*v;
  }
  return mix(contact,light/(1.+float(taps)),smoothstep(.72,1.28,radius));
}
#endif
`

