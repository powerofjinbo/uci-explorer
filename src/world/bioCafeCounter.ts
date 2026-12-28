import {Section} from './construction'
import type {Inscriptions} from './craft'
import {ALUMINUM,GLASS,LIGHT,WOOD,POLISHED,BRONZE,GRANITE,SANDED} from './mesh'
import {cabinet,counter,countertop,frontGlass,head,jamb,metal,render,steel,stone,toe,walnut} from './bioCafePlan'
import {notices} from './bioCafeSign'

// Each face uses the direction seen by a customer standing at the window.
// There is room behind the two open sliding lights for shelves and stock.
function recess(s:Section,film:Section|undefined,detail:boolean){
  const a=frontGlass[0],b=frontGlass[frontGlass.length-1]
  s.block(a,b,toe,counter-.083,-.162,.012,stone,GRANITE)
  s.block(a,b,head,10.444,-.37,.004,render,SANDED)
  if(!detail){
    s.face(a,b,counter,head,-.096,'#334443',GLASS,6)
    return
  }
  s.block(a,b,counter-.016,counter+.046,-1.19,-.168,cabinet,WOOD)
  s.block(a,b,head-.046,head,-1.96,-.03,'#7d644b',WOOD)
  s.face(a-.2,b+.2,counter-.2,head+.12,-2.09,'#ad8359',WOOD,5)
  s.block(a,b,counter-.15,counter+.067,-2.064,-1.65,countertop)
  s.block(a,b,8.52,8.54,-2.066,-1.779,walnut,WOOD)
  s.block(a,b,9.025,9.063,-2.061,-1.749,walnut,WOOD)
  s.box(.56,9.153,-2.04,5.46,.126,.08,'#ffdc9d',LIGHT)
  for(let j=0;j<21;j++){
    const x=a+.112+j*.266
    const h=[.31,.25,.32,.23,.29][j%5],c=['#b8a474','#5c3929','#e5c694','#745540','#345140'][j%5]
    s.box(x,8.54+h/2,-1.91,.213,h,.165,c,SANDED)
    s.box(x,8.539+h*.522,-1.822,.124,.078,.023,'#ceb68c')
  }
  // Conveyor openings are staggered. The fixed panes carry reflection
  // while the open service slots have a clear view into the kiosk.
  for(let i=0;i<frontGlass.length-1;i++){
    const l=frontGlass[i],r=frontGlass[i+1],y=head-.245
    const pane=(lo:number,hi:number)=>{
      if(film){
        film.face(l,r,lo,hi,-.092,'#43514d',GLASS)
        film.face(r,l,lo,hi,-.092,'#43514d',GLASS)
      }else s.face(l,r,lo,hi,-.092,'#394840',GLASS)
    }
    pane(y,head)
    if(i!==1&&i!==4)pane(counter+.036,y)
  }
  for(const x of frontGlass){
    s.box(x,(head+counter)/2,-.078,.062,head-counter,.135,jamb,ALUMINUM)
    s.box(x+.017,(head+counter)/2,-.004,.012,head-counter,.012,'#73685d',ALUMINUM)
  }
  for(const y of [counter+.054,head-.245,head-.031]){
    s.box((a+b)/2,y,-.076,b-a+.063,.064,.143,jamb,ALUMINUM)
    s.box((a+b)/2,y-.019,-.007,b-a+.063,.009,.022,metal,ALUMINUM)
  }
  const products=['#d9b682','#eae1ba','#af562c','#e1c892','#8d3548','#cdac62']
  // Open-front pastry stand with individual angled shelves.
  for(const x of [.413,1.034]){
    s.box(x,8.535,.191,.017,.611,.33,jamb,ALUMINUM)
  }
  for(let i=0;i<3;i++){
    const y=counter+.044+i*.183
    s.box(.724,y,.183,.646,.019,.36,jamb,ALUMINUM)
    s.box(.724,y+.022,.357,.642,.043,.024,cabinet)
    for(let j=0;j<4;j++){
      const k=(j*3+i+i*j)%6
      const x=.504+j*.147
      const t=s.turn(x,.203,.075*(k-2))
      t.box(0,y+.083,0,.116,.158,.043,products[k])
      t.box(0,y+.092,.026,.077,.065,.013,'#e7ddc6')
      t.box(0,y+.083,.035,.033,.03,.005,products[(k+3)%6])
    }
  }
  // A pair of registers, grinder hoppers, cup stacks and a raised
  // condiment tray at the pick-up end of the granite sill.
  for(const x of [-.677,2.97]){
    s.box(x,counter+.192,-.371,.087,.333,.089,metal,ALUMINUM)
    s.box(x,counter+.354,-.359,.443,.261,.055,jamb,ALUMINUM)
    s.face(x-.197,x+.196,counter+.25,counter+.461,-.323,'#254747',POLISHED)
    s.box(x,counter+.344,-.317,.135,.018,.012,countertop)
    s.box(x-.34,8.546,-1.397,.307,.532,.336,steel,ALUMINUM)
    s.post(x-.34,8.804,-1.397,.065,.204,'#4c3321',10,.141,BRONZE)
    s.post(x-.34,9.003,-1.397,.144,.023,jamb,10)
  }
  for(let i=0;i<4;i++){
    const x=1.19+i*.119,z=-.41
    s.post(x,counter+.074,z,.043,.227+.031*i,'#eee3c9',10,.057)
    for(let j=0;j<6;j++)s.post(x,counter+.238+.031*i+.013*j,z,.056,.006,'#c7bdaa',9)
  }
  s.box(3.741,8.261,.208,.535,.079,.269,cabinet,ALUMINUM)
  for(let j=0;j<4;j++){
    s.post(3.566+.121*j,8.3,.218,.042,.215,steel,8,.038,ALUMINUM)
    s.post(3.566+.121*j,8.515,.218,.04,.02,jamb,8)
  }
}

