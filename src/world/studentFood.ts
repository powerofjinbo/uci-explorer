import type {Section} from './construction'
import type {Inscriptions} from './craft'
import {ALUMINUM,GLASS,GLAZED_TILE,LIGHT,LOUVER,MULCH,SANDED,PERFORATED_STEEL} from './mesh'
import {foodNorth,foodSouth,northPlaza,southPlaza,patioSet,foodSet,hillFace} from './studentMainPlan'
import {terraceY as floor} from './studentSouthPlan'
import {type Opening,terraceFace,notice} from './studentTerraceFacade'
import {ink,graphite,baseboard,cream,pale,blue} from './studentDetails'

// Both entrances are at the ends of the setback. The other pair of
// doors belongs to the north bay shared with the pub. The long blank
// pier opposite it houses the ATMs.
export const diningDoors:Opening[]=[
  [39.012,40.851,2,0],[41.193,43.337,2],[44.626,49.512,5],[50.726,53.188,2],[53.414,55.203,2,0],
]
const north:Opening[]=[
  [26.844,30.517,3],[30.803,31.827,1,0],[32.989,34.793,2,0],[35.156,38.007,3],
]
const south:Opening[]=[[56.208,59.683,3],[62.875,66.186,3]]
const returnWall:Opening[]=[[.608,3.426,3],[4.605,5.947,1],[6.611,8.434,2,0],[8.928,9.834,1]]
const iron='#253246',metal='#65616a',gold='#db9d3d',ivory='#ede5d5'

function cashpoint(s:Section,text?:Inscriptions){
  const e=s.turn(61.296,patioSet)
  e.box(0,.626,.042,2.573,2.299,.103,metal,ALUMINUM)
  e.box(0,1.941,.123,2.756,.363,.278,iron,ALUMINUM)
  e.box(0,2.164,.312,2.971,.074,.713,graphite,ALUMINUM)
  e.box(0,2.129,.502,2.417,.044,.101,ivory,LIGHT)
  text?.put(e.at(0,1.953,.278),e.grid.angle,'ATMs',.856,.271,cream)
  for(const [i,x] of [-.61,.61].entries()){
    const t=e.turn(x,0)
    const finish=i?'#344766':'#455451'
    t.box(0,.591,.111,1.106,2.231,.239,finish)
    t.box(0,1.489,.227,.891,.226,.117,metal,ALUMINUM)
    t.box(0,1.171,.291,.723,.419,.071,ink,ALUMINUM)
    t.box(0,1.173,.327,.499,.319,.017,'#43708c',GLASS)
    for(let j=0;j<4;j++)for(const side of [-1,1])
      t.box(side*.301,1.035+j*.091,.332,.052,.032,.018,pale,ALUMINUM)
    t.box(0,.313,.257,.914,1.605,.209,graphite,ALUMINUM)
    t.box(0,.854,.399,.798,.118,.187,metal,ALUMINUM)
    t.box(-.112,.923,.425,.242,.015,.179,pale)
    t.box(.241,.909,.416,.191,.048,.159,ink)
    t.box(.224,.937,.475,.093,.011,.038,'#85bf8b',LIGHT)
    t.box(0,.541,.368,.424,.063,.032,ink)
    t.box(0,.204,.368,.234,.263,.027,metal,LOUVER)
    t.box(0,floor+.062,.278,.969,.124,.338,ink)
  }
}

export const diningPots=[
  [33.301,-5.027],[60.704,-5.027],[33.312,-14.249],[60.659,-14.222],
  [42.477,-9.786],[51.606,-9.786],[42.499,-18.812],[51.609,-18.812],
] as const

function planter(s:Section,x:number,z:number){
  const t=s.turn(x,z)
  t.post(0,floor+.012,0,.289,.662,'#785342',16,.408,SANDED)
  t.post(0,floor+.653,0,.413,.051,'#94634e',16,.412)
  t.post(0,floor+.702,0,.376,.017,'#69412e',16,.375,MULCH)
  for(let i=0;i<4;i++){
    const p=t.turn(0,0,i*2.246+x)
    p.pipe([.02,floor+.701,.025],[.189,1.043,.111],.021,'#55432e',6,.012)
    p.pipe([.189,1.043,.111],[.297,1.689,-.06],.014,'#413321',5,.008)
  }
}

