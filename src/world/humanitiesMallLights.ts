import {Section} from './construction'
import type {Luminaire} from './siteField'
import {ALUMINUM,EXPOSED,LIGHT,SANDED} from './mesh'
import {channelLetters} from './studentLetters'
import {plan} from './surveySites'
import {east,mallGrid} from './humanitiesMallPlan'
import {gardenLights} from './humanitiesMallGrove'
import {gatewayLights} from './humanitiesMallSeats'
import {mallGrade} from './humanitiesMallSite'

type Lamp=[u:number,v:number,orientation:number,flag:boolean,park?:boolean]
export const mallLamps:Lamp[]=[]
for(const sign of [-1,1])for(const v of [.067,14.982,27.103,39.138]){
  mallLamps.push([sign*3.694,v,sign<0?Math.PI:0,true])
}
mallLamps.push(
  [13.562,71.65,0,true],[-14.451,71.8,Math.PI,false],
  [-66.75,84.813,-.225,false],[-64.673,92.318,-.218,false],[-58.82,90.74,-.204,false],
  [-48.388,89.846,-.191,false],[-79.292,84.46,-.208,false],
  [...east(3.321,27.561),Math.PI/2,false],
  [...east(32.73,28.416),Math.PI/2,true],
  [48.386,16.996,0,false,true],[42.675,37.97,.42,false,true],[30.567,6.559,0,false,true],
  [46.88,1.674,0,false,true],
)
const base=(u:number,v:number)=>mallGrade.level(u,v)
export function humanitiesMallLights():Luminaire[]{
  return mallLamps.map(([u,v,,,park])=>{
    const [x,z]=plan(mallGrid,u,v),h=base(u,v)
    if(h===undefined)throw new RangeError('Lamp outside the pavement')
    return {x,z,y:h+(park?3.296:3.27),reach:park?7.29:8.138,intensity:park?.576:.711}
  }).concat(gatewayLights(),gardenLights())
}

function lamp(s:Section,y:number,flag:boolean){
  const light='#ede9dc',tint='#aaa69d',rail='#575654'
  s.post(0,y-.057,0,.157,.298,tint,12,.129,EXPOSED)
  s.post(0,y+.236,0,.131,.208,tint,12,.085,EXPOSED)
  s.post(0,y+.44,0,.084,2.428,tint,12,.063,EXPOSED)
  s.post(0,y+2.86,0,.082,.092,rail,8,.159,ALUMINUM)
  s.post(0,y+2.937,0,.173,.041,'#655e57',8,.173,ALUMINUM)
  s.post(0,y+2.972,0,.145,.695,light,8,.145,LIGHT)
  for(let k=0;k<6;k++){
    const a=Math.PI*k/3
    s.box(.148*Math.cos(a),y+3.321,.148*Math.sin(a),.024,.708,.024,'#605e5c',ALUMINUM)
  }
  s.post(0,y+3.658,0,.178,.038,rail,8,.168,ALUMINUM)
  if(!flag)return
  const plate=s.turn(.331,0)
  for(const h of [1.575,2.701])plate.pipe([-.33,y+h,0],[.245,y+h,0],.015,rail)
  plate.box(0,y+2.141,0,.449,1.109,.015,'#235385')
  for(const p of [plate,plate.turn(0,0,Math.PI)]){
    p.face(-.224,.224,y+2.473,y+2.691,.009,'#e4c448')
    p.face(-.224,.224,y+1.996,y+2.474,.009,'#2b384d')
    p.face(-.224,.224,y+2.455,y+2.514,.012,'#e6e0cd')
    channelLetters(p,'UCI',.249,y+1.721,.084,.012,'#f2eada','#eadfc8','#e1d8b8',.004)
  }
}
function parkLamp(s:Section,y:number){
  s.post(0,y-.086,0,.126,.26,'#ac9980',10,.121,SANDED)
  s.post(0,y+.167,0,.071,3.181,'#595d54',8,.058,ALUMINUM)
  s.box(0,y+3.399,0,.525,.127,.422,'#786f61',ALUMINUM)
  s.box(0,y+3.311,0,.465,.055,.36,'#f0e7ce',LIGHT)
}
export function lamps(s:Section){
  for(const [u,v,a,flag,park] of mallLamps){
    const p=s.turn(u,v,a)
    if(park)parkLamp(p,base(u,v)!)
    else lamp(p,base(u,v)!,flag)
  }
}
