import type { Section } from './construction'
import { ALUMINUM, BRICK, BRONZE, FORMED, GLASS, LIGHT, LOUVER, MASONRY, SOLDIERS } from './mesh'
import { pier } from './craft'
import { channelLetters } from './studentLetters'
import { awningFoot, awningReach, awningTop, bandFoot, bandLedge, bandStep, copingY, courtFace, floors, glassFour, halfBay, officeGlass, plinthTop, sideDoor, sides, sillFive, sillThree, stairDepth, stairNorth, terraceY, wingFace } from './brenHallPlan'

const stone='#c1927a',stoneBand='#c4967a',coping='#e4dac6',brick='#9f6a58',slate='#8a8c90'
const frame='#4b5258',panel='#6d747b',glass='#678393',ochre='#92633a',seam='#d9c7ad',plinth='#a08b78'

// Each level band is a flat fascia below a projecting, weathered course.
// The overhang draws the dark line that runs around the whole building.
function band(s:Section,a:number,b:number,floor:number,detail:boolean){
  const foot=floor+bandFoot,step=floor+bandStep,ledge=floor+bandLedge
  s.block(a,b,foot,detail?step:step+.08,-.08,detail?.06:.08,stoneBand,FORMED)
  if(!detail)return
  const p=s.at,front=step+.045
  s.block(a,b,step,front,-.08,.1,stoneBand,FORMED)
  s.g.quad(p(b,front,.1),p(b,ledge,0),p(a,ledge,0),p(a,front,.1),stoneBand,FORMED,-1,-1)
}

// Two lights share a broad central mullion with a recessed face.
function windows(s:Section,a:number,b:number,y:number,top:number,detail:boolean,lights=2){
  if(!detail){s.face(a,b,y,top,-.09,glass,GLASS,lights);return}
  const m=(a+b)/2,w=b-a,h=top-y
  s.face(a,b,y,top,-.16,glass,GLASS,lights)
  for(const u of [a+.035,b-.035])s.box(u,y+h/2,-.105,.07,h,.13,frame,ALUMINUM)
  if(lights>1){
    s.box(m,y+h/2,-.12,.2,h,.09,'#58616a',ALUMINUM)
    for(const u of [m-.09,m+.09])s.box(u,y+h/2,-.095,.055,h,.13,frame,ALUMINUM)
  }
  for(const v of [y+.035,top-.035])s.box(m,v,-.105,w,.07,.13,frame,ALUMINUM)
  s.box(m,top-.51,-.11,w,.055,.11,frame,ALUMINUM)
}
function sill(s:Section,a:number,b:number,top:number,detail:boolean){
  s.block(a-(detail?.05:0),b+(detail?.05:0),top-.11,top,-.2,.1,'#e6dfd1')
}
function metal(s:Section,a:number,b:number,y:number,top:number,detail:boolean){
  if(!detail){s.face(a,b,y,top,-.08,panel,ALUMINUM);return}
  s.block(a,b,y,top,-.17,-.06,panel,ALUMINUM)
  s.box((a+b)/2,(y+top)/2,-.058,.018,top-y,.012,'#444b51')
}

export function elevation(s:Section,i:number,length:number,detail:boolean){
  const {bays,slot,half}=sides[i]
  const paired=bays.map(u=>[u-halfBay,u+halfBay])
  const cuts=(j:number)=>[...paired.map(([a,b])=>[a,b,0]),...(half&&j>1?[[...half,1]]:[]),
    ...(slot?.floors.includes(j)?[[slot.from,slot.to,2]]:[])].sort((a,b)=>a[0]-b[0])
  for(let j=1;j<5;j++){
    const y=j===1?15.79:floors[j]+bandFoot,top=floors[j+1]+bandFoot
    // The last masonry storey stands slightly behind those below.
    const face=j===4?-.045:.009
    const tone=j===1?brick:stone,finish=j===1?BRICK:FORMED
    let last=0
    const field=(a:number,b:number)=>{
      if(b-a<.002)return
      s.block(a,b,y,top,-.274,face,tone,finish)
      if(j>1)return
      // One slate soldier course, and a taller pair behind the awnings.
      if(!detail){
        for(const [v,h] of [[17.34,.21],[15.8,.39]])s.face(a,b,v,v+h,.02,slate,SOLDIERS)
        return
      }
      for(const [v,h] of [[17.34,.21],[15.8,.19],[16,.19]])s.block(a,b,v,v+h,-.05,.017,slate,SOLDIERS)
    }
    for(const [a,b,kind] of cuts(j)){
      field(last,a)
      last=b
      const lights=kind===1?1:2
      if(kind===2){
        const foot=j===1?16.62:j===2?sillThree:j===3?glassFour-.05:sillFive
        s.block(a,b,j===1?15.7:y,foot-(j===1?0:.11),-.274,j===1?.024:face,stone,FORMED)
        if(j>1)sill(s,a,b,foot,detail)
      }else if(j===1){
        // Awnings hang below the windows on the three court-side walls only.
        const shaded=i<2||i===8
        if(shaded)s.block(a,b,15.79,16.57,-.26,-.165,'#33383c')
        metal(s,a,b,shaded?16.55:15.79,officeGlass,detail)
        windows(s,a,b,officeGlass,top,detail,lights)
      }else if(j===2){
        s.block(a,b,y,sillThree-.11,-.274,face,stone,FORMED)
        sill(s,a,b,sillThree,detail)
        windows(s,a,b,sillThree,top,detail,lights)
        // Metal carries the third and fourth floors across the band.
        metal(s,a,b,top,glassFour,detail)
      }else if(j===3)windows(s,a,b,glassFour,top,detail,lights)
      else{
        s.block(a,b,y,sillFive-.11,-.274,face,stone,FORMED)
        sill(s,a,b,sillFive,detail)
        windows(s,a,b,sillFive,top,detail,lights)
      }
    }
    field(last,length)
    if(j===1)continue
    let from=-.06
    if(j===3)for(const [a,b,kind] of cuts(3)){
      if(kind===2)continue
      if(a>from)band(s,from,a,floors[3],detail)
      from=b
    }
    band(s,from,length+.06,floors[j],detail)
  }
  band(s,-.06,length+.06,terraceY,detail)
  s.block(0,length,terraceY+bandFoot,copingY-.12,-.3,-.045,stone,FORMED)
  s.block(-.12,length+.12,copingY-.12,copingY,-.44,.13,coping)
  ground(s,i,length,detail)
}

