import { useState, useEffect, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

/* ─── GraphRAG data ──────────────────────────────────────────────── */
const NODE_TYPES = {
  project: { color:'#3b82f6', label:'Project',       bg:'#1e3a5f' },
  pattern: { color:'#a78bfa', label:'Design Pattern', bg:'#2d1b5e' },
  lesson:  { color:'#f87171', label:'Lesson Learnt',  bg:'#4c1010' },
  aspice:  { color:'#f59e0b', label:'ASPICE Process',  bg:'#3d2400' },
  swc:     { color:'#4ade80', label:'Standard SWC',   bg:'#0d2e15' },
}

const GRAPH_NODES = [
  { id:'p1',  type:'project', label:'Xenon-AFS-2023',         x:180, y:140 },
  { id:'p2',  type:'project', label:'LED-Matrix-2024',         x:520, y:110 },
  { id:'p3',  type:'project', label:'LaserBeam-2025',          x:680, y:260 },
  { id:'dp1', type:'pattern', label:'StepperMotorCtrl_v3.1',   x:350, y:190 },
  { id:'dp2', type:'pattern', label:'SteeringAngleDriven_v2.0',x:510, y:290 },
  { id:'dp3', type:'pattern', label:'ThermalManagement_v1.0',  x:160, y:310 },
  { id:'dp4', type:'pattern', label:'Modular_Arch_v1.0',       x:640, y:400 },
  { id:'ll1', type:'lesson',  label:'HCU Temp Exceedance',     x:90,  y:230 },
  { id:'ll2', type:'lesson',  label:'LIN Bus Timing Fault',    x:350, y:380 },
  { id:'as1', type:'aspice',  label:'ASPICE: SYS.2',           x:620, y:170 },
  { id:'as2', type:'aspice',  label:'ASPICE: SWE.3',           x:420, y:460 },
  { id:'sw1', type:'swc',     label:'LIN_Stack_v2.0',          x:230, y:430 },
  { id:'sw2', type:'swc',     label:'HCU_Bootloader_v1.5',     x:720, y:80  },
]

const GRAPH_EDGES = [
  { s:'p1',  t:'dp1', label:'uses' },
  { s:'p2',  t:'dp2', label:'uses' },
  { s:'p3',  t:'dp4', label:'applies' },
  { s:'ll1', t:'dp3', label:'relates to' },
  { s:'as1', t:'dp4', label:'guides' },
  { s:'p1',  t:'sw1', label:'uses' },
  { s:'p2',  t:'dp4', label:'applies' },
  { s:'as2', t:'dp1', label:'governs' },
  { s:'dp2', t:'dp1', label:'extends' },
  { s:'ll2', t:'sw1', label:'fixed by' },
  { s:'as1', t:'p3',  label:'evaluates' },
  { s:'sw2', t:'p2',  label:'included in' },
]

/* ─── Force Simulation ───────────────────────────────────────────── */
function useForceGraph(initialNodes, edges, width, height) {
  const [nodes, setNodes] = useState(() =>
    initialNodes.map(n => ({ ...n, vx:0, vy:0 }))
  )
  const stateRef = useRef(nodes)
  const rafRef   = useRef(null)
  const iterRef  = useRef(0)

  useEffect(() => {
    stateRef.current = nodes
  }, [nodes])

  useEffect(() => {
    const K_REPEL  = 6000
    const K_SPRING = 0.04
    const L_SPRING = 160
    const DAMP     = 0.82
    const K_CENTER = 0.008
    const CX = width / 2, CY = height / 2

    const tick = () => {
      iterRef.current++
      const ns = stateRef.current.map(n => ({ ...n }))

      // Repulsion
      for (let i = 0; i < ns.length; i++) {
        ns[i].fx = 0; ns[i].fy = 0
        for (let j = 0; j < ns.length; j++) {
          if (i === j) continue
          const dx = ns[i].x - ns[j].x, dy = ns[i].y - ns[j].y
          const d = Math.sqrt(dx*dx + dy*dy) || 1
          const f = K_REPEL / (d * d)
          ns[i].fx += f * dx / d
          ns[i].fy += f * dy / d
        }
      }

      // Springs
      edges.forEach(e => {
        const src = ns.find(n => n.id === e.s)
        const tgt = ns.find(n => n.id === e.t)
        if (!src || !tgt) return
        const dx = tgt.x - src.x, dy = tgt.y - src.y
        const d = Math.sqrt(dx*dx + dy*dy) || 1
        const f = K_SPRING * (d - L_SPRING)
        src.fx += f * dx/d; src.fy += f * dy/d
        tgt.fx -= f * dx/d; tgt.fy -= f * dy/d
      })

      // Center gravity
      ns.forEach(n => {
        n.fx += K_CENTER * (CX - n.x)
        n.fy += K_CENTER * (CY - n.y)
      })

      // After stabilizing, add gentle noise
      const noise = iterRef.current > 150 ? 0.05 : 0

      // Integrate
      ns.forEach(n => {
        n.vx = (n.vx + n.fx) * DAMP + (Math.random() - .5) * noise
        n.vy = (n.vy + n.fy) * DAMP + (Math.random() - .5) * noise
        n.x  = Math.max(60, Math.min(width - 60,  n.x + n.vx))
        n.y  = Math.max(40, Math.min(height - 40, n.y + n.vy))
      })

      stateRef.current = ns
      if (iterRef.current % 2 === 0) setNodes([...ns])
      if (iterRef.current < 300 || iterRef.current % 6 === 0) {
        rafRef.current = requestAnimationFrame(tick)
      } else {
        rafRef.current = setTimeout(() => {
          rafRef.current = requestAnimationFrame(tick)
          iterRef.current = 200
        }, 80)
      }
    }

    rafRef.current = requestAnimationFrame(tick)
    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current)
        clearTimeout(rafRef.current)
      }
    }
  }, [edges, width, height])

  return nodes
}

