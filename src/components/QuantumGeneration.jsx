import React, {useState, useEffect, useRef} from 'react'
import { simulateBB84 } from '../utils/bb84'
import BlochSphere from './BlochSphere'

// helper to create complex amplitudes for basis/bit
function amplitudesFor(basis, bit){
  const invSqrt2 = 1/Math.sqrt(2)
  if(basis===0){
    // Z basis
    if(bit===0) return {alpha:{re:1,im:0}, beta:{re:0,im:0}}
    return {alpha:{re:0,im:0}, beta:{re:1,im:0}}
  } else {
    // X basis: |+> = (|0>+|1>)/sqrt2, |-> = (|0>-|1>)/sqrt2
    if(bit===0) return {alpha:{re:invSqrt2,im:0}, beta:{re:invSqrt2,im:0}}
    return {alpha:{re:invSqrt2,im:0}, beta:{re:-invSqrt2,im:0}}
  }
}

export default function QuantumGeneration({onLog}){
  const [n, setN] = useState(64)
  const [result, setResult] = useState(null)
  const [currentState, setCurrentState] = useState(null)
  const idxRef = useRef(0)
  const intervalRef = useRef(null)

  function startLiveCycle(r){
    if(!r || !r.siftedIndices || r.siftedIndices.length===0) return
    // cycle through sifted indices
    clearInterval(intervalRef.current)
    idxRef.current = 0
    intervalRef.current = setInterval(()=>{
      const k = r.siftedIndices[idxRef.current % r.siftedIndices.length]
      const basis = r.aliceBases[k]
      const bit = r.aliceBits[k]
      const amps = amplitudesFor(basis, bit)
      const prob0 = (amps.alpha.re*amps.alpha.re + amps.alpha.im*amps.alpha.im)*100
      const prob1 = (amps.beta.re*amps.beta.re + amps.beta.im*amps.beta.im)*100
      const label = `State: |ψ> = ${amps.alpha.re.toFixed(3)}${amps.alpha.im?('+'+amps.alpha.im.toFixed(3)+'i'):''}|0> + ${amps.beta.re.toFixed(3)}${amps.beta.im?('+'+amps.beta.im.toFixed(3)+'i'):''}|1)\nP(0) = ${prob0.toFixed(1)}% - P(1) = ${prob1.toFixed(1)}%`
      setCurrentState({alpha:amps.alpha, beta:amps.beta, label})
      idxRef.current += 1
    }, 900)
  }

  useEffect(()=>{
    return ()=>{
      clearInterval(intervalRef.current)
    }
  }, [])

  async function runAdvanced(){
    const r = simulateBB84(Number(n))
    setResult(r)
    if(onLog) onLog({time:Date.now(), source:'QuantumGeneration', message:`Advanced key generated n=${n}`, data:r})
    startLiveCycle(r)
  }

  function copyKey(){
    if(!result) return
    const s = result.finalAlice.join('')
    navigator.clipboard.writeText(s)
  }

  return (
 <div className="bg-gradient-to-b from-slate-800/80 to-slate-800 p-6 rounded-lg shadow-lg">
      <h2 className="text-2xl font-semibold mb-4">Advanced Quantum Key Generation</h2>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div>
          <div className="mb-4">
            <label className="block text-sm mb-1">Key Length (bits)</label>
            <input type="number" min="8" max="4096" value={n} onChange={e=>setN(e.target.value)} className="w-32 px-3 py-2 rounded bg-slate-700 text-slate-100" />
          </div>

          <button onClick={runAdvanced} className="w-full py-3 rounded-lg text-white font-medium bg-gradient-to-r from-blue-500 to-pink-500 hover:from-blue-600 hover:to-pink-600">🌩️ Generate Quantum Key</button>

          <div className="mt-6 bg-slate-900 p-4 rounded border border-slate-700">
            {result ? (
              <>
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-green-400 font-semibold">Quantum Key Generated Successfully</div>
                    <div className="text-slate-400 text-sm mt-1">Total Bits: <strong className="text-slate-100">{result.n}</strong> — Sifted Bits: <strong className="text-slate-100">{result.aliceSifted.length}</strong></div>
                    <div className="text-slate-400 text-sm mt-1">QBER: <strong className="text-slate-100">{(result.errorRate*100).toFixed(3)}%</strong> — Efficiency: <strong className="text-slate-100">{(result.aliceSifted.length/result.n*100).toFixed(1)}%</strong></div>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={copyKey} className="px-3 py-1 bg-slate-700 rounded text-sm">Copy key</button>
                  </div>
                </div>

                <div className="mt-4">
                  <div className="text-xs text-slate-400 mb-1">Final key (Alice) — length {result.finalAlice.length}</div>
                  <div className="font-mono text-sm bg-slate-800 p-2 rounded max-h-28 overflow-auto border border-slate-700">{result.finalAlice.join('')}</div>
                </div>
              </>
            ) : (
              <div className="text-slate-400">No key generated yet. Click the button above to generate a new quantum key.</div>
            )}
          </div>
        </div>

        <div>
          <div className="bg-slate-900 p-3 rounded mb-3">
            <h3 className="font-medium mb-2">Real-time Block Sphere</h3>
            <BlochSphere alpha={currentState?.alpha} beta={currentState?.beta} label={currentState?.label} />
          </div>

          <div className="mt-2 text-xs text-slate-400">🔴 LIVE — Real-time quantum state updates</div>
        </div>
      </div>
    </div>
  )
}
