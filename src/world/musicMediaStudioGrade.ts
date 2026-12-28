import {profile} from './highBayGrade'
import {studioFloor} from './musicMediaPlan'
import {court,even,mix,alongV,flight,panel,garden} from './musicMediaGrade'
import type {XY} from './surveySites'

export const eastSeam:XY[]=[[14,-1.759],[15.74,-1.762],[16.253,-1.599],
  [16.721,-1.414],[19.7,-1.389],[20.56,-1.397]]
export const lawnSeam:XY[]=[[13.19,-3.14],[16,-3.14],[18,-3.03],[20,-2.99],[22,-2.94],
                           [24,-2.89],[26,-2.84],[28.16,-2.79],[30,-2.72],[30.88,-2.67]]
export const amphitheatre=profile(lawnSeam)
const eastWalk=profile(eastSeam)
const arcade=profile([[30.88,-1.198],[31.736,-1.194],[33.4,-1.167],[34.1,-1.143],[36.217,-1.109]])
const entrance=(x:number,v:number)=>{
  const edge=eastWalk(v)
  const walk=v<15.74?-1.783-.019*(x-34):mix(-1.791,-1.397,(v-15.74)/4.19)
  const approach=mix(edge,walk,(x-33.4)/.684)
  return mix(approach,arcade(x),(v-20.56)/1.543)
}
const courtLine=34.368

function teachingGround(){
  const vs=[...eastSeam.map(([v])=>v),21.141,22.103,24.132]
  court.pad([33.4,34.084,35.496],vs,entrance,'walk')
  court.pad([35.496,36.217],vs.slice(0,4).concat(18.454),entrance,'walk')
  court.pad([36.217,37.986,38.795],[14,15.74,16.253,16.721,18.454],entrance,'walk')
  const north=profile([[38.795,-1.875],[42,-2.024],[46.558,-2.377],[49.921,-2.619]])
  court.pad([38.795,42,46.558,49.921],[14,15.74],north,'walk',.418)
  garden(38.795,15.74,46.558,18.454,(x,v)=>mix(north(x),-1.301,(v-15.74)/2.714),false,[40.401,42,44.271],[17.097])
  const planter=(u:number,v:number)=>mix(-1.402+.005*(u-30.88)/2.52,-1.138,(v-20.56)/1.134)
  garden(30.88,20.56,33.4,33.75,planter,false,[],[21.694])
  court.pad([33.4,34.084,35.496,36.217],[24.132,26.664,33.75,courtLine],arcade,'walk')

  // The stone arcade is almost two metres higher than the studio hall.
  const back=(u:number,v:number)=>mix(arcade(u),-1.193,(v-47.084)/1.686)
  court.pad([31.736,33.4,34.084,35.496,36.217],[courtLine,37.442,41.665,47.084,47.463],back,'walk')
  panel(30.386,37.442,31.736,47.463,back)
  panel(30.88,33.75,33.4,courtLine,arcade)
  panel(30.386,47.463,36.345,48.77,back)
  flight(false,48.77,53.186,30.386,34.218,13,-1.193,-3.142,[30.528,34.077])
  garden(34.218,48.77,36.345,53.186,alongV([[48.77,-1.219],[53.186,-3.149]]))
  panel(30.386,53.186,36.345,56.077,even(-3.142),'stone')
  panel(36.345,53.688,39.967,56.077,even(-3.142),'stone')
  panel(39.309,50.335,39.967,53.688,even(-3.142))
  court.pad([36.345,38.345,39.967,42.412,46.558],[47.463,49.047,50.335],
    (u,v)=>mix(mix(-1.2,-2.465,(u-36.217)/10.341),-3.068,(v-48.552)/1.783),'stone')

  const path=alongV([[15.74,-2.463],[18.454,-1.169],[20.526,-1.093],[24.231,-1.292],
    [31.2,-1.712],[39.677,-2.134],[42.927,-2.279],[50.126,-2.643],
    [57.962,-3.086],[62.226,-2.995]])
  court.pad([46.558,47.54,49.921],[15.74,18.454,20.526,24.231,31.2,39.677,42.927,50.126],path,'walk')
  court.pad([47.54,49.921],[50.126,57.962,62.226],path,'walk')
}

function amphitheatreGround(){
  const cuts=lawnSeam.map(([u])=>u)
  court.pad(cuts,[33.75,courtLine],amphitheatre,'road',.783)
  court.pad([13.19,15.185,18,24,28.16],[courtLine,35.433,37.442],
    (_,v)=>mix(studioFloor,-3.075,(v-35.433)/2.009),'stone',.412)
  flight(true,28.16,31.736,courtLine,37.442,11,studioFloor,-1.194,[34.509,37.303])
  panel(13.19,37.442,15.185,39.796,even(-3.099),'stone')
}

export const driveLeft=profile([[55.081,5.272],[56.314,5.969],[58.39,7.421],
                                [62.148,10.441],[66.943,14.362],[67.741,15.019]])
export const driveRight=profile([[52.545,10.041],[53.542,10.206],[54.565,10.628],
                                [56.314,11.994],[58.39,13.728],[62.148,16.805],[67.741,21.356]])
export const driveHeight=alongV([[47.457,-4.291],[51.382,-4.348],[52.545,-4.377],
  [54.565,-4.499],[55.081,-4.532],[56.314,-4.708],[58.39,-5.073],[62.148,-5.925],
  [66.943,-6.869],[67.741,-7.059]])

export const dock=profile([[47.457,3.644],[48.041,3.25],[50.816,.546],[51.213,.434],
                           [54.125,.434],[54.971,1.137],[55.081,1.137]])

const grassEnd=56.314+(58.39-56.314)*(13.192-11.994)/(13.728-11.994)

function serviceGrade(){
  // Two elevated loading platforms flank the sunken service drive. The
  // flight at the east edge drops from the studio entrance to the drive.
  const stations=[47.457,48.041,50.816,51.213,51.382,52.545,53.542,54.125,54.565,54.971,55.081]
  court.run(stations,()=>-1.806,dock,even(-3.108),'stone',true,1.563)
  court.run(stations.slice(0,6),dock,()=>8.638,driveHeight,'stall',true,.448)
  panel(8.638,47.457,10.041,50.693,even(-3.155),'stone',1.39)
  flight(false,50.693,52.545,8.638,10.041,7,-3.155,-4.364,[8.731,9.964])
  court.run(stations.slice(5),dock,driveRight,driveHeight,'stall',true,.458)
  court.run([55.081,56.314,58.39,62.148,66.943,67.741],driveLeft,driveRight,driveHeight,'stall',true,.411)
  panel(10.041,47.457,15.185,50.686,even(-3.155),'stone')
  garden(10.041,50.686,13.192,52.545,even(-3.146))
  panel(13.192,50.686,15.185,54.151,even(-3.155),'stone')
  court.run([52.545,53.542,54.565,56.314,grassEnd],driveRight,()=>13.192,even(-3.137),'earth',true,1.916)
  panel(13.192,54.151,26.105,56.077,even(-3.155),'stone')
  panel(13.192,56.077,23.486,56.811,even(-3.155),'stone')
  court.run([56.811,grassEnd,58.39,62.148,64.692],v=>Math.max(13.192,driveRight(v)),()=>23.486,
    (u,v)=>mix(-3.151,-3.296,(v-56.811)/7.881)-Math.max(0,v-61)*Math.max(0,22.24-u)*.053,'road',true,.632)
}

export function studioGrade(){
  amphitheatreGround()
  teachingGround()
  serviceGrade()
}