/* ─── GraphRAG Visualizer ────────────────────────────────────────── */
function GraphRAGVisualizer() {
  const W = 760, H = 520
  const [hovered, setHovered] = useState(null)
  const nodes = useForceGraph(GRAPH_NODES, GRAPH_EDGES, W, H)
  const [selectedNode, setSelectedNode] = useState(null)

  const connectedIds = hovered
    ? new Set(GRAPH_EDGES.flatMap(e =>
        e.s === hovered || e.t === hovered ? [e.s, e.t] : []))
    : null

  const nodeMap = Object.fromEntries(nodes.map(n => [n.id, n]))

  return (
    <div className="bg-slate-950 rounded-2xl border border-slate-700/60 overflow-hidden relative">
      <div className="px-5 py-3 border-b border-slate-800 flex items-center gap-3">
        <span className="text-sm font-bold text-white">GraphRAG Network</span>
        <span className="text-xs text-slate-500">Hover nodes to highlight connections · Click to inspect</span>
        <div className="ml-auto flex gap-3">
          {Object.entries(NODE_TYPES).map(([k, v]) => (
            <span key={k} className="flex items-center gap-1 text-xs" style={{ color: v.color }}>
              <span className="w-2 h-2 rounded-full inline-block" style={{ background: v.color }}/>
              {v.label}
            </span>
          ))}
        </div>
      </div>

      <svg width={W} height={H} className="w-full" viewBox={`0 0 ${W} ${H}`}
        role="img" aria-label="GraphRAG knowledge network">
        <defs>
          <filter id="nglow"><feGaussianBlur stdDeviation="4" result="b"/>
            <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
          <marker id="earr" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto">
            <path d="M 0 0 L 8 4 L 0 8 z" fill="#334155"/>
          </marker>
          <marker id="earr-hi" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto">
            <path d="M 0 0 L 8 4 L 0 8 z" fill="#60a5fa"/>
          </marker>
        </defs>

        {/* Background grid */}
        <defs>
          <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#0f172a" strokeWidth="1"/>
          </pattern>
        </defs>
        <rect width={W} height={H} fill="url(#grid)"/>

        {/* Edges */}
        {GRAPH_EDGES.map((e, i) => {
          const src = nodeMap[e.s], tgt = nodeMap[e.t]
          if (!src || !tgt) return null
          const isHit = hovered && (e.s === hovered || e.t === hovered)
          const mx = (src.x + tgt.x) / 2, my = (src.y + tgt.y) / 2
          return (
            <g key={i}>
              <line x1={src.x} y1={src.y} x2={tgt.x} y2={tgt.y}
                stroke={isHit ? '#60a5fa' : '#1e3a5f'} strokeWidth={isHit ? 1.8 : 1}
                markerEnd={isHit ? 'url(#earr-hi)' : 'url(#earr)'}
                opacity={hovered ? (isHit ? 1 : .12) : .45}
                strokeDasharray={isHit ? '' : '4 4'}/>
              {isHit && (
                <text x={mx} y={my - 5} textAnchor="middle" fill="#60a5fa"
                  fontSize="8" opacity=".8">{e.label}</text>
              )}
            </g>
          )
        })}

        {/* Nodes */}
        {nodes.map(n => {
          const meta   = NODE_TYPES[n.type]
          const isHov  = hovered === n.id
          const isCon  = connectedIds?.has(n.id)
          const isDim  = hovered && !isHov && !isCon
          const r      = isHov ? 26 : 20
          return (
            <g key={n.id} style={{ cursor:'pointer' }}
              onMouseEnter={() => setHovered(n.id)}
              onMouseLeave={() => setHovered(null)}
              onClick={() => setSelectedNode(n.id === selectedNode ? null : n.id)}
              role="button" aria-label={`${n.label} — ${meta.label}`}>
              {isHov && <circle cx={n.x} cy={n.y} r={r+12} fill={meta.color} opacity=".08"/>}
              <circle cx={n.x} cy={n.y} r={r}
                fill={isDim ? '#0a1628' : meta.bg}
                stroke={meta.color} strokeWidth={isHov ? 2.5 : isDim ? .5 : 1.5}
                filter={isHov ? 'url(#nglow)' : undefined}
                opacity={isDim ? .25 : 1}/>
              <text x={n.x} y={n.y + 4} textAnchor="middle"
                fill={isDim ? '#1e293b' : meta.color}
                fontSize="8" fontWeight="bold"
                style={{ pointerEvents:'none', userSelect:'none' }}>
                {n.label.slice(0, 14)}
              </text>
            </g>
          )
        })}
      </svg>

      {/* Inspection panel */}
      <AnimatePresence>
        {selectedNode && (() => {
          const n    = nodeMap[selectedNode]
          const meta = NODE_TYPES[n?.type]
          const edges = GRAPH_EDGES.filter(e => e.s === selectedNode || e.t === selectedNode)
          if (!n) return null
          return (
            <motion.div initial={{ opacity:0, x:20 }} animate={{ opacity:1, x:0 }} exit={{ opacity:0, x:20 }}
              className="absolute bottom-4 right-4 w-60 bg-slate-900 border rounded-xl p-4 shadow-2xl"
              style={{ borderColor: meta.color + '60' }}>
              <button onClick={() => setSelectedNode(null)} aria-label="Close"
                className="absolute top-2 right-2 text-slate-500 hover:text-white text-xs">✕</button>
              <div className="text-xs font-bold mb-0.5" style={{ color: meta.color }}>{meta.label}</div>
              <div className="text-sm font-semibold text-white mb-2">{n.label}</div>
              {edges.length > 0 && (
                <div className="space-y-1">
                  <p className="text-xs text-slate-500 uppercase tracking-wider">Connections</p>
                  {edges.map((e, i) => {
                    const other = nodeMap[e.s === selectedNode ? e.t : e.s]
                    return other ? (
                      <div key={i} className="text-xs text-slate-400 flex items-center gap-1">
                        <span style={{ color: meta.color }}>{e.s === selectedNode ? '→' : '←'}</span>
                        <span className="italic text-slate-600">{e.label}</span>
                        <span>{other.label}</span>
                      </div>
                    ) : null
                  })}
                </div>
              )}
            </motion.div>
          )
        })()}
      </AnimatePresence>
    </div>
  )
}

