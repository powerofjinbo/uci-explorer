import {westHigh} from './studentMainPlan'
import type {Section} from './construction'
import {ALUMINUM,DISPLAY_GLASS,SANDED} from './mesh'
import {bronze,cream,graphite,ink,reveal,fins} from './studentDetails'
import {terraceFace,notice,type Opening} from './studentTerraceFacade'

// Clear spans follow the 15 ft structural bays. Only the far ends
// break the pattern, at the splayed return and the food court vestibule.
const step=4.572
export const galleryPiers=Array.from({length:6},(_,j)=>-63.173+j*step)
export const galleryBays:Opening[]=galleryPiers.slice(0,5).map((x,i)=>{
  const a=x+.684+63.725,b=a+3.204
  return i===3?[a,b,3,1]:[a,b,3]
})
const endBays:Opening[]=[[.843,3.329,2],[3.726,6.341,2],[7.379,10.116,3,1],[10.49,13.406,3]]
const returnBays:Opening[]=[[1.003,4.069,3],[4.567,7.868,3],[8.641,11.336,3,0]]
const surf='#d8a465',shade='#394052'

// Sunshade brackets line up over the piers. There are five upper
// windows facing the lawn and one wider opening on the bevel.
export function westOffice(e:Section,i:number,w:number,detail:boolean){
  const sill=4.423,head=6.606
  const openings=i===8?galleryPiers.slice(0,5).map(x=>x-westHigh[9][0]+.741):[.789]
  const supports=i===8?galleryPiers.map(x=>x-westHigh[9][0]):[.513,w-.513]
  const d=.197
  e.block(0,w,3.499,sill,-.328,0,surf,SANDED)
  e.block(0,w,head,7.364,-.338,0,surf,SANDED)
  e.block(0,w,4.177,4.265,-.033,.129,cream,SANDED)
  let last=0
  for(const [j,a] of openings.entries()){
    const b=i===8?a+3.09:w-.775
    const span=b-a
    e.block(last,a,sill,head,-.344,0,surf,SANDED)
    reveal(e,a,b,sill,head,d+.012,surf)
    e.face(a,b,sill,head,-d,j%3===1?'#646b6f':'#4c5d64',DISPLAY_GLASS)
    last=b
    if(!detail)continue
    const c=(a+b)*.5
    for(const u of [a+.04,a+.518,c,b-.518,b-.04]){
      const t=Math.abs(u-c)<.071?.081:.055
      e.box(u,(head+sill)/2,-d+.046,t,head-sill,.109,shade,ALUMINUM)
    }
    for(const h of [sill+.034,head-.543,head-.029])
      e.box(c,h,-d+.048,span,.061,.111,shade,ALUMINUM)
    e.box(c,sill-.017,-.063,span+.04,.034,.274,'#c59e74',ALUMINUM)
  }
  e.block(last,w,sill,head,-.338,0,surf,SANDED)
  const left=i===8?.412:.348,right=i===8?.873:.41
  fins(e.turn(-left,0),w+left+right,7.694,supports.map(u=>u+left),detail,1.053)
}

// Small double-sided blade markers. Each has an independent metal
// backing and a simple enamel food pictogram, seen from either approach.
function marker(e:Section,x:number,j:number){
  const t=e.turn(x,.061,Math.PI/2)
  const rim='#db9b34',white='#fff3d9',warm='#f7c760'
  for(const h of [2.666,3.168]){
    t.box(.388,h,0,.941,.036,.041,ink,ALUMINUM)
    t.box(-.055,h,0,.051,.143,.103,graphite,ALUMINUM)
  }
  t.box(.418,2.942,0,.778,.654,.028,rim,SANDED)
  t.box(.422,3.265,0,.796,.027,.041,warm,ALUMINUM)
  for(const sign of [-1,1]){
    const v=.022*sign
    const f=(a:number,b:number,c:number,d:number,r=.016,col=white)=>
      t.pipe([a,b,v],[c,d,v],r,col,7)
    if(j===0){
      for(let k=0;k<4;k++)f(.204+.048*k,2.921,.169+.07*k,3.111+(k%3)*.04,.018)
      t.box(.278,2.875,v,.229,.184,.022,white)
      for(const h of [2.819,2.911])f(.428,h,.715,h,.033)
      for(let k=0;k<9;k++){
        const u=(k-4)*.033
        t.box(.572+u,2.968,v,.038,.057+.146*Math.sqrt(1-(u/.138)**2),.019,white)
      }
    }else if(j===1){
      f(.223,2.8,.634,2.8,.029)
      for(let i=0;i<12;i++){
        const a=i*Math.PI/12,b=a+Math.PI/12
        f(.428+.204*Math.cos(a),2.798+.213*Math.sin(a),.428+.204*Math.cos(b),2.798+.213*Math.sin(b),.034)
      }
      f(.253,3.123,.537,3.04,.035)
      f(.537,3.04,.621,3.088,.023)
    }else if(j===2){
      for(let k=0;k<6;k++)f(.351-.027*k,2.767+.022*k,.499+.027*k,2.767+.022*k,.023)
      f(.217,2.943,.637,2.943,.016)
      for(let k=0;k<2;k++)f(.386+.042*k,2.922,.669,3.12+.037*k,.01)
    }else{
      t.box(.365,2.915,v,.271,.236,.016,white)
      f(.269,2.777,.611,2.777,.016)
      for(let k=0;k<3;k++)f(.298+k*.068,3.078,.326+k*.068,3.176,.013)
      f(.471,2.988,.587,2.984)
      f(.586,2.984,.533,2.899)
      f(.535,2.899,.478,2.883)
    }
  }
}

export function westGallery(e:Section,i:number,w:number,detail:boolean){
  const long=i===0
  const piers=galleryPiers.map(x=>x+63.725)
  const bays=long?galleryBays:i===1?endBays:returnBays
  const lamps=long?piers:i===1?[.474,6.854,13.855]:[.662,8.242]
  terraceFace(e,0,w,bays,detail,lamps,[],long?4.232:4.077)
  if(!detail)return
  if(long)for(const [j,x] of piers.slice(1,-1).entries())marker(e,x,j)
  for(const [a,b,,door] of bays){
    if(door===undefined)continue
    notice(e,a-.369,1.081)
    e.box((a+b)*.5,-.492,.012,b-a,.057,.271,bronze,ALUMINUM)
  }
}