function veneer(s:Section,a:number,b:number,y:number,top:number,detail:boolean){
  if(!detail){s.face(a,b,toe,top,.012,stone,GRANITE);return}
  const palette=['#917164','#896a61','#aa8067','#987263','#a98b75','#876a64','#97746d','#ae8a77']
  const rows=Math.ceil((top-y)/.392),n=Math.max(1,Math.round((b-a)/.54))
  for(let j=0;j<rows;j++)for(let i=0;i<n;i++){
    const x=a+(b-a)*i/n,p=y+j*(top-y)/rows
    const tone=palette[(i*13+5*j+i*j)%palette.length]
    s.face(x+.005,x+(b-a)/n-.005,p+.005,p+(top-y)/rows-.005,.018,tone,GRANITE)
  }
}
export function wallBase(s:Section,a:number,b:number,height:number,detail:boolean){
  s.block(a,b,toe,height,-.312,0,'#665148',SANDED)
  veneer(s,a,b,7.007,height,detail)
}
export function servingBar(s:Section,film:Section|undefined,t?:Inscriptions){
  const detail=!!(t||film)
  const stub=s.turn(0,-.594),join=s.turn(4.14,0,-Math.PI/2)
  for(const [l,r] of [[-3.39,frontGlass[0]],[frontGlass[5],4.14]]){
    s.block(l,r,toe,10.442,-.343,.001,render,SANDED)
  }
  s.block(4.14,7.37,toe,10.442,-.957,-.594,render,SANDED)
  s.block(4.054,4.14,toe,10.442,-.757,0,render,SANDED)
  recess(s,film,detail)
  veneer(s,-3.39,4.14,7.014,counter-.075,detail)
  veneer(stub,4.14,6.951,7.014,counter-.074,detail)
  veneer(join,0,.594,7.014,counter-.074,detail)
  // Granite counter wraps twice around the dog-leg in the facade.
  s.block(-3.463,4.67,counter-.079,counter,-.239,.505,countertop,POLISHED)
  s.block(4.119,4.67,counter-.079,counter,-.603,.025,countertop,POLISHED)
  stub.block(4.642,6.94,counter-.079,counter,-.045,.534,countertop,POLISHED)
  if(!detail)return
  for(const [a,b,v] of [[-3.46,4.665,.505],[4.672,6.941,-.06]]){
    s.box((a+b)*.5,counter-.067,v,b-a,.012,.004,'#918a7e',ALUMINUM)
    for(let x=a+.14;x<b;x+=1.378){
      s.box(x,counter-.155,v-.36,.044,.182,.053,'#453c36',ALUMINUM)
      s.pipe([x,counter-.229,v-.33],[x,counter-.076,v-.096],.016,jamb)
    }
  }
  notices(s,t)
  for(const x of [-3.155,3.987,6.626]){
    const z=x>5?-.583:.024
    s.box(x,9.516,z,.159,.233,.142,'#312b28',ALUMINUM)
    s.box(x,9.49,z+.073,.123,.158,.026,'#272323')
  }
  stub.box(6.069,8.97,.024,.635,.531,.055,jamb,ALUMINUM)
  stub.face(5.797,6.337,8.742,9.192,.056,'#70432e',GLASS)
}
