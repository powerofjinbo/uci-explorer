import type {Section} from './construction'
import {ALUMINUM,BUFF_BLOCK,FORMED,GLAZED_TILE,LOUVER,SANDED} from './mesh'
import {northwestFace} from './studentMainPlan'
import {straw,baseboard,capstone,graphite,bronze,seal,cream,reveal} from './studentDetails'
import {shopfront} from './studentStorefront'

const plaster='#d0a373',sand='#ceb597',stone='#b69d80',slate='#62656b'
const brown='#693d34',coping='#705a50',glassFrame='#36404e'
const soffit=-.984,deck=-.433

function flashing(s:Section,w:number,h:number){
  s.box(.5*w,h-.053,-.116,w+.054,.106,.284,coping,ALUMINUM)
  s.box(.5*w,h-.146,-.122,w+.019,.081,.256,capstone)
}

function plinth(s:Section,a:number,w:number,head:number,band=true){
  s.block(a,w,-6.488,-4.965,-.398,0,stone,BUFF_BLOCK)
  s.block(a,w,-4.965,head,-.367,0,straw,BUFF_BLOCK)
  if(band)for(const h of [-4.934,-3.812])s.box((a+w)*.5,h,.009,w-a,.089,.029,brown,GLAZED_TILE)
}

export function coveFacade(s:Section,i:number,w:number,detail:boolean){
  const tail=i===northwestFace.length-2
  const height=tail?4.264:i<=19?4.624:4.441
  // Crystal Cove Auditorium has a deep, uninterrupted side wall.
  if(i===11){
    const end=27.473-13.583
    plinth(s,0,end,deck)
    const f=s.turn(end,-.93)
    plinth(f,0,w-end,deck)
    s.block(end-.223,end,-6.234,deck,-1.14,-.062,sand,BUFF_BLOCK)
    s.block(end,w,deck,-.175,-.982,.004,sand,FORMED)
    if(detail){
      f.box(2.459,-2.192,.061,2.537,1.095,.138,bronze)
      f.box(2.459,-2.195,.162,2.388,.945,.097,slate,LOUVER)
      s.box(end,-2.406,.035,.13,4.57,.089,stone)
    }
  }else if(tail){
    plinth(s,4.421,w,deck,false)
    s.block(0,4.421,soffit,deck,-.346,0,stone,BUFF_BLOCK)
    if(detail)for(const u of [5.56,12.584,17.617]){
      s.box(u,-1.349,.083,1.529,.851,.189,bronze)
      s.box(u,-1.349,.184,1.406,.769,.078,slate,LOUVER)
    }
  }else plinth(s,0,w,deck)
  s.block(0,w,deck,height-.177,-.344,0,plaster,SANDED)
  s.box(w*.5,deck+.015,-.12,w,.081,.294,capstone)
  flashing(s,w,height)
  if(!detail)return
  for(const y of [.331,2.837,3.761]){
    s.box(w/2,y,.006,w,.024,.019,'#ae815d')
  }
  if(w<1.3)return
  const n=Math.max(1,Math.round(w/4.51))
  for(let j=1;j<n;j++){
    s.box(j*w/n,(height+deck)*.5,.006,.023,height-deck-.285,.019,'#a37d62')
  }
  if(i===11){
    for(const u of [1.647,6.218,10.789]){
      s.box(u,2.271,.044,.392,.385,.093,sand)
      s.box(u,2.268,.099,.226,.214,.037,'#283766',GLAZED_TILE)
    }
  }
}

// Above the loading doors the upper wall is behind the edge beam.
// Ductwork breaks through the wall of the kitchen. The only glazing
// along the loading spur is on the upper bookstore, above the piers.
function kitchen(s:Section,w:number,detail:boolean){
  s.block(0,w,soffit,-.216,-.453,0,sand,BUFF_BLOCK)
  s.block(0,w,-.216,3.923,-.552,-.171,plaster,SANDED)
  s.box(w*.5,-.197,-.135,w,.091,.383,seal,ALUMINUM)
  s.block(0,w,3.891,4.161,-.273,.023,capstone)
  flashing(s,w,4.32)
  for(const [a,b] of [[1.489,7.124],[11.475,13.894],[22.969,27.894],[32.125,35.204]]){
    s.block(a,b,1.598,2.794,-.183,-.1,bronze)
    s.block(a+.097,b-.097,1.682,2.713,-.103,-.054,slate,LOUVER)
    if(!detail)continue
    for(const x of [a,b,(a+b)*.5])s.box(x,2.18,-.056,.062,1.176,.074,graphite,ALUMINUM)
    s.box((a+b)*.5,2.808,-.062,b-a+.181,.078,.243,cream,ALUMINUM)
  }
  if(!detail)return
  for(let i=1;i<=7;i++)s.box(4.507*i,1.893,-.168,.022,4.033,.022,'#a0795b')
  for(const y of [.493,3.272])s.box(w*.5,y,-.163,w,.031,.021,'#a0795b')
  for(const x of [1.042,10.554,19.736,29.473,36.397]){
    s.post(x,-.215,-.078,.06,4.238,coping,8)
    for(const h of [.198,2.744])s.box(x,h,-.068,.174,.081,.206,bronze)
  }
}
function gallery(s:Section,w:number,detail:boolean){
  const head=2.486,sill=.283
  s.block(0,w,soffit,sill,-.387,0,baseboard,BUFF_BLOCK)
  s.block(0,w,head,4.206,-.321,0,straw,BUFF_BLOCK)
  s.block(0,3.685,-6.16,soffit,-.417,0,capstone,BUFF_BLOCK)
  s.block(0,w,-1.144,soffit,-.387,.043,sand,FORMED)
  const cuts=[.368,4.004,8.276,12.548,16.865,21.182,w-.18]
  let last=0
  for(let i=1;i<cuts.length;i++){
    const a=cuts[i-1]+.513,b=cuts[i]-.419
    s.block(last,a,sill,head,-.377,0,straw,BUFF_BLOCK)
    if(i===1||i===6)s.block(a,b,sill,head,-.377,0,straw,BUFF_BLOCK)
    else{
      reveal(s,a,b,sill,head,.179)
      shopfront(s,a,b,sill,head,-.179,3,detail,-1,glassFrame,1.629)
      s.box((a+b)*.5,sill-.043,-.048,b-a+.114,.119,.264,stone)
    }
    last=b
  }
  s.block(last,w,sill,head,-.377,0,straw,BUFF_BLOCK)
  flashing(s,w,4.35)
}

export function dockFacade(s:Section,i:number,w:number,detail:boolean){
  if(i===0)return kitchen(s,w,detail)
  if(i===3)return gallery(s,w,detail)
  s.block(0,w,soffit,4.241,-.391,0,straw,BUFF_BLOCK)
  s.box(w*.5,-.368,.016,w,.143,.059,sand)
  flashing(s,w,4.391)
  if(i===2)s.block(0,w,1.406,2.654,-.054,.083,slate,LOUVER)
}
