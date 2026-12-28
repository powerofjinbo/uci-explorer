import {Section} from './construction'
import type {Inscriptions} from './craft'
import {ALUMINUM,GLASS,LIGHT,LOUVER,SANDED,type Batch} from './mesh'
import {cultureGrid} from './surveySites'
import {
  bentWest,branchZ,crossWall,eastWall,entryAngle,entryOrigin,entryReturn,
  highNose,highZ,hingeX,notch,rearZ,studioNose,studioZ,westWall,yardX,yardZ,
} from './culturalPlan'
import {cap,clay,fascia,glazing,nickel,paint,rail,sand,tar,teak} from './culturalMaterials'
import {culturalCourt} from './culturalCourt'
import {culturalEntry} from './culturalEntry'
import {culturalFins} from './culturalFins'
import {culturalRoof} from './culturalRoof'

type Opening=[left:number,right:number,sill:number,head:number,lights:number,transom?:number]
const rect=Math.PI/2
const westTurn=Math.atan2(1,.16422)

// Recess the glazing within a continuous return. These elevations have
// fewer reliable photographs than the lobby. Window counts on the service
// side are approximate. Leave opaque sections between the separate rooms.
function elevation(t:Section,w:number,base:number,h:number,openings:Opening[],detail:boolean,
                   color=clay,depth=.272){
  const fill=(a:number,b:number,y:number,hi:number)=>{
    if(b-a>.001&&hi-y>.001)t.block(a,b,y,hi,-depth,0,color,SANDED)
  }
  let end=0
  for(const [a,b,sill,top,n,transom] of openings){
    fill(end,a,base,h)
    fill(a,b,base,sill)
    fill(a,b,top,h)
    t.ribbon(a,b,sill,top,-depth+.053,n,glazing,rail,.069,transom)
    t.box(.5*(a+b),sill,-.077,b-a+.081,.065,.343,paint,ALUMINUM)
    if(detail){
      t.box((a+b)/2,top+.018,-.13,b-a+.071,.047,.307,teak,ALUMINUM)
      for(const x of [a,b])t.box(x,(sill+top)/2,-.158,.066,top-sill,.197,tar,ALUMINUM)
      if(sill<.55||sill>2&&sill<2.42)for(const x of [(a+b)/2-.125,(a+b)/2+.125])
        t.pipe([x,sill+.876,-.072],[x,sill+1.18,-.072],.018,nickel)
    }
    end=b
  }
  fill(end,w,base,h)
  if(!detail)return
  for(let j=1;j<w/3.717;j++)
    t.box(j*3.717,h-.19,.002,.009,.338,.01,teak)
}

