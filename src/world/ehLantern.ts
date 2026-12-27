import {Section} from './construction'
import {GLASS,ALUMINUM,BRICK,CONCRETE,LIGHT,WALL} from './mesh'
import {switchback, cableRail} from './metalwork'
import type {Inscriptions} from './craft'

const gold='#cb8d3c',edge='#d0994d',steel='#514d43',frame='#303432',pearl='#e6dfd6'
const floor=[10.386,14.679,19.069,23.494,27.92,32.339,36.737]
const w=10.785,top=38.819

// The glass is set back from the orthogonal yellow steel assembly. Each
// pair of parallel fins stands proud of the curtain wall on steel outriggers.
function skin(a:Section,film:Section,entry:boolean){
  const {box}=a
  const lo=floor[0],h=top-lo
  for(const v of [0,w])box(v,(lo+top)/2,-.054,.093,h,.096,frame)
  const ribs=[0,1.456,2.214,4.686,5.412,7.881,8.617,10.785]
  for(let j=0;j<ribs.length;j++){
    const u=ribs[j]
    box(u,24.61,.139,.088,h-.022,.411,gold,ALUMINUM)
    box(u,24.61,.34,.116,h-.021,.04,edge)
    if(j===ribs.length-1)continue
    const b=ribs[j+1],span=b-u
    if(span>2)box((u+b)*.5,24.611,-.112,.042,h,.137,steel)
    for(let k=0;k<floor.length;k++){
      const y=floor[k],upper=floor[k+1]??top
      for(const side of [u+.124,b-.124]){
        if(span<.85)continue
        for(const high of [y+.622,upper-.366]){
          box(side,high,-.007,.079,.106,.171,'#7f8180',ALUMINUM)
          box(side,high,.091,.037,.042,.035,'#d7d5cf')
        }
      }
    }
  }
  for(let j=0;j<floor.length;j++){
    const y=floor[j]
    if(!entry||j>0){
      box(w/2,y+.498,.232,w+.213,.14,.529,gold,ALUMINUM)
      box(w/2,y+.563,.508,w+.216,.041,.059,edge)
      box(w/2,y+.218,-.116,w,.07,.138,frame)
    }
    if(j===0)continue
    box(w/2,y+.067,.242,w+.212,.11,.472,gold,ALUMINUM)
    box(w/2,y-.095,-.127,w,.069,.121,frame)
    const short=j===floor.length-1
    if(!short){
      const begin=entry?-.033:1.41,finish=entry?7.918:w+.033
      box((begin+finish)/2,y+2.497,.119,finish-begin,.109,.38,gold,ALUMINUM)
      box(w*.5,y+2.559,-.094,w,.039,.126,steel)
    }
  }
  film.face(0,w,lo+.116,top,-.048,'#7d8a8e',GLASS,7,13)
  const skirt=(l:number,r:number)=>{
    box((l+r)/2,lo+.322,.046,r-l,.677,.189,'#a7702d',ALUMINUM)
    box((l+r)/2,lo+.661,.076,r-l+.017,.057,.237,gold)
  }
  if(!entry)skirt(0,w)
  else{
    // The first horizontal member rises clear of the doors.
    skirt(0,2.212)
    skirt(7.93,w)
  }
}
function portal(a:Section,text:Inscriptions){
  const {box}=a
  const x=5.214,y=floor[0]
  a.block(.258,w-.266,y-.027,y+.032,-2.221,.026,'#a8a298',CONCRETE)
  a.box(x,y+.029,-.536,5.613,.035,.913,'#4f524c')
  for(const c of [3.448,6.652]){
    for(const u of [c-1.138,c,c+1.138])box(u,y+1.242,.263,.114,2.463,.167,frame)
    for(const h of [.09,.892,2.412])box(c,y+h,.273,2.356,h===.892?.188:.138,.176,frame)
    for(const d of [-1,1]){
      const u=c+d*.17
      box(u,y+1.119,.479,.051,.524,.051,'#a6a8a6',ALUMINUM)
      for(const h of [.909,1.326])box(u,y+h,.384,.033,.044,.19,steel)
    }
    box(c,10.399,.374,2.461,.064,.713,'#d5d3c7')
  }
  box(x,13.736,1.264,6.874,.113,2.731,'#93552c')
  for(const z of [.097,2.523]){
    box(x,13.611,z,6.938,.211,.146,gold)
    box(x,13.745,z,6.991,.084,.181,frame)
  }
  for(let j=0;j<8;j++)box(x-3.373+j*.964,13.584,1.323,.119,.174,2.594,edge,ALUMINUM)
  for(const u of [2.466,5.14,7.639])box(u,13.534,1.242,.156,.066,.163,'#fff6eb',LIGHT)
  text.put(a.at(5.176,13.969,2.588),a.grid.angle,'ENGINEERING  HALL',5.27,.542,'#352d22')
}
function treads(s:Section){
  // The long glass wall faces the upper steps. The two runs exchange
  // sides at the double-height window, leaving a tall lobby below.
  const {box}=s
  s.block(-.017,w+.022,9.475,10.375,-w,.12,'#d1cbba',CONCRETE)
  s.block(-.012,w,10.348,38.94,-w-.073,-w+.17,'#d1bfa3')
  s.block(-.036,.242,10.381,38.94,-w,-.315,'#d7c7b1')
  for(const u of [.563,3.019,8.252,10.188]){
    for(const v of [-.557,-6.641])box(u,24.533,v,.263,28.428,.301,'#e6dac5')
  }
  switchback(s.turn(5.688,-3.279,0),7.759,4.441,floor,false)
  for(let j=0;j<floor.length;j++){
    const y=floor[j]
    box(5.402,y-.106,-8.126,10.143,.243,4.705,'#b7ada2')
    box(5.396,y-.017,-5.774,10.178,.155,.161,'#f0eadc')
    box(5.282,y+2.097,-10.519,3.746,4.294,.272,'#ae9b86',BRICK)
    box(2.074,y+1.127,-10.432,1.618,2.245,.121,'#77736d')
    for(const u of [1.481,5.43,9.396]){
      box(u,y+3.841,-7.586,1.933,.073,.143,pearl,LIGHT)
      box(u,y+3.876,-7.591,2.004,.067,.181,'#bbb1a1')
    }
    if(j>0){
      for(const u of [2.192,7.71]){
        box(u,y-.213,-8.113,.23,.198,4.652,'#8b8c84')
      }
      cableRail(s,2.91,9.816,y,-5.672)
      box(1.334,y-.103,-3.251,2.399,.148,5.131,pearl)
      box(9.013,y-2.369,-3.256,1.512,.154,4.617,'#d7cec1')
      box(8.913,y-2.47,-2.59,1.276,.07,.193,pearl,LIGHT)
    }
    if(j+1<floor.length){
      for(const [u,v] of [[1.433,-2.176],[9.154,-4.197]]){
        box(u,y+3.614,v,1.117,.083,.161,'#f2f4f0',LIGHT)
      }
    }
  }
  box(5.367,38.812,-5.29,10.871,.134,10.66,pearl)
}