function board(s:Section,text?:Inscriptions){
  const e=s.turn(47.027,-20.283)
  e.box(0,floor+.053,0,1.519,.118,.659,ink,ALUMINUM)
  e.box(0,.186,0,.441,1.289,.298,graphite,ALUMINUM)
  e.box(0,1.168,0,1.623,1.626,.194,iron,ALUMINUM)
  e.box(0,1.081,.117,1.472,1.298,.062,'#214472')
  e.box(0,1.842,.126,1.554,.163,.076,gold)
  e.box(0,1.335,.152,1.321,.038,.031,gold)
  for(let i=0;i<4;i++){
    e.box(-.092,.664+i*.159,.159,.967-.081*(i%3),.022,.016,i===3?gold:cream)
    e.box(-.591,.664+i*.159,.16,.076,.071,.017,cream)
  }
  e.box(0,2.012,0,1.768,.067,.424,graphite,ALUMINUM)
  text?.put(e.at(0,1.523,.168),e.grid.angle,'CAMPUS DINING',1.289,.195,cream)
  text?.put(e.at(0,1.847,.171),e.grid.angle,'UC IRVINE',.76,.13,iron)
}

function bins(s:Section){
  for(const u of [32.886,61.267]){
    const e=s.turn(u,-6.896)
    for(const [j,z] of [-.31,.31].entries()){
      e.box(0,floor+.457,z,.542,.913,.564,graphite,PERFORATED_STEEL)
      e.box(0,floor+.768,z,.563,.114,.598,j?blue:ink,ALUMINUM)
      e.box(0,floor+.921,z,.58,.057,.601,ink,ALUMINUM)
      for(const x of [-.199,.199])e.box(x,floor+1.009,z,.054,.17,.572,ink)
      e.box(0,floor+1.101,z,.517,.047,.613,graphite)
    }
  }
}

export function studentFood(s:Section,detail:boolean,text?:Inscriptions){
  const w=patioSet-foodSet
  for(const e of [s.turn(foodNorth,patioSet,-Math.PI/2),s.turn(foodSouth,foodSet,Math.PI/2)]){
    terraceFace(e,0,w,[[.75,2.165,1],[3.065,4.49,1]],detail,[2.617],[.534,4.715],4.418)
  }
  const back=s.turn(0,foodSet)
  terraceFace(back,foodNorth,foodSouth,diningDoors,detail,
    [41.026,43.995,50.111,53.308],[39.061,43.961,50.139,54.974],4.45)
  const front=s.turn(0,patioSet)
  terraceFace(front,northPlaza,foodNorth,north,detail,[26.687,32.414,34.963,38.249],[30.666,34.923])
  terraceFace(front,foodSouth,southPlaza,south,detail,[55.879,60.051,62.571,66.664],[57.817,64.604])
  const end=s.turn(southPlaza,patioSet,Math.PI/2)
  terraceFace(end,0,hillFace-patioSet,returnWall,detail,[.381,4.064,6.315,8.722,10.116],[2.314,6.229])
  if(!detail)return
  for(const u of [40.973,53.321])notice(back,u,.886)
  const title=47.03
  back.box(title,3.082,.073,4.701,.784,.172,iron,ALUMINUM)
  back.box(title,3.267,.177,4.688,.359,.062,gold,GLAZED_TILE)
  text?.put(back.at(title,3.262,.221),back.grid.angle,'EAST FOOD COURT',3.763,.323,iron)
  text?.put(back.at(title,2.883,.178),back.grid.angle,'STUDENT CENTER',2.783,.202,ivory)
  for(const [u,v] of diningPots)planter(s,u,v)
  end.box(7.561,2.96,.021,2.263,.612,.16,iron)
  text?.put(end.at(7.561,2.943,.119),end.grid.angle,'THE HILL',1.655,.329,cream)
  end.box(4.076,.388,.067,.297,.619,.147,'#ad433a',ALUMINUM)
  end.box(4.076,.371,.151,.233,.476,.029,baseboard)
  cashpoint(s,text)
  board(s,text)
  bins(s)
}
