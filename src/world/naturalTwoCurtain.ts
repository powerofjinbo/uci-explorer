import type {Section} from './construction'
import type {Inscriptions} from './craft'
import {ALUMINUM,COATED_GLASS,DICHROIC,GLASS,LIGHT,WOOD,type Batch} from './mesh'
import {arcStart,awning,coping,curtainAngles,drum,entryPanes,entryStation,ground,hub,landingPanes,
  levels,lobbyGlass,polar,terrace} from './naturalPlan'
import {panel,pane,run,steel} from './naturalFacade'
import {glassPanel,lite} from './naturalTwoGlass'
import {naturalLobby} from './naturalTwoLobby'

const dark='#4c4844',silver='#b9b9ad',stile='#8b9090',wood='#a97b51'
const selected=(i:number,[a,b]:readonly [number,number])=>i>=a&&i<b

function cutDoor(t:Section,d:number,y:number,main:boolean,detail:boolean,film?:Batch){
  const head=y+(main?2.29:2.41),jamb=main?silver:wood,finish=main?ALUMINUM:WOOD
  const depth=main?.142:.206,w=(d-.135)/2
  t.block(0,.071,y,head,-depth,.038,jamb,finish)
  t.block(d-.071,d,y,head,-depth,.038,jamb,finish)
  t.block(.071,d-.071,head-.093,head,-depth,.038,jamb,finish)
  t.block(.043,d-.043,y-.043,y+.009,-depth,.116,'#b9b5a7',ALUMINUM)
  if(!detail){
    t.face(.071,d-.071,y+.009,head-.093,-depth,'#433731')
    return
  }
  // The campus photograph shows both glazed leaves against the reveals.
  // Keep their swing outside the clear walking strip through the portal.
  for(const side of [1,-1]){
    const x=side===1?.066:d-.066
    const swing=t.turn(x,.001,(side===1?1.456:Math.PI-1.456))
    const y0=y+.021,top=head-.114,foot=y+(main?.241:.296)
    for(const u of [.04,w-.04])swing.box(u,(y0+top)/2,0,.081,top-y0,.054,jamb,finish)
    swing.block(.08,w-.08,y0,foot,-.027,.027,jamb,finish)
    swing.block(.08,w-.08,top-.122,top,-.027,.027,jamb,finish)
    lite(swing,film,.08,w-.08,foot,top-.122)
    for(const k of [-1,1]){
      const v=k*.092
      swing.pipe([w-.123,y+.84,v],[w-.123,y+1.312,v],.014,steel,6)
      for(const h of [y+.858,y+1.291])
        swing.pipe([w-.123,h,v],[w-.123,h,k*.026],.013,steel,6)
    }
    swing.box(w/2,y+.967,-side*.089,w-.154,.054,.061,steel,ALUMINUM)
    swing.box(.017,top-.144,0,.083,.143,.082,dark,ALUMINUM)
    t.pipe([x+side*.022,top-.081,0],[x+side*.106,top-.058,.253],.016,steel)
    t.pipe([x+side*.106,top-.058,.253],[x+side*.33,head-.041,.038],.016,steel)
  }
  t.box(d/2,head+.011,.076,d+.086,.119,.147,jamb,finish)
  t.box(d/2,head+.024,.159,.336,.071,.054,'#34383a',ALUMINUM)
  for(const x of [-.118,.118])t.box(d/2+x,head+.13,-.174,.018,.263,.177,dark,ALUMINUM)
  t.box(d/2,head+.224,-.282,.358,.177,.089,'#b33922')
  t.face(d/2-.112,d/2+.112,head+.198,head+.246,-.235,'#ff8154',LIGHT)
}

function doors(s:Section,detail:boolean,film?:Batch){
  for(let i=0;i<4;i++){
    const main=i===0,[a,b]=main?entryPanes:landingPanes
    run(s,lobbyGlass[a],lobbyGlass[b],(t,d)=>cutDoor(t,d,levels[i],main,detail,film))
  }
  if(!detail)return
  // Brushed steel accessible-door station to the right of the main doors.
  const [x,z]=entryStation
  const t=s.turn(x,z,(curtainAngles[7]-90)*Math.PI/180)
  t.block(-.103,.103,ground,ground+1.139,-.066,.066,'#a9a69f',ALUMINUM)
  t.face(-.091,.091,ground+.847,ground+1.11,.071,'#385676')
  // Raised pictogram on the push plate, a rubber ring and a metal button.
  const mark='#e8eade',point=(x:number,h:number)=>t.at(x,ground+h,.077)
  const wheel=(a:number,r:number)=>point(-.016+r*Math.cos(a),.976+r*Math.sin(a))
  for(let i=0;i<11;i++){
    const a=1.91+.421*i,b=a+.427
    t.g.quad(wheel(a,.046),wheel(b,.046),wheel(b,.034),wheel(a,.034),mark)
  }
  t.face(-.023,.016,ground+1.052,ground+1.087,.078,mark)
  t.face(-.017,-.003,ground+.986,ground+1.049,.078,mark)
  t.face(-.012,.033,ground+1.017,ground+1.029,.078,mark)
  t.face(-.016,.032,ground+.982,ground+.995,.078,mark)
  t.g.quad(point(.021,.987),point(.052,.941),point(.069,.941),point(.032,.995),mark)
  t.box(0,ground+.886,.082,.113,.052,.022,'#393d42',ALUMINUM)
  t.box(0,ground+.886,.096,.099,.041,.015,'#bfc5c2',ALUMINUM)
  t.box(0,ground+.063,0,.252,.126,.164,dark,ALUMINUM)
}

