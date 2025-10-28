// AES-GCM helper using Web Crypto API
const enc = new TextEncoder()
const dec = new TextDecoder()

export async function deriveKeyFromBits(bitString){
  // hash the bit string into 256 bits and import as AES key
  const data = enc.encode(bitString)
  const hash = await crypto.subtle.digest('SHA-256', data)
  return await crypto.subtle.importKey('raw', hash, 'AES-GCM', true, ['encrypt','decrypt'])
}

export async function genRandomKey(){
  const key = await crypto.subtle.generateKey({name:'AES-GCM', length:256}, true, ['encrypt','decrypt'])
  return key
}

export async function encryptText(key, plaintext){
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const ct = await crypto.subtle.encrypt({name:'AES-GCM', iv}, key, enc.encode(plaintext))
  // return base64 iv + ciphertext
  const ivb = btoa(String.fromCharCode(...iv))
  const ctb = btoa(String.fromCharCode(...new Uint8Array(ct)))
  return `${ivb}:${ctb}`
}

export async function decryptText(key, payload){
  const [ivb, ctb] = payload.split(':')
  const iv = Uint8Array.from(atob(ivb), c=>c.charCodeAt(0))
  const ct = Uint8Array.from(atob(ctb), c=>c.charCodeAt(0))
  const pt = await crypto.subtle.decrypt({name:'AES-GCM', iv}, key, ct)
  return dec.decode(pt)
}
