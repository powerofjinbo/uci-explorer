import type {Section} from './construction'
import {ALUMINUM,GLASS,SANDED} from './mesh'
import {backWall,dado,deck,deckSoffit,doors,ends,floor,mid,roofSoffit,roomEnd,sand,services,
  skirt,soffit,trim,west} from './pscbPlan'

const turn=Math.PI/2,end=2*mid+roomEnd
const inner='#aaa492',nickel='#a8a69b',joint='#8c7c6a',bronze='#413837'
const lintel=2.185

// The 210 classroom photos show plain, nearly square single lights,
// arranged in pairs. The teaching rooms beneath have uninterrupted walls.
export const sill=deck+1.192,head=sill+1.251
export const windows=Array.from({length:8},(_,j)=>-roomEnd+(j+.5)*(end+roomEnd)/8)
function rearWall(s:Section,detail:boolean){
  const t=s.turn(backWall,0,turn)
  const a=-roomEnd,b=end
  t.block(a,b,floor-1.16,skirt,-.36,-.26,dado,SANDED)
  t.block(a,b,skirt,soffit,-.36,-.26,sand,SANDED)
  t.block(a,b,soffit,deck,-.36,0,trim,SANDED)
  t.block(a,b,deck,sill,-.36,0,sand,SANDED)
  t.block(a,b,head,roofSoffit,-.36,0,sand,SANDED)
  let left=a
  for(const x of windows){
    const lo=x-.632,hi=x+.632
    t.block(left,lo,sill,head,-.36,0,sand,SANDED)
    t.face(lo,hi,sill,head,-.241,'#526c77',GLASS)
    if(detail){
      for(const u of [lo+.022,hi-.022])t.box(u,(sill+head)/2,-.201,.045,head-sill,.087,bronze,ALUMINUM)
      for(const k of [sill+.022,head-.022])t.box(x,k,-.195,hi-lo,.045,.11,bronze,ALUMINUM)
      t.box(x,sill-.023,-.107,hi-lo+.048,.048,.326,trim,ALUMINUM)
      t.box(x,head+.016,-.017,hi-lo+.128,.04,.108,'#b8a891',ALUMINUM)
    }
    left=hi
  }
  t.block(left,b,sill,head,-.36,0,sand,SANDED)
  if(!detail)return
  for(const y of [skirt,16.505])t.face(a,b,y-.013,y+.013,-.256,joint)
  for(const y of [19.471,20.936])t.face(a,b,y-.012,y+.012,.004,joint)
  for(let i=1;i<8;i++){
    const x=a+(b-a)*i/8
    t.face(x-.009,x+.009,skirt,soffit,-.256,joint)
    t.face(x-.009,x+.009,deck,roofSoffit,.004,joint)
  }
}

function door(t:Section,x:number,y:number,detail:boolean,room:boolean){
  t.box(x,y+lintel/2,.014,1.056,lintel,.063,bronze,ALUMINUM)
  t.face(x-.466,x+.466,y+.028,y+lintel-.067,.049,room?'#61534c':'#544538')
  if(!detail)return
  if(room)t.face(x-.361,x-.133,y+1.02,y+1.986,.057,'#455c65',GLASS)
  t.box(x,y+.157,.057,.922,.242,.017,nickel,ALUMINUM)
  t.box(x+.37,y+1.036,.119,.039,.375,.039,nickel,ALUMINUM)
  for(const dy of [.862,1.212])t.box(x+.37,y+dy,.087,.039,.039,.081,nickel,ALUMINUM)
  t.box(x,y+.01,.097,1.049,.021,.194,nickel,ALUMINUM)
  const plaque=x+.689,plate=room?t:t.turn(0,.143)
  plate.box(plaque,y+1.62,.021,.202,.216,.044,'#2c4258',ALUMINUM)
  if(room){
    for(const d of [-.022,.022])plate.face(plaque-.055,plaque+.055,y+1.62+d,y+1.63+d,.046,'#dddad2')
  }else{
    plate.box(plaque,y+1.62,.05,.044,.083,.007,'#e1dcd3')
    plate.box(plaque,y+1.685,.05,.029,.029,.008,'#e1dcd3')
  }
}

