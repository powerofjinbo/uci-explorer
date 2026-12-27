import {Section} from './construction'
import {type Batch,GLASS,BRICK,LOUVER,ALUMINUM,FORMED,CONCRETE,LIGHT,AGGREGATE} from './mesh'
import type {Inscriptions} from './craft'
import {ehGrid,ehShell,outlineAt,surveys} from './surveySites'
import {staircase} from './ehLantern'
import {hallRoof} from './ehRoof'
import {switchback,cableRail} from './metalwork'

const buff='#c09e83',stone='#b79274',gold='#c09250',edge='#e4dbca',frame='#424846'
const brick='#946247',glass='#596f7d',lining='#71573f',smoke='#344d58'
const widths=[15,1,0,1,13,10,6,2,1,10,3,0,0,0]

// Three regular floors and a taller pair of lower levels. The repeated
// vertical cuts in this facade line up with individual laboratory modules.
function studyWall(a:Section,i:number,length:number,detail:boolean){
  if(i>=12)return
  const n=widths[i],row=[21.091,25.563,29.978],start=19.704
  if(!detail){
    a.face(0,length,start,35.067,0,buff,n?2:0,Math.max(n,1),3)
    return
  }
  const pitch=i===0||i===4?3.278:i===5||i===9?2.935:3.035
  const first=i===0?6.568:i===1?2.663:i===4?3.208:i===5?3.201:i===9?4.532:
    i===10?2.554:(length-(n-1)*pitch)*.5
  const slots=Array.from({length:n},(_,j)=>first+j*pitch).filter(x=>x>1.113&&x<length-1.09)
  const slabs=(l:number,r:number)=>{
    if(r<=l+.002)return
    a.block(l,r,start,33.688,-.384,.001,buff,FORMED)
    if(i===0&&l<.02||i===1||i===3||i===5&&r>=length-.012||i===10&&r>=length-.015){
      for(let j=0;j<12;j++)a.box((l+r)*.5,30.106+.195*j,.02,r-l,.064,.083,'#c8a887')
    }
  }
  let previous=0
  for(const mid of slots){
    const half=i===5||i===9?.917:1.026
    const l=mid-half,r=mid+half
    slabs(previous,l)
    if(l-previous>.35&&previous>0){
      a.box((l+previous)*.5,26.714,.009,.02,13.853,.018,'#856348')
    }
    for(let j=0;j<row.length;j++){
      const y=row[j],h=y+(j===2?2.199:2.826)
      if(j===0)a.block(l,r,start,y-.031,-.377,.001,buff,FORMED)
      a.block(l,r,h,row[j+1]??33.693,-.377,.001,buff,FORMED)
      a.face(l,r,y-.013,h+.011,-.232,glass,GLASS)
      a.box(mid,h-.479,-.182,half*2,.069,.127,frame,ALUMINUM)
      for(const u of [l+.038,r-.038])a.box(u,(h+y)*.5,-.184,.077,h-y,.119,frame,ALUMINUM)
      a.block(l-.051,r+.051,y-.102,y+.012,-.296,.148,edge)
    }
    previous=r
  }
  slabs(previous,length)
  a.block(0,length,33.666,35.061,-.111,.004,buff,FORMED)
  a.box(length*.5,33.373,.011,length,.047,.063,lining)
  for(const y of [20.187,24.643,29.096]){
    a.box(length*.5,y,.009,length,.029,.037,'#785b4a')
    a.box(length*.5,y-.037,.011,length,.036,.038,'#cbaa88')
  }
  if(n>0)for(let j=0;j<=n;j++){
    const q=first+pitch*(j-.5)
    if(q<.06||q>length-.06)continue
    for(const y of [21.938,23.418,26.271,27.986,30.669,32.103]){
      for(const side of [-1,1])a.box(q+side*.204,y,.013,.036,.034,.011,'#7f604a')
    }
  }
}

