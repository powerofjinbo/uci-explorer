import {type Section} from './construction'
import type {Inscriptions} from './craft'
import {ALUMINUM,LIGHT} from './mesh'
import {baseY,buff,coal,endOpen,glass,halfSide as side,halfWidth as radius,head,
  lobbyFace,metal,moduleWidth as bay,pierOpen,posts,signs,sill,turn,
  wingA,wingB,type Cross} from './plazaPlan'
import {eastPaving,lowerLevel} from './plazaSite'
import {arcadePier,arcadeLeaf,arcadePanel,glazedPair} from './plazaEntries'
import {soldiers} from './socialLectureBrick'
import {channelLetters} from './studentLetters'

// Narrow notice case outside the recessed doors.
function directory(s:Section,x:number,level:number,v:number){
  s.box(x,level+1.49,v+.079,1.13,.906,.121,metal,ALUMINUM)
  s.face(x-.513,x+.513,level+1.087,level+1.894,v+.149,'#303e42')
  s.face(x-.433,x+.434,level+1.731,level+1.825,v+.161,'#9b7936')
  for(let j=0;j<5;j++){
    const y=level+1.157+j*.112
    s.face(x-.437,x+.32-.058*(j%3),y,y+.024,v+.157,'#cfc9ba')
  }
}

function recessed(s:Section,w:Cross,i:number,detail:boolean){
  const level=w===wingB[0]?lowerLevel:eastPaving
  const f=lobbyFace,t=s.turn(0,f),tile=level+1.2192
  const door=i%2===0||i===3&&w===wingB[0]
  if(door){
    glazedPair(t,-1.244,level,1.871,.617,detail)
    arcadePanel(t,-1.244,1.244,tile,level+3.022)
    if(detail){
      directory(t,2.264,level,0)
      t.box(-1.547,level+1.25,.034,.179,.287,.068,coal)
    }
  }else arcadePanel(t,-1.244,1.244,tile)
  for(const d of signs){
    const cheek=s.turn(d*side,side,-d*turn)
    arcadePanel(cheek,d>0?side-f:0,d>0?0:f-side,tile)
    const a=d<0?-side:1.244,b=d<0?-1.244:side
    const stair=w===wingB[0]&&(i===3&&d>0||i===0&&d<0)
    if(stair&&i===3){
      const x=4.686
      arcadePanel(t,a,x-.478,tile)
      arcadeLeaf(t,x,level,detail)
      arcadePanel(t,x-.478,x+.478,tile,level+2.593)
      arcadePanel(t,x+.478,b,tile)
    }else{
      arcadePanel(t,a,b,tile)
      if(!detail||stair)continue
      const x=d*4.61
      t.ribbon(x-1.197,x+1.197,level+1.178,level+2.47,.019,3,glass,sill,.062,level+1.694)
      t.box(x,level+1.125,.052,2.489,.078,.202,sill,ALUMINUM)
    }
  }
}

function lamps(s:Section){
  for(const x of [-1.5,-.5,.5,1.5]){
    const u=bay*x
    s.post(u,head-.028,radius-1.72,.182,.034,'#887764',10)
    s.post(u,head-.034,radius-1.72,.146,.01,'#f6e7c8',10,.146,LIGHT)
  }
  for(const x of posts)s.box(x,head-.074,radius-1.762,.34,.158,2.798,'#c4ad90')
}

// At each end the masonry terminates on five square piers. Moving
// behind them reveals the separate blue-black tile of the inner arcade.
export function arcade(s:Section,w:Cross,text?:Inscriptions) {
  const level=baseY(w)
  for(let i=0;i<4;i++){
    const t=s.turn(0,0,-i*turn)
    if(w===wingB[0]||w===wingB[1])recessed(t,w,i,!!text)
    if(!endOpen(w,i))continue
    for(const x of posts){
      if(pierOpen(w,i,x))arcadePier(t,x,radius,level,head)
    }
    if(text){
      lamps(t)
      soldiers(t,-side,side,head,head+.19,radius+.007,buff)
      if(w===wingA[0]&&i===3)
        channelLetters(t.turn(6.105,0),'211',.286,head+1.681,.196,radius+.006,'#473930','#372e25','#32271f',.033)
      const a=w===wingA[1]&&(i===0||i===1)
      const b=w===wingB[0]&&i===0
      if(a||b)text.put(t.at(0,head+.685,radius+.042),t.grid.angle,
        'SOCIAL  SCIENCE  PLAZA  '+(a?'A':'B'),3.054,.187,'#45342e')
    }
  }
}

