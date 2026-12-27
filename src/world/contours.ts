// Undo the two byte planes and two differences written by terrain.py.
// Decoding directly into the height array avoids a second 14 MB copy.
export function decodeContours(bytes:Uint8Array,w:number,d:number) {
  const n=(w+1)*(d+1)
  if(bytes.length!==2*n)throw Error('Invalid 1 m grid')
  const cm=new Int16Array(n)
  for(let j=0,k=0;j<=d;j++){
    let sum=0
    for(let i=0;i<=w;i++,k++){
      sum+=(bytes[k]|bytes[n+k]<<8)<<16>>16
      cm[k]=sum+(j?cm[k-w-1]:0)
    }
  }
  return cm
}

