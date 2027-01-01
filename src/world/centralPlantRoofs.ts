import {ALUMINUM,FORMED,LOUVER,MEMBRANE,STANDING_SEAM,type XYZ} from './mesh'
import type {Section} from './construction'
import {flue,gable,gableHeight,hall,ridgeV,shed,shedHeight,type Footprint} from './centralPlantPlan'

const warm='#d0c7ae',rim='#e5e0d1',steel='#a1a094',dark='#605f56'
const tau=Math.PI*2

// Close both edges of each folded sheet down to the top of its supporting
// wall. The soffit bias avoids coplanar triangles at the junction of bays.
function pitch(s:Section,rect:Footprint,y:(u:number,v:number)=>number,below:number,c:string,mat:number){
  const [a,b,z,e]=rect
  const p=(u:number,v:number)=>s.at(u,y(u,v),v)
  const corners=[p(a,z),p(a,e),p(b,e),p(b,z)]
  const g=s.g
  g.quad(corners[0],corners[1],corners[2],corners[3],c,mat)
  g.mapUV(a,z,a,e,b,e,b,z)
  const down=([x,,z]:XYZ):XYZ=>[x,below,z]
  for(let i=0;i<4;i++){
    const p=corners[i],q=corners[(i+1)%4]
    g.quad(q,p,down(p),down(q),rim,ALUMINUM)
  }
}

// The upper shell is a cone of light-coloured seamed panels. Its inside
// wall and recessed black floor remain visible through the open rim.
function stack(s:Section,detail:boolean){
  const {u,v,top}=flue
  const xyz=(r:number,y:number,t:number):XYZ=>[u+r*Math.cos(t),y,v-r*Math.sin(t)]
  const pt=(r:number,y:number,t:number)=>s.at(...xyz(r,y,t))
  const n=detail?32:16,g=s.g
  const band=(r:number,y:number,r1:number,h:number,c:string)=>{
    for(let i=0;i<n;i++){
      const a=i*tau/n,b=(i+1)*tau/n
      g.quad(pt(r,y,a),pt(r,y,b),pt(r1,h,b),pt(r1,h,a),c,ALUMINUM)
    }
  }
  band(1.333,4.704,1.207,11.131,'#b4aea1')
  band(1.207,11.131,1.082,top,'#bcbab2')
  band(1.082,top,.976,top,rim)
  band(.976,top,.971,14.32,'#554f48')
  s.post(u,14.126,v,1.067,.257,'#2c2927',n)
  for(const h of [5.298,11.094,16.14,17.257]){
    const r=h>14?1.097:h>10?1.236:1.36
    band(r,h,r+.043,h+.094,steel)
    band(r+.043,h+.094,r-.036,h+.131,rim)
  }
  const R=2.679,H=12.485
  band(R,H-.192,R,H,steel)
  band(R,H,1.137,H,'#817e73')
  for(let i=0;i<8;i++){
    const a=i*tau/8,b=a+tau/8
    s.pipe(xyz(1.218,10.782,a),xyz(R-.232,H-.15,a),.073,steel,5)
    s.pipe(xyz(R-.114,H-.032,a),xyz(R-.114,H+1.128,a),.034,steel,5)
    for(const h of (detail?[.348,.728,1.094]:[1.094]))
      s.pipe(xyz(R-.114,H+h,a),xyz(R-.114,H+h,b),.033,steel,5)
    if(detail){
      s.pipe(xyz(1.319,5.212,a),xyz(1.182,12.336,a),.015,steel,4)
      s.pipe(xyz(1.176,12.485,a),xyz(1.089,top-.169,a),.017,steel,4)
    }
  }
}

