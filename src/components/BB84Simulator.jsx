import React, {useState} from 'react'
import axios from 'axios'
import { simulateBB84 } from '../utils/bb84'

export default function BB84Simulator({useIBM, backendUrl, onLog}){
  const [n, setN] = useState(64)
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  async function run(){
    setLoading(true)
    setError(null)
    try{
      if(useIBM){
        // call backend stub
        const resp = await axios.post(`${backendUrl}/api/run_ibm`, {n})
        setResult(resp.data)
        if(onLog) onLog({time:Date.now(), source:'BB84 (IBM)', message:`Ran BB84 via backend, n=${n}`, data: resp.data})
      } else {
        const r = simulateBB84(Number(n))
        setResult(r)
        if(onLog) onLog({time:Date.now(), source:'BB84 (Local)', message:`Local BB84 run, n=${n}`, data: r})
      }
    }catch(err){
      setError(err.message || String(err))
    }finally{
      setLoading(false)
    }
  }

  return (
    <div className="bg-slate-800 p-4 rounded-lg">
      <div className="flex items-center gap-4 mb-4">
        <label className="text-sm">Number of qubits:</label>
        <input type="number" min="4" max="4096" value={n} onChange={e=>setN(e.target.value)} className="w-20 px-2 py-1 rounded bg-slate-700 text-slate-100" />
        <button onClick={run} className="ml-4 px-4 py-2 rounded bg-indigo-600 hover:bg-indigo-500">{useIBM? 'Run on IBM backend':'Run local simulation'}</button>
      </div>

      {loading && <div className="text-yellow-300">Running...</div>}
      {error && <div className="text-rose-400">Error: {error}</div>}

      {result && (
        <div className="mt-4 text-sm text-slate-200">
          <h3 className="text-lg font-semibold mb-2">Result summary</h3>
          <p>Sent qubits: <strong>{result.n}</strong></p>
          <p>Sifted length: <strong>{result.aliceSifted.length}</strong></p>
          <p>Sampled bits (for error check): <strong>{result.sample.length}</strong></p>
          <p>Error rate (estimated): <strong>{(result.errorRate*100).toFixed(2)}%</strong></p>

          <div className="mt-3">
            <h4 className="font-medium">Final key (Alice) — length {result.finalAlice.length}</h4>
            <div className="font-mono text-sm bg-slate-900 p-2 rounded mt-1 overflow-auto">{result.finalAlice.join('')}</div>
          </div>

          <div className="mt-3">
            <h4 className="font-medium">Final key (Bob)</h4>
            <div className="font-mono text-sm bg-slate-900 p-2 rounded mt-1 overflow-auto">{result.finalBob.join('')}</div>
          </div>

          <details className="mt-3 bg-slate-700 p-2 rounded">
            <summary className="cursor-pointer">Show raw data (bases & bits)</summary>
            <div className="mt-2 text-xs">
              <p>Alice bits: {result.aliceBits.join('')}</p>
              <p>Alice bases (0=Z,1=X): {result.aliceBases.join('')}</p>
              <p>Bob bases: {result.bobBases.join('')}</p>
              <p>Bob results: {result.bobResults.join('')}</p>
              <p>Sifted indices: {result.siftedIndices.join(',')}</p>
            </div>
          </details>
        </div>
      )}

    </div>
  )
}
