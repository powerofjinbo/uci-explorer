// A bounded normal approximation on the rectangular parts of each assembly.
// Neither the original silhouette nor the footprint changes. Width is
// measured in metres in the face plane, including on a rotated building.
export const edgeFinish = `
void roundedEdge(vec2 st,vec3 pos,vec3 n,float mode,vec2 grain,float streak,
                 inout vec3 relief,inout vec3 pigment){
  vec2 dx=dFdx(st),dy=dFdy(st);
  vec3 px=dFdx(pos),py=dFdy(pos);
  float det=dx.x*dy.y-dx.y*dy.x;
  if(abs(det)<1.e-13)return;
  vec3 u=(px*dy.y-py*dx.y)/det;
  vec3 v=(py*dx.x-px*dy.x)/det;
  vec2 span=max(vec2(length(u),length(v)),vec2(.0001));
  u/=span.x;
  v/=span.y;
  vec2 pixel=max((abs(dx)+abs(dy))*span,vec2(.0001));
  vec2 edge=min(st,1.-st)*span;
  bool alloy=mode==26.;
  float size=min(min(span.x,span.y)*.216,alloy?.0039:mode==31.?.017:.0112);
  // Integrate a radiused return over the pixel instead of highlighting
  // an entire one-pixel profile, especially on distant sunshades.
  vec2 end=min(vec2(size),edge+.5*pixel);
  vec2 start=max(vec2(.0),edge-.5*pixel);
  vec2 w=clamp((end-start)/pixel,.0,1.)*
         clamp(1.-.5*(end+start)/max(.0001,size),.0,1.)*sign(st-.5);
  vec3 delta=u*w.x+v*w.y;
  relief=normalize(relief+delta*(alloy?.902:.742));
  if(alloy||abs(n.y)>.01)return;
  // Intermittent run-off at the top edge of a precast course and
  // kickback at the foot. Short members receive proportionately less.
  float height=st.y*span.y;
  float exposure=smoothstep(.097,.742,span.y);
  float wet=1.-smoothstep(.026,.331+.579*streak,span.y-height);
  float water=wet*smoothstep(.306,.864,streak+.21*grain.x);
  float splash=1.-smoothstep(.007,.244+.102*grain.y,height);
  pigment*=1.-exposure*(vec3(.115,.119,.118)*water+vec3(.083,.091,.098)*splash);
}
`
