// Shared BB84 simulation logic used by components
export function simulateBB84(n){
  const aliceBits = Array.from({length:n}, ()=> Math.random()<0.5?0:1)
  const aliceBases = Array.from({length:n}, ()=> Math.random()<0.5?0:1) // 0=Z,1=X
  const bobBases = Array.from({length:n}, ()=> Math.random()<0.5?0:1)

  const bobResults = aliceBits.map((bit,i)=>{
    if(aliceBases[i]===bobBases[i]) return bit
    return Math.random()<0.5?0:1
  })

  const siftedIndices = []
  for(let i=0;i<n;i++) if(aliceBases[i]===bobBases[i]) siftedIndices.push(i)

  const aliceSifted = siftedIndices.map(i=> aliceBits[i])
  const bobSifted = siftedIndices.map(i=> bobResults[i])

  // sample to estimate error rate
  const sampleSize = Math.max(1, Math.floor(aliceSifted.length/4))
  const shuffled = aliceSifted.map((v,i)=>i).sort(()=>Math.random()-0.5)
  const sampleIndices = shuffled.slice(0,sampleSize)

  let mismatches = 0
  const sample = sampleIndices.map(k=>{
    const a = aliceSifted[k]
    const b = bobSifted[k]
    if(a!==b) mismatches++
    return {index:k, alice:a, bob:b}
  })

  const errorRate = aliceSifted.length? (mismatches/sampleSize) : 0

  const sampledSet = new Set(sampleIndices)
  const finalAlice = aliceSifted.filter((_,i)=>!sampledSet.has(i))
  const finalBob = bobSifted.filter((_,i)=>!sampledSet.has(i))

  return {
    n,
    aliceBits,
    aliceBases,
    bobBases,
    bobResults,
    siftedIndices,
    aliceSifted,
    bobSifted,
    sample,
    errorRate,
    finalAlice,
    finalBob
  }
}
