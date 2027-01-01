import type {Section} from './construction'
import {ALUMINUM,GLASS,LOUVER,MEMBRANE,PRECAST} from './mesh'

export const sand='#c6b29a',coping='#d5c3ac'
const white='#dbd9d0',clay='#ae7465',zinc='#98988d',cap='#c1beb2',vent='#565953'

// A single plane between two stations of a shallow roof. The base of
// the fascia is level even where the top climbs away from a gutter.
export function roofPanel(s:Section,l:number,r:number,b:number,f:number,base:number,
  height:(x:number,z:number)=>number,c:string,edge:string,soffit=false){
  const {at:p,g}=s
  const a=p(l,height(l,b),b),d=p(l,height(l,f),f),e=p(r,height(r,f),f),h=p(r,height(r,b),b)
  const A=p(l,base,b),D=p(l,base,f),E=p(r,base,f),H=p(r,base,b)
  g.quad(a,d,e,h,c,MEMBRANE,r-l,f-b)
  g.quad(A,D,d,a,edge)
  g.quad(D,E,e,d,edge)
  g.quad(E,H,h,e,edge)
  g.quad(H,A,a,h,edge)
  if(soffit)g.quad(A,H,E,D,edge)
}

export function airUnit(s:Section,u:number,v:number,w:number,d:number,y:number,h:number,detail:boolean){
  s.box(u,(y+h)/2,v,w,h-y,d,zinc,LOUVER,Math.round(w*4),1)
  s.box(u,h-.038,v,w+.064,.076,d+.064,cap,ALUMINUM)
  if(!detail)return
  const r=Math.min(w,d)*.309
  s.post(u,h-.023,v,r+.051,.056,'#75766e',10)
  s.post(u,h+.02,v,r,.018,vent,10)
  s.post(u,h+.034,v,r*.205,.039,'#95958b',6)
  for(const k of [-1,1])s.box(u+k*(w/2-.056),(y+h)/2,v,.084,h-y,d+.027,cap,ALUMINUM)
}

function plant(s:Section,detail:boolean){
  // The exposed floor of this well drops below the rest of the deck.
  s.block(4.634,13.218,10.396,10.636,-2.276,9.366,'#99968d',MEMBRANE)
  s.curb(4.696,13.161,-2.235,9.262,10.56,12.755,'#a89d8e',cap,.164)
  s.block(4.84,8.846,10.602,11.446,-2.176,1.156,cap,MEMBRANE)
  s.block(4.84,8.846,10.602,11.766,6.455,9.156,cap,MEMBRANE)
  airUnit(s,10.053,-.494,2.236,2.744,10.562,12.858,detail)
  airUnit(s,10.705,1.929,3.68,2.064,10.591,12.899,detail)
  airUnit(s,10.337,3.835,2.902,1.564,10.586,13.126,detail)
  airUnit(s,10.53,6.498,3.255,2.304,10.602,13.107,detail)
  airUnit(s,11.647,8.296,1.826,1.233,10.599,12.811,detail)
  airUnit(s,6.874,7.945,1.052,1.613,11.659,13.303,detail)
  airUnit(s,6.051,1.545,1.927,1.152,10.584,12.874,detail)
  s.block(9.502,11.597,13.107,13.428,3.46,4.421,'#acaea6',ALUMINUM)
  if(!detail)return
  for(const x of [12.103,12.547])s.block(x,x+.308,11.92,12.454,2.34,8.63,'#a4a79f',ALUMINUM)
  for(const x of [5.5,6.18]){
    s.pipe([x,12.501,7.92],[x,12.501,8.728],.164,zinc,7)
    s.pipe([x,12.501,8.728],[x,11.475,8.728],.164,zinc,7)
  }
  s.pipe([6.32,12.435,1.593],[7.135,12.435,1.593],.262,zinc,7)
  s.pipe([7.135,12.435,1.593],[7.135,13.124,1.593],.262,zinc,7)
  s.block(5.221,5.526,10.592,11.121,1.992,6.592,zinc,ALUMINUM)
}

function lights(s:Section,detail:boolean){
  // Fifteen distinct dark square caps are visible in both the ortho and
  // first returns. Preserve their silhouettes in the distant model too.
  for(const x of [6.021,8.948,11.885]){
    for(let i=0;i<5;i++){
      const v=-11.382+i*2.019
      s.box(x,12.354,v,1.064,1.148,1.002,'#c4b8aa',PRECAST)
      s.box(x,12.948,v,1.115,.087,1.045,'#6c6e69',ALUMINUM)
      if(detail)s.lid(x-.502,x+.502,v-.471,v+.471,13.012,'#464e50',GLASS)
    }
  }
}