export function staircase(s:Section,film?:Section,text?:Inscriptions){
  const a=s.turn(19.517,-10.663,-Math.PI*.5)
  if(!film||!text){
    a.block(0,w,10.28,38.873,-w,0,'#506577',GLASS,7,13)
    for(const x of [0,2.21,5.398,8.507,10.731])a.box(x,24.563,.136,.157,28.552,.366,gold)
  }else{
    treads(a)
    skin(a,film.turn(19.517,-10.663,-Math.PI*.5),true)
    skin(s.turn(19.517,-21.448,Math.PI),film.turn(19.517,-21.448,Math.PI),false)
    const side=s.turn(8.72,-10.663)
    film.turn(8.72,-10.663).face(7.069,10.797,10.396,38.846,-.067,'#6b8390',GLASS,3,12)
    for(const x of [7.06,8.74,10.73])side.box(x,24.533,.021,.166,28.472,.216,gold)
    for(const y of floor)side.box(8.965,y+.464,.082,3.972,.114,.412,gold)
    side.block(0,7.068,33.399,38.836,-.187,.018,'#b4884e')
    s.block(8.676,8.814,33.492,38.897,-21.452,-10.713,'#b18e64',WALL)
    portal(a,text)
  }
  const x=14.102,v=-16.023
  s.box(x,39.058,v,13.434,.569,13.404,'#e0b974')
  s.box(x,39.331,v,13.534,.086,13.519,'#e7dfcd')
  for(const dir of [0,Math.PI/2,Math.PI,Math.PI*1.5]){
    const face=s.turn(x,v,dir)
    face.box(0,39.082,6.679,13.464,.617,.142,gold,ALUMINUM)
    if(text)face.box(0,38.781,6.635,13.416,.057,.24,'#c88936')
  }
}

