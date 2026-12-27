import type {Section} from './construction'
import type {Inscriptions} from './craft'
import {ALUMINUM,BUFF_BLOCK,GLASS,LIGHT,MEMBRANE,SANDED} from './mesh'
import {terraceY as ground} from './studentSouthPlan'
import {ink,graphite,straw,capstone,pale,steelRail,cream,bronze,check,sconce} from './studentDetails'
import {shopfront} from './studentStorefront'
import {bronzeAnteater} from './studentBronze'
import {lobbyGarden} from './studentLobbyGarden'
import {lobbyFront} from './studentLanding'
import {centralDoor} from './studentMainPlan'

const canopy='#393f4b',paint='#223352',link='#969490'
export const entrance={width:11.15,depth:10.99,crown:10.238,lip:.293,lower:6.014,upper:9.079}

function overhead(s:Section,detail:boolean){
  const {width,depth,crown,lip}=entrance
  const x=width/2,z=depth/2,h=crown-lip
  s.block(-x,x,h,crown-.029,-z,z,canopy,ALUMINUM)
  s.block(-x+.064,x-.064,crown-.027,crown,-z+.064,z-.064,'#85584f',MEMBRANE)
  for(const sign of [-1,1]){
    s.box(sign*x,h+.117,0,.09,.314,depth+.123,graphite,ALUMINUM)
    s.box(0,h+.116,sign*z,width,.329,.096,graphite,ALUMINUM)
    for(const i of [1,2])s.box(0,h-.134,i*2.056*sign,width,.326,.189,ink,ALUMINUM)
  }
  for(const u of [-4.231,-1.873,1.61,3.925]){
    s.box(u,h-.335,0,.198,.213,depth-.344,ink,ALUMINUM)
    if(detail)s.box(u,h-.414,0,.313,.067,depth-.31,graphite,ALUMINUM)
  }
  if(!detail)return
  for(let j=0;j<66;j++){
    const v=(j-32.5)*.1623
    s.box(0,h-.087,v,width-.22,.167,.063,ink,ALUMINUM)
  }
}

function columns(s:Section,detail:boolean){
  const {lower,upper}=entrance
  for(const sign of [-1,1]){
    const v=sign*3.593
    s.box(.389,(ground+lower)/2,v,2.932,lower-ground,1.376,straw,BUFF_BLOCK)
    s.box(-.473,(lower+upper)/2,sign*3.795,2.469,upper-lower,1.051,'#cf975d',SANDED)
    s.box(.358,lower+.027,v,3.05,.065,1.441,capstone)
    s.box(-.477,upper+.026,sign*3.797,2.628,.069,1.195,bronze,ALUMINUM)
    for(const u of [-1.433,.453]){
      s.box(u,9.332,sign*3.752,.233,.593,.247,ink,ALUMINUM)
    }
    const f=s.turn(1.871,v,-Math.PI/2)
    f.box(0,4.894,.018,.394,.716,.077,link,ALUMINUM)
    f.box(0,5.041,.162,.19,.225,.259,graphite)
    f.pipe([0,5.056,.19],[0,9.502,2.05],.047,pale,8)
    f.pipe([0,5.023,.173],[0,5.438,.344],.086,link,10)
    f.pipe([0,9.147,1.902],[0,9.508,2.054],.081,link,10)
    for(const z of [-.097,.097])f.box(z,9.397,2.069,.056,.291,.322,pale,ALUMINUM)
    if(detail){
      for(const u of [-.132,.132])for(const y of [4.624,5.158])
        f.pipe([u,y,.028],[u,y,.087],.026,ink,6)
      for(const y of [.085,2.988])f.box(0,y,.013,1.361,.043,.031,capstone)
      f.box(0,-.367,.071,1.184,.331,.144,capstone,SANDED)
    }
  }
}