export function gabledAddition(s:Section,detail:boolean){
  const [a,b,c,d]=gable,Y=4.252
  s.block(a+.268,b-.268,-6.434,Y,c+.196,d-.196,'#c1beb2',ALUMINUM)
  for(const sign of [-1,1]){
    const q=s.turn((a+b)*.5,sign>0?d-.196:c+.196,sign>0?0:Math.PI)
    const w=(b-a)/2-.27
    q.face(-w,w,-5.434,Y,.019,'#c7c4b7',STANDING_SEAM,w*3.214,10)
    for(const j of [-2,-1,0,1,2]){
      const x=j*(w-.13)*.5
      q.box(x,-.635,.049,.075,9.747,.114,'#a9a292',ALUMINUM)
    }
    q.box(0,4.046,.136,2*w,.342,.264,'#b9b3a7',ALUMINUM)
    q.box(0,-5.591,.041,2*w,.578,.214,'#999588',FORMED)
    if(!detail||sign<0)continue
    // The pale bolted rails across the lower south wall are visible
    // from the curved lane at the foot of the slope.
    for(let i=0;i<=9;i++){
      const x=-8.312+i*1.238
      q.box(x,-3.66,.217,.077,3.46,.171,rim,ALUMINUM)
      for(const y of [-4.713,-3.475,-2.231]){
        q.box(x,y,.117,.176,.122,.284,steel,ALUMINUM)
        if(i<9)q.box(x+.612,y,.324,1.237,.079,.082,rim,ALUMINUM)
      }
    }
    q.box(-10.371,-2.756,.133,1.82,1.147,.592,'#aaa9a3',ALUMINUM)
    q.face(-11.096,-9.632,-3.189,-2.321,.45,dark,LOUVER)
    q.box(-10.374,-2.149,.188,1.941,.087,.699,rim,ALUMINUM)
    for(const u of [-9.411,-9.022]){
      q.pipe([u,-5.7,.218],[u,-.397,.218],.059,steel)
      q.box(u,-.384,.274,.241,.213,.312,'#585752',ALUMINUM)
    }
  }
  for(const [v,w] of [[c,ridgeV],[ridgeV,d]]){
    const height=(_:number,v:number)=>gableHeight(v)
    pitch(s,[a,b,v,w],height,Y-.071,warm,STANDING_SEAM)
    if(detail)for(let i=0;i<=39;i++){
      const x=a+.046+(b-a-.092)*i/39
      s.pipe([x,gableHeight(v)+.012,v],[x,gableHeight(w)+.012,w],.024,rim,4)
    }
  }
  s.box((a+b)/2,5.476,ridgeV,b-a,.183,.566,'#a49e90',ALUMINUM)
  s.box((a+b)/2,5.604,ridgeV,b-a+.134,.086,.691,rim,ALUMINUM)
  stack(s,detail)
  for(const [u,v] of [[-6.108,47.378],[-4.547,48.786]]){
    const h=gableHeight(v)
    s.box(u,h+.075,v,1.242,.346,1.388,'#938a79',ALUMINUM)
    s.post(u,h+.227,v,.51,.251,steel,detail?12:6)
    s.post(u,h+.473,v,.43,.019,dark,detail?12:6)
  }
  // The higher roof looks low from the east bank. The full height of
  // the gable is exposed on the recessed west court.
  for(const sign of [-1,1]){
    const q=s.turn(sign>0?b-.268:a+.268,ridgeV,-sign*Math.PI/2)
    q.face(c-ridgeV+.217,d-ridgeV-.217,-5.644,4.177,.026,'#c9c6bb',STANDING_SEAM,35.62,9.82)
    q.box(0,-5.473,0,d-ridgeV+ridgeV-c,.726,.259,'#9a9383',FORMED)
    for(let i=-3;i<=3;i++){
      const x=i*3.627
      q.box(x,-.43,.066,.146,9.262,.154,'#b5b0a1',ALUMINUM)
      if(detail){
        q.box(x,-.43,.152,.051,9.262,.046,rim,ALUMINUM)
        q.box(x,-4.718,.161,.264,.241,.143,steel)
      }
    }
    if(sign<0)for(let i=0;i<9;i++){
      const x=i*1.161-.115
      q.face(x-.493,x+.493,-4.618,-2.072,.047,'#76786e',LOUVER)
      if(detail){
        for(const z of [-.53,.53])q.box(x+z,-3.348,.101,.069,2.733,.133,rim)
        for(const y of [-4.672,-3.39,-2.047])q.box(x,y,.117,1.113,.135,.178,rim)
      }
    }
  }
}

