import {type Section} from './construction'
import {ehShell,outlineAt} from './surveySites'
import {ALUMINUM,LOUVER,MEMBRANE} from './mesh'
import {duct,roofUnit} from './roofWorks'

const roof='#d4cfc3',edge='#665340',rim='#b9a393',grit='#b1a899'

// Two different membrane elevations on the long laboratory bars. The
// plant rooms are ventilated boxes with lightweight standing-seam tops.
export function hallRoof(s:Section,detail:boolean){
  s.g.cap(outlineAt(s.grid,ehShell),[],33.599,roof,MEMBRANE)
  s.block(-45.174,8.674,33.449,33.863,-19.814,-10.504,roof,MEMBRANE)
  s.block(14.384,29.512,33.451,33.985,-7.681,26.657,roof,MEMBRANE)
  s.block(14.386,23.721,33.465,33.96,26.659,35.21,roof,MEMBRANE)
  s.edges(ehShell,(a,i,w)=>{
    if(i===12||i===13)return
    a.box(w/2,34.218,-.172,w,1.776,.265,rim)
    a.box(w/2,35.109,-.053,w+.187,.121,.327,edge,ALUMINUM)
    if(!detail)return
    a.box(w/2,35.157,-.031,w+.194,.045,.353,'#b4a799')
    a.box(w/2,34.097,-.326,w-.13,.941,.052,grit,MEMBRANE)
  })
  for(const [x,z,u,v,y] of [[-22.978,-13.147,-6.132,-5.18,37.735],[8.768,8.354,24.879,13.688,37.99]]){
    const base=z<0?33.583:33.584
    s.block(x+.286,u-.289,base,y-.137,z+.299,v-.299,'#827664',LOUVER)
    s.block(x,u,y-.236,y,z,v,'#c8ac8d',ALUMINUM)
    if(!detail)continue
    const n=Math.round((u-x)/.691)
    for(let i=0;i<=n;i++){
      const a=x+i*(u-x)/n
      s.box(a,y+.034,(z+v)/2,.061,.079,v-z+.061,'#d5bfa3')
      if(i%4===0){
        for(const b of [z+.318,v-.318])s.box(a,y-2.142,b,.108,3.892,.173,'#ac9270')
      }
    }
    s.box((x+u)/2,y-.111,v-.021,u-x,.197,.166,'#af9470')
    s.box((x+u)/2,34.079,v-.427,u-x-.464,.692,.551,grit)
  }
  s.block(-30.941,-25.464,33.53,38.711,-7.578,-1.592,'#ab9e88',LOUVER)
  s.box(-28.194,38.768,-4.58,5.516,.153,6.039,'#dad3c6')
  if(!detail)return
  for(const [x,z,w,d] of [[-33.997,-9.122,.697,16.815],[-31.149,-16.801,23.747,.764],
      [-4.449,-15.906,16.722,.815],[12.827,4.512,.746,16.301],[15.524,14.713,21.047,.716],
      [26.793,4.724,.824,20.213],[-18.646,-4.156,26.281,.662]]){
    const y=z< -10?33.882:x-w*.5>=14.38?33.996:33.617
    s.lid(x-w/2,x+w/2,z-d/2,z+d/2,y,grit,MEMBRANE)
  }
  // Four intake hoods with individual trunks, transitions and supports.
  for(let j=0;j<4;j++){
    const v=-15.149+1.863*j
    const y=j===3?33.602:33.866
    roofUnit(s,-32.059,v,y,2.399,1.328,1.771,0,'#aaaba3')
    s.post(-32.706,y+1.743,v,.51,.256,'#7f817c',10)
    s.post(-32.706,y+1.941,v,.397,.031,'#4c4c46',10)
    duct(s,-30.976,v,-26.674,v,34.633,.952,.964)
  }
  duct(s,-26.67,-15.214,-26.671,-8.382,34.643,1.193,.874)
  duct(s,-26.67,-9.381,-22.31,-9.38,34.608,1.041,.942)
  duct(s,-26.67,-12.716,-22.07,-12.716,34.608,.694,.879)
  roofUnit(s,13.688,6.608,33.608,1.785,2.105,1.643,2)
  roofUnit(s,11.958,6.67,33.592,1.103,2.081,1.506,1)
  duct(s,10.146,7.39,13.291,7.39,33.998,.659,.68)
  for(const [u,v,y]of [[10.42,-4.261,33.626],[20.47,25.078,33.986],[26.122,24.985,33.987],
      [-38.184,-15.849,33.868],[-3.289,-3.012,33.609],[-2.048,-12.54,33.868],[-5.93,-11.49,33.868]]){
    s.post(u,y,v,.236,.365,'#97968e',8)
    s.post(u,y+.319,v,.298,.058,'#b3aea2',8)
    s.post(u+.753,y,v+.071,.09,.277,'#605b54',7)
  }
  for(const k of [-1,1]){
    const u=10.743+k*.314
    s.box(u,34.976,34.829,.07,2.815,.085,'#807e75')
    for(let j=0;j<5&&k<0;j++)s.box(10.743,34.229+j*.314,34.854,.651,.055,.056,'#89877a')
  }
}