function gantry(s:Section,detail:boolean){
  const h=2.816
  for(const z of [-4.141,-2.732,-1.356,0,1.356,2.732,4.141]){
    s.box(1.938,h,z,4.23,.132,.068,graphite,ALUMINUM)
    for(const o of [-.087,.087])s.box(1.936,h+o,z,4.208,.041,.131,ink,ALUMINUM)
  }
  for(const u of [-.032,1.381,3.451]){
    s.box(u,h-.107,0,.122,.226,9.244,ink,ALUMINUM)
    if(detail)for(const q of [-.116,.121])s.box(u,h-.107+q,0,.227,.036,9.283,graphite)
  }
  if(detail){
    for(let i=0;i<12;i++)s.box(.173+.305*i,h+.117,0,.051,.045,9.047,canopy,ALUMINUM)
    for(const x of [-1,1]){
      s.box(1.919,2.605,x*2.316,.36,.059,.308,'#ecd3ad',LIGHT)
      s.box(2.211,2.926,x*3.444,.198,.119,.217,ink)
    }
  }
  // Five rods remain visible through the air between the portico and
  // the upper storey across the gallery. Only the lower canopy is glazed.
  for(const v of [-2.365,-1.179,0,1.179,2.365]){
    s.box(1.494,6.101,v,.114,6.799,.105,link,ALUMINUM)
    s.box(1.494,9.483,v,.217,.142,.216,ink)
    s.box(1.494,2.875,v,.212,.198,.21,canopy)
  }
  for(let i=0;i<6;i++){
    const z=(i-3)*1.341
    s.lid(.205,3.283,z,z+1.316,2.896,'#50616d',GLASS)
  }
  const rail=s.turn(-.446,3.144,-Math.PI/2)
  steelRail(rail,6.284,3.666,0,detail,.933)
  bronzeAnteater(s,detail)
}

function kiosk(s:Section,detail:boolean,text?:Inscriptions){
  const door=s.turn(centralDoor,0,-Math.PI/2)
  shopfront(door,-2.486,2.486,ground,1.749,-.293,6,detail,2,paint,1.995)
  door.block(-2.52,2.52,1.738,3.617,-.596,0,straw,BUFF_BLOCK)
  for(const sign of [-1,1]){
    door.box(sign*2.696,1.496,-.124,.458,4.091,.327,capstone)
    if(detail){
      const x=sign*.415
      for(const u of [x-.326,x+.326])door.box(u,.465,-.212,.151,1.986,.073,paint,ALUMINUM)
      door.box(x,-.057,-.21,.731,.868,.093,paint,ALUMINUM)
      door.box(x,1.332,-.21,.688,.209,.093,paint,ALUMINUM)
      door.box(x-sign*.237,.565,-.124,.044,.357,.053,pale,ALUMINUM)
      door.box(x*2.026,.611,-.172,.145,2.195,.118,paint)
      door.box(sign*1.688,.479,-.194,.166,2.191,.087,paint)
      door.box(sign*2.189,1.458,-.181,.662,.206,.092,paint)
    }
  }
  check(door,-2.524,2.524,1.827,0,2)
  door.box(0,1.827,.041,4.063,.193,.143,paint)
  door.box(0,2.042,.027,3.118,.174,.089,'#e3b457')
  text?.put(door.at(0,2.047,.093),door.grid.angle,'WEST FOOD COURT',2.269,.147,'#292944')
  text?.put(door.at(0,1.831,.144),door.grid.angle,'TERRACE LOBBY     CRYSTAL COVE AUDITORIUM',3.786,.136,cream)
  if(detail)for(const x of [-5.441,5.45])sconce(door,x,2.132,.166)
}

export function studentPortal(s:Section,detail:boolean,text?:Inscriptions){
  lobbyFront(s,detail,text)
  overhead(s,detail)
  columns(s,detail)
  gantry(s,detail)
  kiosk(s,detail,text)
  if(detail)lobbyGarden(s)
}