function curvedGlass(s:Section,detail:boolean,film?:Batch){
  for(let i=0;i<lobbyGlass.length-1;i++){
    run(s,lobbyGlass[i],lobbyGlass[i+1],(t,d)=>{
      const main=selected(i,entryPanes),landing=selected(i,landingPanes)
      if(!main)t.face(0,d,ground-.54,ground+.051,0,'#76746a',ALUMINUM)
      for(let k=0;k<4;k++){
        const y=levels[k],portal=k===0?main:landing
        const sill=y+(portal?(k?2.41:2.29):.052)
        const head=k===3?29.18:k===0?15.163:levels[k+1]-.771
        const top=k===3?(landing?terrace:coping+.023):levels[k+1]+(landing?-.035:.052)
        lite(t,film,0,d,sill,head,-.003,k===0?GLASS:COATED_GLASS,pane)
        // Folded metal covers the mullion splices at each floor. The
        // panels remain visible below the two-storey lobby opening.
        t.face(0,d,head,top,.014,panel,ALUMINUM,-1,-1)
        if(!detail)continue
        t.face(d,0,head,top,-.081,'#848585',ALUMINUM,-1,-1)
        for(const h of k===3&&landing?[head]:[head,top])t.box(d/2,h,-.023,d+.006,.04,.119,'#797f7e',ALUMINUM)
        for(const h of k===0?[12.553,14.062]:[y+.838,y+2.841]){
          if(h>sill+.083)t.box(d/2,h,-.028,d,.045,.118,k?dark:stile,ALUMINUM)
        }
        const join=i===(k?landingPanes:entryPanes)[0]+1
        const h=join?sill:y+.052
        const stop=landing&&k<3?top+.088:top
        t.box(0,(h+stop)/2,-.036,.041,stop-h,.136,dark,ALUMINUM)
        t.box(0,(h+stop)/2,.031,.025,stop-h,.009,stile,ALUMINUM)
      }
      if(landing)return
      t.lid(0,d,-.292,.062,coping+.026,'#b2b5b0',ALUMINUM)
      t.face(d,0,terrace,coping+.026,-.291,panel,ALUMINUM)
    })
  }
}

export function rotunda(s:Section,detail:boolean,text?:Inscriptions,film?:Batch){
  curvedGlass(s,detail,film)
  doors(s,detail,film)
  if(detail)naturalLobby(s,film)
  if(text){
    const a=-6.06,[u,v]=polar(drum+.043,a)
    text.put(s.at(u,13.09,v),s.grid.angle+(a-90)*Math.PI/180,'NATURAL SCIENCES II',1.921,.129,'#f3f5f1')
  }
}

export function glassAwning(s:Section,detail:boolean,film?:Batch){
  const n=6,y=16.24,h=16.431
  const edges=[arcStart-.361,...Array.from({length:n+1},(_,i)=>.205-i*5.265)]
  const pt=(d:number,t:number,y:number)=>{const [u,v]=polar(d,t);return s.at(u,y,v)}
  for(let i=1;i<edges.length;i++){
    const a=edges[i-1]-.049,b=edges[i]+.049
    glassPanel(s,film,pt(drum+.051,b,y),pt(drum+.051,a,y),pt(awning,a,h),pt(awning,b,h),
      '#91b1a6',DICHROIC,ALUMINUM)
    run(s,polar(awning,a),polar(awning,b),(q,d)=>{
      q.box(d/2,h-.104,-.036,d+.029,.185,.088,'#a3afa7',ALUMINUM)
      if(detail)q.box(d/2,h-.028,.018,d+.023,.022,.039,'#d0d7cf',ALUMINUM)
    })
  }
  if(!detail)return
  for(const a of edges){
    const t=s.turn(...hub,a*Math.PI/180)
    t.pipe([drum,15.723,0],[awning-.224,16.259,0],.052,'#515956')
    t.pipe([drum,16.179,0],[awning-.028,16.362,0],.045,'#69726e')
    for(const x of [drum+.23,awning-.703]){
      const y=16.168+.056*(x-drum)
      t.box(x,y+.038,0,.18,.157,.089,'#b5b9b2',ALUMINUM)
      t.box(x,y+.122,0,.139,.014,.136,'#65685c')
    }
  }
}
