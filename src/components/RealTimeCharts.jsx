import React, { useEffect, useRef } from 'react'

// Simple canvas-based real-time charts (no external deps)
// Shows: Error rate over time and Key length over time using activityLogs prop
export default function RealTimeCharts({ activityLogs }){
  const canvasRef = useRef(null)

  // derive timeseries from logs
  function buildSeries(){
    const now = Date.now()
    const points = activityLogs.slice().reverse() // newest last
    const errorSeries = []
    const keyLenSeries = []
    for(const p of points){
      const t = p.time || now
      if(p.data && typeof p.data.errorRate === 'number'){
        errorSeries.push({t, v: p.data.errorRate*100})
      }
      if(p.data && p.data.finalAlice && Array.isArray(p.data.finalAlice)){
        keyLenSeries.push({t, v: p.data.finalAlice.length})
      }
    }
    return { errorSeries, keyLenSeries }
  }

  useEffect(()=>{
    const canvas = canvasRef.current
    if(!canvas) return
    const ctx = canvas.getContext('2d')
    const dpr = window.devicePixelRatio || 1
    function resize(){
      const w = canvas.clientWidth
      const h = canvas.clientHeight
      canvas.width = Math.floor(w * dpr)
      canvas.height = Math.floor(h * dpr)
      ctx.setTransform(dpr,0,0,dpr,0,0)
    }
    resize()

    function draw(){
      const { errorSeries, keyLenSeries } = buildSeries()
      const w = canvas.clientWidth
      const h = canvas.clientHeight
      ctx.clearRect(0,0,w,h)

      // background
      ctx.fillStyle = '#0f172a'
      ctx.fillRect(0,0,w,h)

      // margin
      const margin = {l:40, r:10, t:10, b:26}
      const plotW = w - margin.l - margin.r
      const plotH = (h - margin.t - margin.b)/2 - 6

      function drawSeries(series, yOffset, color, label, yUnit){
        // axes
        ctx.strokeStyle = '#334155'
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.moveTo(margin.l, yOffset)
        ctx.lineTo(margin.l+plotW, yOffset)
        ctx.stroke()

        // no data
        if(series.length===0){
          ctx.fillStyle = '#94a3b8'
          ctx.font = '12px monospace'
          ctx.fillText('No data', margin.l + 8, yOffset + 14)
          return
        }

        const times = series.map(s=>s.t)
        const minT = Math.min(...times)
        const maxT = Math.max(...times)
        const minV = Math.min(...series.map(s=>s.v))
        const maxV = Math.max(...series.map(s=>s.v))
        const padV = (maxV-minV)*0.12 || 1
        const v0 = minV - padV
        const v1 = maxV + padV

        // label
        ctx.fillStyle = '#cbd5e1'
        ctx.font = '13px Inter, monospace'
        ctx.fillText(label, margin.l, yOffset - 6)

        // draw line
        ctx.strokeStyle = color
        ctx.lineWidth = 2
        ctx.beginPath()
        for(let i=0;i<series.length;i++){
          const s = series[i]
          const x = margin.l + ((s.t - minT)/(maxT - minT || 1)) * plotW
          const y = yOffset + plotH - ((s.v - v0)/(v1 - v0 || 1)) * plotH
          if(i===0) ctx.moveTo(x,y); else ctx.lineTo(x,y)
        }
        ctx.stroke()

        // axis value (right)
        ctx.fillStyle = '#94a3b8'
        ctx.font = '11px monospace'
        ctx.fillText((series[series.length-1].v.toFixed(2) + yUnit), margin.l + plotW - 60, yOffset + 12)
      }

      drawSeries(errorSeries, margin.t, '#fb7185', 'Error rate (%)', '%')
      drawSeries(keyLenSeries, margin.t + plotH + 24, '#60a5fa', 'Final key length (bits)', ' bits')
    }

    // draw on update
    draw()
    // redrew when activityLogs change
    return ()=>{
    }
  }, [activityLogs])

  return (
    <div className="bg-slate-800 p-4 rounded-lg">
      <h3 className="font-medium mb-2">Real-time Charts</h3>
      <div className="text-slate-400 text-sm mb-3">Simple live charts built with canvas. They update when activity logs contain errorRate or final key length.</div>
      <canvas ref={canvasRef} style={{width:'100%', height:300}} />
    </div>
  )
}
