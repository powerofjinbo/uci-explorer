import type { Section } from './construction'
import { ALUMINUM, LOUVER, RIBS, STANDING_SEAM } from './mesh'
import { charcoal, frame, joint, metal } from './engineeringLabPlan'
import { field } from './engineeringLabSite'

const zinc='#bdb9aa',black='#57564e',olive='#93947c'
const base=(u:number,v:number)=>field.level(u,v)!

// The west shelter is crowned, the adjacent larger canopy falls to one
// side. Cross sections are sampled at the same stations as the returns.
function shelter(s:Section,z:number,v:number,section:number[][]){
  for(let i=1;i<section.length;i++){
    const [a,b]=section[i-1],[c,d]=section[i]
    const p=s.at
    s.g.quad(p(a,b,z),p(a,b,v),p(c,d,v),p(c,d,z),'#d8d2bc',STANDING_SEAM,c-a,v-z)
    s.g.quad(p(a,b-.137,z),p(c,d-.137,z),p(c,d-.137,v),p(a,b-.137,v),'#b7af9c')
    s.g.quad(p(a,b,z),p(c,d,z),p(c,d-.137,z),p(a,b-.137,z),metal)
    s.g.quad(p(a,b-.137,v),p(c,d-.137,v),p(c,d,v),p(a,b,v),frame)
  }
  for(const [x,h] of [section[0],section[section.length-1]]){
    s.box(x,h-.104,(z+v)/2,.092,.229,v-z+.125,frame)
    for(let i=0;i<=3;i++){
      const t=z+.116+(v-z-.232)*i/3
      s.box(x,(h+11.562)/2-.094,t,.106,h-11.562,.108,metal,ALUMINUM)
      s.box(x,base(x,t)+.072,t,.163,.184,.171,joint)
    }
  }
}

// Rounded heads, collars and feed lines read independently of the smaller
// vent pipes. Measurements do not resolve the controls inside each cage.
function vessel(s:Section,x:number,z:number,r:number,top:number){
  const y=base(x,z),h=top-.762*r
  s.post(x,y-.161,z,r+.186,.359,joint,12)
  s.post(x,y+.193,z,r*.719,.371,'#797970',12,r)
  s.post(x,y+.564,z,r,h-y-.564,zinc,12,r,ALUMINUM)
  s.post(x,h,z,r,.387*r,'#d1ccbd',12,r*.872,ALUMINUM)
  s.post(x,h+.387*r,z,.872*r,.235*r,'#d3d0c4',12,r*.566,ALUMINUM)
  s.post(x,h+.622*r,z,.566*r,.14*r,frame,12,r*.187,ALUMINUM)
  for(const d of [h-.606,y+.877])s.post(x,d,z,r+.039,.074,'#8b8d83',12)
  s.post(x+r+.051,y+.179,z,.057,h-y+.054,metal,6)
  s.pipe([x+r+.051,h+.163,z],[x+.47*r,h+.163,z],.057,metal)
  s.pipe([x+r+.051,y+.591,z],[x+.46*r,y+.591,z],.057,metal)
}

function cabinet(s:Section,x:number,z:number,w:number,d:number,h:number,color=olive){
  const y=base(x,z),a=x-w/2,b=x+w/2,c=z-d/2,e=z+d/2
  s.block(a-.091,b+.091,y-.146,y+.147,c-.059,e+.059,'#7f796b')
  s.block(a,b,y+.138,h-.071,c,e,color,RIBS,w,1)
  s.box(x,h-.036,z,w+.055,.072,d+.055,'#c3bda5')
  s.face(a+.092,b-.092,h-.497,h-.157,e+.014,'#716e5f',LOUVER,2,8)
  for(const t of [a+.081,x,b-.081])s.box(t,(y+h+.069)/2,e+.018,.037,h-y-.208,.044,metal)
  for(const t of [x-.088,x+.088])s.box(t,y+.722,e+.047,.038,.166,.056,charcoal)
}

function fence(s:Section,x:number,z:number,u:number,v:number,y:number){
  const n=Math.ceil(Math.hypot(x-u,z-v)/2.061)
  for(let i=0;i<=n;i++){
    const a=x+(u-x)*i/n,b=z+(v-z)*i/n,h=base(a,b)
    s.post(a,h-.113,b,.047,y-h+.164,black,6)
  }
  for(const h of [y,y-.763,y-1.387])s.pipe([x,h,z],[u,h,v],.036,metal,5)
}

