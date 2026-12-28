import {Carving,stone,carved,groove,pleat,bell} from './jaoCarving'
import type {JaoName} from './jaoPlan'

// Head space starts at the chin. Eye, lip and brow relief is cut from
// the same pale stone. Leave the eyes unpainted as in the garden.
export function portrait(c:Carving,id:JaoName){
  const magu=id==='maGu',elder=id==='laoZi',li=id==='liBai'
  const jaw=magu?34:elder?55:45,b=elder?1.118:1
  c.loft([
    [0,0,58,jaw*.49,23],[9,0,37,jaw,47],[23,0,18,jaw+11,66],[39,0,6,jaw+19,76],
    [57,0,0,68*b,82],[76,0,-6,73*b,86],[92,0,-7,74*b,84],[104,0,-8,73*b,84],
    [117,0,-8,74*b,89],[137,0,-10,76*b,90],[156,0,-13,76*b,87],[176,0,-14,69*b,77],
    [191,0,-14,54*b,65],[203,0,-14,33*b,41],[207,0,-13,13*b,20],
  ],48,3,(p,a)=>{
    const eye=bell((Math.abs(a)-.427)/.286)*bell((p[1]-99)/13)
    const cheek=bell((Math.abs(a)-.595)/.273)*bell((p[1]-73)/16)
    const mouth=bell(a/.354)*bell((p[1]-42)/24)
    const brow=bell((Math.abs(a)-.408)/.417)*bell((p[1]-114)/14)
    const socket=bell((Math.abs(a)-.392)/.285)*bell((p[1]-94)/7.8)
    const temple=bell((Math.abs(a)-1.13)/.19)*bell((p[1]-107)/19)
    const jowl=bell((Math.abs(a)-.75)/.24)*bell((p[1]-41)/26)
    p[2]+=cheek*(magu?6:9)+mouth*5-eye*(elder?8:5)+socket*6+brow*(elder?7:4)
    p[0]+=(jowl*(elder?7:2)-temple*(elder?7:4))*Math.sin(a)
    p[2]+=Math.max(0,Math.cos(a))*(elder?6:magu?0:2)*bell((p[1]-151)/38)
    return 1-.28*eye-.11*temple-.1*bell((p[1]-8)/19)
  })
  // Protruding nose, nostril wings, philtrum and the cupid's bow.
  const long=magu?95:elder?107:102
  c.loft([[55,0,85,4,4],[60,0,89,11,9],[67,0,(long+76)/2,12,(long-76)/2],
    [73,0,86,11,(long-76)/2],[85,0,83,9,13],[104,0,76,8,10],[119,0,71,13,10]],14,2)
  for(const d of [-1,1]){
    const x=(u:number)=>d*u*b
    c.oval(x(10),62,85,7.5,5.3,7.5)
    c.oval(x(9),59,90,3.5,1.9,3,groove,7,4)
    c.stroke([[x(4),57,86,1.8],[x(5),48,87,1.2]],carved,5,1)
    // Sockets narrow towards the ear. Keep the lids attached to the
    // globe even under the steep head tilt of the two standing figures.
    c.oval(x(28),96,70,16.6,6,8,carved,12,6)
    const outer=magu?99:96,arch=elder?117:115
    c.stroke([[x(12),96,78,1.3],[x(22),100,78,3.7],[x(34),101,73,3.8],
      [x(43),99,66,2.5],[x(50),outer,61,1.1]],magu?carved:stone,7,2)
    c.stroke([[x(14),94,77,1.1],[x(27),magu?94:92,76,2.9],
      [x(39),93.5,70,2.5],[x(49),outer,61.5,1.2]],stone,6,2)
    c.stroke([[x(13),95,79,1.3],[x(26),97,78,1.6],[x(40),97,70,1.3],
      [x(50),outer,64,.52]],groove,6,1)
    if(!magu)c.oval(x(29),96,76,4.9,3.5,2.7,groove,8,4)
    c.stroke([[x(8),li?113:110,82,2.8],[x(19),li?116:111,80,elder?7.5:magu?2.9:5.6],
      [x(35),arch,72,elder?7:magu?3.2:5.2],[x(51),arch-2,59,3.9],[x(61),109,45,1.1]],carved,8,2)
    // Concha, hollow, outer helix, and the point of the ear lobe.
    const u=x(72)
    c.oval(u,72,-2,14,elder?33:29,18,stone,10)
    c.oval(x(82),77,1.8,4,17,10,groove,8,5)
    c.stroke([[x(76),58,6,4],[x(84),74,10,4],[x(85),94,6,4.3],
      [x(80),99,-5,5],[x(80),85,-15,4],[x(78),63,-13,3]],stone,6,2)
    if(!magu){
      c.stroke([[x(17),61,85,1.5],[x(23),53,86,2.5],[x(31),41,80,1]],carved,5,2)
      c.stroke([[x(21),86,77,1.3],[x(34),85,73,2.1],[x(45),87,66,1.2],
        [x(52),91,59,.6]],carved,6,2)
      if(elder){
        c.oval(x(75),54,7,10,20,10,stone,10)
        c.stroke([[x(18),60,88,2.4],[x(23),52,87,3.5],[x(37),35,78,2.8],
          [x(42),18,70,1.4]],stone,6,3)
        c.stroke([[x(8),122,85,2.2],[x(5),137,85,2.8],[x(8),148,84,1.2]],carved,6,2)
        for(let j=0;j<2;j++)c.stroke([[x(5),138+8*j,85-j,1],[x(26),139+9*j,80-j,2.1],
          [x(40),135+10*j,72-j,1.8],[x(55),130+10*j,54,1]],carved,6,2)
      }
    }
    c.stroke([[0,43,89,3],[d*7,44,88,3.4],[d*16,41,86,2.7],[d*23,li?43:39,82,.9]],stone,6,2)
  }
  c.stroke([[-21,39,83,1],[-9,40,89,1.5],[0,39,90,1.2],[11,40,88,1.5],[22,39,82,.7]],groove,6,2)
  c.oval(0,35,86,16,4.1,4.8,stone,10,5)
  if(elder)return
  // Locks sweep from a high forehead into a tied knot at the back.
  c.loft([[51,0,-58,39,20],[83,0,-45,69,55],[120,0,-25,78,78],
    [155,0,-16,79,91],[180,0,-17,73,81],[199,0,-21,57,63],[211,0,-25,32,42],[215,0,-21,15,24]],28,2,
    (p,a,t)=>{
      const w=Math.max(0,Math.cos(a))
      p[1]+=105*w**2.8*(1-t)**1.8
      return pleat(p,a,10*a+5*t,1.95)
    },carved)
  for(const d of [-1,1])for(let i=0;i<(magu?3:5);i++){
    c.stroke([[d*(4+i*8),(li||magu?153:158)+i*3,(li||magu?77:70)-2*i,2.2],[d*58,148+i*8,46-i*5,3.5],
      [d*(76-i),118+i*11,2-i*7,4.3],[d*63,97+i*12,-70,3.7],[d*19,88+i*11,-105,2.4]],stone,6,2)
  }
  if(magu){
    c.oval(0,224,-31,57,35,56)
    c.stroke([[-49,215,-23,21],[-63,250,-32,23],[-51,288,-38,24],[-9,303,-39,23],
      [29,285,-51,21],[38,250,-49,18],[16,232,-41,17]],stone,12,3)
    c.oval(6,246,-7,28,22,28,carved)
    for(let i=0;i<6;i++){
      const a=i*Math.PI/3
      c.oval(10+19*Math.cos(a),240+21*Math.sin(a),7,11,13,11,stone,7,4)
    }
    for(const d of [-1,1]){
      c.stroke([[0,195,66,10],[d*47,181,52,16],[d*77,150,28,17],[d*78,117,-14,14],
        [d*64,96,-70,15],[d*12,94,-103,13]],stone,9,3)
      c.stroke([[d*72,70,9,4],[d*72,47,10,3],[d*71,38,13,5]],stone,6,2)
    }
    return
  }
  if(li){
    // Tang headcloth with twin tied streamers.
    c.loft([[53,0,-100,41,28],[111,0,-102,74,48],[165,0,-76,82,76],
      [216,0,-47,68,68],[233,0,-23,43,42],[236,0,-12,27,26]],20,2)
    c.loft([[110,0,-9,81,92],[128,0,-9,82,94],[134,0,-10,80,92]],24,1,
      (p,a)=>{p[1]+=Math.cos(a)*29;return 1},stone,false)
    for(const d of [-1,1])c.stroke([[21*d,91,-116,21],[54*d,54,-133,24],[74*d,-3,-152,21],
      [93*d,-71,-124,25],[104*d,-145,-107,9]],carved,8,2,.54)
  }else{
    // The high ribbed binding leans backwards and has a flat top.
    c.loft([[169,0,-39,37,42],[207,0,-51,45,51],[248,0,-64,49,52],
      [263,0,-70,48,49],[267,0,-71,44,46]],48,3,(p,a,t)=>{
        p[1]+=Math.cos(10*a+.6)*t*1.87
        return pleat(p,a,10*a+.52*t,2.96)
      })
    c.loft([[191,0,-38,56,64],[198,0,-42,59,67],[206,0,-47,53,65]],
      24,2,undefined,carved,false)
  }
}

