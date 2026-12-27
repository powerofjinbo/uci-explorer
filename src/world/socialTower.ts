import {Section} from './construction'
import {type Batch, ALUMINUM, GLASS, LIGHT, LOUVER, RIBS, SANDSTONE, FORMED} from './mesh'
import {pier,type Inscriptions} from './craft'
import {socialGrid} from './surveySites'
import {towerCrown} from './socialRoofs'
import {bay,bronze,chalk,cream,dark,endFace,floor,fog,glass,grey,grout,light,ninety,
  pavement,plusMinus,shade,shades,towerEnd,towerFace,towerFin,towerRoof,towerWidth,
  towerWindow,white,zinc} from './socialPlan'

// The white hood is cast as a horizontal shelf with upstands at the
// back. The deeper vertical cheeks stop below it, casting a second shadow
// on the glass. All five storeys follow the same 36-bay screen.
function sunscreen(s:Section,detail:boolean){
  const w=towerWidth,d=towerWindow
  const edge=towerFin
  s.block(-w,w,14.681,towerRoof-.008,7.994,d-.131,shade,SANDSTONE)
  s.block(-w,w,14.624,15.717,d-.146,9.113,white,SANDSTONE)
  s.block(-w-.04,w+.04,14.542,14.702,8.063,10.023,cream,SANDSTONE)
  s.box(0,14.581,10.029,2*w,.092,.043,fog)
  if(!detail){
    s.face(-w,w,15.575,34.296,d,cream,RIBS,36,5)
    s.block(-w,w,34.187,35.44,d-.068,9.033,white)
    for(const top of shades)s.box(0,top-.082,9.708,2*w,.164,1.609,white)
    return
  }
  const {at,g,box}=s
  for(let j=0;j<shades.length;j++){
    const head=shades[j],foot=head-1.926,cap=head-.184
    const cornice=j===shades.length-1
    s.face(-w,w,foot,cap,d,glass,GLASS,36)
    // Flared sill, dark flashing and a set-back stripe below the hood.
    pier(g,at,0,[[foot-.237,2*w,d-.155,9.281],
        [foot+.018,2*w,d-.134,9.341],[foot+.268,2*w,d-.128,d+.037]],cream)
    box(0,foot+.266,d+.024,2*w,.043,.091,bronze,ALUMINUM)
    box(0,cap-.043,d+.04,2*w,.09,.147,grey)
    s.block(-w,w,cap,head,d-.311,edge,white,SANDSTONE)
    box(0,head-.166,edge+.014,2*w+.022,.026,.049,'#a39788')
    // The recesses between the triangular horn ends read clearly in
    // grazing light. A thin cut below the fascia makes a real drip edge.
    s.block(-w,w,head-.025,cornice?36.187:head+1.701,d-.148,9.159,white,SANDSTONE)
    const r=cornice?35.286:head+1.264
    s.face(-w,w,r-.011,r+.012,9.163,'#b8ad99')
    for(let k=0;k<=36;k++){
      const u=bay*(k-18)
      const width=k===0||k===36?.171:.122
      pier(g,at,u,[[foot-.038,width+.027,d-.08,9.369],[foot+.187,width,d-.072,9.827],
                      [cap+.012,width,d-.072,10.019]],chalk)
      pier(g,at,u,[[head-.011,width+.01,9.138,10.007],[head+.514,width,9.143,9.963],
                      [head+.623,width,9.147,9.922]],chalk)
      if(k===36)continue
      const m=u+bay*.5
      box(m,foot+.997,d+.036,.037,1.437,.067,bronze)
      // A narrow return at either side of the inset sash.
      for(const sign of plusMinus)box(m+sign*.668,foot+.988,d+.032,.067,1.481,.081,grey)
      if((k+3*j)%8===2)box(m,cap-.139,d+.055,1.23,.102,.049,'#bea988')
    }
  }
  box(0,36.193,9.045,w*2+.047,.119,.391,chalk)
  box(0,35.801,9.221,w*2+.047,.043,.128,cream)
  for(let i=0;i<9;i++){
    const u=(i-4)*6.096
    box(u,14.532,9.364,.194,.027,.197,grey)
    box(u,14.507,9.364,.144,.025,.148,light,LIGHT)
  }
}

