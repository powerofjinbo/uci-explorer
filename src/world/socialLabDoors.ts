import {Section} from './construction'
import type {Inscriptions} from './craft'
import {AGED_BRONZE,ALUMINUM,FORMED,GLASS,LIGHT,SANDSTONE,SMOKED_GLASS,TERRAZZO,type Batch} from './mesh'
import {chalk,cream,dark,floor,fog,grey,iron,labGlass,labJamb,navy,plusMinus,shade,white,zinc} from './socialPlan'

const metal='#342f2a',sill='#716555',paint='#d2ccbe'
export function downlight(s:Section,x:number,z:number,h:number,large:boolean){
  const r=large?.223:.118,b=large?.068:.018
  s.post(x,h-b,z,r,b+.012,large?dark:'#9e988e',10,r*.91)
  // A cylinder only carries a top cap. Give the diffuser its downward face.
  const q=large?.164:.094
  const c=s.at(x,h-b-.005,z)
  const edge=(i:number)=>s.at(x+q*Math.cos(i*Math.PI/5),h-b-.005,z+q*Math.sin(i*Math.PI/5))
  for(let i=0;i<10;i++)s.g.tri(c,edge(i),edge(i+1),large?'#eee7d4':'#e0d5bc',large?LIGHT:0)
}

export function roomDoor(s:Section,x:number,y:number,z:number,pair:boolean,text?:Inscriptions,number=''){
  const w=pair?.955:.494,h=2.193
  s.box(x,y+h*.5,z+.013,2*w+.07,h,.044,'#776d5f')
  for(const k of pair?plusMinus:[0]){
    const a=x+k*w*.5,leaf=pair?w:2*w
    s.box(a,y+h*.5,z+.041,leaf-.013,h-.048,.024,paint)
    if(!text)continue
    s.face(a-leaf/2+.024,a+leaf/2-.024,y+.027,y+.188,z+.056,'#aa9f8e',ALUMINUM)
    const b=a-(k||1)*(leaf*.5-.108)
    s.box(b,y+1.018,z+.063,.073,.243,.022,'#686357',ALUMINUM)
    s.box(b+(k||1)*.056,y+1.028,z+.117,.137,.028,.04,'#aa9e8a',ALUMINUM)
    s.box(b,y+1.028,z+.092,.031,.033,.056,zinc)
    if(!pair&&number){
      s.face(a-.103,a+.103,y+1.263,y+1.971,z+.056,'#756b60')
      s.face(a-.082,a+.082,y+1.284,y+1.948,z+.059,'#37403c',GLASS)
    }
  }
  if(!text)return
  s.box(x,y+h-.048,z+.076,.148,.056,.047,grey)
  s.box(x,y+.012,z+.079,2*w+.084,.029,.197,zinc,ALUMINUM)
  if(number){
    const u=x-w-.189
    s.box(u,y+1.454,z+.025,.224,.209,.049,navy)
    s.face(u-.074,u+.069,y+1.395,y+1.404,z+.052,'#beb9a8')
    text.put(s.at(u,y+1.487,z+.056),s.grid.angle,number,.176,.088,chalk)
  }
}

// Black anodised framing continues to the underside of the porch.
// The north circulation corridor has two pairs, the south just one.
function glassWall(s:Section,w:number,y:number,h:number,n:number,pairs:number[],detail:boolean,film?:Batch){
  const p=film?new Section(film,s.grid):s
  const step=2*w/n
  p.face(-w,w,y+.018,h,0,film?'#657679':'#354446',film?SMOKED_GLASS:GLASS,n,1)
  for(const k of [y+.059,h-.042])s.box(0,k,.018,w*2,.088,.149,metal,AGED_BRONZE)
  for(let j=0;j<=n;j++){
    const x=(j-n*.5)*step
    const door=pairs.includes(j)
    s.box(x,(y+h)*.5,.036,door?.088:.076,h-y,.148,metal,AGED_BRONZE)
    if(!detail)continue
    s.face(x-.013,x+.013,y+.027,h-.017,.113,'#534d41')
    if(j===n||pairs.includes(j)||pairs.includes(j+1))continue
    s.face(x+.033,x+step-.033,y+.942,y+1.17,.012,'#938f82',ALUMINUM)
  }
  for(const j of pairs){
    const x=(j-n*.5)*step,d=Math.min(.967,step-.021)
    s.box(x,y+2.251,.044,2*d,.097,.144,metal,AGED_BRONZE)
    s.box(x,y+.11,.033,2*d,.171,.119,sill,ALUMINUM)
    for(const side of plusMinus)s.box(x+side*d,y+1.136,.028,.075,2.218,.136,metal,AGED_BRONZE)
    if(!detail)continue
    s.box(x,y+.013,.091,2*d+.087,.026,.294,'#beb3a2',ALUMINUM)
    for(const side of plusMinus){
      const b=x+side*.128
      s.box(x+side*d*.5,y+1.066,-.045,d-.024,.075,.086,sill,ALUMINUM)
      s.box(b,y+1.066,.147,.038,.438,.036,'#b1a58f',ALUMINUM)
      for(const k of [.928,1.208])s.box(b,y+k,.089,.037,.041,.124,'#989487',ALUMINUM)
      s.box(x+side*(d-.145),y+2.154,.082,.217,.062,.056,grey)
    }
  }
}