function ground(s:Section,i:number,length:number,detail:boolean){
  if(i===0)return
  if(i===1||i===8){
    const {bays,slot}=sides[i],floor=i===1?10.46:11.5
    const open=[[slot!.from,slot!.to],...bays.map(u=>[u-halfBay,u+halfBay]),...(i===8?[sideDoor]:[])]
    let last=0
    for(const [k,[a,b]] of open.entries()){
      masonry(s,last,a,plinthTop,detail)
      last=b
      const end=i===8&&k===4
      awning(s,a-(k?.43:.37),b+(end?.2:.43),detail)
      if(k)recess(s,a,b,floor,detail,end)
    }
    if(i===8)s.block(sideDoor[0]-.05,length,16.34,16.54,-.04,.017,'#935c4d',SOLDIERS)
    masonry(s,last,length,plinthTop,detail)
    return
  }
  const low=i===2?plinthTop:14.07
  masonry(s,0,length,low,detail)
  for(const u of sides[i].bays){
    if(i===5&&u<11)s.block(u-1.559,u+1.559,low+.02,15.4,.012,.052,'#595f60',LOUVER)
    else if(!detail)s.face(u-1.572,u+1.572,low+.02,15.4,.03,glass,GLASS,2)
    else{
      s.turn(0,.167).ribbon(u-1.572,u+1.572,low+.02,15.4,-.143,2,glass,frame,.074,15.009)
      sill(s,u-1.593,u+1.593,low+.03,detail)
    }
  }
}

// Split-face base with a bevelled stone cap.
function masonry(s:Section,a:number,b:number,top:number,detail:boolean,back=-.479){
  if(b-a<.02)return
  s.block(a,b,top-.03,15.8,back,.009,brick,BRICK)
  s.block(a-.09,b+.09,9.117,top-.2,back-.03,.1,plinth,MASONRY)
  cap(s,a,b,top,detail,back)
}
function cap(s:Section,a:number,b:number,top:number,detail:boolean,back:number){
  if(!detail){s.block(a-.12,b+.12,top-.2,top-.03,back-.06,.14,coping);return}
  const w=b-a
  pier(s.g,s.at,(a+b)/2,[[top-.2,w+.25,back-.06,.145],[top-.1,w+.25,back-.06,.145],[top,w+.03,back+.02,.025]],coping)
}

// Closed service bays have rendered panels with two pale reveals. The bay
// beside the stair also gives onto a deeper pair of doors.
function recess(s:Section,a:number,b:number,floor:number,detail:boolean,service:boolean){
  const depth=.75,top=15.62,stop=service?b-1.55:a
  s.face(stop,b,floor,top,-depth,ochre,FORMED)
  s.block(a,b,top,15.8,service?-2.4:-depth,.0,'#6b4d3a')
  s.lid(a,b,service?-2.4:-depth,.02,floor,'#6d4a42')
  s.block(a-.2,a,floor,top,service?-2.4:-depth,-.4,brick,BRICK)
  s.block(b,b+.2,floor,top,-depth,-.4,brick,BRICK)
  if(detail)for(const y of [13.66,14.31])s.box((stop+b)/2,y,-depth+.012,b-stop,.032,.02,seam)
  if(!service)return
  s.block(stop-.12,stop,floor,top,-2.4,-depth,'#7a5535',FORMED)
  s.face(a,stop,floor,top,-2.3,'#5d4330',FORMED)
  s.block(a+.04,stop-.13,floor+.02,13.7,-2.3,-2.24,'#b9b5ab',ALUMINUM)
  if(detail)s.box((a+stop)/2-.05,(floor+13.7)/2,-2.235,.02,2.18,.012,'#5f605c')
}