// Both basins are inside the recess, keeping the full clear width of the
// colonnade. A bell and alarm box are mounted on the lintel above it.
const fountain=8.56
function cooler(t:Section){
  const metal='#a0a6a5'
  t.box(fountain,floor+.659,-.522,.976,.765,.163,metal,ALUMINUM)
  for(const sign of ends){
    const u=fountain+sign*.243,h=floor+.897+sign*.076
    t.box(u,h-.253,-.382,.426,.463,.163,metal,ALUMINUM)
    t.box(u,h-.07,-.266,.442,.134,.467,'#bcc1bc',ALUMINUM)
    t.box(u,h-.003,-.214,.333,.011,.236,'#737d7d',ALUMINUM)
    t.box(u,h-.067,-.027,.239,.043,.016,'#525753',ALUMINUM)
    t.post(u-.156,h,-.362,.023,.073,nickel,7,.02,ALUMINUM)
  }
  t.box(fountain,floor+2.359,.046,.116,.117,.103,'#a4372b',ALUMINUM)
  t.pipe([fountain,floor+2.868,0],[fountain,floor+2.868,.104],.103,'#a33833',12,.091)
  t.pipe([fountain,floor+2.868,.104],[fountain,floor+2.868,.113],.018,metal,6)
}

function serviceBay(s:Section,sign:number,detail:boolean){
  const f=s.turn(services,0,-turn)
  const a=sign<0?.56:-2*mid-9.88,b=a+9.32
  const leaf=sign<0?b-3.13:a+3.13
  const depth=doors-services
  for(const y of [floor,deck]){
    const lower=y===floor,top=lower?deckSoffit:roofSoffit
    let start=a
    const cuts=[[leaf-.532,leaf+.532,-.143]]
    if(lower&&sign<0)cuts.push([fountain-.592,fountain+.592,-.602])
    for(const [lo,hi,inset] of [...cuts,[b,b,0]]){
      if(lower)f.block(start,lo,floor-.806,skirt,depth,0,dado,SANDED)
      f.block(start,lo,lower?skirt:y,y+lintel,depth,0,inner,SANDED)
      if(detail){
        const h=lower?skirt:y+1.073
        f.face(start,lo,h-.012,h+.012,.004,joint)
      }
      if(inset){
        f.block(lo,hi,lower?floor-.806:y,y+lintel,depth,inset,inner,SANDED)
        if(inset<-.5)f.block(lo,hi,floor-.806,floor,inset,0,'#aca899',SANDED)
      }
      start=hi
    }
    f.block(a,b,y+lintel,top,depth,0,inner,SANDED)
    if(detail){
      f.face(a,b,y+2.374,y+2.397,.004,joint)
      for(const x of [a+2.712,a+6.46]){
        if(Math.abs(leaf-x)<.63)continue
        f.face(x-.008,x+.008,y,top,.004,joint)
      }
    }
    door(f.turn(0,-.143),leaf,y,detail,false)
  }
  if(detail&&sign<0)cooler(f)
}

export function classrooms(s:Section,detail:boolean){
  const t=s.turn(doors,0,-turn)
  s.block(backWall+.36,doors,floor-1.25,skirt,-roomEnd,end,dado,SANDED)
  s.block(backWall+.36,doors,skirt,roofSoffit,-roomEnd,end,sand,SANDED)
  rearWall(s,detail)
  for(const sign of ends){
    serviceBay(s,sign,detail)
    if(!detail)continue
    const wall=s.turn(0,sign<0?-roomEnd:end,sign<0?Math.PI:0)
    for(const h of [skirt,16.54,17.76,19.02,20.49]){
      wall.face(sign<0?-doors:backWall,sign<0?-backWall:doors,h-.012,h+.012,.003,joint)
    }
    for(let u=doors-2.876;u>backWall;u-=2.876)
      wall.face(sign*u-.009,sign*u+.009,skirt,roofSoffit,.004,joint)
  }
  for(const y of [floor,deck])for(const z of [-10.83,.388,1.808,2*mid+10.83])door(t,-z,y,detail,true)
  if(!detail)return
  // The small cream cabinet faces the corridor at the court entrance.
  const c=s.turn(services-.012,west,-turn)
  c.box(-.96,15.88,.057,.363,.337,.119,'#dbd7c9',ALUMINUM)
  c.box(-.96,15.88,.122,.278,.257,.017,'#918d80',ALUMINUM)
  c.box(-.975,15.87,.144,.111,.171,.034,'#54584c')
  c.box(-.641,15.83,.027,.131,.114,.067,nickel,ALUMINUM)
  for(const h of [skirt,16.54])c.face(-1.91,-.252,h-.011,h+.011,.006,'#736f65')
}
