import {block,wing} from './athleticsPlan'
import {join,type Garden,type Stake} from './athleticsGardenGrade'
import {verge} from './athleticsGardenStreet'

const path=[
  // left margin of walk, v, left and right heights
  [-34.19,-17,-4.112,-4.006],[-33.85,-12.9,-4.037,-3.883],[-33.61,-8.94,-3.84,-3.721],
  [-33.45,-7.44,-3.706,-3.6],[-33.24,wing.v,-3.498,-3.414],[-32.97,0,-3.14,-3.08],
  [-32.79,3.4,-2.872,-2.751],[-32.69,6.05,-2.649,-2.46],[-32.58,8.1,-2.503,-2.34],
  [-32.45,10.609,-2.323,-2.131],[-32.34,12,-2.189,-2.035],[-32.17,14,-2.071,-1.891],
  [-32,16.66,-1.863,-1.718],[-31.83,19.31,-1.682,-1.612],
]
const outside=path.map(([u,v,h]):Stake=>[u,v,h])
const inside=path.map(([u,v,,h]):Stake=>[v<3?u+2.11:-30.6,v,h])
const turn:Stake=[-28.6,-7.44,-3.63]
const root:Stake=[wing.a,wing.v,-3.823]
function west(g:Garden){
  g.stitch('walk',outside,inside)
  g.lip('curb',.32,inside[0],...outside,inside[13])
  // Short return beside the end of the wing, visible in both orthos.
  const far:Stake=[-28.6,-8.94,-3.751]
  g.panel('walk',inside[2],inside[3],turn,far)
  const post:Stake=[-28.6,wing.v,-3.511],bed:Stake=[-28.6,-12.9,-3.382],pine:Stake=[-28.6,-17,-4.064]
  g.stitch('earth',inside.slice(0,3),[pine,bed,far])
  g.panel('earth',inside[3],turn,post,inside[4])
  g.panel('walk',turn,post,[-27.28,wing.v,-3.524],[-27.28,-8.94,-3.754])
  g.panel('walk',turn,far,[-27.28,-8.94,-3.754])
  const rear:Stake[]=[[-27.28,wing.v,-3.524],[-27.28,-8.94,-3.754],bed,pine]
  const next:Stake[]=[root,[wing.a,-8.94,-3.68],[wing.a,-12.9,-3.376],[wing.a,-17,-3.861]]
  g.stitch('earth',rear,next)
  g.panel('earth',far,bed,rear[1])
  g.lip('earth',.4,inside[0],pine,next[3])
  const mid:Stake[]=[post,[-28.94,0,-3.258],[-28.94,3.4,-3.025],join('west path',1)]
  const side:Stake[]=[root,[wing.a,0,-3.48],[wing.a,3.4,-3.452],[wing.a,6.05,-3.469]]
  g.stitch('earth',inside.slice(4,8),mid)
  g.stitch('earth',mid,side)
  // The stair sits on posts above the low window bed.
  const right:Stake[]=[[-29.45,8.1,-2.285],[-29.45,10.609,-1.97],[-29.45,12,-1.88],
    [-29.45,14,-1.744],[-29.45,16.66,-1.583],verge[0]]
  g.stitch('earth',inside.slice(8),right)
  g.lip('earth',.5,inside[13],right[5])
}

const end:Stake=[-6.37,-17,-4.565],lower:Stake=[-6.37,wing.v,-4.144]
const garden=Array.from({length:4},(_,i)=>join('garden pad',i))
const entry:Stake=[-1.57,-16.89,-4.418],insideBend:Stake=[1.21,-16.919,-4.401]
const grade:Stake=[block.a,wing.v,-4.084]
function rear(g:Garden){
  const rows:Stake[][]=[
    [root,[wing.a,-8.94,-3.68],[wing.a,-12.9,-3.376],[wing.a,-17,-3.861]],
    [[-22,wing.v,-4.035],[-22,-8.94,-4.082],[-22,-12.9,-3.611],[-22,-17,-4.121]],
    [[-17,wing.v,-4.118],[-17,-8.94,-4.141],[-17,-12.9,-4.397],[-17,-17,-4.833]],
    [[-12,wing.v,-4.124],[-12,-8.94,-4.166],[-12,-12.9,-4.572],[-12,-17,-4.697]],
    [lower,[-6.37,-8.94,-4.184],[-6.37,-12.9,-4.31],end],
  ]
  for(let i=1;i<rows.length;i++)g.stitch('earth',rows[i-1],rows[i])
  g.lip('earth',.44,...rows.map(p=>p[3]))
  const [a,b,c,d]=garden,[,m,n]=rows[4]
  const bench:Stake=[-1.48,-14.15,-4.297],corner:Stake=[-.31,-12.41,-4.237],west:Stake=[-.38,-9.37,-4.169]
  g.panel('earth',lower,m,c,b)
  g.panel('earth',n,m,c,d)
  g.panel('earth',n,end,entry,bench)
  g.panel('earth',n,bench,d)
  g.panel('earth',lower,b,west,[.1,wing.v,-4.133])
  g.panel('earth',b,a,west)
  g.panel('earth',west,a,corner)
  // The lower garden walk passes beneath the elevated entrance. The
  // upper landing and its dog-leg stair stay in athleticsSite.
  g.panel('walk',a,d,bench,corner)
  g.panel('walk',bench,corner,[1.65,-13.46,-4.205],insideBend)
  g.panel('walk',bench,insideBend,entry)
  const landing:Stake=[1.65,-13.46,-4.205]
  const edge:Stake=[block.a,-13.46,-4.138],north:Stake=[block.a,block.v,-4.19]
  g.panel('earth',insideBend,landing,edge,north)
  g.panel('earth',landing,edge,grade,[1.65,wing.v,-4.12])
  g.panel('earth',corner,landing,[1.65,wing.v,-4.12],west)
  g.panel('earth',west,[.1,wing.v,-4.133],[1.65,wing.v,-4.12])
  g.lip('earth',.39,end,entry)
}

