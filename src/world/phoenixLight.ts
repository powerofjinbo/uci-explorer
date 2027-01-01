// Limit the light to the two dining rooms and a short spill beside
// the doors. Match the fixture rows and the inclined ceiling in 204.
export const phoenixLight=`
  if(pos.x>181.&&pos.x<207.&&pos.z>22.&&pos.z<56.&&pos.y>4.46&&pos.y<13.){
    mat2 m=mat2(.844128,-.536142,.536142,.844128);
    vec2 p=m*(pos.xz-vec2(197.67,40.43));
    vec3 q=vec3((m*n.xz).x,n.y,(m*n.xz).y);
    float west=min(min(p.x+15.374,-4.96-p.x),min(p.y+9.655,1.708-p.y));
    float low=min(min(p.x+3.941,5.394-p.x),min(p.y+4.712,13.402-.227*p.x-p.y));
    float cover=max(min(west,12.601+.18882*p.y-pos.y),min(low,8.59-pos.y));
    if(cover>-.85){
      bool high=west>low;
      float u=high?-13.475+2.661*clamp(round((p.x+13.475)/2.661),0.,2.):.331;
      float v=high?-7.523+2.633*clamp(round((p.y+7.523)/2.633),0.,3.):
                   -2.274+3.096*clamp(round((p.y+2.274)/3.096),0.,4.);
      float y=high?9.064+.096*v:7.759;
      vec3 d=vec3(u-p.x,y-pos.y,v-p.y);
      vec3 down=fixtureIrradiance(q,d,.794);
      vec3 uplight=fixtureIrradiance(-q,-d,1.361);
      float edge=smoothstep(-.85,.088,cover);
      float inside=smoothstep(-.145,.118,cover);
      vec3 wash=vec3(.309+.618*inside)+3.59*down+2.32*uplight;
      rgb+=vec3(1.,.611,.258)*wash*edge*(.031+1.97*night);
    }
  }
`
