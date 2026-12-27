import type {Section} from './construction'
import {ALUMINUM,LIGHT,TERRAZZO,type Batch} from './mesh'
import {court,south,stair,upper} from './quresheyPlan'
import {entryGlass,silver,stone} from './quresheyWindows'

const charcoal='#343f43',tread='#b1a893'
function flight(s:Section,start:number,z:number,y:number,dir:number){
  const span=3.06,end=start+dir*span,rise=(upper-court)/2,p=s.at
  const at=(i:number,dy=0)=>p(start+dir*span*i,y+rise*i+dy,z+.581)
  for(let i=0;i<11;i++){
    const x=start+dir*span*(i+.5)/11,h=y+rise*(i+1)/11
    s.box(x,h-.098,z,span/11+.006,.196,1.159,tread)
    s.box(x-dir*.137,h-.012,z,.042,.024,1.169,charcoal)
  }
  for(const dz of [-.573,.573]){
    const v=z+dz
    for(let i=0;i<=3;i++){
      s.box(start+dir*span*i/3,y+rise*i/3+.507,v,.031,1.139,.037,charcoal,ALUMINUM)
    }
    for(const dy of [.21,.432,.65,.874,1.045]){
      s.pipe([start,y+dy,v],[end,y+rise+dy,v],dy===1.045?.029:.013,charcoal,6)
    }
  }
  if(dir>0)s.g.quad(at(0,-.21),at(1,-.21),at(1,.06),at(0,.06),charcoal,ALUMINUM)
  else s.g.quad(at(1,-.21),at(0,-.21),at(0,.06),at(1,.06),charcoal,ALUMINUM)
}

function interior(s:Section){
  s.block(stair.a-.03,stair.b,court-.28,court,6.5,stair.face,'#ada89e',TERRAZZO)
  s.block(stair.a-.06,stair.b,3.9,11.42,6.19,6.48,'#eae3d5')
  s.block(stair.a-.06,stair.a,court,11.42,6.48,south+.19,'#e1dac6')
  s.block(7.975,8.083,court,11.4,6.48,10.92,'#d1d6bc')
  s.block(stair.a,7.98,11.107,11.42,6.48,south,'#ede2d1')
  s.box(5.187,upper-.156,7.529,5.548,.3,2.11,'#d4c8b6')
  s.box(7.47,(upper+court)/2-.072,10.135,1.044,.149,2.45,tread)
  flight(s,3.908,10.796,court,1)
  flight(s,6.968,9.502,(upper+court)/2,-1)
  for(let i=0;i<=10;i++){
    s.box(2.45+i*.536,upper+.497,8.585,.035,1.024,.039,charcoal)
  }
  for(const y of [8.11,8.39,8.72])s.box(5.103,y,8.588,5.375,.043,.04,charcoal)
  for(const x of [2.57,4.73,6.85]){
    s.box(x,7.515,11.303,.915,.049,.276,'#f5ead5',LIGHT)
    s.box(x,11.033,8.086,1.048,.048,.37,'#ffedd0',LIGHT)
  }
  // Dark blue portrait mounts along the hall, visible through the doors.
  const gallery=s.turn(stair.a+.02,9.41,-Math.PI/2)
  for(let i=0;i<4;i++){
    const x=.515+i*.66
    gallery.box(x,5.669,.021,.511,.455,.054,'#334d5e')
    gallery.face(x-.217,x-.031,5.502,5.837,.053,'#b8bab0')
    gallery.face(x+.007,x+.202,5.624,5.648,.054,'#c3bd9e')
  }
}

export function stairLobby(s:Section,film?:Batch){
  const {a,b,door,face}=stair
  const t=s.turn(0,face),low=court,high=7.504
  s.block(a,b,3.276,court,south-.36,face,stone)
  const d=.949
  entryGlass(t,film,a,b-a,low,high)
  t.block(door-d,door+d,court-.132,court+.018,-.168,.187,'#c4c1b4',ALUMINUM)
  for(const x of [a,door-d,door,door+d,4.667,6.327,b]){
    const end=x===door?6.354:high
    t.box(x,(end+low)/2,-.048,x===door?.076:.059,end-low,.138,silver,ALUMINUM)
  }
  for(const y of [low+.033,6.354,high-.026])t.box((a+b)/2,y,-.047,b-a,.069,.136,silver,ALUMINUM)
  for(const [x,r] of [[a,door-d],[door+d,b]]){
    t.box((x+r)/2,4.968,-.041,r-x,.061,.122,silver,ALUMINUM)
  }
  t.box(door,court+.152,-.048,d*2,.215,.126,silver,ALUMINUM)
  for(const x of [door-d+.073,door-.048,door+.048,door+d-.073]){
    t.box(x,5.236,-.043,.07,2.145,.135,silver,ALUMINUM)
  }
  if(film){
    for(const dx of [-1,1]){
      const x=door+.145*dx
      t.pipe([x,4.931,.1],[x,5.383,.1],.021,charcoal)
      for(const y of [4.95,5.36])t.pipe([x,y,.008],[x,y,.101],.015,charcoal)
      t.box(door+dx*.609,6.28,.029,.431,.052,.044,charcoal)
    }
    interior(s)
  }
  const side=s.turn(a,south,Math.PI/2)
  entryGlass(side,film,0,face-south,low,high)
  for(const y of [4.078,4.968,6.354,7.475])side.box(1.273,y,-.033,2.553,.062,.132,silver,ALUMINUM)
  for(const x of [0,1.276,2.55])side.box(x,5.767,-.035,.068,3.451,.143,silver,ALUMINUM)

  // The upper stair lights look over the low flat canopy.
  const back=s.turn(0,south)
  entryGlass(back,film,a,b-a,7.765,11.12)
  for(let i=0;i<=4;i++)back.box(a+(b-a)*i/4,9.442,-.043,.068,3.372,.126,silver,ALUMINUM)
  for(const y of [7.837,8.72,10.607,11.115])back.box((a+b)*.5,y,-.042,b-a,.074,.136,silver,ALUMINUM)
  back.block(a,b,11.12,11.424,-.15,0,silver,ALUMINUM)
}