const outsideArc:Stake[]=[[-2.42,-18.69,-4.455],[2.2,-20.43,-4.421],[6.79,-24.16,-4.358],
  [9.89,-24.78,-4.39],[14.14,-23.39,-4.321],[18.89,-20.5,-4.246],[21.69,-18.53,-4.201],[23.19,-15.2,-4.18]]
const insideArc:Stake[]=[entry,[2.91,-18.68,-4.367],[7.86,-22.46,-4.31],[9.7,-22.68,-4.294],
  [13.16,-21.6,-4.266],[18.24,-18.68,-4.23],[20.369,-17.306,-4.2],join('apron',0)]
const lip:Stake[]=[[26.4,-15.2,-4.18],[27.28,-13.66,-3.861],[28.91,-13.09,-2.713],
  [30.45,-13.12,-2.037],[31.67,-13.43,-1.106],[33.38,-13.69,.601],[34.66,-13.82,.64],[35.87,-14.02,.402]]
function north(g:Garden){
  g.stitch('walk',outsideArc,insideArc)
  g.lip('curb',.72,entry,...outsideArc)
  const bed:Stake[]=[insideBend,[2.91,-17.03,-4.272],[block.a,block.v,-4.19],
    [9.7,block.v,-4.178],[13.16,block.v,-4.118],[18.24,block.v,-4.146],insideArc[6]]
  g.panel('earth',insideArc[1],insideArc[0],insideBend,bed[2])
  g.stitch('earth',insideArc.slice(1,7),[bed[2],...bed.slice(2)])
  const approach=outsideArc[6],r=outsideArc[7]
  const shoulder:Stake[]=[approach,[25.34,-18.14,-4.119],[27.55,-17.96,-3.29],
    [30.08,-17.83,-1.911],[31.44,-17.41,-1.477],[32.95,-17.1,-.753],[34.12,-16.92,-.26],[35.01,-16.92,-.19]]
  g.panel('walk',approach,r,lip[0],shoulder[1])
  g.panel('earth',shoulder[1],lip[0],lip[1])
  const ridge:Stake[]=[[27.4,-15.54,-3.523],[28.87,-15.45,-2.799],[30.19,-15.52,-1.572],
    [31.57,-15.58,-1.429],[33.28,-15.61,-.44],[34.31,-15.61,.329],[35.44,-15.65,.213]]
  g.stitch('earth',shoulder.slice(1),ridge)
  g.panel('earth',shoulder[1],ridge[0],lip[1])
  g.stitch('earth',ridge,lip.slice(1))
  const apron=join('apron',2),ramp=join('north ramp',1)
  g.panel('earth',lip[0],lip[1],apron)
  g.panel('earth',lip[1],apron,ramp)
  const foot:Stake[]=[ramp,join('bank 00',0),join('bank 00',1),join('bank 01',1),
    [32.46,-10.9,-.469],[36.11,-11.65,.243]]
  const toe:Stake[]=[[28.33,-11.54,-3.854],[29.38,-11.68,-2.57],
    [30.47,-11.96,-1.84],[31.99,-12.24,-.69],[33.65,-12.37,.414],[34.86,-12.48,.416],[36.01,-12.53,.241]]
  g.stitch('earth',lip.slice(1),toe)
  g.panel('earth',lip[1],toe[0],ramp)
  g.stitch('earth',toe,[foot[1],foot[2],foot[3],foot[4],foot[4],foot[5],foot[5]])
  g.panel('earth',ramp,toe[0],foot[1])
  g.lip('earth',.66,...shoulder,ridge[6],lip[7],toe[6],foot[5])
}

export function rearGarden(g:Garden){
  west(g)
  rear(g)
  north(g)
}