/* ─── Code Memory Explorer ───────────────────────────────────────── */
const LAYERS = [
  {
    id:'asl', name:'Application Layer (ASW)', short:'ASW',
    color:'#3b82f6', glow:true,
    desc:'Feature software: Beam control, ACL logic, Diagnostic services.',
    files:[
      { name:'AdaptiveCorneringLight.c', snippet:'void ACL_Logic() { if(steer > 15.0F)...' },
      { name:'HeadlampControl.c',        snippet:'void HCU_MainTask() { RunStateMachine()...' },
      { name:'DiagService.c',            snippet:'uint8_t Diag_ReadDTC(uint16_t dtcId)...' },
    ],
  },
  {
    id:'sl', name:'Service Layer', short:'SRV',
    color:'#8b5cf6',
    desc:'OS abstraction, diagnostics, NVM, communication services.',
    files:[
      { name:'ComM.c',      snippet:'void ComM_RequestBusSMMode(uint8_t channel)...' },
      { name:'NvM.c',       snippet:'Std_ReturnType NvM_WriteBlock(uint8_t bid)...' },
      { name:'Dcm.c',       snippet:'Dcm_SidServiceFuncType Dcm_Dispatch()...' },
    ],
  },
  {
    id:'cd', name:'Complex Drivers', short:'CDD',
    color:'#f59e0b',
    desc:'Hardware-specific drivers not covered by standard MCAL.',
    files:[
      { name:'BeamActuator.c',     snippet:'void Beam_SetAngle(float32_t angle) { LIN_Send()...' },
      { name:'LightSensorCDD.c',   snippet:'uint16_t AmbLight_GetLux(void) { return ADC_Read()...' },
    ],
  },
  {
    id:'ecual', name:'ECU Abstraction Layer (ECUAL)', short:'ECUAL',
    color:'#4ade80',
    desc:'Abstracts ECU hardware — port drivers, memory drivers, ADC wrappers.',
    files:[
      { name:'Dio.c',   snippet:'Dio_LevelType Dio_ReadChannel(Dio_ChannelType ch)...' },
      { name:'Adc.c',   snippet:'void Adc_StartGroupConversion(Adc_GroupType grp)...' },
      { name:'Pwm.c',   snippet:'void Pwm_SetDutyCycle(Pwm_ChannelType ch, uint16_t dc)...' },
    ],
  },
  {
    id:'mcal', name:'MCAL — Microcontroller Abstraction', short:'MCAL',
    color:'#64748b',
    desc:'Lowest hardware layer: SPI, ADC, GPIOs, LIN/CAN controllers.',
    files:[
      { name:'Lin.c',  snippet:'Std_ReturnType Lin_SendFrame(uint8_t ch, Lin_PduType*)...' },
      { name:'Spi.c',  snippet:'Spi_StatusType Spi_GetStatus(Spi_ChannelType ch)...' },
      { name:'Port.c', snippet:'void Port_SetPinDirection(Port_PinType pin, Port_PinDir d)...' },
    ],
  },
]

