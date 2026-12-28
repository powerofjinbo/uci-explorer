import {Carving,stone,carved,groove,pleat,bell,type Stroke} from './jaoCarving'
import {portrait,beard} from './jaoFaces'

function shoe(s:Carving,x:number,z:number,w:number,l:number){
  s.loft([[0,x,z,w,l],[16,x,z,w+3,l+2],[47,x,z+7,w,l-3],
    [69,x,z+9,w-5,l-14],[81,x,z+15,w*.61,l*.69]],14,2,(p,a,t)=>{
    p[1]+=20*t*Math.max(0,Math.cos(a))**4
    return .83+.17*t
  },carved)
}

export function liBai(s:Carving){
  shoe(s,-81,137,61,84);shoe(s,86,111,61,108)
  // Wind catches the left hem. Below the belt a deep swag turns
  // diagonally round one shin, over a second series of vertical pleats.
  s.loft([[6,4,-41,215,207],[38,1,-40,217,203],[98,-3,-33,210,191],
    [186,-8,-24,197,181],[309,-11,-17,183,165],[470,-14,-11,161,147],
    [670,-9,-1,160,143],[831,-6,-2,161,149],[944,0,-6,144,126],
    [1016,0,-8,140,128],[1062,-1,-2,148,126]],56,5,(p,a,t)=>{
    const k=Math.min(1,t*11),front=Math.max(0,Math.cos(a)),side=Math.sin(a)
    p[1]+=k*((1-t)**2)*(front*60+20*Math.sin(a*4+.7))
    // A low cowl on the right calf, a second pulled toward the hip
    // and the much shorter fold directly below the waist.
    const drop=Math.abs(a+.31),sweep=drop*drop/(1+drop*drop*.58)
    const q=bell((p[1]-149-252*sweep)/42)+.8*bell((p[1]-319-459*sweep)/56)
      +.62*bell((p[1]-571-331*sweep)/39)+.76*bell((p[1]-904-164*sweep)/25)
    const l=bell((p[1]-218-282*sweep)/61)+bell((p[1]-398-459*sweep)/51)
    const d=(28*q-9*l)*Math.max(0,Math.cos((a+.24)*.79))
    p[2]+=front*d;p[0]+=side*d
    const r=pleat(p,a,9*a-.8+1.68*t,6.7+4.8*Math.abs(side))
    return r*(1-.12*l)
  })
  s.loft([[989,1,-8,143,121],[1025,4,-3,153,133],[1051,4,0,158,137],
    [1088,6,0,169,144],[1127,8,3,173,153],[1244,12,2,173,148],
    [1344,1,-8,159,144],[1418,-2,-13,146,114],[1457,-7,-6,98,95],[1486,-10,-19,64,72]],
    42,3,(p,a,t)=>{
      const k=bell((p[1]-1130)/89)
      p[1]+=k*(22*Math.sin(a*4+1.2)+13*Math.sin(2*a))
      return pleat(p,a,10*a+1.7*Math.sin(t*4+a),5+12*k)
    })
  s.loft([[1031,5,1,157,136],[1037,5,0,166,138],[1054,6,0,163,139],[1060,6,0,156,137]],
    30,1,(p,a)=>{p[1]-=12*Math.cos(a)+4*Math.cos(3*a);return 1},carved)
  // One arm goes behind his back. The hand emerges beneath its sleeve.
  s.loft([[712,-129,-130,33,46],[732,-142,-126,52,65],[794,-151,-105,65,94],
    [951,-157,-94,60,108],[1070,-169,-68,66,104],[1194,-160,-35,67,108],
    [1320,-150,-11,65,105],[1392,-120,-6,67,88],[1428,-93,-4,53,63]],26,3,
    (p,a,t)=>pleat(p,a,6*a-5*t,6.3))
  s.stroke([[-164,1085,-76,61],[-151,994,-139,55],[-78,953,-168,52],[39,935,-165,44],
    [113,918,-151,36]],stone,12,3)
  s.oval(125,920,-147,57,43,27)
  for(let i=0;i<4;i++)s.stroke([[130,942-i*16,-162,10],[163,943-i*16,-144,9],
    [183,931-i*15,-113,8],[181,924-i*14,-96,6]],stone,6)
  // The empty loop hangs well below the hand holding the shallow cup.
  s.loft([[735,149,67,32,38],[751,152,65,67,87],[786,153,69,74,114],[866,157,75,68,130],
    [1003,159,80,59,157],[1144,167,87,57,181],[1224,166,82,60,190],
    [1280,162,48,66,150],[1338,154,17,69,127],[1404,131,-2,57,96],
    [1435,108,-10,36,65]],28,3,(p,a,t)=>{
    const q=12*Math.cos((p[1]-Math.abs(p[2]-76)*.66)*.041)*bell((t-.56)*5)
    p[0]+=q*Math.max(0,Math.sin(a))
    return pleat(p,a,5*a-3*t,4.5)
  })
  s.stroke([[172,1258,64,75],[165,1223,157,72],[138,1254,215,65],
    [92,1291,235,53],[56,1315,219,40]],stone,14,3)
  s.stroke([[96,1290,242,56],[86,1301,244,56],[74,1306,251,49]],carved,12)
  s.stroke([[72,1307,251,39],[48,1330,255,36],[30,1343,255,37],[14,1356,252,35]],stone,10)
  for(let i=0;i<4;i++)s.stroke([[36,1368-i*10,267,9],[9,1374-i*10,282,9],
    [-19,1372-i*10,275,7],[-27,1365-i*10,260,5]],stone,6)
  s.stroke([[39,1340,253,13],[33,1360,236,11],[16,1370,238,7]],stone,7)
  const cup=s.frame(2,1362,251)
  cup.loft([[0,0,0,26,26],[6,0,0,29,29],[14,0,0,19,19],[21,0,0,27,27],
    [42,0,0,36,36],[61,0,0,42,42],[65,0,0,47,47],[70,0,0,47,47]],22,1,undefined,stone,false)
  cup.loft([[68,0,0,42,42],[47,0,0,34,34],[37,0,0,17,17]],22,1,undefined,groove,false)
  cup.oval(0,37,0,21,3,21,groove,14,4)
  cup.loft([[70,0,0,47,47],[71,0,0,41,41]],22,1,undefined,stone,false)
  // The standing collar sits only a finger's breadth off the neck.
  s.oval(-8,1489,-13,68,80,73)
  s.loft([[1434,-8,0,100,103],[1440,-8,-2,105,109],[1447,-8,-2,103,106],
    [1458,-8,-6,93,98],[1473,-8,-8,78,88],[1487,-8,-11,74,84]],30,2,(p,a,t)=>{
      p[1]-=Math.cos(a+.17)*(26-7*t)
      return pleat(p,a,2*a-.8,1.9)
    },carved)
  for(const d of [-1,1]){
    s.stroke([[d*81,1454,-1,5],[d*75,1436,68,7],[d*77,1391,104,7],
      [d*82,1354,111,7],[d*89,1213,114,3]],stone,7,3)
  }
  // The curled edge of the sleeve hangs from the wrist in two swags.
  for(let i=0;i<2;i++){
    s.stroke([[96,1287-i*29,253,14],[126,1237-i*53,274,13],
      [193,1170-i*62,240,17],[222,1114-i*65,173,19],[223,1100-i*56,89,11],
      [205,1165-i*63,24,5]],i?carved:stone,9,3)
  }
  const head=s.frame(-13,1503,21,.406,.419,-.069,1.008)
  portrait(head,'liBai')
  beard(head,'liBai')
}

