// In metres. A coarse underlayer fills the gaps between the smaller
// paired leaves at the cut surface. Fade to the same mean tone as the
// blades pass below the pixel footprint, including at oblique angles.
export const hedgeFinish = /* glsl */ `
  vec3 hedgeLayer(vec2 p,float px) {
    vec2 cell=floor(p);
    float h=hash21(cell),j=hash21(cell.yx+32.68);
    vec2 rot=vec2(cos(h*6.28319),sin(h*6.28319));
    vec2 side=vec2(-rot.y,rot.x);
    vec2 q=fract(p)-.5-.213*(vec2(j,h)-.5);
    float x=dot(q,rot)*(2.24+.78*h);
    float y=dot(q,side)*(3.7+.93*j)+.23*x*x;
    float aa=clamp(px*2.9,.027,.56);
    float mask=1.-smoothstep(1.-aa,1.+aa,x*x+1.09*y*y+.34*abs(x*y));
    mask*=smoothstep(.015,.22,.5-max(abs(fract(p).x-.5),abs(fract(p).y-.5)));
    float vein=1.-smoothstep(.015,.074+aa,abs(y));
    vec2 ridge=.32*x*rot+(.56*y+.18*sign(y))*side;
    return mask*vec3(.659+.82*j+.164*vein-.27*y,ridge);
  }
  void hedge(inout vec3 base,inout vec3 relief,vec3 p,vec3 n,vec2 grain) {
    // Project across each face of the rounded bed, including the cut
    // vertical sides. Do not stretch a lawn texture over those sides.
    bool flatSide=abs(n.y)>.67;
    vec3 a=flatSide||abs(n.z)>.7?vec3(1.,0.,0.):vec3(0.,0.,1.);
    vec3 b=flatSide?vec3(0.,0.,1.):vec3(0.,1.,0.);
    vec2 uv=vec2(dot(p,a),dot(p,b));
    float px=max(length(dFdx(uv)),length(dFdy(uv)));
    float nearWeight=1.-smoothstep(.007,.043,px);
    vec2 knot=texture2D(noiseMap,uv*.0147).rg-.5;
    vec2 stem=texture2D(noiseMap,uv*.0074).gb-.5;
    vec3 shoots=vec3(.48,0.,0.);
    if(nearWeight>0.) {
      vec2 offset=uv+.006*grain+.051*stem+.039*knot;
      vec3 bg=hedgeLayer(offset*21.93,px*21.93);
      mat2 turn=mat2(.8,-.6,.6,.8);
      vec3 fg=hedgeLayer(turn*(offset+.026*stem)*28.83,px*28.83);
      fg.yz=fg.yz*turn;
      vec3 buds=hedgeLayer((offset+.023*knot)*16.8,px*16.8);
      shoots=mix(shoots,.732*bg+fg+.45*buds,nearWeight);
    }
    float turnUp=clamp(shoots.x,0.,1.72);
    base*=mix(vec3(.44,.558,.632),vec3(1.178,1.213,1.075),turnUp*.84);
    base*=1.02+.49*knot.y+.418*stem.x+.337*grain.x+.283*grain.y;
    vec3 bump=a*shoots.y+b*shoots.z;
    relief=normalize(n+bump-dot(bump,n)*n);
  }
`

// Fine gravel between the individually modelled river stones. Distances
// to the closest two centres give a rounded rim and a recessed joint.
// Fade both the colour and the relief before stones become subpixel.
export const gravelFinish = /* glsl */ `
  void gravel(inout vec3 base,inout vec3 relief,vec3 p,vec3 n,vec2 grain) {
    vec2 xy=p.xz;
    vec2 q=vec2(.83*xy.x+.56*xy.y,.83*xy.y-.56*xy.x)*vec2(13.4,15.1);
    q+=.21*(texture2D(noiseMap,xy*.011).rg-.5);
    float pixel=max(length(dFdx(q)),length(dFdy(q)));
    float detail=1.-smoothstep(.32,1.3,pixel);
    base*=vec3(.752,.79,.856);
    if(detail>0.){
      vec2 cell=floor(q),f=fract(q),r=vec2(0.);
      float best=5.,nextBest=5.,tone=0.;
      for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
        vec2 offset=vec2(float(i),float(j)),id=cell+offset;
        vec2 jitter=vec2(hash21(id),hash21(id+vec2(2.22,6.74)));
        vec2 v=f-offset-.067-.866*jitter;
        float d=dot(v,v);
        if(d<best){
          nextBest=best;
          best=d;
          r=v;
          tone=hash21(id+87.22);
        }else nextBest=min(nextBest,d);
      }
      float gap=sqrt(nextBest)-sqrt(best);
      float rim=smoothstep(.008,.11+.32*pixel,gap);
      float dome=1.-smoothstep(.062,.69,best);
      vec3 gravelTint=mix(vec3(.512,.577,.644),vec3(1.485,1.458,1.342),tone);
      gravelTint*=mix(vec3(1.),vec3(1.34,.909,.81),smoothstep(.512,.755,tone)*(1.-step(.871,tone)));
      float edge=.526+.48*rim+.12*dome;
      base*=mix(vec3(1.),edge*gravelTint*(1.+.23*grain.x),detail);
      vec2 slope=mat2(.83,.56,-.56,.83)*r;
      relief=normalize(n+vec3(slope.x,0.,slope.y)*detail*rim*(.62+.48*dome));
    }
  }
`
