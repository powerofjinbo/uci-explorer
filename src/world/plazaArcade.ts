import {type Section} from './construction'
import type {Inscriptions} from './craft'
import {ALUMINUM,BOND,GLASS,LIGHT,TILE_BASE} from './mesh'
import {baseY,buff,coal,denim,endOpen,glass,halfSide as side,halfWidth as radius,head,
  lobbyFace,metal,moduleWidth as bay,pierOpen,pierWidth,posts,signs,sill,turn,
  whiteSteel,wingA,wingB,type Cross} from './plazaPlan'
import {brickPier,lobby} from './plazaWindows'

// A narrow glazed camera-facing notice beside the deeper main doors.
function directory(s:Section,x:number,level:number,v:number){
  s.box(x,level+1.49,v+.079,1.13,.906,.121,metal,ALUMINUM)
  s.face(x-.513,x+.513,level+1.087,level+1.894,v+.149,'#303e42')
  s.face(x-.433,x+.434,level+1.731,level+1.825,v+.161,'#9b7936')
  for(let j=0;j<5;j++){
    const y=level+1.157+j*.112
    s.face(x-.437,x+.32-.058*(j%3),y,y+.024,v+.157,'#cfc9ba')
  }
}

function recessed(s:Section,w:Cross,i:number,level:number,detail:boolean){
  const f=lobbyFace,top=head+.033
  const door=i%2===0||i===1&&w===wingA[1]||i===3&&w===wingB[0]
  if(door)lobby(s,-side,side,level,top,f,detail)
  else{
    s.face(-side,side,level-1.634,level+1.354,f,denim,TILE_BASE)
    s.face(-side,side,level+1.354,top,f,buff,BOND)
  }
  for(const d of signs){
    const t=s.turn(d*side,side,-d*turn)
    const a=d>0?side-f:0,b=d>0?0:f-side
    t.face(a,b,level-1.41,level+1.446,0,denim,TILE_BASE)
    t.face(a,b,level+1.446,top,0,buff,BOND)
  }
  if(!detail)return
  if(door){
    directory(s,2.062,level,f)
    s.box(0,level+2.958,f+.218,2.453,.078,.493,whiteSteel,ALUMINUM)
    if(level<6.7)s.ribbon(-1.156,1.156,level+3.131,head-.198,f+.017,2,glass,whiteSteel)
    s.box(-1.547,level+1.25,f+.071,.179,.287,.067,coal)
  }
  for(const d of signs){
    const x=d*4.61
    s.ribbon(x-1.197,x+1.197,level+1.12,level+2.47,f+.038,3,glass,sill,.062,level+1.694)
    if(level<6.7)
      s.face(x-1.193,x+1.193,level+2.675,head-.318,f+.051,glass,GLASS,3)
  }
}

function lamps(s:Section){
  for(const x of [-1.5,-.5,.5,1.5]){
    const u=bay*x
    s.box(u,head-.024,radius-1.588,.454,.079,.466,'#6a5439')
    s.box(u,head-.067,radius-1.588,.327,.031,.331,'#f6e7c8',LIGHT)
    s.box(u+bay/2,head-.009,radius-1.536,.021,.024,3.05,'#a6987d')
  }
}

// At each end the masonry terminates on five square piers. Moving
// behind them reveals the separate blue-black tile of the inner arcade.
export function arcade(s:Section,w:Cross,text?:Inscriptions) {
  const level=baseY(w)
  for(let i=0;i<4;i++){
    const t=s.turn(0,0,-i*turn)
    recessed(t,w,i,level,!!text)
    if(!endOpen(w,i))continue
    for(const x of posts){
      if(pierOpen(w,i,x))brickPier(t,x,radius,pierWidth,pierWidth,level,head)
    }
    if(text){
      lamps(t)
      const a=w===wingA[1]&&(i===0||i===1)
      const b=w===wingB[0]&&(i===0||i===3)
      if(a||b)text.put(t.at(0,head+.514,radius+.042),t.grid.angle,
        'SOCIAL  SCIENCE  PLAZA  '+(a?'A':'B'),3.054,.187,'#45342e')
    }
  }
}

