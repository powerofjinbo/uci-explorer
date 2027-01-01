import type {Section} from './construction'
import {ALUMINUM,CLAD,LOUVER,MEMBRANE,SANDED} from './mesh'
import {coping,east,lift,membrane,north,pack,plant,south,west} from './airbPlan'
import {fan} from './roofFan'

const chalk='#e2ded6',grey='#a5a199',grille='#706f6b',silver='#c6c6bf'
const curb='#726f67',walk='#686d67',screen='#a49f95'
const slope=(v:number)=>39.292-.03094*v
function roof(t:Section){
  const p=t.at
  // The fall changes sign just behind the parapet. A flat cover over the
  // entire plant area would put most of this roof 3.4 m too high.
  for(const [l,r] of [[north,7.31],[7.31,south]])t.g.quad(
    p(west,membrane(l),l),p(west,membrane(r),r),p(east,membrane(r),r),p(east,membrane(l),l),
    chalk,MEMBRANE,east-west,r-l)
  const parapet=(s:Section,a:number,b:number,low:number)=>{
    s.block(a,b,low,coping-.048,-.237,-.017,grey,SANDED)
    s.block(a-.02,b+.02,coping-.048,coping,-.263,.019,'#898988',ALUMINUM)
  }
  parapet(t.turn(0,south),west,east,34.61)
  parapet(t.turn(0,north,Math.PI),-east,-west,34.911)
  for(const x of [west,east]){
    const left=x===west
    parapet(t.turn(x,0,left?Math.PI/2:-Math.PI/2),(left?north:-south)+.26,(left?south:-north)-.26,34.55)
  }

  // High core tucked into the north-west corner. Its slightly steeper
  // membrane drains to the front of the lift rather than to the street.
  const {a,b,front,top}=lift
  t.block(a,b,34.7,39.315,north+.018,front,'#c6c1b5',SANDED)
  t.g.quad(p(a,slope(north),north),p(a,slope(front),front),p(b,slope(front),front),
    p(b,slope(north),north),chalk,MEMBRANE,b-a,front-north)
  t.curb(a,b,north+.011,front,39.28,top-.054,grey,silver,.154)
  t.face(b-1.8,b-.64,35.061,37.34,front+.022,'#827f78',ALUMINUM)
  t.block(b-1.88,b-.56,34.85,35.089,front+.008,front+.683,grey)
}

