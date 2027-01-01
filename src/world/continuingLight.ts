// The bridge lamps follow every other post. The lights below the
// balconies and in the lobby use the CE1 grid beyond the east abutment.
export const continuingLight=`
  if(night>.001&&pos.x>671.&&pos.x<751.&&pos.z>76.&&pos.z<145.&&pos.y>9.3&&pos.y<31.1){
    if(pos.x<715.6&&pos.y>14.1&&pos.y<16.96){
      float u=pos.x-670.58;
      float x=2.046+5.22575*clamp(round((u-2.046)/5.22575),0.,7.);
      float y=15.347-.00213*(x-23.16)*(x-23.16);
      float z=pos.z-94.898+.01553*x;
      float edge=1.-smoothstep(1.662,2.202,abs(z));
      vec3 a=vec3(x-u,y+.51-pos.y,-1.548-z);
      vec3 b=a+vec3(.0,.0,3.096);
      rgb+=vec3(1.,.87,.68)*edge*night*.93*(fixtureIrradiance(n,a,.65)+fixtureIrradiance(n,b,.65));
    }
    mat2 m=mat2(.015528,-.999879,.999879,.015528);
    vec2 p=m*(pos.xz-vec2(733.72,113.83));
    vec3 q=vec3((m*n.xz).x,n.y,(m*n.xz).y);
    if(p.x< -19.&&p.y<16.8&&pos.y<18.64){
      float edge=min(min(p.x+35.4,-20.-p.x),min(16.5-p.y,p.y+14.4));
      float u=-32.165+4.672*clamp(round((p.x+32.165)/4.672),0.,2.);
      float v=-12.365+5.197*clamp(round((p.y+12.365)/5.197),0.,5.);
      vec3 d=vec3(u-p.x,18.56-pos.y,v-p.y);
      vec3 pool=fixtureIrradiance(q,d,1.19);
      float glass=min(min(p.x+31.85+.172*(p.y+7.),-22.91-p.x),min(3.01-p.y,p.y+13.08));
      float hall=smoothstep(-1.05,.21,glass);
      vec3 drop=vec3(-28.21-p.x,16.72-pos.y,clamp(p.y,-9.2,-2.73)-p.y);
      vec3 glow=vec3(.189+.633*hall)+pool*6.89+hall*fixtureIrradiance(q,drop,1.59)*4.28;
      rgb+=vec3(1.,.79,.50)*glow*smoothstep(-.92,.51,edge)*night;
    }
    if(pos.y>19.26&&p.x< -17.4&&p.y>10.5&&p.y<18.8){
      float u=-32.862+5.08*clamp(round((p.x+32.862)/5.08),0.,2.);
      float h=pos.y<23.331?22.703:pos.y<27.461?26.816:30.842;
      vec3 d=vec3(u-p.x,h-pos.y,16.455-p.y);
      float edge=min(min(p.x+34.26,-17.619-p.x),min(p.y-10.91,18.28-p.y));
      rgb+=vec3(1.,.74,.46)*(.42+3.07*fixtureIrradiance(q,d,.716))*smoothstep(-.44,.58,edge)*night;
    }
  }
`
