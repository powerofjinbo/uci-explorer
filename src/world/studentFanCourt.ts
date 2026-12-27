import type {Section} from './construction'
import {ALUMINUM,LOUVER,PERFORATED_STEEL,type XYZ} from './mesh'
import {graphite,ink} from './studentDetails'

const white='#ded9cb',metal='#9d988f',tin='#c7c5c0',rim='#6d7374'

// The small condensers stand on the red membrane beside the taller
// air handler. Their tops form three distinct height bands.
export const condensers=[
  [-69.621,-6.469,1.237,1.534,4.788],
  [-70.217,-2.427,1.169,1.918,4.184],
  [-70.127,-1.257,1.087,.977,4.351],
  [-70.304,.307,1.244,1.312,4.813],
  [-70.081,3.974,1.403,1.987,4.156],
  [-69.025,3.953,.745,2.182,4.29],
  [-4.21,-4.622,.662,1.811,5.56],
  [9.084,-.873,.714,.701,5.863],
]

function fan(t:Section,x:number,z:number,y:number,r:number,detail:boolean){
  t.post(x,y-.033,z,r+.05,.073,metal,16,r+.037,ALUMINUM)
  t.post(x,y+.041,z,r,.012,ink,16,r,PERFORATED_STEEL)
  if(!detail)return
  for(let j=0;j<5;j++){
    const a=j*Math.PI*.4
    t.pipe([x,y+.064,z],[x+r*Math.cos(a),y+.064,z+r*Math.sin(a)],.009,metal)
  }
  t.post(x,y+.049,z,r*.198,.045,graphite,8,r*.156)
}

function conduit(t:Section,path:XYZ[],radius:number,c=metal){
  for(let j=1;j<path.length;j++){
    const a=path[j-1],b=path[j]
    t.pipe(a,b,radius,c,9)
    const l=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])
    const at=(f:number):XYZ=>[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,a[2]+(b[2]-a[2])*f]
    const n=Math.ceil(l/1.22)
    for(let k=0;k<n;k++){
      const f=(k+.5)/n
      t.pipe(at(f-.027/l),at(f+.027/l),radius+.016,rim,9)
    }
  }
}

function elbow(s:Section,detail:boolean){
  // Two low trunks meet the high return at right angles.
  s.block(-68.488,-67.213,3.778,4.781,-8.297,-7.286,tin,LOUVER)
  s.block(-68.694,-67.891,4.061,4.817,-7.774,-4.862,metal,ALUMINUM)
  s.block(-68.661,-67.918,4.422,6.022,-4.953,-3.936,metal,ALUMINUM)
  s.block(-68.702,-66.406,5.38,6.024,-4.922,-3.991,tin,ALUMINUM)
  if(!detail)return
  for(const z of [-7.51,-6.54,-5.548])s.box(-68.293,4.421,z,.852,.861,.038,rim)
  for(const x of [-68.306,-67.485,-66.669])s.box(x,5.702,-4.461,.039,.71,.979,rim)
  for(const z of [-4.85,-4.131])s.box(-67.077,4.597,z,.068,1.624,.067,graphite)
  for(const [x,h] of [[-68.832,4.31],[-69.024,4.117]]){
    conduit(s,[[x,h,-7.448],[x,h,-3.879],[x+.19,h,-3.701],[-66.413,h,-3.701]],.067)
    for(const z of [-7.273,-5.682,-3.886])
      s.box(x,(h+3.716)/2,z,.094,h-3.692,.078,rim)
  }
}

export function fanCourt(s:Section,detail:boolean){
  elbow(s,detail)
  for(const [x,z,w,d,h] of condensers){
    const radius=Math.min(.398,.32*Math.min(w,d))
    const lo=Math.min(h-.113,4.025)
    s.box(x,(lo+3.566)/2,z,w*.85,lo-3.566,d*.84,rim,ALUMINUM)
    s.box(x,(lo+h)/2,z,w,h-lo,d,white,LOUVER)
    s.box(x,h-.019,z,w+.044,.044,d+.035,tin,ALUMINUM)
    fan(s,x,z,h,radius,detail)
    if(d>1.8&&detail)s.box(x,h-.187,z-.664,w+.083,.316,.136,metal,ALUMINUM)
  }
  if(!detail)return
  for(const x of [4.341,4.598]){
    conduit(s,[[x,5.368,-3.036],[x,5.341,-2.624],[x,4.204,-2.524],[x,4.162,-1.442],
      [x-.127,4.143,-1.294],[x-1.348,4.141,-1.294],[x-1.348,3.793,-1.294]],.082,tin)
  }
  for(const x of [8.568,9.51])for(const z of [-5.41,-4.404,-3.432])fan(s,x,z,5.719,.298,true)
  s.box(-.913,6.65,-5.302,1.037,.173,1.021,metal,ALUMINUM)
  fan(s,-.913,-5.302,6.736,.341,true)
  for(const [x,z,h] of [[-5.672,-2.48,4.151],[-1.021,-.291,4.236]]){
    s.post(x,3.712,z,.334,h-3.712,metal,12,.311)
    s.post(x,h,z,.491,.139,tin,12,.423,ALUMINUM)
  }
}
