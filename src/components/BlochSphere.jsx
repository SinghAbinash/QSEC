import React, {useEffect, useRef} from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls'

// Helper to convert complex amplitudes to Bloch vector
function amplitudesToVector(alpha, beta){
  // alpha and beta are {re, im}
  const a_re = alpha.re || 0, a_im = alpha.im || 0
  const b_re = beta.re || 0, b_im = beta.im || 0
  // Bloch vector: x = 2 Re(a* conj(b)), y = 2 Im(a* conj(b)), z = |a|^2 - |b|^2
  const real_ab = a_re*b_re + a_im*b_im
  const imag_ab = a_im*b_re - a_re*b_im
  const a_sq = a_re*a_re + a_im*a_im
  const b_sq = b_re*b_re + b_im*b_im
  return {x: 2*real_ab, y: 2*imag_ab, z: a_sq - b_sq}
}

export default function BlochSphere({alpha, beta, label}){
  const mountRef = useRef(null)

  useEffect(()=>{
    const el = mountRef.current
    if(!el) return

    const scene = new THREE.Scene()
    const width = el.clientWidth || 400
    const height = el.clientHeight || 400
    const camera = new THREE.PerspectiveCamera(50, width/height, 0.1, 1000)
    camera.position.set(2.2, 1.6, 2.2)
    camera.lookAt(0,0,0)
    const renderer = new THREE.WebGLRenderer({antialias:true, alpha:true})
    renderer.setPixelRatio(window.devicePixelRatio || 1)
    renderer.setSize(width, height)
    el.appendChild(renderer.domElement)

    // controls
    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.dampingFactor = 0.07
    controls.minDistance = 1.2
    controls.maxDistance = 6

    // sphere (glass-like)
    const sphereGeo = new THREE.SphereGeometry(1, 64, 64)
    const sphereMat = new THREE.MeshPhongMaterial({color:0x111827, shininess:10, opacity:0.07, transparent:true})
    const sphere = new THREE.Mesh(sphereGeo, sphereMat)
    scene.add(sphere)

    // wireframe overlay
    const wireGeo = new THREE.SphereGeometry(1.002, 32, 32)
    const wireMat = new THREE.MeshBasicMaterial({color:0x94a3b8, wireframe:true, opacity:0.12, transparent:true})
    const wire = new THREE.Mesh(wireGeo, wireMat)
    scene.add(wire)

    // axes
    const axes = new THREE.AxesHelper(1.4)
    scene.add(axes)

    // subtle latitude/longitude lines via lines
    const gridMat = new THREE.LineBasicMaterial({color:0x94a3b8, opacity:0.12, transparent:true})
    for(let phi=10; phi<180; phi+=18){
      const radius = Math.sin(phi * Math.PI/180)
      const z = Math.cos(phi * Math.PI/180)
      const segments = 72
      const pts = new Float32Array((segments+1)*3)
      for(let t=0;t<=segments;t++){
        const theta = t/segments * Math.PI * 2
        const x = radius * Math.cos(theta)
        const y = radius * Math.sin(theta)
        const i = t*3
        pts[i] = x; pts[i+1] = y; pts[i+2] = z
      }
      const latGeo = new THREE.BufferGeometry()
      latGeo.setAttribute('position', new THREE.BufferAttribute(pts, 3))
      const lat = new THREE.Line(latGeo, gridMat)
      scene.add(lat)
    }

    // lights
    const dir = new THREE.DirectionalLight(0xffffff, 0.9)
    dir.position.set(5,5,5)
    scene.add(dir)
    const dir2 = new THREE.DirectionalLight(0xffffff, 0.4)
    dir2.position.set(-5,-3,5)
    scene.add(dir2)
    scene.add(new THREE.AmbientLight(0xffffff, 0.3))

    // arrow representing state vector and tip sphere
    const arrowDir = new THREE.Vector3(0,0,1)
    const origin = new THREE.Vector3(0,0,0)
    const arrow = new THREE.ArrowHelper(arrowDir, origin, 1, 0xff6b00, 0.06, 0.05)
    scene.add(arrow)

    const tipGeo = new THREE.SphereGeometry(0.03, 12, 12)
    const tipMat = new THREE.MeshStandardMaterial({color:0xff6b00, emissive:0x331400})
    const tip = new THREE.Mesh(tipGeo, tipMat)
    scene.add(tip)

    let raf = null
    const animate = ()=>{
      controls.update()
      renderer.render(scene, camera)
      raf = requestAnimationFrame(animate)
    }
    animate()

    const onResize = ()=>{
      const w = el.clientWidth || 400
      const h = el.clientHeight || 400
      renderer.setSize(w,h)
      camera.aspect = w/h
      camera.updateProjectionMatrix()
    }
    window.addEventListener('resize', onResize)

    // interpolation state for smooth transitions
    let currentDir = new THREE.Vector3(0,0,1)
    let targetDir = currentDir.clone()
    let interpStart = null
    const interpDuration = 600 // ms

    function setArrowToDir(dirv){
      arrow.setDirection(dirv)
      arrow.setLength(1, 0.06, 0.05)
      tip.position.set(dirv.x, dirv.y, dirv.z)
      const col = new THREE.Color().setHSL((dirv.z+1)/2*0.6, 0.8, 0.5)
      if(arrow.cone && arrow.line){
        arrow.cone.material.color.copy(col)
        arrow.line.material.color.copy(col)
      }
      tip.material.color.copy(col)
    }

    function updateVector(a,b){
      const v = amplitudesToVector(a,b)
      const len = Math.sqrt(v.x*v.x + v.y*v.y + v.z*v.z) || 1
      targetDir = new THREE.Vector3(v.x/len, v.y/len, v.z/len)
      interpStart = performance.now()
    }

    // animation interpolation towards targetDir
    function interpStep(now){
      if(interpStart!=null){
        const t = Math.min(1, (now - interpStart)/interpDuration)
        const dir = currentDir.clone().lerp(targetDir, t).normalize()
        setArrowToDir(dir)
        if(t>=1){
          currentDir.copy(targetDir)
          interpStart = null
        }
      }
      // continue render loop
      requestAnimationFrame(interpStep)
    }

    // start the interpolation loop
    requestAnimationFrame(interpStep)

    // initial set
    if(alpha && beta){
      const v0 = amplitudesToVector(alpha,beta)
      const len0 = Math.sqrt(v0.x*v0.x + v0.y*v0.y + v0.z*v0.z) || 1
      currentDir = new THREE.Vector3(v0.x/len0, v0.y/len0, v0.z/len0)
      setArrowToDir(currentDir)
    }

    el.__updateVector = updateVector

    return ()=>{
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', onResize)
      controls.dispose()
      renderer.dispose()
      el.removeChild(renderer.domElement)
      delete el.__updateVector
    }
  }, [])

  // whenever alpha/beta props change, call the update function attached to element
  useEffect(()=>{
    const el = mountRef.current
    if(!el) return
    if(alpha && beta && el.__updateVector) el.__updateVector(alpha,beta)
  }, [alpha, beta])

  return (
    <div>
      <div ref={mountRef} style={{width:'100%', height:400}} className="rounded bg-gradient-to-b from-slate-900 to-slate-800 p-2" />
      {label && (
        <div className="mt-2 text-sm text-slate-200 font-mono bg-slate-900 p-3 rounded whitespace-pre-line">
          {label}
        </div>
      )}
    </div>
  )
}
