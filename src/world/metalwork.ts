import { Section } from './construction'
import { ALUMINUM, type Tint } from './mesh'

// An open rack with a pair of fascia channels. The actual gaps occlude
// direct sunlight, including the triangular infill at mitred corners.
export function sunRack(s:Section,left:number,right:number,base:number,y:number,back:number,front:number,
  spacing:number,postLine:number,mitre0=false,mitre1=false,material:Tint='#bcbdb8'){
  const depth=front-back
  const n=Math.max(1,Math.round((right-left)/spacing))
  const step=(right-left)/n
  const strips=Math.max(4,Math.round(depth/.188))
  const ink='#686f70'
  for(let j=0;j<strips;j++){
    const v=back+depth*(j+.5)/strips
    const lo=left+(mitre0?front-v:0),hi=right-(mitre1?front-v:0)
    if(hi-lo>.04)s.box((lo+hi)*.5,y-.032,v,hi-lo,.064,depth*.783/strips,material,ALUMINUM)
  }
  s.box((left+right)*.5,y-.085,front,right-left,.17,.087,'#d4d2c9',ALUMINUM)
  const l=left+(mitre0?depth:0),r=right-(mitre1?depth:0)
  if(r>l)s.box((l+r)/2,y-.094,back,r-l,.17,.092,ink,ALUMINUM)
  for(let j=0;j<=n;j++){
    const u=left+j*step
    const m=j===0&&mitre0?1:j===n&&mitre1?-1:0
    const inner=u+m*depth
    s.run(u,front,inner,back,y-.18,.14,.256,ink,ALUMINUM)
    if(y-base>.37){
      const support=u+m*(front-postLine)
      s.box(support,(base+y-.233)/2,postLine,.142,y-.233-base,.155,ink,ALUMINUM)
      s.box(support,base+.083,postLine,.337,.178,.337,'#8c8d89')
    }
  }
}

// Switchbacks in a double-height bay. Flight width and landing depths
// are independent of the floor spacing.
export function switchback(s:Section,w:number,d:number,floors:number[],open=false,frontFlight=false){
  const ledge=.979
  const begin=-w/2+ledge,end=w/2-ledge
  const span=(d-.337)*.5
  const plate='#706e65',tread='#a5a299',rail='#aeb0a8'
  const {box}=s
  function landing(x:number,y:number){
    box(x,y-.103,0,ledge+.044,.213,d-.131,plate)
    box(x,y+.012,0,ledge+.024,.033,d-.141,tread)
    if(open){
      box(x,y+.556,(d-.167)/2,ledge-.016,1.09,.036,'#566068')
      box(x,y+1.111,(d-.167)/2,ledge,.05,.068,rail)
    }
  }
  for(let j=0;j<floors.length;j++){
    const a=floors[j],b=floors[j+1]
    landing(begin-ledge*.5,a)
    if(!b)break
    const rise=(b-a)/2
    const steps=Math.max(6,Math.round(rise/.17))
    landing(end+ledge*.5,a+rise)
    for(let i=0;i<2;i++){
      const lo=i===0?begin:end,run=i===0?end-begin:begin-end
      const y=a+rise*i,v=(i-.5)*(span+.141)*(frontFlight?-1:1)
      const length=Math.abs(run)/steps
      for(let k=0;k<steps;k++){
        box(lo+(k+.5)*run/steps,y+(k+1)*rise/steps-.042,v,length+.026,.088,span,tread)
      }
      for(const sign of [-1,1]){
        const z=v+sign*(span*.5-.036)
        s.pipe([lo,y-.012,z],[lo+run,y+rise-.012,z],.109,plate,4)
        const bars=frontFlight&&v>0&&sign>0?Math.ceil(Math.abs(run)/.129):3
        for(let k=0;k<=bars;k++){
          const x=lo+run*k/bars
          const width=k===0||k===bars||bars===3?.042:.021
          box(x,y+rise*k/bars+.497,z,width,1.071,width,rail)
        }
        for(const dh of [.584,1.027])s.pipe([lo,y+dh,z],[lo+run,y+rise+dh,z],.029,rail,5)
      }
    }
  }
}

export function cableRail(s:Section,a:number,b:number,y:number,v:number,h=1.086){
  const n=Math.max(1,Math.round((b-a)/1.642))
  for(let j=0;j<=n;j++)s.box(a+j*(b-a)/n,y+.5*h,v,.057,h,.077,'#858783',ALUMINUM)
  for(let j=1;j<=4;j++)s.box((a+b)/2,y+h*j/4,v,b-a,j===4?.062:.017,j===4?.068:.018,'#b2b4ad',ALUMINUM)
}
