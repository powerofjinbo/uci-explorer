import * as T from 'three'

// Approximate bloom envelopes, not a live inventory. The campus inventory
// dates to July, the colour survey to May. Hold trunk shape and location
// fixed through the year, and shade the spring and summer flowers separately.
export function flowering(date:string,out=new T.Vector4()){
  const month=Number(date.slice(5,7))
  const year=Number(date.slice(0,4))
  const day=Number(date.slice(8))
  const f=month+(day-1)/new Date(Date.UTC(year,month,0)).getUTCDate()
  const pulse=(a:number,b:number,c:number,d:number)=>
      T.MathUtils.smoothstep(f,a,b)*(1-T.MathUtils.smoothstep(f,c,d))
  const jacaranda=pulse(3.98,5.38,6.1,7.15)+.147*pulse(8.18,8.82,9.26,10.15)
  const gold=pulse(4.37,6.24,7.21,9.59)
  const climber=.157+.843*pulse(2.27,4.74,6.89,11.2)
  const dryness=pulse(3.52,7.98,9.27,12.97)
  return out.set(jacaranda,gold,climber,dryness)
}


// Flowering windows overlap. Golden and pink trumpets come into bloom
// earlier than the jacarandas. A single date controls both annual curves.
export function springColor(date:string,out=new T.Vector4()){
  const f=Number(date.slice(5,7))+(Number(date.slice(8))-1)/30.44
  const pulse=(a:number,b:number,c:number,d:number)=>
      T.MathUtils.smoothstep(f,a,b)*(1-T.MathUtils.smoothstep(f,c,d))
  return out.set(
    pulse(1.419,2.831,3.729,5.47),
    pulse(2.668,3.636,4.519,6.163),
    pulse(2.328,4.106,5.746,7.28),
    pulse(2.348,3.506,4.134,5.82),
  )
}
