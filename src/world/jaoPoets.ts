import {Carving,stone,carved,groove,pleat,bell} from './jaoCarving'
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

// Qu Yuan's joined sleeves form one sheet down the front. The front
// elevation shows a high edge over the skirt, much lower at the sides.
// The oblique view reveals three broad swags returning around each elbow.
function robe(s:Carving){
  s.loft([[332,0,-8,344,242],[355,0,-8,362,252],[385,2,-7,362,255],
    [436,2,-7,345,247],[524,2,-4,324,237],[630,1,-6,308,232],
    [735,-2,-4,321,233],[823,-3,-5,317,237],[937,-1,2,316,247],
    [1011,0,7,320,253],[1066,0,8,322,248],[1128,0,6,313,214],
    [1192,-1,2,300,182],[1282,-2,-3,279,167],[1399,-4,-6,252,143],
    [1453,-5,-9,205,129],[1500,-6,-9,129,102],[1536,-7,-9,82,81]],
    144,7,(p,a)=>{
      const x=p[0],u=Math.sin(a),v=Math.cos(a),front=Math.max(0,v)
      const high=Math.max(0,(909-p[1])/577)
      p[1]+=high*high*(92*front*front+27*front+16*Math.sin(5*a-.27)+10*Math.cos(9*a))
      const h=p[1],r=Math.abs(x),side=Math.abs(u),d=x<0?-1:1
      // The upper part of the sleeve follows the forearm, then turns
      // over the outside of the wrist. The wrists meet on the centreline.
      const forearm=1051+.52*r-.00065*r*r-182*side**7+7*d
      const arm=bell((h-forearm)/69)
      const wrist=bell((h-1052)/76)*bell((r-93)/28)
      const cuff=bell((h-forearm-49)/18)+.87*bell((h-forearm-99)/21)
      const turn=bell((h-forearm-33)/13)+.82*bell((h-forearm-84)/15)
      const shoulder=bell((r-186+.12*(h-1320))/22)*bell((h-1327)/117)
      const sleeve=bell((h-1152)/212)*Math.max(0,1+.3*(v-1))*front**.45
      p[2]+=front*(arm*(6+125*side)+(cuff-turn*.47)*39*side*sleeve+wrist*19-shoulder*28)
      p[0]+=u*(31*arm*front+(cuff*18-turn*8)*sleeve)
      // Ripples on the two sleeves fall away from the clasp. At the
      // side of the figure these same grooves wrap round to the back.
      const drop=Math.max(0,(1088-h)/647)
      const gather=bell((h-766)/371)
      const rolled=(r-69-d*6)-drop*drop*216-drop*31
      const fold=bell(rolled/29)+.86*bell((rolled-61+21*drop)/27)+.66*bell((rolled-123+43*drop)/27)
      const cut=bell((rolled-30)/15)+.88*bell((rolled-88+20*drop)/16)
      const drape=bell((v-.085)/.618)
      const q=h-308*v*v-143*v-d*16
      const swag=bell((q-397)/41)+bell((q-549)/47)+bell((q-711)/56)
      const recess=bell((q-458)/42)+bell((q-633)/43)+.8*bell((q-802)/45)
      const roll=(swag*22-recess*16)*drape
      const open=bell((x-48+111*drop)/14)*bell((h-733)/364)
      p[0]+=u*(roll+3.9*Math.sin(7*a+h*.006))
      p[2]+=v*roll+front*(gather*(fold*36-cut*24)-open*24)
      // Broad crossed lapels, with a shallow cut along the overlap.
      const torso=bell((h-1349)/233)*front**1.3
      const over=h-1341-1.076*x,under=h-1344+1.135*x
      const band=bell(over/53)+.83*bell(under/51)*Math.min(1,Math.max(0,(h-1331)/37))
      const trim=bell((over-35)/13)+.8*bell((under-32)/15)*bell((h-1448)/90)
      const joint=bell((over+42)/15)+1.06*bell((under+45)/14)*bell((h-1445)/90)
      const sash=h-1149-21*Math.cos(a*5)
      const tuck=bell((sash+17)/16)*front**6
      p[2]+=torso*(band*29+trim*12-joint*8)+front*bell((sash-5)/24)*13-tuck*12
      const crease=.21*gather*cut+.185*drape*recess+.32*torso*joint+.34*open+.13*shoulder+.15*tuck
      return pleat(p,a,9*a+.002*h,5.7)*(1-crease-.185*turn*sleeve*side)
    })
}
function foldedHands(s:Carving){
  // The right hand lies across the back of the left. The fingers
  // form a single descending contour.
  s.stroke([[83,1065,249,32],[47,1062,267,34],[14,1057,275,32],[-30,1050,277,23],[-61,1050,275,10]],carved,12,3,.78)
  s.stroke([[-85,1075,251,34],[-58,1083,263,34],[-22,1087,281,32],[9,1079,283,27],
    [39,1062,279,16]],stone,14,3,.8)
  for(let j=0;j<4;j++){
    const u=14*j
    s.stroke([[-46+u,1092-2*j,293,8.7],[-27+u,1076-2*j,302,8.9],
      [2+u,1063-2*j,301-j,8],[16+u,1053-5*j,295-j,6.6]],stone,7,3)
  }
  s.stroke([[-47,1089,270,12],[-32,1105,283,12],[-2,1102,285,9],[6,1096,283,5]],stone,8,3)
}

export function quYuan(s:Carving){
  shoe(s,83,219,62,108)
  // An arched fold just clears the raised toe. Keep the very bottom
  // seated on the plinth as the smaller flutes sweep around the ankle.
  s.loft([[0,2,-18,354,284],[24,4,-19,348,284],[68,9,-13,335,272],
    [132,10,-10,317,261],[205,6,-7,291,248],[278,4,-4,268,228],[433,1,-3,233,202]],
    64,4,(p,a,t)=>{
      const k=Math.max(0,1-((a-.27)/.45)**2)**2
      p[1]+=k*96*(1-p[1]/433)**2+14*t*Math.sin(3*a+.44)
      p[2]+=k*48*(1-t)+21*bell((p[1]-25-103*k)/29)*Math.max(0,Math.cos(a))
      return pleat(p,a,8*a+2*t,10-3*t)
    },carved)
  s.loft([[279,5,-5,337,274],[291,3,-5,345,282],[322,0,-4,339,280],
    [397,-2,-5,305,257],[551,-3,-3,279,232],[703,-6,-5,245,196]],48,4,
    (p,a,t)=>{
      p[1]+=(18*Math.cos(3*a-.3)+12*Math.sin(a-.6)+6*Math.cos(6*a+.8))*(1-t)
      return pleat(p,a,7*a+3.2*t,9)
    })
  robe(s)
  foldedHands(s.frame(0,19,16))
  // Folded borders turn over the upper arm and down into the wrists.
  for(const d of [-1,1]){
    s.stroke([[64*d,1063,267,32],[85*d,1078,274,35],[108*d,1089,265,26],
      [131*d,1093,246,18]],carved,12,3)
    s.stroke([[64*d,1087,269,9],[70*d,1074,295,10],[77*d,1045,298,10],
      [85*d,1003,284,7],[96*d,973,263,3]],stone,8,3)
  }
  s.oval(-5,1540,-12,78,87,88)
  const head=s.frame(-7,1582,32,.045,-.089,.018,1.102)
  portrait(head,'quYuan')
  beard(head,'quYuan')
}