export function northernShed(s:Section,detail:boolean){
  const [a,b,c,d]=shed,y=1.124
  s.block(a+.384,b-.384,-6.46,y,c+.372,d-.372,'#c3c1b6',ALUMINUM)
  pitch(s,shed,shedHeight,y-.085,'#dbd7c9',STANDING_SEAM)
  for(const u of [a+.049,b-.049]){
    s.pipe([u,shedHeight(u,c),c],[u,shedHeight(u,d),d],.085,rim,5)
  }
  if(detail)for(let i=0;i<29;i++){
    const v=c+.268+(d-c-.536)*i/28
    s.pipe([a,shedHeight(a,v)+.012,v],[b,shedHeight(b,v)+.012,v],.021,rim,4)
  }
  for(const sign of [-1,1]){
    const q=s.turn((a+b)/2,sign>0?d-.372:c+.372,sign>0?0:Math.PI)
    const t=s.turn(sign>0?b-.384:a+.384,(c+d)/2,-sign*Math.PI/2)
    q.face(-10.19,10.19,-5.681,y,.021,'#c8c5bb',STANDING_SEAM,29.665,6.805)
    t.face(-9.881,9.881,-5.681,y,.021,'#c8c5bb',STANDING_SEAM,28.61,6.805)
    if(sign>0){
      q.face(-4.977,-1.771,-5.86,-1.742,.062,'#8d8c82',LOUVER)
      q.box(-3.374,-1.698,.14,3.514,.324,.351,rim,ALUMINUM)
      for(const u of [-5.019,-1.729])q.box(u,-3.782,.087,.136,4.291,.192,steel)
      q.face(4.087,5.344,-5.86,-3.271,.045,'#747069',ALUMINUM)
      if(detail){
        for(const u of [4.058,5.377])q.box(u,-4.539,.106,.071,2.682,.148,rim)
        q.box(4.715,-3.261,.129,1.514,.082,.276,rim)
        q.box(4.269,-4.73,.106,.251,.04,.114,dark)
      }
    }
    for(let i=-3;i<=3;i++){
      q.box(i*3.372,-2.26,.039,.13,6.74,.176,rim,ALUMINUM)
      t.box(i*3.248,-2.26,.047,.132,6.74,.181,rim,ALUMINUM)
    }
    for(const z of [-6.721,0,6.721])q.face(z-1.476,z+1.476,-1.291,.379,.041,'#868881',LOUVER)
    if(detail){
      t.box(0,-5.511,.011,19.856,.677,.27,steel,FORMED)
      t.box(0,.862,.084,19.856,.184,.196,rim,ALUMINUM)
    }
  }
}

// Surveyed roof strips vary by about twelve centimetres across the
// membrane. They meet at the main cross beams rather than at a ridge.
export function hallRoof(s:Section,detail:boolean){
  const [l,r]=hall,base=2.491
  const lines=[[-20.331,2.645],[-16.145,2.642],[-11.565,2.794],[-5.1,2.704],[7.447,2.729],
    [14.336,2.734],[19.681,2.752],[29.815,2.772],[34.904,2.812]]
  for(let i=1;i<lines.length;i++){
    const [v,y]=lines[i-1],[w,h]=lines[i]
    const p=(u:number,v:number,y:number)=>s.at(u,y,v)
    const g=s.g
    g.quad(p(l,v,y),p(l,w,h),p(r,w,h),p(r,v,y),'#d8d2c6',MEMBRANE)
    g.mapUV(l,v,l,w,r,w,r,v)
    for(const [x,z] of [[l,v],[r,w]]){
      const a=z,b=z===w?v:w,H=z===w?h:y,Y=z===w?y:h
      g.quad(p(x,a,base-.033),p(x,b,base-.033),p(x,b,Y),p(x,a,H),'#d3cdbf',FORMED)
    }
  }
  for(const [a,b,c,d,y] of [[l,r,-20.331,34.904,3.044],[-26.096,-12.243,-18.025,32.778,3.47]]){
    s.curb(a,b,c,d,base,y,'#b1aa9e',rim,.193)
  }
  for(const [x,z,r,top] of [[-23.214,-5.431,.483,6.134],[-22.923,-9.629,.464,6.216],
      [-15.305,-2.164,.867,4.186],[-15.2,13.077,.902,4.194],[-15.219,-14.108,.415,3.933]]){
    s.post(x,2.624,z,r,top-2.633,'#a19f92',detail?14:7,r*.836,ALUMINUM)
    if(detail){
      s.post(x,top-.122,z,r*.906,.133,rim,14,r*.927,ALUMINUM)
      s.post(x,top+.01,z,r*.759,.009,dark,14)
    }
  }
  for(const [x,z,w,d,y] of [[-19.21,16.611,1.43,2.59,4.08],[-19.21,8.934,1.436,2.46,4.067],
      [-19.106,27.79,2.241,5.948,4.33],[-9.935,25.551,4.349,1.794,3.97]]){
    s.box(x,(y+2.581)/2,z,w,y-2.581,d,'#a7a294',LOUVER)
    s.box(x,y,z,w+.162,.076,d+.132,w<3?rim:'#c9ae78',ALUMINUM)
  }
  if(detail){
    for(const u of [-21.65,-21.04]){
      s.pipe([u,3.628,31.791],[u,3.628,20.737],.199,rim,10)
      s.pipe([u,3.628,20.737],[u-2.69,3.628,18.047],.199,rim,10)
    }
    for(let j=0;j<6;j++)s.box(-21.337,3.076,21.239+j*1.974,1.251,.708,.166,steel,ALUMINUM)
  }
}
