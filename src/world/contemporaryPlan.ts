// Contemporary Arts Center (721) in its own building grid, in metres.
// +u runs south-south-east along the garden front, +v runs west-south-west
// from the walk beside 722 towards the lower garden. Wall planes, floors
// and roofs come from individual 3DEP returns. Bays and openings were
// back-projected from published photographs resected on the same corners.
export type P=[number,number]

// The grade falls one storey between the entrance plaza and the garden.
export const plaza=-.5,garden=-4.42,sidePath=-1.26
export const two=4.41,three=8.37,four=12.33
export const roof=17.34,eave=17.17,soffit=16.45

// Curtain-walled box over the red entrance canopy. The glazing planes are
// fixed by returns from its transoms, the coping by the top of its rail.
export const box={u:-23.85,v:-20.3,end:-.9,back:3.65}
export const coping={u:-24.12,v:-20.65,inner:[-23.38,-19.9] as P,low:13.25,top:13.47}
// Joints and transoms of the panes, from the canopy to the coping.
export const rows=[3.1,4.48,5.39,7.18,8.5,9.39,11.17,12.46,13.25]
// Dark and pale panes alternate between projecting mullion caps. The
// entrance front has 4.8 m bays and the long side 3.8 m bays.
export const narrow=.76
export const frontCaps=[-17.9,-13.1,-8.3,-3.5]
export const sideCaps=[0,1,2,3,4,5,6].map(k=>-22.42+3.8*k)

export const canopy={u:-26.4,v:-20.75,end:-.56,lip:2.62,top:2.95,crown:3.13,back:2.35}
export const posts=[-19.88,-14.31,-8.75,-3.19],postU=-25.6
export const front=-21.95,sideWall=-20.15,lobbyStart=-12.3
// Each word is set between the ends seen in the frontal photographs.
export const title={a:-14.4,b:-.92,u:-26.05,y:3.11,h:.49,
  words:[['CONTEMPORARY',-14.4,-7.18],['ARTS',-6.75,-4.73],['CENTER',-4.32,-.92]] as [string,number,number][]}

// Brick tower beside the open balconies, and the set-back top floor.
export const tower={u:-21.85,v:1.42,d:9.2,end:-.95,rim:20.5,roof:20.24,wall:-18.1}
export const balcony={u:-22.55,back:-17.5}
export const loft={u:-19.3,v:-17.5}
export const canopyRoof={u:-24.08,v:-17.9,end:1.55,back:7.3,garden:10.65,step:6.95}
export const mainEnd=7.02

// Garden front: three hung galleries, five columns and a brick box.
export const gallery={u:-15.4,end:5.95,v:14.85,room:12.4,start:-13.5,deep:1.25}
export const columns=[-11.6,-2.65,6.3,15.25,24.3],columnV=14.46,columnW=.72
export const hung={u:-5.2,end:20.65,v:14.25,low:-1.42,window:[-4.2,10.25] as P,sill:-.42,head:2.2}
export const block={u:5.95,end:25.25,v:-3.49,d:15.49,low:7.45,rim:16.42}
export const well={u:12.4,v:9.2,floor:13.45,ledge:15.82}
export const deck={u:25.25,end:29.15,v:8.5,d:14.75}
export const annex={u:25.25,end:27.83,v:-3.49,d:9.3,top:8.17}

// Perforated blades. The lower screen hangs under every other blade.
export const bladeStep=.6096
export const blades={upper:-14,right:-14+33*bladeStep,lower:-14+17*bladeStep,n:31,low:12}

// Stairs. Runs are listed from their lowest nosing to the top landing.
// The garden stair fills the bay between the wall and its open side.
export const terrace={u:-21.85,end:-11.9,v:13.55,wall:-13.3,under:-1.6}
export const gardenStair={v:9.3,d:13.95,run:[-3.9,-6.65,-7.95,-11.9],levels:[garden,-2.85,plaza]}
export const sideStair={v:9.35,d:11.4,run:[21.4,26.6],levels:[-4.2,sidePath]}
export const southStair={u:27.95,end:29.15,run:[-.3,3.35,5.3,8.5],levels:[plaza,2.01,two]}
export const exitStair={u:4.3,end:6.98,mid:5.4,v:-21.2,landing:-19.55,floor:-16.35,back:-14.9,
  landings:[1.99,6.39,10.37]}

export const contemporaryOutline:P[]=[
  [box.u,box.v],[box.back,box.v],[box.back,exitStair.v],[exitStair.end,exitStair.v],
  [exitStair.end,exitStair.back],[mainEnd,exitStair.back],[mainEnd,block.v],
  [annex.end,annex.v],[annex.end,annex.d],[block.end,annex.d],[block.end,block.d],
  [block.u,block.d],[block.u,gallery.v],[gallery.u,gallery.v],[gallery.u,tower.d],
  [tower.u,tower.d],[tower.u,tower.v],[balcony.u,tower.v],[balcony.u,box.end],[box.u,box.end],
]

// Walls that reach the ground. The entrance porch, the exit stair and the
// space beneath the galleries stay open to a visitor on foot.
export const contemporaryWalls:P[][]=[[
  [front,sideWall],[box.back,sideWall],[box.back,exitStair.v],[exitStair.u,exitStair.v],
  [exitStair.u,exitStair.back],[mainEnd,exitStair.back],[mainEnd,block.v],
  [annex.end,annex.v],[annex.end,annex.d],[tower.u,tower.d],[tower.u,tower.v],[front,tower.v],
],...columns.map((u):P[]=>{
  const r=columnW/2
  return [[u-r,columnV-r],[u+r,columnV-r],[u+r,columnV+r],[u-r,columnV+r]]
})]
