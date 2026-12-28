import type {Section} from './construction'
import type {BankPlant} from './flowerBanks'
import {random} from './campus'
import {MULCH,shade,type XYZ} from './mesh'
import {plan,beallGrid,type XY} from './surveySites'
import {beallField} from './beallSite'
import {lawns} from './beallGrade'
import {bins,curvedSeat,lights} from './beallFittings'

const ground=(u:number,v:number)=>beallField.level(u,v)!
const roots=[-54.54,-50.23,-45.6,-40.47]
const border=curvedSeat.slice(0,-1).map(([x,z],i):XY=>{
  const [a,b]=curvedSeat[Math.max(0,i-1)],[c,d]=curvedSeat[i+1]
  const w=(z>13.95?.393:.506)/Math.hypot(c-a,d-b)
  return [x+w*(b-d),z+w*(c-a)]
})
const shrubs:XY[]=border.slice(1).map(([x,z],i)=>[(x+border[i][0])/2,(z+border[i][1])/2])
const arcWidth=(z:number)=>z>14.41?.297:z>13.61?.432:.616

// Retain the leaf atlas, wind deformation and distance-dependent crowns
// of the campus planting. Sample roots on the actual finished grade,
// including the incline between the stair and the loading lane.
export function beallPlants(list:BankPlant[]){
  const rand=random(712003)
  const plant=(u:number,v:number,w:number,h:number,light:number,hedge=true)=>{
    if(lights.some(([x,z])=>Math.hypot(u-x,v-z)<.241+w*.427)||
      bins.some(([x,z])=>Math.hypot(u-x,v-z)<.336+w*.416))return
    const [x,z]=plan(beallGrid,u,v)
    list.push({x,z,base:ground(u,v),low:true,w,d:w*(.838+.194*rand()),top:h,
      yaw:beallGrid.angle+6.28*rand(),flower:0,hedge,light:light*(.895+.195*rand())})
  }
  function row(a:number,v:number,b:number,d:number,step:number,w:number,h:number,tone:number,loose=false){
    const n=Math.max(1,Math.round(Math.hypot(b-a,d-v)/step))
    for(let j=0;j<=n;j++){
      const u=a+(b-a)*j/n,z=v+(d-v)*j/n
      const k=loose?.227:.119
      plant(u+(rand()-.5)*k,z+(rand()-.5)*k,w*(.893+.175*rand()),h*(.846+.237*rand()),tone,!loose)
    }
  }

  // The doorway notch at the west end of the gallery and the walk
  // outside the ramp stay open. A low band hugs the lamp side, with
  // darker hummocks beneath the trees and clipped ends on either side.
  row(-16.278,11.558,-16.278,14.052,.588,.819,.613,.79)
  row(-15.41,11.528,-15.46,13.334,.785,1.019,.532,.842)
  row(-14.31,11.597,-13.844,13.998,.837,1.218,.796,.628)
  row(-13.107,11.527,-9.182,11.528,.885,1.116,.467,.681,true)
  row(-13.087,12.631,-9.361,13.024,1.028,1.233,.383,.837,true)
  row(-13.573,14.053,-9.056,14.077,.811,.913,.419,.664)
  for(const [a,b,z] of [[-6.792,4.841,10.083],[5.643,7.494,9.398],[8.424,15.95,11.406]]){
    row(a,z,b,z+.064,1.221,1.417,.433,.651,true)
    row(a,12.056,b,12.153,1.325,1.563,.453,.632,true)
    row(a,13.312,b,13.305,1.089,1.212,.367,.727)
  }
  row(-6.849,14.196,16.039,14.126,.716,.866,.348,.733)
  row(13.656,12.368,13.734,14.009,.833,1.153,.727,.674)
  row(15.957,11.536,15.973,13.793,.799,1.022,.436,.786)

  // Darker leaves behind the entrance seat and a distinctly higher
  // bank beyond the handrail. Keep the transverse side path open.
  row(27.279,-2.627,27.442,-1.08,.574,1.089,.989,.641)
  plant(27.923,-.644,.693,.819,.617)
  row(31.297,2.225,31.228,3.839,.662,1.197,.858,.639)
  row(32.551,.912,32.443,8.722,.925,1.176,1.014,.662)
  row(33.664,-.517,33.618,8.839,1.136,1.463,.633,.56,true)
  row(34.873,1.315,34.959,8.711,1.236,1.378,.486,.726,true)
  row(35.787,6.329,39.278,6.648,.921,1.342,.994,.589)
  row(36.252,7.619,39.225,7.484,1.071,1.221,.941,.653,true)
  row(36.965,8.814,39.471,8.91,.87,1.274,1.021,.693)
  row(35.432,8.841,34.491,8.934,.891,.888,.526,.677,true)
  row(36.217,3.425,39.517,3.401,.881,1.154,.611,.738,true)
  row(38.308,-.453,38.659,2.362,.876,1.328,.452,.627,true)
  for(const [x,z] of [[34.19,-1.845],[36.546,1.059],[37.18,1.721],[37.075,-1.221],[39.159,-1.489]])
    plant(x,z,1.138,.37+rand()*.091,.737,false)
  // In both orthophotos the two western strips are short grass. The
  // panel beside the covered approach has coarser low groundcover.
  for(let j=0;j<3;j++)row(26.123+.253*(j%2),17.277+.891*j,32.873,17.264+.901*j,1.015,1.107,.178,.934,true)

  // Café side and rear, with open margins at the bicycle stand, menu
  // board and the diagonal stair. The narrow arc follows the seat wall.
  for(const [x,z] of border)plant(x,z,arcWidth(z),.214+rand()*.142,.713)
  for(const [x,z] of shrubs)plant(x,z,arcWidth(z)*.917,.342,.711,true)
  row(-29.511,-11.761,-29.572,-6.648,.787,1.028,.457,.742)
  row(-36.253,-11.367,-36.086,-3.681,1.111,1.471,.628,.677,true)
  row(-15.794,-6.722,-10.548,-6.788,1.13,1.364,.509,.711,true)
  row(-13.732,-10.65,4.674,-10.569,1.757,1.722,.328,.711,true)
  row(-9.693,-7.505,5.961,-7.334,1.696,1.751,.367,.673,true)
  row(6.885,-7.498,25.587,-7.432,1.217,1.472,.816,.746)
  row(34.321,-8.087,39.193,-7.918,1.572,1.476,.604,.644,true)
}