export function beard(c:Carving,id:'liBai'|'quYuan'|'laoZi'){
  const long=id==='laoZi',li=id==='liBai'
  for(const d of [-1,1]){
    c.stroke([[d*2,51,90,3.9],[d*12,52,91,6],[d*28,46,80,7],
      [d*36,35,75,5],[d*(li?45:34),li?37:19,66,1.9]],carved,8,2)
  }
  if(long)return
  const low=li?-76:-62,tip=li?104:93
  c.loft([[low,li?4:-2,tip,3,4],[low*.81,1,li?101:92,12,11],
    [low*.59,-1,96,li?17:27,15],[low*.35,0,82,li?24:35,19],
    [-3,0,72,li?30:39,22],[13,0,70,li?31:37,22],[22,0,73,20,17]],
    24,2,(p,a,t)=>pleat(p,a,9*a+2.1*t,2.4),carved)
  for(let i=-3;i<=3;i++){
    const k=i/3,v=k*k
    c.stroke([[k*27,15,90-10*v,1.4],[k*28,-6,96-9*v,3.5],
      [k*19,low*.44,106-7*v,2.9],[k*12,low*.64,110-5*v,2],
      [k*4+(li?4:-2),low*(1-.37*v),tip+2,1]],stone,6,2)
  }
  if(!li)for(const d of [-1,1]){
    c.stroke([[22*d,28,80,4],[39*d,17,76,6],[44*d,0,68,4],[29*d,-34,77,1]],stone,6,3)
    c.stroke([[8*d,132,79,1],[25*d,132,75,1.7],[42*d,128,66,.7]],carved,6,2)
  }
}
