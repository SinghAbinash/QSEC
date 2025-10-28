import React, {useState} from 'react'
import { encryptText, decryptText, deriveKeyFromBits, genRandomKey } from '../utils/encryption'

export default function ClassicalEncryption({onLog, quantumKey}){
  const [plaintext, setPlaintext] = useState('Hello, quantum world!')
  const [ciphertext, setCiphertext] = useState('')
  const [decrypted, setDecrypted] = useState('')
  const [keySource, setKeySource] = useState('quantum')
  const [keyObj, setKeyObj] = useState(null)

  async function prepareKey(){
    if(keySource==='quantum'){
      if(!quantumKey) return alert('No quantum key available. Generate one first.')
      const ks = quantumKey.join('')
      const k = await deriveKeyFromBits(ks)
      setKeyObj(k)
      if(onLog) onLog({time:Date.now(), source:'ClassicalEncryption', message:'Derived AES key from quantum bits'})
    } else {
      const k = await genRandomKey()
      setKeyObj(k)
      if(onLog) onLog({time:Date.now(), source:'ClassicalEncryption', message:'Generated random AES key'})
    }
  }

  // allow user to paste a generated key manually
  const [pastedKey, setPastedKey] = useState('')

  async function usePastedKey(){
    if(!pastedKey) return alert('Paste the generated binary key into the field first.')
    try{
      const k = await deriveKeyFromBits(pastedKey.trim())
      setKeyObj(k)
      if(onLog) onLog({time:Date.now(), source:'ClassicalEncryption', message:'Derived AES key from pasted quantum bits'})
    }catch(e){
      alert('Failed to derive key: '+e.message)
    }
  }

  async function doEncrypt(){
    if(!keyObj) await prepareKey()
    try{
      const k = keyObj
      const ct = await encryptText(k, plaintext)
      setCiphertext(ct)
      if(onLog) onLog({time:Date.now(), source:'ClassicalEncryption', message:'Encrypted plaintext', data:{len:plaintext.length}})
    }catch(e){
      console.error(e)
      alert('Encrypt failed: '+e.message)
    }
  }

  async function doDecrypt(){
    try{
      const pt = await decryptText(keyObj, ciphertext)
      setDecrypted(pt)
      if(onLog) onLog({time:Date.now(), source:'ClassicalEncryption', message:'Decrypted ciphertext', data:{len:pt.length}})
    }catch(e){
      console.error(e)
      alert('Decrypt failed: '+e.message)
    }
  }

  return (
    <div className="bg-slate-800 p-4 rounded-lg">
      <h2 className="text-lg font-semibold mb-2">Classical Encryption (AES-GCM)</h2>

      <div className="mb-2">
        <label className="mr-2">Key source:</label>
        <select value={keySource} onChange={e=>setKeySource(e.target.value)} className="bg-slate-700 rounded px-2">
          <option value="quantum">Derive from quantum key (paste manually)</option>
          <option value="random">Random key</option>
        </select>
        <button onClick={prepareKey} className="ml-2 px-2 py-1 bg-indigo-600 rounded">Prepare random key</button>
      </div>

      <div className="mb-3">
        <label className="block text-sm">Paste generated quantum key (binary)</label>
        <textarea value={pastedKey} onChange={e=>setPastedKey(e.target.value)} placeholder="010101..." className="w-full h-20 bg-slate-700 p-2 rounded text-slate-100 font-mono" />
        <div className="mt-2 flex gap-2">
          <button onClick={usePastedKey} className="px-3 py-1 bg-emerald-600 rounded">Use pasted key</button>
          <button onClick={()=>{ setPastedKey(quantumKey? quantumKey.join('') : ''); }} className="px-3 py-1 bg-slate-700 rounded">Fill from last generated</button>
        </div>
      </div>

      <div className="mb-2">
        <label className="block text-sm">Plaintext</label>
        <textarea value={plaintext} onChange={e=>setPlaintext(e.target.value)} className="w-full h-24 bg-slate-700 p-2 rounded text-slate-100" />
      </div>

      <div className="flex gap-2 mb-3">
        <button onClick={doEncrypt} className="px-3 py-1 bg-emerald-600 rounded">Encrypt</button>
        <button onClick={doDecrypt} className="px-3 py-1 bg-amber-600 rounded">Decrypt</button>
      </div>

      <div>
        <label className="block text-sm">Ciphertext (base64 iv:cipher)</label>
        <textarea value={ciphertext} readOnly className="w-full h-24 bg-slate-900 p-2 rounded font-mono" />
      </div>

      <div className="mt-2">
        <label className="block text-sm">Decrypted plaintext</label>
        <div className="w-full min-h-[56px] bg-slate-900 p-2 rounded">{decrypted}</div>
      </div>
    </div>
  )
}