function CodeMemoryExplorer() {
  const [expanded, setExpanded]       = useState(new Set())
  const [hoveredFile, setHoveredFile] = useState(null)
  const [pulsing, setPulsing]         = useState(false)

  const toggle = id => setExpanded(prev => {
    const s = new Set(prev)
    s.has(id) ? s.delete(id) : s.add(id)
    return s
  })

  const triggerPulse = () => {
    setPulsing(true)
    setTimeout(() => setPulsing(false), 2000)
  }

  return (
    <div className="bg-slate-950 rounded-2xl border border-slate-700/60 overflow-hidden">
      <div className="px-5 py-3 border-b border-slate-800 flex items-center gap-3">
        <span className="text-sm font-bold text-white">Code Memory Explorer</span>
        <span className="text-xs text-slate-500">AUTOSAR layered architecture — click layers to expand</span>
        <button onClick={triggerPulse}
          className="ml-auto text-xs px-3 py-1 rounded-lg border border-blue-700/50 text-blue-400 hover:bg-blue-900/20 transition-colors">
          ⚡ Simulate Feature Pulse
        </button>
      </div>

      <div className="p-4 space-y-2">
        {LAYERS.map((layer, li) => {
          const isExp  = expanded.has(layer.id)
          const isPulse = pulsing && li <= 2  // pulse propagates ASW → CDD
          return (
            <div key={layer.id}>
              {/* Layer header */}
              <motion.div
                animate={isPulse ? {
                  boxShadow:[`0 0 0px ${layer.color}00`, `0 0 25px ${layer.color}88`, `0 0 5px ${layer.color}22`],
                } : { boxShadow:`0 0 0px ${layer.color}00` }}
                transition={{ duration:.6, delay: li * .25 }}
                className="layer-glow flex items-center gap-3 px-4 py-3 rounded-xl border cursor-pointer hover:border-opacity-80 transition-all"
                style={{ borderColor: layer.color + '40', background: layer.color + '0a' }}
                onClick={() => toggle(layer.id)}
                role="button" aria-expanded={isExp}
                aria-label={`${layer.name} — ${isExp ? 'collapse' : 'expand'}`}
                tabIndex={0} onKeyDown={e => e.key === 'Enter' && toggle(layer.id)}>
                <span className="w-12 text-xs font-black text-right shrink-0" style={{ color: layer.color }}>
                  {layer.short}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-white">{layer.name}</span>
                    {layer.glow && isPulse && (
                      <motion.span initial={{ opacity:0 }} animate={{ opacity:1 }}
                        className="text-xs px-2 py-0.5 rounded-full bg-blue-900/50 text-blue-400 border border-blue-700/50">
                        ⚡ Active Update
                      </motion.span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 truncate">{layer.desc}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-xs text-slate-600">{layer.files.length} files</span>
                  <span className="text-slate-500 text-sm">{isExp ? '▲' : '▼'}</span>
                </div>
              </motion.div>

              {/* Expanded files */}
              <AnimatePresence>
                {isExp && (
                  <motion.div initial={{ height:0, opacity:0 }} animate={{ height:'auto', opacity:1 }}
                    exit={{ height:0, opacity:0 }} transition={{ duration:.3 }}
                    className="overflow-hidden">
                    <div className="ml-14 mt-1 space-y-1 pb-1">
                      {layer.files.map(file => (
                        <div key={file.name} className="relative"
                          onMouseEnter={() => setHoveredFile(file.name)}
                          onMouseLeave={() => setHoveredFile(null)}>
                          <div className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-slate-800/60 transition-colors cursor-default">
                            <span className="text-xs font-mono text-slate-400">📄</span>
                            <span className="text-xs font-mono" style={{ color: layer.color + 'cc' }}>{file.name}</span>
                          </div>
                          <AnimatePresence>
                            {hoveredFile === file.name && (
                              <motion.div initial={{ opacity:0, y:4 }} animate={{ opacity:1, y:0 }}
                                exit={{ opacity:0, y:4 }}
                                className="absolute left-full top-0 ml-2 z-10 bg-slate-900 border border-slate-600 rounded-lg p-3 w-72 shadow-2xl">
                                <p className="text-xs font-bold text-slate-300 mb-1">{file.name}</p>
                                <code className="text-xs font-mono text-green-400 leading-relaxed">{file.snippet}</code>
                                <p className="text-xs text-slate-600 mt-1.5">Layer: {layer.name}</p>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )
        })}
      </div>

      {/* Layer legend arrow */}
      <div className="px-5 pb-4 flex items-center gap-2">
        <div className="flex flex-col items-center gap-0.5">
          {LAYERS.map((l, i) => (
            <div key={l.id} className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-sm" style={{ background: l.color }}/>
              {i < LAYERS.length - 1 && <span className="text-slate-700 text-xs">↓</span>}
            </div>
          ))}
        </div>
        <span className="text-xs text-slate-700 ml-2">Feature changes propagate top→bottom through layers</span>
      </div>
    </div>
  )
}

/* ─── Page ───────────────────────────────────────────────────────── */
export default function KnowledgeHubPage() {
  return (
    <div className="min-h-screen p-6 pb-16" role="main">
      <div className="text-center mb-8">
        <h1 className="text-2xl font-black text-white mb-1 text-glow-blue">
          Knowledge Hub: GraphRAG &amp; Code Memory
        </h1>
        <p className="text-slate-400 text-sm">
          Agents tap into institutional knowledge — proven patterns, lessons learnt, and layered code architecture
        </p>
      </div>

      <div className="max-w-7xl mx-auto space-y-8">
        {/* GraphRAG */}
        <section aria-label="GraphRAG network">
          <h2 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-2">
            <span className="w-1 h-4 rounded-full bg-blue-500 inline-block"/>
            GraphRAG Knowledge Network
          </h2>
          <GraphRAGVisualizer/>
        </section>

        {/* Code Memory */}
        <section aria-label="Code memory explorer">
          <h2 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-2">
            <span className="w-1 h-4 rounded-full bg-purple-500 inline-block"/>
            Code Memory — AUTOSAR Layer Architecture
          </h2>
          <CodeMemoryExplorer/>
        </section>
      </div>
    </div>
  )
}