function office(s:Section,detail:boolean){
  const y=5.935,angle=Math.PI
  // Roofs meet along the skew entrance return. A lowered strip at the
  // join hides the membrane edge above the offices.
  const t=s.turn(0,studioZ)
  t.block(entryReturn[0],hingeX,5.359,6.272,-.256,.026,clay,SANDED)
  t.block(hingeX-.174,hingeX,1.058,6.262,notch[1]-studioZ,.011,clay,SANDED)
  // The wall beside the short porch projects past the angled offices.
  // Its round nose is visible above the grille in both entrance views.
  t.block(studioNose,entryReturn[0]+.091,1.545,4.934,-.166,.166,sand,SANDED)
  t.block(studioNose,entryReturn[0]+.091,4.934,6.247,-.166,.166,clay,SANDED)
  t.post(studioNose,1.545,0,.166,3.389,sand,18,.166,SANDED)
  t.post(studioNose,4.934,0,.166,1.875,clay,18,.166,SANDED)
  t.post(studioNose,6.809,0,.184,.081,cap,18,.184,ALUMINUM)
  if(detail){
    for(const h of [3.109,4.934,5.693,6.219])
      t.face(studioNose,entryReturn[0],h,h+.011,.168,'#93634e')
    t.face(studioNose+.034,studioNose+.047,2.304,6.819,.168,paint)
  }
  const l=(highZ-studioZ)/Math.sin(westTurn)
  const west=s.turn(bentWest,studioZ,westTurn)
  elevation(west,l,-.25,y,[
    [1.227,1.963,3.147,4.802,1],[2.312,3.051,3.147,4.802,1],
    [5.914,7.724,3.139,4.896,2],[8.042,9.855,3.139,4.896,2],
    [12.243,13.42,2.61,4.513,1],
  ],detail,sand)
  west.box(l/2,y,.012,l+.029,.087,.166,cap,ALUMINUM)
  if(detail){
    // Window trims, wall joints and the dark drain beneath the end cap.
    west.box(l/2,y-.064,.048,l+.053,.044,.116,'#d0ac98',ALUMINUM)
    west.face(.1,l-.281,4.976,4.987,.004,'#aa7858')
    for(const x of [.759,3.42,5.563,10.29,12.011,13.831]){
      west.face(x-.006,x+.006,1.844,y-.101,.004,'#bd875e')
    }
    const green='#294649'
    for(const [a,b] of [[1.227,1.963],[2.312,3.051],[5.914,7.724],[8.042,9.855],[12.243,13.42]]){
      const low=a>12?2.604:3.136,high=a>12?4.516:a<4?4.807:4.903
      for(const x of [a,b])west.box(x,(high+low)/2,-.029,.067,high-low,.131,green,ALUMINUM)
      west.box((a+b)/2,high,-.015,b-a+.069,.062,.116,green,ALUMINUM)
      west.box((a+b)/2,low,-.029,b-a+.069,.077,.161,green,ALUMINUM)
    }
    west.box(.332,5.251,.118,.33,.236,.241,green,ALUMINUM)
    west.box(.331,3.67,.136,.121,3.021,.129,green,ALUMINUM)
  }
  const east=s.turn(eastWall,highZ,-rect)
  elevation(east,highZ-branchZ,.163,y,[
    [1.476,3.417,3.215,4.898,2],[3.72,5.661,3.215,4.898,2],
    [9.353,11.349,2.227,4.566,2],[14.14,16.58,3.196,4.86,3],
  ],detail)
  east.box((highZ-branchZ)/2,y,.012,highZ-branchZ+.019,.096,.169,cap,ALUMINUM)
  const side=s.turn(eastWall,branchZ,angle)
  elevation(side,eastWall-hingeX,.483,y,[[1.4,2.675,2.204,4.42,1],[3.147,4.535,3.227,4.828,2]],detail)
  side.box((eastWall-hingeX)/2,y,-.073,eastWall-hingeX+.047,.094,.221,cap,ALUMINUM)
  side.box(.722,3.744,.044,.111,.209,.118,rail)
  if(detail)for(const x of [6.167,10.172,13.777]){
    east.box(x,4.917,.118,.122,.059,.267,rail)
    east.box(x,4.85,.213,.105,.104,.111,'#f8dfca',LIGHT)
  }
}