// Blades run along the wall between tapering ribs. Daylight reaches the
// paving through them, unlike a solid sheet.
export function awning(s:Section,left:number,right:number,detail:boolean){
  const w=right-left,m=(left+right)/2,d=awningReach,mid=(awningTop+awningFoot)/2
  if(!detail){
    s.box(m,mid,d/2,w,awningTop-awningFoot,d,frame)
    return
  }
  for(let j=0;j<9;j++)s.box(m,15.735,.1+(d-.2)*(j+.5)/9,w-.08,.03,.118,'#87909a',ALUMINUM)
  // A thin lip overhangs the main channel on the three open sides.
  s.box(m,mid-.025,d-.035,w,.16,.07,frame,ALUMINUM)
  s.box(m,awningTop-.025,d-.03,w+.05,.05,.11,'#59626a',ALUMINUM)
  for(const u of [left+.035,right-.035]){
    s.box(u,mid-.025,d/2,.07,.16,d-.08,frame,ALUMINUM)
    s.box(u,awningTop-.025,d/2,.11,.05,d-.06,'#59626a',ALUMINUM)
  }
  s.box(m,mid,.05,w,.19,.09,frame,ALUMINUM)
  const n=Math.max(2,Math.round(w/.62))
  for(let j=1;j<n;j++)s.box(left+w*j/n,15.655,d/2,.055,.12,d-.1,'#3d4449',ALUMINUM)
}

export function arcade(s:Section,detail:boolean){
  const side=s.turn(wingFace,stairNorth,-Math.PI/2),length=stairNorth+29.061
  const {bays,slot}=sides[0]
  const openings=[...bays.map(u=>[u-halfBay,u+halfBay]),[slot!.from,slot!.to]]
  const back=-3.1,end=length-stairDepth
  side.block(0,end,9.247,15.8,back-.3,back,ochre,FORMED)
  side.block(0,end,15.56,15.8,back,0,'#7d6251')
  // Brick piers with projecting bases stand clear of the inner wall.
  let last=0
  for(const [a,b] of openings){
    masonry(side,last,a,plinthTop,detail,-1.15)
    last=b
    awning(side,a-.43,Math.min(b+.43,length-.03),detail)
  }
  masonry(side,last,length,plinthTop,detail,-.8)
  // The two stairs close the ends of the covered walk.
  side.block(end-.12,end,9.247,15.8,back,-1.15,'#a4745a',FORMED)
  side.block(-.02,.08,9.247,15.8,back-.3,-1.1,ochre,FORMED)
  if(!detail)return
  for(const y of [13.05,13.745])side.box(end/2,y,back+.012,end,.03,.02,seam)
  for(const [a,y] of [[.716,11.53],[9.2,10.785],[16.4,10.785]]){
    const b=a+.947
    side.block(a-.05,b+.05,y,y+2.24,back,back+.03,'#4c4238')
    side.block(a,b,y+.02,y+2.19,back,back+.06,'#b9b5ab',ALUMINUM)
    side.block(b-.28,b-.19,y+1.28,y+1.88,back,back+.066,'#22282b')
    side.block(b-.16,b-.06,y+.93,y+1.26,back,back+.08,'#2e3234',ALUMINUM)
    side.box(b-.19,y+1.08,back+.11,.13,.025,.03,'#c5c4bc',ALUMINUM)
    side.block(b-.62,b-.42,y+1.42,y+1.55,back,back+.068,'#5a2f28')
  }
  // Dark wall lights, lit from beneath, just above the upper reveal.
  for(const u of [3.75,9.6,15.7]){
    side.block(u-.235,u+.235,13.83,14.05,back,back+.17,'#26292b',ALUMINUM)
    side.block(u-.2,u+.2,13.785,13.83,back+.02,back+.15,'#ffe9c2',LIGHT)
  }
  // Cast dedication plaque on the pier by the entrance. Its wording is
  // not legible in the source photographs.
  side.block(.526,1.238,12.82,13.41,-.01,.035,'#43342b',BRONZE)
  side.block(.556,1.208,12.85,13.38,0,.041,'#33281f',BRONZE)
}

// Raised bronze capitals, equal in size on the court and the Ring Road.
export function signs(s:Section){
  for(const [u,v,y] of [[13.24,courtFace,21.53],[-.25,-29.061,18.57]])
    channelLetters(s.turn(u,v,Math.PI),'DONALD BREN HALL',4.53,y,.335,.012,'#4a3830','#332620','#2a1f1a',.05)
}