export function upperFoyer(s:Section,north:boolean,text?:Inscriptions,film?:Batch){
  const w=labJamb,d=labGlass,h=14.402,back=12.674
  // The deck stops at 15.436. The extended sill carries the last
  // 45 cm into the door recess, where the terrazzo floor begins.
  s.block(-w,w,floor-.365,floor,back-.075,d,'#a29683',TERRAZZO)
  s.block(-w,w,floor-.362,floor,d,15.436,'#bcb29f',FORMED)
  s.block(-w,w,floor-.039,h+.016,12.151,back,north?'#9e9583':'#918a7c',SANDSTONE)
  const door=s.turn(0,d)
  glassWall(door,w,floor,h,16,north?[3,13]:[8],!!text,film)
  if(!text)return
  for(let i=-3;i<=3;i++){
    const x=i*3.048
    downlight(s,x,16.8,h,i%2!==0)
    if(i===0||i%2)s.box(x,h-.039,13.765,.967,.048,.309,'#dfd9bd',LIGHT)
  }
  for(const i of plusMinus){
    s.box(i*11.977,floor+1.355,back+.169,.189,2.693,.339,'#736a5f')
  }
  if(north){
    // Both end classrooms also have a door inside the glazed gallery.
    roomDoor(s,10.17,floor,back,false,text,'228')
    roomDoor(s,-10.17,floor,back,false,text,'248')
    s.face(-3.193,3.193,floor+.03,h-.009,back+.013,'#575247')
    s.box(0,12.031,back+.051,.052,2.534,.045,'#8c806c')
    for(const k of plusMinus)s.box(k*3.256,12.611,back+.122,.148,3.684,.258,paint)
  }else{
    for(const [x,number] of [[-3.23,'290'],[2.746,'290'],[5.746,'270']] as const)
      roomDoor(s,x,floor,back,false,text,number)
    for(const k of plusMinus)s.box(-8.713+k*.405,floor+1.09,back+.044,.803,2.18,.07,'#837d72',ALUMINUM)
    s.box(-7.725,floor+1.221,back+.04,.119,.277,.054,iron)
  }
  s.box(0,floor+.091,back+.021,2*w-.011,.178,.046,'#766c59')
}

export function lowerDoor(s:Section,y:number,d:number,w:number,text?:Inscriptions,film?:Batch){
  s.block(-w,w,y-.185,10.433,d-2.438,d-2.262,'#8c8475')
  s.block(-w,w,10.021,10.415,d-2.291,d+.175,cream,FORMED)
  s.block(-w,w,y-.251,y,d-2.295,d,'#a19886',TERRAZZO)
  glassWall(s.turn(0,d),w,y,10.022,2,[1],!!text,film)
  if(!text)return
  downlight(s,0,d+1.588,10.404,true)
  roomDoor(s,0,y,d-2.262,true,text)
  for(const k of plusMinus){
    s.block(k*w-.047,k*w+.047,y,10.136,d-2.438,d-.018,white,SANDSTONE)
  }
  s.box(0,9.704,d-1.158,.563,.118,.097,fog)
  s.box(.208,9.992,d-1.158,.043,.523,.038,shade)
}