// Ribbon windows in the entrance storey sit behind the screen and run
// between brick plinths. A separate piece forms the projecting drip edge.
function labs(a:Section,l:number,r:number,n:number,h:number,lower:boolean){
  const behind=-.235
  const w=(r-l)/n
  const top=h>13.21?16.894:15.514
  a.block(l,r,7.783,h,-.529,0,brick,BRICK)
  a.block(l,r,h-.086,h+.038,-.526,.109,edge)
  for(let j=0;j<n;j++){
    const x=l+j*w
    const lo=x+.352,hi=x+w-.352
    for(const u of [x+.177,x+w-.177])a.box(u,(h+19.772)*.5,-.26,.356,19.772-h,.522,buff,FORMED)
    if(lower)a.ribbon(lo,hi,h+.024,top-.248,behind,Math.max(2,Math.round(w/1.814)),smoke,frame,.072,top-.921)
    else a.block(lo,hi,h,top,-.416,.008,buff,FORMED)
    a.block(lo,hi,top-.244,top+.198,-.415,.013,buff,FORMED)
    if(top<16.5){
      a.ribbon(lo,hi,top+.227,19.183,behind,Math.max(2,Math.round(w/2.026)),glass,frame,.064,18.635)
      a.block(lo-.074,hi+.074,top+.08,top+.212,-.424,.131,edge)
    }else {
      const m=(lo+hi)*.5
      for(const u of [m-w/4,m+w/4]){
        const d=Math.min(.919,w*.25-.19)
        a.ribbon(u-d,u+d,top+.215,19.153,behind,1,glass,frame,.068,18.727)
        a.block(u-d-.051,u+d+.05,top+.143,top+.222,-.299,.093,edge)
      }
      a.box(m,(top+19.349)*.5,-.145,Math.max(.151,w*.5-1.832),19.349-top,.297,buff,FORMED)
    }
    a.block(lo,hi,19.149,19.73,-.421,.003,buff,FORMED)
  }
}

function street(s:Section,text:Inscriptions){
  const north=s.turn(8.72,-20.063,Math.PI)
  north.block(0,4.656,8.239,19.908,-.527,.004,buff,FORMED)
  north.block(0,4.66,8.239,12.147,-.61,.048,brick,BRICK)
  labs(north,4.656,53.952,8,11.048,true)
  north.block(5.127,48.76,15.347,15.496,-.1,1.513,lining,ALUMINUM)
  for(let j=0;j<=22;j++)north.box(5.146+j*1.981,15.307,.741,.085,.167,1.594,'#70594a')
  const end=s.turn(-45.341,-20.063,Math.PI/2)
  end.block(0,9.859,8.21,19.836,-.55,.006,buff,FORMED)
  end.block(0,9.859,8.21,12.996,-.66,.054,brick,BRICK)
  end.ribbon(1.608,3.678,15.729,19.247,.026,1,glass,frame,.072,18.577)
  text.put(end.at(6.656,22.669,.062),end.grid.angle,'ENGINEERING  HALL',4.213,.338,'#4e372d')
  const west=s.turn(-39.829,-10.204,Math.PI/2)
  labs(west,.014,11.873,2,13.07,true)
  // Open exit stair in the notch in the western elevation.
  s.block(-45.341,-39.817,9.299,19.816,-10.601,-10.211,buff,FORMED)
  switchback(s.turn(-42.773,-7.663),5.064,4.427,[11.832,15.49,20.145,24.621,29.016,33.685],true)
  for(const x of [-45.282,-40.223])for(const z of [-9.946,-5.374])
    s.box(x,22.472,z,.173,22.906,.202,frame)
  for(const y of [11.802,15.472,20.139,24.603,29.051,33.709]){
    s.box(-42.793,y,-5.403,5.289,.199,.119,'#7c7d75')
    s.box(-42.793,y+1.13,-5.405,5.299,.063,.081,edge)
  }
  const court=s.turn(-39.829,1.668)
  labs(court,0,15.894,3,13.119,true)
  labs(court,25.988,36.147,2,12.82,true)
  court.block(15.894,25.988,9.618,19.717,-.693,-.336,'#926950',BRICK)
  court.ribbon(16.195,25.724,12.037,16.078,-.289,7,smoke,frame,.091,14.703)
  court.ribbon(16.193,25.627,16.637,19.211,-.276,5,glass,frame,.082,18.669)
  court.block(16.786,25.92,16.018,16.171,-.409,4.737,'#d1c6af',ALUMINUM)
  for(const u of [17.227,21.337,25.489]){
    court.box(u,15.982,2.225,.122,.166,4.961,'#927d65')
    court.box(u,15.853,3.616,.292,.063,.298,'#e8dece',LIGHT)
  }
  const south=s.turn(2.89,35.473,0)
  labs(south,0,21.083,4,14.547,true)
  const westLab=s.turn(2.89,6.843,Math.PI*.5)
  labs(westLab,0,28.63,5,14.353,true)
  const east=s.turn(29.704,26.878,-Math.PI*.5)
  labs(east,0,30.664,5,13.537,true)
  labs(s.turn(23.973,35.473,-Math.PI*.5),0,8.609,2,14.079,true)
  s.block(23.972,29.718,10.228,19.744,26.61,26.876,buff,FORMED)
}

