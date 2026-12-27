import type {BankPlant} from './flowerBanks'
import type {Tree} from './campus'
import {studentMainGrid as grid,metric,pivot,plan} from './surveySites'
import {mesaGrid,mesaGrade,mesaSupports} from './mesaSite'
import {dohenyPots,dohenyPotX,dohenyY,patioGrade} from './studentDohenyPlan'

// The deck and the tops of the smaller trees are almost coincident in a
// vertical projection. Restrict the crown fit to returns beside the steel.
// Source centre, fitted centre, height, two diameters, crown base, habit.
const terraceRow=[
  [-99.78,-38.68,-95.926,-39.251,6.048,6.461,5.832,103,4],
  [-97.92,-30.16,-95.117,-31.637,5.552,5.224,4.612,131,19],
  [-96.54,-22.68,-93.716,-19.441,5.557,4.939,4.64,127,19],
  [-95.57,-16.09,-94.527,-24.827,3.83,2.213,2.002,151,19],
  [-97.75,-4.03,-93.991,-3.682,4.302,4.548,3.877,141,19],
  [-95.09,2.05,-96.049,1.694,3.792,2.527,2.253,147,19],
  [-94.63,6.97,-93.656,6.924,4.428,3.709,3.348,149,19],
] as const
const mesaRow=[
  [-12.24,-3.49,-10.592,-3.073,6.785,4.482,3.395,119,1],
  [-5.52,-5.42,-7.283,-6.674,8.424,5.182,4.493,139,1],
  [-2.48,-7.36,-2.174,-6.794,8.109,4.014,4.237,145,1],
  [.83,-5.79,.418,-6.609,8.691,4.058,4.197,146,1],
] as const

export function patioTrees(trees:Tree[]){
  for(const t of trees){
    if(t[0]<-68||t[0]>11||t[1]>-381||t[1]<-490)continue
    const mesa=t[1]<-449
    const g=mesa?mesaGrid:grid
    const [x,z]=metric(g,t[0],t[1])
    const p=(mesa?mesaRow:terraceRow).find(([a,b])=>Math.hypot(x-a,z-b)<.042)
    if(!p)continue
    const [,,u,v,h,w,d,skirt,habit]=p
    const profile=(135<<24|skirt<<16|121<<8|129)>>>0
    t.splice(0,t.length,...plan(g,u,v),h,mesa?'oak':'bloom',w,d,g.angle,habit,
      Math.min(t[8]??14,mesa?24:15),profile,undefined,undefined)
  }
}

export function dohenyBeds(list:BankPlant[],rng:()=>number){
  function bank(u:number,v:number,y:number,w:number,d:number,h:number,angle:number,trained=true){
    const [x,z]=plan(grid,u,v)
    list.push({x,z,base:y,w,d,top:h,yaw:grid.angle+angle+rng()*.115,
      hedge:true,trained,light:.877+rng()*.208,low:true,flower:0})
  }
  for(const [a,b] of [[-42.13,-12.247],[-6.632,11.164]]){
    for(let z=a;z<=b;z+=.879){
      const y=z< -38?-8.108:z< -36?-8.108+(z+38)*.557:patioGrade(z)
      bank(-91.361+.046*rng(),z,y-.134,1.263,1.223,1.189+.089*rng(),0)
    }
  }
  for(const z of [-12.392,-6.445])for(let j=1;j<8;j++){
    const d=.501*j
    bank(-91.248-d,z-.917*d,dohenyY-.093-d*.05,1.139,1.316,1.14+rng()*.126,-Math.PI/4)
  }
  for(const v of dohenyPots){
    for(let i=0;i<9;i++){
      const a=i*2.397,w=.386+rng()*.137
      const [x,z]=plan(grid,dohenyPotX+.108*Math.cos(a),v+.21*Math.sin(a))
      list.push({x,z,w,d:w*.979,top:.65+.202*rng(),base:dohenyY+.542+i*.118,
        light:.729+.331*rng(),yaw:a,relative:true,low:false,flower:0})
    }
  }
  for(let j=0;j<12;j++){
    const v=-42.21+j*1.206
    for(let k=0;k<3;k++){
      const x=-85.825+.342*Math.cos(j*.762)+1.289*k
      bank(x,v,-8.038+(v+42.21)*.118,1.482+.4*rng(),1.684,1.281+.536*rng(),.513,false)
    }
  }
  // The mature creepers wrap the abutment on all four faces, up to
  // the bottom of the deck. Only the lowest layer marks the ground.
  for(const [j,{u,v,angle,width,out}] of mesaSupports.entries()){
    if(j<1)continue
    const g=pivot(mesaGrid,u,v,angle),stop=mesaGrade(u)-.589
    for(const side of [-1,1]){
      const soil=j===3?-6.863:-7.58
      const [x,z]=plan(g,0,(out-.499)*side)
      const count=5,h=(stop-soil)/count
      for(let k=0;k<count;k++){
        const base=soil+h*k-.106
        list.push({x,z,w:width+.452+.126*rng(),d:1.432+.084*rng(),
          base,top:h+.312,yaw:g.angle+.097*(rng()-.5),
          light:.834+.209*rng(),flower:0,low:false,relative:true,hedge:true,
          trained:true,climber:true,elevated:k>0})
      }
    }
  }
}