function walkways(t:Section){
  const p=t.at
  for(const [a,b,l,r] of [
    [west+.48,east-.48,8.43,9.316],[west+.48,west+1.27,-7.4,8.43],[east-1.27,east-.48,-7.4,8.43],
    [31.25,east-1.27,-4.665,-3.74],[30.85,31.77,-3.74,8.43],
    [west+1.27,7.443,-3.285,-2.365],[6.564,7.443,-2.365,6.65],
    [-19.197,-18.29,-7.39,-3.285],[-11.675,-10.92,-7.39,-3.285],
    [-5.22,-4.441,-7.39,-3.285],[-4.441,2.65,-7.39,-6.707],
  ]){
    const y=(v:number)=>membrane(v)+.017
    t.g.quad(p(a,y(l),l),p(a,y(r),r),p(b,y(r),r),p(b,y(l),l),walk,MEMBRANE,b-a,r-l)
  }
}
function panels(t:Section,a:number,b:number,detail:boolean){
  const n=Math.round((b-a)/6.12),dx=(b-a)/n,h=plant.top
  t.block(a,b,35.96,h-.055,-.08,.026,screen,CLAD,8*n,1)
  t.block(a-.04,b+.042,h-.055,h,-.128,.044,silver,ALUMINUM)
  for(let i=0;i<=n;i++){
    const x=a+dx*i
    t.box(x,(34.564+h)/2,-.099,.112,h-34.564,.155,grey,ALUMINUM)
    if(!detail)continue
    t.box(x,34.934,-.099,.31,.748,.38,curb)
    if(i<n)t.face(x+dx*.5-.016,x+dx*.5+.016,35.976,h-.056,.03,grille)
    for(const y of [36.069,37.02,h-.15]){
      if(!i)continue
      t.box(x-dx/2,y,-.127,dx,.051,.083,grey,ALUMINUM)
    }
    t.pipe([x,36.32,-.167],[x,34.751,-1.079],.045,grey,5)
  }
}
function ventilation(t:Section,detail:boolean){
  const {a,b,v,d,top}=pack
  // Long air-handling skid, its two double banks of exhausts and
  // the two staggered runs of return duct visible from the car park.
  t.block(a,b,35.061,top-.078,v,d,'#b9b5a9',CLAD,32)
  t.block(a-.039,b+.038,top-.078,top,v-.04,d+.032,silver,ALUMINUM)
  for(const z of [v+.185,d-.184])t.block(a+.075,b-.075,34.562,35.069,z-.1,z+.1,curb)
  t.block(b-3.938,b-.234,top+.002,top+.04,v+.182,d-.182,'#41413e',LOUVER)
  for(const x of [b-2.987,b-1.167])for(const z of [v+1.19,d-1.19])fan(t,x,z,top+.076,.822,detail)
  if(detail){
    for(let i=1;i<=14;i++){
      const x=a+i*1.028
      t.box(x,top+.021,(v+d)/2,.035,.051,d-v,'#8e8b83',ALUMINUM)
      t.box(x,36.556,d+.024,.048,2.946,.062,grey,ALUMINUM)
    }
    for(const x of [a+1.06,a+6.201,a+11.34]){
      t.face(x,x+1.985,35.39,37.438,d+.035,grille,LOUVER)
      t.box(x+.996,37.478,d+.094,2.081,.105,.251,grey,ALUMINUM)
    }
  }
  for(const [l,r,m,n,h] of [
    [8.46,12.30,-7.46,.561,37.43],[12.30,16.15,-7.46,-4.12,37.425],
    [17.04,20.28,-6.66,-4.14,37.54],[20.28,22.77,-6.66,.561,37.549],
  ]){
    t.block(l,r,35.884,h,m,n,'#b7b4ac',ALUMINUM)
    if(!detail)continue
    for(const x of [l+.35,r-.35])for(const z of [m+.236,n-.24])t.box(x,35.31,z,.118,1.255,.118,grey)
    const rows=Math.ceil((n-m)/1.506)
    for(let j=1;j<rows;j++)t.box((l+r)/2,h-.744,m+j*(n-m)/rows,r-l+.061,1.559,.038,grey,ALUMINUM)
  }
  for(const [x,z,w,l,h] of [
    [-15.677,-5.131,1.64,3.598,36.948],[-13.753,-5.503,1.6,2.935,37.272],
    [-9.17,-5.322,1.151,2.48,36.265],[-3.552,-5.303,1.38,1.626,36.13],
    [-1.738,-5.303,1.34,1.626,36.108],[.145,-5.303,1.34,1.626,36.108],[3.335,-5.04,1.556,2.81,36.572],
  ]){
    t.block(x-w/2,x+w/2,34.819,h,z-l/2,z+l/2,grey,LOUVER)
    t.box(x,h,z,w+.045,.047,l+.082,silver,ALUMINUM)
    fan(t,x,z,h+.062,w*.362,detail)
    if(detail&&x< -12)for(const side of [-1,1]){
      const u=x+side*.34
      t.pipe([u,h-.31,z+l/2],[u,h-.31,-3.046],.096,silver)
      t.pipe([u,h-.31,-3.046],[u,34.76,-3.046],.096,silver)
    }
  }
}
export function airbRoof(t:Section,detail:boolean){
  roof(t)
  if(detail)walkways(t)
  const {start,end,v}=plant
  panels(t.turn(0,v),start,end,detail)
  panels(t.turn(start,0,Math.PI/2),lift.front,v,detail)
  panels(t.turn(end,0,-Math.PI/2),-v,-north-.275,detail)
  ventilation(t,detail)
}
