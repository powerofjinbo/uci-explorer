import * as T from 'three'
import {
  AstroTime, Body, Equator, Horizon, Observer, Rotation_EQJ_HOR, RotationAxis,
  SearchHourAngle, SearchRiseSet, KM_PER_AU,
} from 'astronomy-engine'

// Origin of the campus survey in terrain.py. Above-ground horizon loss
// from buildings and trees is handled by the renderer, not by rise/set.
export const irvine=new Observer(33.64593,-117.84274,26)
export const galleryDate='2026-05-06'
const deg=Math.PI/180
const minute=60_000
const hour=60*minute
const zone=new Intl.DateTimeFormat('en-CA',{
  timeZone:'America/Los_Angeles',
  year:'numeric',month:'2-digit',day:'2-digit',
  hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'
})
function parts(ms:number){
  const q=Object.fromEntries(zone.formatToParts(ms).map(p=>[p.type,p.value]))
  return {date:q.year+'-'+q.month+'-'+q.day,minutes:Number(q.hour)*60+Number(q.minute)+(Number(q.second)+ms%1000/1000)/60}
}
export const localDate=(ms=Date.now())=>parts(ms)
export function validDate(date:string){
   if(!/^\d{4}-\d\d-\d\d$/.test(date))return false
   const t=Date.parse(date+'T00:00:00Z')
   return Number.isFinite(t)&&new Date(t).toISOString().slice(0,10)===date
}

// A normal day has 1440 minutes. March skips from 01:59 to 03:00,
// and November has two distinct occurrences of the 01:00 hour.
// Ask the time zone database for both ends, then bin-search the change.
export class IrvineDay {
  readonly midnight:number
  readonly next:number
  private readonly transition:number
  private readonly shift:number
  private events?:{rise:number,noon:number,set:number}
  constructor(readonly date:string){
    if(!validDate(date))throw new RangeError('Invalid date')
    const t=Date.parse(date+'T00:00:00Z')
    const start=t+8*hour,end=start+24*hour
    this.midnight=start-Math.round(parts(start).minutes)*minute
    this.next=end-Math.round(parts(end).minutes)*minute
    this.shift=1440-(this.next-this.midnight)/minute
    if(this.shift!==0){
      let a=0,b=359
      while(a+1<b){
        const m=(a+b)>>1
        if(parts(this.midnight+m*minute).minutes===m)a=m
        else b=m
      }
      this.transition=b
    }else this.transition=Infinity
  }
  instant(minutes:number){
    // Choosing a duplicated time gives its first occurrence. Forward
    // playback through the fold still visits both in chronological order.
    return this.midnight+(minutes>=this.transition+Math.max(this.shift,0)?minutes-this.shift:minutes)*minute
  }
  wallTime(utc:number) {
    const m=(utc-this.midnight)/minute
    return m+(m>=this.transition?this.shift:0)
  }
  get daylight(){
    if(!this.events){
      const t=new Date(this.midnight)
      const event=(x:AstroTime)=>Math.round(this.wallTime(x.date.getTime()))
      const sun=Body.Sun
      this.events={
        rise:event(SearchRiseSet(sun,irvine,1,t,1.1)!),
        noon:event(SearchHourAngle(sun,irvine,0,t).time),
        set:event(SearchRiseSet(sun,irvine,-1,t,1.1)!)
      }
    }
    return this.events
  }
  private series?:number[]
  get track(){
    if(!this.series){
      const p=new T.Vector3()
      this.series=Array.from({length:97},(_,i)=>{
        const t=new AstroTime(new Date(this.instant(i*15)))
        apparent(Body.Sun,t,p)
        return p.y
      })
    }
    return this.series
  }
  get offset(){
    return (this.instant(720)-Date.parse(this.date+'T12:00:00Z'))/hour
  }
}

export class CampusTime {
   day=new IrvineDay(galleryDate)
   utc=this.day.instant(910)
   get date(){return this.day.date}
   set date(value:string){
      if(value===this.day.date)return
      const m=this.minutes
      this.day=new IrvineDay(value)
      this.minutes=m
   }
   get minutes(){return this.day.wallTime(this.utc)}
   set minutes(value:number){
     this.utc=this.day.instant(value)
   }
   setInstant(utc:number){
     if(utc<this.day.midnight||utc>=this.day.next)this.day=new IrvineDay(parts(utc).date)
     this.utc=utc
   }
}

function apparent(body:Body,t:AstroTime,p:T.Vector3) {
  const eq=Equator(body,t,irvine,true,true)
  const q=Horizon(t,irvine,eq.ra,eq.dec,'normal')
  const a=q.azimuth*deg,h=q.altitude*deg
  p.set(Math.sin(a)*Math.cos(h),Math.sin(h),-Math.cos(a)*Math.cos(h))
  return eq.dist*KM_PER_AU
}
export class Ephemeris {
  readonly sun=new T.Vector3()
  readonly moon=new T.Vector3()
  readonly earthToWorld=new T.Matrix3()
  readonly worldToMoon=new T.Matrix3()
  private updated=-Infinity
  sunRadius=0
  moonRadius=0
  illumination=0
  update(utc:number){
    if(Math.abs(utc-this.updated)<250)return
    this.updated=utc
    const t=new AstroTime(new Date(utc))
    this.sunRadius=Math.asin(695700/apparent(Body.Sun,t,this.sun))
    this.moonRadius=Math.asin(1737.4/apparent(Body.Moon,t,this.moon))
    this.illumination=.5-.5*this.moon.dot(this.sun)

    // EQJ -> north,west,up -> Three's east,up,south basis. The columns
    // of the catalogue rotation are indexed by the input coordinate.
    const [x,y,z]=Rotation_EQJ_HOR(t,irvine).rot
    const r=this.earthToWorld.set(-x[1],-y[1],-z[1],x[2],y[2],z[2],-x[0],-y[0],-z[0])
    const {north:n,spin}=RotationAxis(Body.Moon,t)
    const north=new T.Vector3(n.x,n.y,n.z)
    const face=new T.Vector3(-n.y,n.x,0).normalize().applyAxisAngle(north,spin*deg)
    const east=new T.Vector3().crossVectors(north,face)
    for(const a of [face,east,north])a.applyMatrix3(r)
    this.worldToMoon.set(face.x,face.y,face.z,east.x,east.y,east.z,north.x,north.y,north.z)
  }
}