export function quYuan(s:Carving){
  shoe(s,78,223,71,108);shoe(s,-100,69,65,100)
  // Stepped hem above one extended foot. The upper garment overlaps
  // on both sides, with the folds gathered into the clasped hands.
  s.loft([[0,4,-24,354,293],[21,2,-20,349,289],[65,11,-9,330,269],
    [167,13,1,299,245],[266,7,-4,266,241],[491,3,-8,222,189],
    [721,0,0,173,173],[990,-5,5,171,167],[1125,-6,6,164,169]],
    36,3,(p,a,t)=>{
      const k=bell((a-.295)/.45)
      p[1]+=Math.min(1,12*t)*(k*69+18*Math.sin(3*a+.3))*(1-t)
      p[2]+=k*(1-t)*26+19*bell((p[1]-142-Math.abs(Math.sin(a-.56))*61)/31)
      return pleat(p,a,8*a+t*4.1,11-4*t)
    },carved)
  s.loft([[272,5,-5,337,277],[281,3,-4,341,284],[305,1,-3,337,279],
    [405,-2,-3,297,257],[550,-1,-2,274,242],[895,-5,-2,209,193],[1115,-6,-5,187,178]],
    32,2,(p,a,t)=>{
      p[1]+=(20*Math.cos(3*a-.3)+15*Math.sin(a-.6)+7*Math.cos(6*a+.8))*(1-t)
      return pleat(p,a,6*a+3.2*t,8)
    })
  s.loft([[451,-1,0,292,259],[459,3,0,306,264],[484,0,-1,304,253],
    [618,-3,-1,275,233],[899,-6,-2,221,209],[1057,0,-4,210,201],[1110,-2,3,193,194],
    [1219,-8,2,201,182],[1354,-7,-6,211,168],[1458,-8,-13,206,145],
    [1500,-6,-8,158,119],[1550,-7,-8,84,81]],
    44,3,(p,a,t)=>{
      const front=Math.max(0,Math.cos(a)),loose=(1-t)
      p[1]+=(17*Math.cos(a*2-.9)-21*Math.sin(a*4.7))*loose
      const band=bell((p[1]-1137-45*Math.cos(4*a-.2))/28)
      const over=bell((p[1]-1205+p[0]*.36)/21)
      p[2]+=front*(14*band+10*over)
      return pleat(p,a,7*a-3*t-2.7*Math.sin(t),loose*9+4)*(1-.055*band)
    })
  for(const d of [-1,1]){
    // Each sleeve is a single gathered sheet. The raised front edge,
    // trailing back and three slack folds hang from the same two cuffs.
    s.loft([[288,d*280,-55,73,171],[304,d*278,-45,89,186],[351,d*260,-32,92,209],
      [445,d*249,-14,82,240],[530,d*238,-7,87,255],[616,d*228,6,79,256],
      [702,d*221,10,87,262],[816,d*211,14,86,254],[901,d*203,26,89,248],
      [993,d*191,34,96,247],[1073,d*181,45,112,228],[1178,d*194,47,100,190],
      [1276,d*184,32,102,149],[1396,d*162,9,101,127],[1465,d*133,-11,95,93],
      [1508,d*87,-12,50,79]],40,4,(p,a,t)=>{
        const u=Math.sin(a)*d,v=Math.cos(a),k=Math.max(0,v),low=1-t
        const drop=(190*v*v+87*v+55*Math.max(0,-u)+d*16*v)
        const h=p[1],carry=bell((h-892)/305)
        p[1]+=drop*low**1.6
        p[0]-=d*k*k*(124*carry+68*low+25*k)
        p[2]+=k*k*(11*carry-12*v*low)
        // Alternate crests and undercuts, measured along the fall.
        const a0=h-87*v*v-35*v-15*d
        const rolls=bell((a0-521)/44)+.92*bell((a0-694)/39)+.83*bell((a0-892)/45)
        const recess=bell((a0-463)/38)+bell((a0-636)/39)+bell((a0-837)/41)
        const fullness=(25*rolls-11*recess)*(.41+.59*Math.abs(u))
        p[0]+=d*u*fullness;p[2]+=v*fullness*.86
        return pleat(p,a,5*a-2.6*t*d,3.8)*(1-.165*recess)
      })
    // Arms sweep inwards from the shoulders and the pleats rise with
    // the cuffs. The two hands meet, one just above the other.
    s.stroke([[162*d,1377,6,94],[193*d,1256,65,96],[220*d,1163,143,97],
      [173*d,1104,188,97],[97*d,1076,237,79],[44*d,1067+d*15,258,50]],stone,14,3)
    for(let i=0;i<3;i++){
      s.stroke([[d*(68+33*i),1067+22*i,269-8*i,16],
        [d*(104+36*i),1131+25*i,256-8*i,17],
        [d*(162+35*i),1178+20*i,238-11*i,18],
        [d*(218+26*i),1180+12*i,210-24*i,18],
        [d*(253+21*i),1139,163-23*i,17],[d*(264+13*i),1060,94-11*i,12],
        [d*262,1011-i*24,82,6]],i===2?carved:stone,8,3)
      const a=d*(52+38*i)
      const hem:Stroke[]=[[a,1065+6*i,264-4*i,14],[a+d*9,946-i*55,280-31*i,18],
        [a+d*42,827-87*i,266-6*i,18],[a+d*93,681-64*i,249-12*i,18],
        [a+d*147,536-52*i,206-28*i,14],[a+d*168,492-42*i,144-27*i,5]]
      s.stroke(hem,stone,10,3)
    }
    s.oval(25*d,1061+15*d,256,54,40,40)
    for(let j=0;j<4;j++)s.stroke([[d*(24+11*j),1083+14*d,282,9],
      [d*(11+10*j),1065+14*d,292,8],[d*(1+11*j),1047+14*d,289,6]],stone,6,2)
  }
  s.loft([[1001,0,0,176,166],[1047,3,-2,184,175],[1085,4,-2,186,175]],
    24,1,(p,a)=>{p[1]+=31*Math.cos(a-.46);return 1},carved)
  s.stroke([[-68,1530,-20,18],[-96,1470,78,25],[-65,1412,134,18],[3,1342,151,15]],
    carved,8,3)
  s.stroke([[65,1528,-20,14],[96,1462,76,23],[60,1408,130,17],
    [-11,1329,164,21],[-126,1195,152,17],[-165,1136,116,6]],stone,10,3)
  s.stroke([[81,1493,60,9],[71,1458,110,10],[39,1410,143,8],[-45,1317,168,7],
    [-149,1201,146,5]],carved,7,3)
  s.oval(-5,1549,-12,77,84,83)
  const head=s.frame(-7,1582,32,.045,-.089,.018,1.102)
  portrait(head,'quYuan')
  beard(head,'quYuan')
}