function westPlant(s:Section){
  shelter(s,28.422,37.551,[[-10.173,14.639],[-9.331,14.968],[-8.41,15.167],
    [-7.822,15.249],[-7.277,15.146],[-6.707,15.032],[-6.173,14.697]])
  shelter(s,28.044,39.018,[[-5.931,14.371],[-1.904,14.199]])
  vessel(s,-12.979,29.542,.968,18.921)
  s.pipe([-18.323,18.034,29.651],[-13.477,18.034,29.651],.167,metal,8)
  s.pipe([-18.321,17.682,29.274],[-13.569,17.682,29.274],.113,frame,8)
  for(const x of [-18.383,-15.576]){
    s.box(x,14.956,29.59,.134,6.369,.177,metal)
    s.box(x,17.787,29.59,.139,.111,1.142,black)
    s.pipe([x,17.214,29.61],[x+.633,17.916,29.61],.048,metal)
  }
  for(const [x,z,w,d,h] of [[-15.556,34.121,2.635,2.392,13.794],[-12.224,34.417,1.809,2.092,13.932],
    [-14.926,39.978,3.014,2.214,14.409],[-11.952,40.361,1.871,1.568,14.836],
    [-26.885,32.073,1.88,1.923,13.793],[-17.638,33.271,.955,1.623,13.627],
    [-7.813,32.168,2.181,5.273,13.899],[-3.814,34.58,2.046,5.263,13.827],
    [-3.251,24.265,2.32,3.67,14.069],[-.378,21.186,2.404,.74,13.78]])
    cabinet(s,x,z,w,d,h)
  for(const x of [-12.5,-11.432]){
    s.post(x,14.83,40.075,.396,.092,black,10)
    s.post(x,14.915,40.075,.102,.073,metal,7)
  }
  fence(s,-18.477,31.163,-18.477,41.116,14.052)
  fence(s,-18.469,41.115,-10.413,41.115,14.052)
  fence(s,-18.422,31.144,-10.413,31.144,14.052)
  fence(s,-29.803,34.017,-23.375,34.017,13.686)
  fence(s,-23.38,33.932,-23.38,25.072,13.686)
  for(const x of [-27.598,-26.725,-25.859]){
    s.post(x,12.034,34.739,.288,1.297,'#80a589',8)
    s.post(x,13.33,34.739,.247,.103,'#658770',8,.226)
  }
}

function testFloor(s:Section){
  const iron='#666962'
  cabinet(s,36.978,10.279,1.867,6.837,12.852,'#a19a84')
  cabinet(s,34.952,-5.032,5.193,1.397,12.779,'#999487')
  // The rectangular test bed sits below the gantry rails.
  s.block(32.417,38.234,11.604,11.932,-4.166,4.583,'#535755')
  for(let j=0;j<=4;j++)s.box(35.314,11.962,-4.137+2.166*j,5.78,.067,.073,iron)
  for(const x of [32.543,35.33,38.121]){
    s.box(x,11.961,.212,.092,.087,8.805,metal)
    for(const z of [-4.115,.041,4.539]){
      s.box(x,12.604,z,.075,1.384,.081,iron)
      s.box(x,12.087,z,.251,.196,.242,metal)
    }
    s.box(x,13.326,.212,.073,.094,8.799,metal)
  }
  for(const z of [-4.115,.041,4.539])s.box(35.334,13.329,z,5.699,.089,.094,metal)
  for(const z of [-2.638,1.93]){
    s.box(35.394,13.402,z,.238,2.981,.265,iron)
    s.box(35.394,14.915,z,.787,.245,.654,metal)
    s.pipe([34.31,12.035,z],[35.397,14.53,z],.069,metal,5)
  }
}

function rearPlant(s:Section){
  cabinet(s,18.141,36.018,2.405,5.925,14.538,'#c9c3ae')
  for(const z of [34.132,37.924])s.post(18.169,14.53,z,.169,.235,metal,7)
  vessel(s,17.551,26.131,.862,17.961)
  s.post(17.563,17.891,26.127,.341,3.286,'#b4b2a6',10)
  s.post(17.563,21.168,26.127,.378,.163,frame,10,.202)
  s.post(17.563,21.31,26.127,.062,1.518,metal,7)
  s.pipe([17.771,15.813,26.748],[15.221,15.813,26.748],.139,metal,8)
  s.pipe([15.363,15.813,26.748],[15.363,14.715,26.748],.139,metal,8)
  fence(s,15.439,27.845,31.361,27.845,13.873)
  fence(s,31.361,27.816,31.361,24.039,13.873)
  for(const [x,z,w,d,h] of [[25.754,25.932,1.712,2.912,13.786],[28.075,25.3,2.267,1.76,13.347],
    [27.893,30.163,1.862,3.561,13.052],[27.682,35.606,1.815,5.776,13.419]])
    cabinet(s,x,z,w,d,h,'#8f8c80')
  for(let i=0;i<3;i++){
    const x=29.717+i*.284
    s.post(x,11.742,29.764,.079,4.901,metal,7)
    s.pipe([x,16.594,29.764],[x-1.836,16.594,35.834],.078,metal)
    s.post(x-1.836,11.667,35.834,.077,5.024,metal,7)
  }
}

export function labEquipment(s:Section){
  westPlant(s)
  testFloor(s)
  rearPlant(s)
}