function bower(s:Section){
  // Two roof heights in the woven sun screen above the east incline.
  const east=s.turn(29.704,0,-Math.PI*.5)
  for(const [x,stop,y,front,width] of [[-26.862,2.456,16.694,2.847,2.86],
      [-38.052,-23.286,20.143,2.411,3.181],[-37.824,-26.834,15.841,2.437,3.196]]){
    const back=front-width
    const n=Math.round((stop-x)/.538)
    for(let j=0;j<=n;j++){
      const a=x+j*(stop-x)/n
      east.box(a,y-.091,(back+front)/2,.208,.155,width,gold,ALUMINUM)
      if(j%6===0){
        east.box(a,y-.251,(back+front)/2,.103,.207,width,stone)
        east.box(a,(y+10.11)/2,front-.182,.099,y-10.063,.122,gold)
      }
    }
    for(const v of [back+.196,front-.16])east.box((x+stop)/2,y-.116,v,stop-x+.098,.253,.169,gold)
  }
  for(const u of [19.996,22.423,24.947,27.428,29.802,31.912]){
    s.box(u,16.757,37.867,.105,6.711,.107,gold)
    s.box(u,20.004,36.415,.186,.182,3.238,gold)
  }
  for(const v of [35.114,37.832])s.box(25.941,20.016,v,12.243,.227,.109,gold)
  for(let j=0;j<28;j++)s.box(19.883+j*.419,20.09,36.543,.166,.118,2.993,edge)
  for(let j=0;j<24;j++)s.box(26.518,20.024,27.24+j*.45,5.619,.196,.173,gold)
}

function passage(s:Section){
  // The outside two storeys are open to a gently rising passage with a
  // brick return. Two separate soffits let light through at its western end.
  s.block(15.531,19.519,19.461,19.793,-7.967,-7.719,buff)
  s.block(-4.766,29.58,19.578,19.793,-7.792,1.626,buff,FORMED)
  s.block(3.012,29.516,19.586,19.787,1.618,6.908,buff,FORMED)
  s.block(8.747,15.771,9.265,19.712,-10.667,-5.739,'#a38365',BRICK)
  s.block(28.163,29.686,8.156,19.773,-7.882,-6.186,buff,FORMED)
  s.block(28.141,29.749,8.078,13.664,-7.94,-6.122,brick,BRICK)
  s.box(28.935,13.738,-7.049,1.732,.129,1.924,edge)
  const back=surveys['308'].groundWalls!
  for(const [j,first,last]of [[0,5,8],[1,4,9]]){
    s.edges(back[j],(a,i,len)=>{
      if(i<first||i>last)return
      a.block(0,len,8.833,14.948,-.422,.053,'#a6785b',BRICK)
      a.block(0,len,14.924,19.684,-.373,0,'#be986f',FORMED)
      a.box(len/2,14.899,.067,len+.056,.129,.167,edge)
      if(len>4.2){
        a.ribbon(.603,len-.609,15.447,19.021,.023,Math.ceil(len/1.948),smoke,frame,.078,18.573)
        if(i===6||i===7)a.ribbon(.767,len-.75,10.776,13.931,.069,Math.ceil(len/1.453),smoke,frame,.063,13.282)
      }
    })
  }
  const bridge=s.turn(15.642,-3.328,-Math.PI/2)
  bridge.block(-4.312,4.321,14.367,14.714,-2.67,.052,'#cab69d',AGGREGATE)
  cableRail(bridge,-4.212,4.302,14.704,.033)
  for(const x of [5.554,8.521,11.577,14.627,17.675,20.741,23.825,26.931]){
    for(const z of [-6.687,-3.536,-.341]){
      if(x<15&&z< -4)continue
      s.post(x,19.485,z,.154,.095,frame,9)
      s.post(x,19.476,z,.119,.014,'#fff0df',9,.119,LIGHT)
    }
  }
  s.block(-3.687,2.721,7.812,19.728,1.196,1.667,buff,FORMED)
  s.block(-3.707,2.681,7.728,13.987,1.231,1.717,brick,BRICK)
  s.block(2.894,4.631,9.986,19.697,5.429,6.861,buff,FORMED)
  s.block(2.794,4.708,9.949,13.41,5.328,6.944,brick,BRICK)
  s.block(29.184,29.707,7.874,19.717,-3.934,-3.674,stone,FORMED)
}

export function engineeringHall(g:Batch,text?:Inscriptions,film?:Batch){
  const s=new Section(g,ehGrid)
  s.edges(ehShell,(a,i,len)=>studyWall(a,i,len,!!text))
  hallRoof(s,!!text)
  staircase(s,film?new Section(film,ehGrid):undefined,text)
  if(!text){
    s.g.shell(outlineAt(ehGrid,ehShell.slice().reverse()),[],8.133,19.752,brick,buff,GLASS,2)
    return
  }
  street(s,text)
  passage(s)
  bower(s)
  s.block(15.424,15.778,9.432,20.118,-10.68,-7.836,'#725948',CONCRETE)
  s.block(15.71,15.91,15.02,17.039,-9.951,-8.383,'#716e65',LOUVER)
}