function tallWing(s:Section,detail:boolean){
  s.block(19.087,eastWall,5.442,9.557,highZ-.144,highZ+.144,sand,SANDED)
  const x=westWall(highZ),a=westWall(crossWall),b=westWall(rearZ)
  const d=Math.sin(westTurn)
  const entry=s.turn(x,highZ,westTurn)
  const wall=s.turn(a,crossWall,westTurn)
  elevation(entry,(crossWall-highZ)/d,-.59,9.528,[
    [.806,2.79,.313,3.181,2,2.441],[3.168,4.942,.313,3.181,2,2.441],
  ],detail)
  const angleWidth=(rearZ-crossWall)/d
  elevation(wall,angleWidth,-.636,9.108,[
    [1.467,3.376,1.093,3.055,2],[5.193,7.102,1.093,3.055,2],[8.92,10.829,1.093,3.055,2],
  ],detail,sand)
  const rear=s.turn(b,rearZ)
  elevation(rear,eastWall-b,-.389,9.208,[
    [1.816,4.837,.501,3.657,3,2.527],[5.213,8.247,.501,3.657,3,2.527],
    [10.421,12.332,.319,2.663,2,2.367],
  ],detail)
  // Bearing walls extend past the slanted facade. These blades frame
  // the lower pergola, 1.9 m below the entrance on the other wing.
  for(const [start,z,end,h,w] of [[17.685,highZ,x,6.772,.28],[highNose,crossWall,a,8.829,.288],
      [20.443,rearZ-.248,b,8.808,.472]]){
    s.block(start,end+.113,-.141,h,z-w/2,z+w/2,sand,SANDED)
  }
  s.post(17.685,-.141,highZ,.14,6.913,sand,16,.14,SANDED)
  s.post(highNose,-.141,crossWall,.144,10.401,sand,16,.144,SANDED)
  s.post(highNose,10.26,crossWall,.161,.087,cap,16,.161,ALUMINUM)
  if(detail){
    for(const h of [2.823,4.327,6.06,7.548,9.064]){
      s.face(highNose,a,h,h+.009,crossWall+.146,'#ae7e62')
      const t=s.turn(0,crossWall-.146,Math.PI)
      t.face(-a,-highNose,h,h+.009,0,'#ae7e62')
    }
    s.box(highNose+.186,5.199,crossWall-.151,.014,10.14,.011,paint)
    s.box(a-.26,5.929,crossWall-.219,.072,7.377,.115,cap,ALUMINUM)
  }
  for(const [z,u,v] of [[crossWall,eastWall,36.242],[rearZ-.248,eastWall,36.036]])
    s.block(u-.046,v,-.515,8.821,z-.142,z+.142,sand,SANDED)
  const east=s.turn(eastWall,rearZ,-rect)
  elevation(east,rearZ-highZ,-.371,9.154,[
    [.796,2.901,1.109,3.588,2],[13.789,16.324,3.352,5.066,3],
  ],detail)
  // At the centre the laser returns move 1.4 m east above the grade.
  const bay=s.turn(yardX,yardZ,-rect)
  const w=yardZ-crossWall
  elevation(bay,w,4.427,8.688,[[1.236,3.978,5.431,7.673,3],[4.364,7.107,5.431,7.673,3]],detail)
  bay.block(0,w,4.372,4.498,eastWall-yardX,0,teak,ALUMINUM)
  for(const x of [.099,w-.099])bay.box(x,6.527,-.689,.198,4.245,1.391,clay,SANDED)
  if(detail){
    for(let j=0;j<4;j++){
      rear.box(2.392+j*1.802,3.948,.103,.129,.173,.276,rail,ALUMINUM)
      rear.box(2.392+j*1.802,3.878,.208,.107,.132,.092,'#eddbba',LIGHT)
    }
    east.face(5.961,8.53,2.488,3.404,.017,tar,LOUVER)
    wall.face(.914,angleWidth-.994,6.319,7.293,.012,glazing,GLASS,9)
    for(let j=0;j<=9;j++)wall.box(.914+(angleWidth-1.908)*j/9,6.813,.083,.062,1.085,.173,rail)
    wall.box(angleWidth/2-.04,6.305,.085,angleWidth-1.708,.097,.227,paint)
    wall.box(angleWidth/2-.04,7.333,.092,angleWidth-1.708,.117,.241,rail)
  }
  const v=(highZ+crossWall)/2
  s.box(17.922,3.579,v,.156,.264,crossWall-highZ,fascia)
  s.box(19.531,3.579,v,.151,.264,crossWall-highZ,fascia)
  for(let j=0;j<17;j++){
    const z=highZ+.247+j*(crossWall-highZ-.494)/16
    s.block(westWall(z)-2.001,westWall(z)+.096,3.565,3.717,z-.081,z+.081,fascia,ALUMINUM)
  }
  for(const z of [1.149,5.071])s.box(17.922,1.894,z,.161,3.197,.161,paint,ALUMINUM)
}

export function culturalCenter(g:Batch,text?:Inscriptions,film?:Batch){
  const t=new Section(g,cultureGrid),p=t.turn(...entryOrigin,entryAngle)
  culturalFins(p,text)
  culturalEntry(p,text,film)
  office(t,!!text)
  tallWing(t,!!text)
  culturalRoof(t,p,!!text)
  culturalCourt(t,p,text)
}
