import {Section} from './construction'
import {ALUMINUM,BOND,FORMED,GLASS_BLOCK,SANDED,type XYZ} from './mesh'
import {sansLetters,sansWidth} from './sansLetters'
import {steelTube} from './bridgeSteel'
import {artsAxis,artsEnd,artsGrade,humanitiesEnd} from './artsBridgeSite'

const jade='#4d7b7a',steel='#3c6365',shade='#304f55',edge='#648a86'
const cream='#c3b399',clay='#ad684a',bed='#946048',cast='#b68061'

// The brick piers present a corner to the walk. Five projecting
// courses taper with the pier. The glazing sits behind the coping.
function lantern(s:Section,y:number,top:number){
  const cap=top-.865
  const radius=(h:number)=>.81-.066*(h-y)/(cap-y)
  const belt=[y-.035,...[.645,1.25,1.855,2.46,3.065].map(h=>y+h),cap-.121]
  for(let i=1;i<belt.length;i++){
    const a=belt[i-1],b=belt[i],w=radius(b)
    s.box(0,(a+b)*.5,0,w,b-a,w,i%2?clay:'#a96143',BOND)
    if(i===belt.length-1)continue
    s.box(0,b-.009,0,w+.064,.103,w+.064,cast)
    s.box(0,b-.069,0,w+.036,.017,w+.036,bed)
    s.box(0,b+.046,0,w+.061,.009,w+.061,'#c99976')
  }
  s.box(0,cap-.064,0,.851,.133,.851,cast)
  s.box(0,cap-.118,0,.789,.058,.789,bed)
  s.box(0,cap+.006,0,.817,.023,.817,cream,SANDED)
  s.box(0,(cap+top)*.5,0,.797,top-cap-.025,.797,'#b5cccc',GLASS_BLOCK,4,4)
  s.box(0,top-.01,0,.821,.024,.821,'#becac7',ALUMINUM)
  // A small double-flange plate is set into the masonry at hand height.
  for(const k of [-1,1]){
    s.box(0,y+1.478,.402*k,.13,.091,.019,'#8d8985',ALUMINUM)
    s.box(0,y+1.478,.415*k,.096,.037,.01,'#474949')
  }
}

function canopy(s:Section,top:number){
  const bottom=top-.548
  const tube=(a:XYZ,b:XYZ,w:number,h:number,c=steel)=>steelTube(s.g,s.at(...a),s.at(...b),w,h,c,shade)
  // Three framed bays with a separate small-bar screen above them.
  for(const x of [-2.034,-.678,.678,2.034]){
    s.box(x,top-.131,0,.089,.131,4.301,shade,ALUMINUM)
    s.box(x,top-.08,0,.138,.029,4.35,jade,ALUMINUM)
    s.box(x,top-.191,0,.136,.024,4.305,steel,ALUMINUM)
    for(const sign of [-1,1]){
      tube([x,bottom+.035,0],[x,top-.152,1.91*sign],.077,.069,jade)
      s.box(x,bottom+.232,sign*.964,.041,.156,.057,steel)
    }
  }
  for(const z of [-2.15,0,2.15]){
    s.box(0,top-.052,z,4.224,.107,.066,edge,ALUMINUM)
  }
  for(let i=1;i<30;i++)if(i%10)
    s.box(.1356*(i-15),top-.021,0,.016,.045,4.262,jade,ALUMINUM)
  for(let j=-10;j<=10;j++){
    if(!j)continue
    s.box(0,top-.052,.196*j,4.029,.033,.019,steel,ALUMINUM)
  }
  s.box(0,bottom+.041,0,4.491,.144,.145,shade,ALUMINUM)
  s.box(0,bottom-.033,0,4.494,.027,.206,steel,ALUMINUM)
  for(const sign of [-1,1]){
    const x=sign*1.992
    // Knee braces stay behind the trellis fascia in views from the path.
    for(const h of [-1,1])tube([x,bottom+.041,0],[x,top-.103,h*.81],.108,.092,jade)
    s.box(x,bottom+.103,0,.233,.246,.321,jade,ALUMINUM)
    for(const side of [-1,1]){
      const p=s.turn(x,.175*side,side===1?0:Math.PI)
      p.box(0,bottom+.098,0,.314,.269,.027,edge,ALUMINUM)
      for(const u of [-.091,.091])for(const h of [.037,.172])
        p.pipe([u,bottom+h,.011],[u,bottom+h,.036],.016,shade,6)
    }
  }
}

// HIB entrance photograph, viewed from the bridge. Three short hangers
// carry the panel just inboard of the south edge of the canopy.
function humanitiesPanel(s:Section){
  const p=s.turn(0,2.13,Math.PI)
  const edge='#465f77',blue='#135eaf',white='#f6f6eb'
  for(const x of [-1.63,0,1.63]){
    p.box(x,3.351,0,.052,.238,.044,edge,ALUMINUM)
    p.box(x,3.449,.012,.141,.044,.134,steel,ALUMINUM)
    p.box(x,3.245,-.037,.079,.121,.032,edge,ALUMINUM)
  }
  p.box(0,2.925,0,4.03,.67,.047,edge,ALUMINUM)
  p.box(0,2.927,.0235,4.028,.665,.008,blue)
  const title='HUMANITIES',width=2.62,h=.281
  const tracking=(100*width/h-sansWidth(title,0))/(title.length-1)
  sansLetters(p,title,-width/2,2.823,h,white,.003,.0275,tracking)
}

export function artsGates(s:Section){
  for(const v of [61.05,humanitiesEnd]){
    const north=v<humanitiesEnd,y=artsGrade(v)
    const p=s.turn(artsAxis(v),v)
    const top=north?2.84:3.52
    canopy(p,top)
    if(!north)humanitiesPanel(p)
    for(const side of [-1,1]){
      lantern(p.turn(side*2.48,0,Math.PI/4),y,north?3.805:4.415)
      // The pier bears on a ledge beyond the throat of the bridge.
      const a=north?artsEnd-v:-.678,b=north?.684:0
      p.block(side*2.385-.685,side*2.385+.685,y-.471,y-.018,a,b,cream,FORMED)
      p.box(side*2.373,y-.257,0,1.22,.35,.728,bed,BOND)
    }
    // Keep the Peltason traffic lanes clear of the bridge bearings.
    p.box(0,y-.499,0,6.13,.459,.771,'#bdab93',FORMED)
    p.box(0,y-.751,0,5.989,.058,.693,'#ae9881',FORMED)
    const ground=north?-7.433:-5.081
    for(const sign of [-1,1]){
      const x=2.274*sign
      p.block(x-.498,x+.498,ground,y-.682,-.371,.371,clay,BOND)
      p.box(x,y-.854,0,1.062,.183,.802,'#baaa97',SANDED)
      p.box(x,ground+.34,0,1.101,.686,.893,'#aa9584',FORMED)
    }
  }
}