function clinic(s:Section,detail:boolean){
  const l=-2.088,r=19.057,b=-23.225,f=29.26
  // The two shallow falls are interrupted by the raised central deck,
  // with a separate opening for the sunken plant. No lid under the well.
  const y=(x:number)=>11.691-.0283*Math.abs(x-8.793)
  const plate=(a:number,d:number,u:number,v:number)=>roofPanel(s,a,d,u,v,11.224,y,white,sand)
  for(const [a,d] of [[l+.042,8.793],[8.793,r-.042]]){
    plate(a,d,-17.725,-14.956)
    plate(a,d,10.183,23.376)
    for(const [u,v,m,n] of [[b+.042,-17.725,11.43,0],[23.376,f-.042,0,11.467]]){
      // A fall to the two short sides turns the ridge into a shallow hip.
      const slope=(x:number,z:number)=>Math.min(y(x),m?m+.052*(z-b):n+.044*(f-z))
      roofPanel(s,a,d,u,v,11.224,slope,white,sand)
    }
  }
  plate(l+.042,4.068,-14.956,10.183)
  plate(13.802,r-.042,-14.956,10.183)
  const deck=(_x:number,z:number)=>11.825+.00166*(z+8)
  for(const [a,d,u,v] of [[4.068,13.802,-14.956,-2.216],[4.068,4.79,-2.216,9.224],
    [13.106,13.802,-2.216,9.224],[4.068,13.802,9.224,10.183]])
    roofPanel(s,a,d,u,v,10.582,deck,'#d4c9ba',coping)
  for(const [u,v] of [[b,b+.291],[f-.291,f]])
    s.block(l,r,11.209,11.713,u,v,coping,PRECAST)
  for(const [a,d,u,v] of [[r-.282,r,b+.291,f-.291],[l,l+.294,7.181,f-.291],
    [l+.017,l+.301,b+.291,7.181]])s.block(a,d,11.209,11.713,u,v,coping,PRECAST)
  lights(s,detail)
  plant(s,detail)
}

function north(s:Section,detail:boolean){
  const y=(x:number)=>11.322-Math.abs(x+9.334)*.039
  for(const [a,d] of [[-16.798,-9.334],[-9.334,-2.085]])
    roofPanel(s,a,d,-23.173,-6.047,10.79,y,clay,sand)
  s.block(-16.84,-2.088,10.746,11.711,-23.225,-22.922,coping,PRECAST)
  s.block(-16.84,-16.538,10.746,11.711,-22.922,-8.958,coping,PRECAST)
  s.curb(-13.176,-5.054,-16.876,-11.277,11.018,12.794,'#ada69b',cap,.166)
  airUnit(s,-11.581,-14.667,1.244,2.093,11.194,12.511,detail)
  airUnit(s,-7.224,-13.715,1.732,2.363,11.219,12.755,detail)
  if(detail){
    s.block(-8.202,-7.832,12.698,13.203,-13.771,-13.255,zinc,ALUMINUM)
    s.pipe([-11.313,12.159,-14.652],[-8.047,12.159,-14.652],.22,zinc,8)
    s.pipe([-8.065,12.159,-14.652],[-8.065,12.159,-13.677],.22,zinc,8)
  }
  s.block(-10.539,-2.072,10.82,11.444,-6.047,7.124,clay,MEMBRANE)
  s.block(-10.539,-2.076,10.793,11.687,6.866,7.186,coping,PRECAST)
}

function lobby(s:Section){
  const l=-23.286,r=-10.427,b=-8.974,f=10.643
  s.block(l,r,12.123,13.318,b,f,sand,PRECAST)
  // This raised roof has a low perimeter shelf, most evident under the
  // west eave. Its warm surface continues over the earlier north wing.
  for(const [a,d] of [[-22.618,-16.799],[-16.799,-11.079]])
    roofPanel(s,a,d,-8.341,10.012,13.274,x=>13.822-.036*Math.abs(x+16.799),clay,coping)
  s.curb(-22.703,-10.986,-8.523,10.144,13.311,13.816,sand,coping,.247)
  s.block(-18.46,-12.472,10.56,10.978,10.472,14.37,white,MEMBRANE)
}

export function clinicRoof(s:Section,detail:boolean){
  clinic(s,detail)
  north(s,detail)
  lobby(s)
}
