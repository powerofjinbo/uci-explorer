import type {BankPlant} from './flowerBanks'
import type {Campus} from './campus'
import {studentMainGrid as grid,plan} from './surveySites'
import {nearCurb,landingY,sidewalk,stairsA,stairsB,mainA,mainB} from './studentPereiraSite'
import {type Section} from './construction'
import {MULCH,SANDED} from './mesh'
import {bronze} from './studentDetails'

const tubs=[
  [-68.858,-41.342,4.24],[-59.772,-41.28,4.31],
  [-44.931,-42.267,3.926],[-47.487,-42.361,3.89],
] as const

// The two banks flank the flight. The middle bed widens toward the
// slit windows, while its outer edge follows the grade of the sidewalk.
function beds(plant:(x:number,z:number,w:number,h:number,edge:boolean)=>void){
  for(const [a,b] of [[-77.514,stairsA-1.22],[stairsB+1.368,mainA-.917],[mainB+.893,-30.137]]){
    for(let x=a;x<=b;x+=.638){
      const v=nearCurb(x)+sidewalk
      plant(x,v+.576,.967,.471+.077*Math.sin(x*1.762),true)
    }
    const length=a< -65?5.887:a< -49?10.644:6.648
    for(const x of [a,b]){
      for(let z=1.104;z<length;z+=.662){
        plant(x,nearCurb(x)+sidewalk+z,1.039,.441+.253*Math.sin(.4*z),true)
      }
    }
    for(let j=0;j<6;j++){
      const x=a+.914+j*1.227
      if(x>b-.72)continue
      for(let k=0;k<7;k++){
        const z=2.003+k*1.371
        if(z>length||(j+k)%5===1)continue
        const d=Math.sin(1.937*x+1.2*z)
        plant(x+d*.318,nearCurb(x)+sidewalk+z+.168*d,1.49+.341*d,.63+.247*d,false)
      }
    }
  }
}

export function streetGarden(list:BankPlant[],rng:()=>number){
  function plant(u:number,v:number,w:number,h:number,low:boolean,flower=0,base?:number,hedge=false){
    const [x,z]=plan(grid,u,v)
    list.push({x,z,w,d:w*(.82+.246*rng()),top:h,yaw:rng()*Math.PI,low,
      flower,base,light:.638+.452*rng(),hedge,relative:true})
  }
  beds((x,z,w,h,edge)=>plant(x,z,w,h,edge,0,undefined,edge))
  for(const [u,v,height] of tubs){
    const y=landingY(u,v)
    plant(u,v,1.207,.811,false,.968,y+.437)
    for(let i=0;i<7;i++){
      const z=v+.274+.071*rng(),q=u+.125*Math.sin(i*3.492)
      const t=i/6
      plant(q,z,.535+.116*t+.182*rng(),.754,false,0,y+.898+(height-1.451)*t)
    }
    for(let j=0;j<4;j++){
      plant(u-.352+.231*j,v+.355,.73,.587,false,.197,y+height-.713+.132*rng())
    }
  }
  // Loose sprays trained around the first two steel beams.
  for(let i=0;i<7;i++)plant(-45.05-.353*i,-41.758,.874,.547,false,0,-1.579+.089*rng())
  for(let i=0;i<13;i++){
    const t=i/12
    plant(-38.917+.152*Math.sin(i*2),-38.895,.614+.386*rng(),.933,false,0,-5.553+8.376*t)
  }
  for(let i=0;i<7;i++)
    plant(-71.821-1.716*i,-42.93+.617*Math.sin(i*1.426),2.327,1.296+.24*rng(),false)
}

export function gardenCraft(t:Section,world:Campus){
  for(const [x,z,h] of tubs){
    const y=landingY(x,z),s=t.turn(x,z)
    s.post(0,y-.092,0,.234,.154,bronze,13,.264,SANDED)
    s.post(0,y+.056,0,.264,.472,'#804738',18,.441,SANDED)
    s.post(0,y+.526,0,.455,.082,'#965940',18,.461,SANDED)
    s.post(0,y+.606,0,.41,.023,'#58382a',18,.408,MULCH)
    for(const q of [-.19,.19]){
      s.pipe([q*.477,y+.61,.053],[q,y+h,.391],.018,'#514531')
      s.pipe([q,y+h,.391],[q,y+h+.033,1.02],.022,bronze)
    }
    for(let j=0;j<9;j++){
      const a=y+.93+j*(h-.96)/9
      s.pipe([-.213,a,.249],[.216,a,.253],.007,bronze,4)
    }
  }
  // Narrow leaves curve toward the sidewalk. The flower stalks stand
  // above the mixed silver-green crowns further back in the beds.
  beds((x,z,w,h,edge)=>{
    const y=world.surface(...plan(grid,x,z))
    const f=Math.sin(x*5.734+z*7.99)
    if(edge){
      for(let j=0;j<13;j++){
        const a=j*2.3999+f,q=t.turn(x,z,a)
        const d=(.436+.076*Math.sin(7*a))*w
        const top=y+h*(.796+.252*Math.sin(3*a))
        const u=q.at(.093,y+.021,0),v=q.at(.289,top,.036)
        const b=q.at(.291,top-.018,-.024),c=q.at(d,top-.131,.094*f)
        q.g.tri(u,v,b,'#59612d')
        q.g.tri(b,v,c,j%2===0?'#8b8a39':'#757d39')
      }
      return
    }
    if(f<-.613)return
    for(let k=0;k<7;k++){
      const a=f+k*2.3999
      const u=x+.371*Math.sin(a),v=z+.369*Math.cos(a),r=t.turn(u,v,a)
      const head=y+h*(.887+.22*Math.sin(7*a))
      const paint=k%3?'#e3d4a9':'#f2e4ce'
      r.pipe([0,y+.184,0],[.071,head,0],.005,'#696737',4)
      for(let j=0;j<5;j++){
        const q=r.turn(.071,0,j*1.257)
        const p=q.at(0,head-.009,0)
        q.g.tri(p,q.at(.037,head+.021,.026),q.at(.042,head+.015,-.026),paint)
      }
    }
  })
}