function leaves(s:Section){
  const rand=random(712506)
  const spot=(u:number,v:number,l:number,w:number,a:number,tone:string)=>{
    const c=Math.cos(a),d=Math.sin(a)
    const p=(t:number,k:number,h:number)=>{
      const x=u+c*l*t-d*w*k,z=v+d*l*t+c*w*k
      return s.at(x,ground(x,z)+.007+h,z)
    }
    const b=p(-.5,0,0),m=p(.063,0,.008),q=p(.5,0,.013)
    const left=p(0,1,.004),right=p(0,-1,.004)
    s.g.tri(b,left,m,tone)
    s.g.tri(m,left,q,tone)
    s.g.tri(b,m,right,shade(tone,.746))
    s.g.tri(m,q,right,shade(tone,.746))
  }
  // Small fallen leaves and emerging shoots at the root flare. The
  // central gravel around the seven seats is intentionally kept bare.
  const copper=['#a68349','#a5995d','#926941','#857240','#a16c38']
  for(const x of roots)for(const z of [5.626,12.41]){
    for(let i=0;i<14;i++){
      const a=rand()*6.283,r=.271+1.049*rand()
      spot(x+r*Math.cos(a),z+r*Math.sin(a),.074+.087*rand(),.027+.02*rand(),a+rand(),copper[i%5])
    }
  }
  for(const [i,[a,b]] of lawns.entries()){
    const palette=['#a79e61','#687f4c','#a2aa68','#90a464']
    const count=Math.round((b-a)*(i===2?2.17:3.014))
    for(let j=0;j<count;j++){
      const u=a+.235+(b-a-.47)*rand(),v=16.989+2.371*rand()
      spot(u,v,.118+.16*rand(),.043+.015*rand(),rand()*6.28,palette[j%4])
    }
  }
}

function groundcover(s:Section){
  const rand=random(712307)
  function clump(x:number,z:number,h:number,d:number){
    const y=ground(x,z),phi=rand()*6.28
    for(let j=0;j<7;j++){
      const a=j*2.39996+phi,c=Math.cos(a),f=Math.sin(a)
      const rise=h*(.52+.51*rand()),width=d*(.089+rand()*.063)
      const len=d*(.553+.485*rand())
      const tint=shade(j%3===0?'#96a456':'#647c39',.682+rand()*.611)
      const p=(t:number,k:number,r:number):XYZ=>s.at(x+c*len*t-f*width*k,y+rise*r,z+f*len*t+c*width*k)
      const b=p(0,0,-.114),l=p(.437,1,.768),r=p(.432,-1,.715),q=p(1,0,.746+.29*rand())
      s.g.tri(b,l,r,tint)
      s.g.tri(r,l,q,shade(tint,1.125))
    }
  }
  // A continuous tapered strip of mulch wraps the back of the arc.
  // Sample each piece on the surveyed fall across the two paving types.
  const sides=border.map(([u,v],i)=>{
    const [x,z]=curvedSeat[i],d=Math.hypot(u-x,v-z)
    const outer=Math.min(d+.287,z>13.48?(14.707-z)*d/(v-z):1)
    return [.201,outer].map(k=>[x+(u-x)*k/d,z+(v-z)*k/d])
  })
  for(let j=1;j<sides.length;j++){
    const p=(i:number,k:number)=>{
      const [a,b]=sides[j-1][k],[c,d]=sides[j][k]
      const x=a+(c-a)*i/5,z=b+(d-b)*i/5
      return s.at(x,ground(x,z)+.009,z)
    }
    for(let i=0;i<5;i++)s.g.quad(p(i,0),p(i,1),p(i+1,1),p(i+1,0),'#73553d',MULCH)
  }
  for(const x of roots)for(const z of [5.626,12.41]){
    for(let j=0;j<3;j++){
      const a=2.094*j+rand()
      clump(x+.389*Math.cos(a),z+.389*Math.sin(a),.067+.046*rand(),.177)
    }
  }
  for(const [a,b] of [[-14.382,-8.941],[-6.924,16.168]]){
    const n=Math.round((b-a)*1.614)
    for(let j=0;j<n;j++){
      const x=a+(b-a)*(j+rand())/n
      if(lights.some(([u])=>Math.abs(x-u)<.432))continue
      clump(x,14.424+rand()*.082,.097+.112*rand(),.254)
    }
  }
  for(const [x,z] of shrubs)clump(x,z+.146,.183,.203)
  for(let j=0;j<16;j++)clump(32.289+rand()*3.159,.674+7.783*rand(),.173+rand()*.216,.327)
  for(let j=0;j<23;j++)clump(25.757+rand()*7.348,17.022+rand()*2.37,.096+rand()*.07,.246)
}

export function beallGarden(s:Section){
  leaves(s)
  groundcover(s)
}
