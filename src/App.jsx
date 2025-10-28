import React, {useState} from 'react'
import BB84Simulator from './components/BB84Simulator'
import QuantumGeneration from './components/QuantumGeneration'
import ClassicalEncryption from './components/ClassicalEncryption'
import RealTimeCharts from './components/RealTimeCharts'

export default function App(){
  const [useIBM, setUseIBM] = useState(false)
  const [backendUrl, setBackendUrl] = useState('http://localhost:8000')
  const [activeTab, setActiveTab] = useState('quantum')
  const [activityLogs, setActivityLogs] = useState([])
  const [lastQuantumKey, setLastQuantumKey] = useState(null)

  function pushLog(entry){
    setActivityLogs(s=>[{...entry, id: Date.now()}, ...s].slice(0,200))
    // capture quantum key if present in data
    if(entry.source && entry.data && entry.data.finalAlice){
      setLastQuantumKey(entry.data.finalAlice)
    }
  }

  return (
    <div className="min-h-screen text-slate-100 p-6 bg-gradient-to-b from-slate-900/80 via-slate-900 to-black">
      <div className="max-w-6xl mx-auto">
        <header className="mb-6 flex items-center justify-between gap-4">
          <h1 className="text-4xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 via-violet-400 to-pink-400">QSEC Simulator</h1>
          <div className="flex items-center gap-3">
                <div
                  role="switch"
                  tabIndex={0}
                  aria-checked={useIBM}
                  onKeyDown={(e)=>{ if(e.key==='Enter' || e.key===' ') { e.preventDefault(); setUseIBM(!useIBM) } }}
                  onClick={() => setUseIBM(!useIBM)}
                  className={`relative inline-flex h-7 w-14 shrink-0 cursor-pointer rounded-full transition-colors duration-200 ${useIBM ? 'bg-indigo-500' : 'bg-slate-600/40'}`}
                  aria-label="Use IBM Quantum (Qiskit)"
                >
                  <span className={`absolute left-0 top-0.5 h-6 w-6 transform rounded-full bg-white shadow transition-transform duration-200 ${useIBM ? 'translate-x-7' : 'translate-x-1'}`}/>
                </div>
                <span className="font-medium">Use IBM Quantum (Qiskit)</span>
              </div>
        </header>

       <section className="mb-6 card">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
              

              <label className="text-sm muted-text">Backend URL:
                <input className="ml-2 px-3 py-1 rounded-md bg-slate-700/50 text-slate-100 border border-slate-700/60" value={backendUrl} onChange={e=>setBackendUrl(e.target.value)} />
              </label>
            </div>

            <div className="flex items-center gap-3">
              <button onClick={()=>setActiveTab('quantum')} className={`btn-ghost ${activeTab==='quantum' ? 'ring-2 ring-indigo-500/40 bg-slate-700/60' : ''}`}>Quantum Generation</button>
              <button onClick={()=>setActiveTab('classical')} className={`btn-ghost ${activeTab==='classical' ? 'ring-2 ring-indigo-500/40 bg-slate-700/60' : ''}`}>Classical Encryption</button>
              <button onClick={()=>setActiveTab('charts')} className={`btn-primary ${activeTab==='charts' ? 'opacity-100' : 'opacity-95'}`}>Real-time Charts</button>
            </div>
          </div>
        </section>

        <div className="grid grid-cols-1 gap-6">
          <div>
            <div>
              {activeTab==='quantum' && <QuantumGeneration onLog={pushLog} />}
              {activeTab==='classical' && <ClassicalEncryption onLog={pushLog} quantumKey={lastQuantumKey} />}
              {activeTab==='charts' && <RealTimeCharts activityLogs={activityLogs} />}
            </div>

            <div className="mt-6">
              <h3 className="font-semibold text-lg">Activity Logs</h3>
              <div className="mt-3 max-h-[44vh] overflow-auto text-sm text-slate-200">
                {activityLogs.length===0 && <div className="text-slate-400">No activity yet.</div>}
                {activityLogs.map(l=> (
                  <div key={l.id} className="mb-3 p-3 bg-slate-900/40 rounded-lg border border-slate-700/30">
                    <div className="text-xs text-slate-400">{new Date(l.time).toLocaleTimeString()} — <span className="font-medium">{l.source}</span></div>
                    <div className="mt-1 text-slate-100">{l.message}</div>
                    {l.data && <details className="mt-2 text-xs text-slate-300"><summary>data</summary><pre className="whitespace-pre-wrap">{JSON.stringify(l.data, null, 2)}</pre></details>}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