function podium(s:Section,detail:boolean,text?:Inscriptions){
  const w=towerWidth
  // Behind the two public levels the tall narrow windows line up
  // vertically with the sun-breakers on the five floors above.
  for(const [low,high] of [[pavement,10.351],[floor,14.681]]){
    const d=8.346
    s.block(-w,w,low-.375,high,6.569,d-.091,cream,SANDSTONE)
    const y=low+.315,top=high-.763
    if(!detail){
      s.face(-w,w,y,top,8.444,white,RIBS,36)
      continue
    }
    s.face(-w,w,y,top,d,glass,GLASS,36)
    s.block(-w,w,low-.295,y,d-.125,8.593,cream,SANDSTONE)
    s.block(-w,w,top,high,d-.108,8.597,white,SANDSTONE)
    for(let k=-18;k<=18;k++){
      const u=k*bay
      const opening=k===-8||k===7
      s.box(u,.5*(y+top),8.381,opening?.16:.475,top-y+.012,.412,white,SANDSTONE)
      if(k<18)s.box(u+.762,y+.09,8.384,1.033,.174,.067,bronze)
    }
    for(const u of [-8,8]){
      const x=u*bay
      s.block(x-1.338,x+1.338,low,high-.416,8.592,8.679,shade,SANDSTONE)
      s.ribbon(x-1.053,x+1.053,low+.03,low+2.776,8.702,2,'#293d42',bronze,.073,low+2.208)
      for(const side of plusMinus)s.pipe([x+side*.141,low+.827,8.821],[x+side*.141,low+1.362,8.821],.022,zinc)
      s.box(x,low+2.958,8.851,2.127,.294,.088,dark)
      text?.put(s.at(x,low+2.957,8.903),s.grid.angle,'SOCIAL  SCIENCE  TOWER',1.907,.151,'#f5eddb')
    }
  }
}

// An inset return in the gap between the two stair towers ties back
// to the main roof. The main slab and the four corner wells are distinct.
function ends(s:Section,detail:boolean){
  for(const side of plusMinus){
    const t=s.turn(0,0,side*-ninety)
    t.block(-3.06,3.06,pavement-1.711,35.298,26.981,28.374,cream,SANDSTONE)
    const a=endFace
    for(let k=0;k<7;k++){
      const y=[pavement,floor,14.731,18.546,22.356,26.166,29.976][k]
      const top=k===6?35.311:y+3.765
      t.block(-3.068,3.068,y,top-.383,28.362,28.528,shade,LOUVER)
      t.block(-3.06,3.06,top-.429,top,28.307,a,cream,SANDSTONE)
      if(detail){
        t.ribbon(-2.831,2.831,y+.336,top-.505,28.586,4,'#354044',grey,.057)
        for(let i=-3;i<=3;i++)t.box(.878*i,top-.638,29.213,.047,.583,1.034,grey)
        t.box(0,top-.471,a-.066,6.066,.071,.126,grey)
      }
    }
  }
  for(const side of plusMinus)for(const dir of plusMinus){
    const a=side*30.488
    const q=s.turn(a,dir*6.137)
    const height=side===-1&&dir===1?38.197:35.316
    q.block(-3.048,3.048,pavement-2.341,height,-3.078,3.078,white,SANDSTONE)
    if(!detail)continue
    const end=q.turn(0,0,-side*ninety)
    const outer=q.turn(0,0,dir===1?0:Math.PI)
    for(const y of [floor,14.738,18.549,22.358,26.165,29.983,33.811,35.296]){
      end.face(-3.049,3.049,y-.009,y+.009,3.054,'#bbb4a6')
      outer.face(-3.044,3.044,y-.009,y+.009,3.086,'#bdb4a6')
    }
    outer.box(side*dir*2.875,22.076,3.081,.09,31.48,.033,'#d3cebe')
    outer.box(-side*dir*2.907,22.076,3.084,.061,31.46,.07,'#e5e1da')
    end.box(0,9.343,3.074,5.84,.063,.089,grout)
    if(side>0&&dir>0){
      end.ribbon(-2.189,-1.069,floor+.019,13.195,3.085,1,'#304246',grey)
      end.box(-1.629,13.355,3.24,1.286,.138,.456,white)
    }
  }
}

export function socialTower(g:Batch,text?:Inscriptions){
  const s=new Section(g,socialGrid)
  s.block(-towerWidth,towerWidth,pavement-1.279,towerRoof-.081,-7.998,7.998,cream,FORMED)
  s.block(-towerEnd+.362,towerEnd-.362,10.249,floor-.051,-towerFace,towerFace,cream,SANDSTONE)
  for(const side of plusMinus){
    const f=s.turn(0,0,side===1?0:Math.PI)
    sunscreen(f,!!text)
    podium(f,!!text,text)
  }
  ends(s,!!text)
  towerCrown(s,!!text)
}
