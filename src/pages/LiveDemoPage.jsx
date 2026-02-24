import { useState, useEffect, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

/* ─── Simulation data ─────────────────────────────────────────────── */
const SIMULATION_STEPS = [
  { phase:'planning',   agent:'orchestrator', text:"[ORCHESTRATOR]: Initiating 'Planning' phase for Adaptive Cornering Light (ACL) feature." },
  { phase:'planning',   agent:'requirement',  text:"[REQ-AGENT]: Accessing Codebeamer baseline 'EU-Lighting-2025'. Analyzing ECR #LGT-0012 for ACL." },
  { phase:'planning',   agent:'requirement',  text:"[REQ-AGENT]: Identified gap: Missing formal requirement for 'Dynamic Beam Angle based on Steering Input > 15 deg'." },
  { phase:'planning',   agent:'requirement',  text:"[REQ-AGENT]: Creating formal requirement R-LGT-ACL-001 in DOORS. Linking to ECR #LGT-0012." },
  { phase:'planning',   agent:'orchestrator', text:"[ORCHESTRATOR]: Activating Architecture Agent for impact analysis." },
  { phase:'planning',   agent:'architecture', text:"[ARCH-AGENT]: Querying Catiamagic for HCU design impact. Accessing GraphRAG for 'Dynamic Light Module' patterns." },
  { phase:'planning',   agent:'architecture', text:"[ARCH-AGENT]: Design impact identified: Update to 'Beam Actuator Control SWC'. Pattern 'SteeringAngleDriven_v2.0' is compatible." },
  { phase:'planning',   agent:'architecture', text:"[ARCH-AGENT]: Updating HCU design diagram in Catiamagic. Generating detailed tasks for Code Agent." },
  { phase:'planning',   agent:'test',         text:"[TEST-AGENT]: Generating test cases for R-LGT-ACL-001. Focus: 'Steering Angle Threshold' & 'Beam Transition Smoothness'." },
  { phase:'planning',   agent:'test',         text:"[TEST-AGENT]: Creating Robot Framework test suite 'TS-ACL-001_SteeringActuator.robot'." },
  { phase:'execution',  agent:'orchestrator', text:"[ORCHESTRATOR]: 'Planning' phase complete. Initiating 'Execution' phase." },
  { phase:'execution',  agent:'code',         text:"[CODE-AGENT]: Receiving task: Implement 'AdaptiveCorneringLight_Logic()' in 'BeamActuator.c'." },
  { phase:'execution',  agent:'code',         text:"[CODE-AGENT]: Consulting Code Memory for 'Beam Actuator SWC' layer. Applying 'Lighting_MISRA_C_2012' skill." },
  { phase:'execution',  agent:'code',         text:"[CODE-AGENT]: Generating C code. Pushing to Git branch 'feature/ACL-001'." },
  { phase:'execution',  agent:'code',         text:"[CODE-AGENT]: Klockwork/Polyspace scan complete. No critical defects found. Passed. ✓" },
  { phase:'execution',  agent:'test',         text:"[TEST-AGENT]: Executing 'TS-ACL-001_SteeringActuator.robot' via Robot Framework." },
  { phase:'execution',  agent:'test',         text:"[TEST-AGENT]: Running Vector Cast unit tests for 'AdaptiveCorneringLight_Logic()'. Coverage: 98%." },
  { phase:'execution',  agent:'test',         text:"[TEST-AGENT]: Integration test: Pass. Validation test: Pass. ✓" },
  { phase:'validation', agent:'orchestrator', text:"[ORCHESTRATOR]: 'Execution' phase complete. Initiating 'Validation' phase." },
  { phase:'validation', agent:'orchestrator', text:"[ORCHESTRATOR]: Verifying all tasks closed, test cases passed, PR created and merged." },
  { phase:'validation', agent:'orchestrator', text:"[ORCHESTRATOR]: Scenario 'Adaptive Cornering Light' completed successfully. ✓" },
]
const TOTAL = SIMULATION_STEPS.length

const AGENT_META = {
  orchestrator:{ label:'Orchestrator', color:'#3b82f6', bg:'rgba(59,130,246,0.12)' },
  requirement: { label:'Req-Agent',    color:'#a78bfa', bg:'rgba(167,139,250,0.12)' },
  architecture:{ label:'Arch-Agent',   color:'#f59e0b', bg:'rgba(245,158,11,0.12)'  },
  test:        { label:'Test-Agent',   color:'#4ade80', bg:'rgba(74,222,128,0.12)'  },
  code:        { label:'Code-Agent',   color:'#38bdf8', bg:'rgba(56,189,248,0.12)'  },
}
const LOG_COLORS = {
  orchestrator:'#60a5fa', requirement:'#c4b5fd',
  architecture:'#fbbf24', test:'#4ade80', code:'#7dd3fc',
}
const SPEED_PRESETS = [
  { label:'SLOW',   charMs:55,  pauseMs:900 },
  { label:'NORMAL', charMs:18,  pauseMs:480 },
  { label:'FAST',   charMs:4,   pauseMs:80  },
]

/* ─── Derive phase/progress/agent from how many steps are visible ─── */
function stateFromIdx(n) {
  if (n <= 0) return { phase:'planning', agent:'orchestrator',
    progress:{ planning:0, execution:0, validation:0 } }
  const step = SIMULATION_STEPS[n - 1]
  const phaseSteps = SIMULATION_STEPS.filter(s => s.phase === step.phase)
  const idx = phaseSteps.findIndex(s => s === step)
  const pct = Math.round(((idx + 1) / phaseSteps.length) * 100)
  return {
    phase: step.phase, agent: step.agent,
    progress:{
      planning:   step.phase==='planning'   ? pct : step.phase!=='planning'   ? 100 : 0,
      execution:  step.phase==='execution'  ? pct : step.phase==='validation' ? 100 : 0,
      validation: step.phase==='validation' ? pct : 0,
    },
  }
}

/* ═══════════════════════════════════════════════════════════════════
   ORCHESTRATOR CONTROL MESH — interactive HTML + SVG overlay
   ═══════════════════════════════════════════════════════════════════ */
const MESH_AGENTS = [
  { id:'requirement',  label:'REQ-AGENT',  role:'Requirement Analyst', icon:'📋', color:'#a78bfa', gridCol:0, gridRow:0 },
  { id:'architecture', label:'ARCH-AGENT', role:'System Designer',     icon:'🏗',  color:'#f59e0b', gridCol:2, gridRow:0 },
  { id:'code',         label:'CODE-AGENT', role:'Code Implementer',    icon:'💻',  color:'#38bdf8', gridCol:0, gridRow:2 },
  { id:'test',         label:'TEST-AGENT', role:'Quality Guardian',    icon:'🧪',  color:'#4ade80', gridCol:2, gridRow:2 },
]

/* Agent card positioned in the 3×3 grid */
function AgentMeshCard({ agent, isActive, taskSnippet }) {
  return (
    <motion.div
      animate={{
        borderColor: isActive ? agent.color : '#1e3a5f',
        backgroundColor: isActive ? `${agent.color}14` : '#07111e',
        boxShadow: isActive
          ? `0 0 18px ${agent.color}50, 0 0 36px ${agent.color}20`
          : '0 0 0px transparent',
      }}
      transition={{ duration:0.4 }}
      className="rounded-xl border flex flex-col p-2.5 relative overflow-hidden z-10"
      style={{ gridColumn: agent.gridCol + 1, gridRow: agent.gridRow + 1 }}
      role="status" aria-label={`${agent.label} — ${isActive ? 'active' : 'standby'}`}
    >
      {/* Header row */}
      <div className="flex items-center gap-1.5 mb-1.5">
        <span className="text-xl leading-none">{agent.icon}</span>
        <div className="min-w-0">
          <p className="text-xs font-black truncate leading-tight"
            style={{ color: isActive ? agent.color : '#475569' }}>
            {agent.label}
          </p>
          <p className="text-xs leading-tight"
            style={{ color: isActive ? agent.color + 'bb' : '#334155' }}>
            {agent.role}
          </p>
        </div>
      </div>

      {/* Status badge */}
      <div className="flex items-center gap-1.5 mt-auto">
        {isActive ? (
          <>
            <span className="w-1.5 h-1.5 rounded-full flex-shrink-0 animate-pulse"
              style={{ background: agent.color }}/>
            <span className="text-xs font-bold tracking-wide" style={{ color: agent.color }}>
              ACTIVE
            </span>
          </>
        ) : (
          <span className="text-xs text-slate-700 tracking-wide">STANDBY</span>
        )}
      </div>

      {/* Live task snippet */}
      <AnimatePresence>
        {isActive && taskSnippet && (
          <motion.div initial={{ opacity:0, height:0 }} animate={{ opacity:1, height:'auto' }}
            exit={{ opacity:0, height:0 }} transition={{ duration:0.3 }}
            className="mt-1.5 px-1.5 py-1 rounded-md text-xs font-mono leading-snug overflow-hidden"
            style={{ background:'rgba(0,0,0,0.4)', color: agent.color + 'cc' }}>
            {taskSnippet.slice(0, 60)}{taskSnippet.length > 60 ? '…' : ''}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

/* Orchestrator center card */
function OrchestratorCore({ isActive }) {
  return (
    <motion.div
      animate={{
        boxShadow: isActive
          ? '0 0 30px rgba(59,130,246,0.55), 0 0 60px rgba(59,130,246,0.22)'
          : '0 0 12px rgba(59,130,246,0.18)',
      }}
      className="rounded-xl border-2 border-blue-600 bg-slate-950 flex flex-col items-center justify-center relative overflow-hidden z-10"
      style={{ gridColumn:2, gridRow:2 }}
      role="status" aria-label={`Orchestrator — ${isActive ? 'dispatching' : 'ready'}`}
    >
      {/* Rotating outer ring */}
      <div className="absolute inset-2 rounded-full border border-blue-800/40 pointer-events-none"
        style={{ animation:'spin 10s linear infinite' }}/>

      <span className="text-2xl mb-0.5">🧠</span>
      <p className="text-xs font-black text-blue-400 tracking-widest">ORCHESTRATOR</p>
      <p className="text-xs text-blue-700">AI CORE</p>

      <AnimatePresence>
        {isActive && (
          <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }}
            className="absolute bottom-1.5 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse"/>
            <span className="text-xs text-blue-400 font-bold">DISPATCHING</span>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

/* The full mesh component */
function OrchestratorViz({ activeAgent, stepIndex }) {
  const currentStep = stepIndex > 0 ? SIMULATION_STEPS[stepIndex - 1] : null
  const isOrch = activeAgent === 'orchestrator'

  // Strip the [AGENT]: prefix from the task text for display
  const rawTask  = currentStep?.text ?? ''
  const taskText = rawTask.replace(/^\[.*?\]:\s*/, '')

  return (
    <div className="w-full h-full flex flex-col gap-1.5">
      <p className="text-xs font-semibold text-blue-400 tracking-widest uppercase text-center shrink-0">
        Orchestrator Control Mesh
      </p>

      {/* 3×3 grid container, relative so SVG overlay can be absolute */}
      <div className="relative flex-1 min-h-0">
        {/* ── SVG connection layer (behind cards) ── */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none"
          viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <filter id="plf">
              <feGaussianBlur stdDeviation="0.4" result="b"/>
              <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
            </filter>
          </defs>

          {MESH_AGENTS.map(a => {
            // Cell center in 0-100 coordinate space (3 equal columns/rows)
            const x2 = (a.gridCol * 2 + 1) * (100 / 6)  // 16.7 | 83.3
            const y2 = (a.gridRow * 2 + 1) * (100 / 6)  // 16.7 | 83.3
            const isActive = activeAgent === a.id
            const lit = isActive || isOrch

            return (
              <g key={`c-${a.id}`}>
                <line
                  x1="50" y1="50" x2={x2} y2={y2}
                  stroke={lit ? a.color : '#1e3a5f'}
                  strokeWidth={isActive ? 0.5 : 0.2}
                  strokeDasharray={isActive ? '' : '1.5 1.5'}
                  opacity={lit ? 0.9 : 0.2}
                  vectorEffect="non-scaling-stroke"
                />
                {/* Animated data packet */}
                {lit && (
                  <circle r="1" fill={a.color} opacity="0.9" filter="url(#plf)">
                    <animateMotion
                      dur={isActive ? '1.4s' : '2.2s'}
                      repeatCount="indefinite"
                      begin={`${a.gridCol * 0.3}s`}
                      path={`M 50,50 L ${x2},${y2}`}
                    />
                  </circle>
                )}
              </g>
            )
          })}
        </svg>

        {/* ── 3×3 HTML grid ── */}
        <div className="absolute inset-0 grid gap-2 p-1"
          style={{ gridTemplateColumns:'1fr 1fr 1fr', gridTemplateRows:'1fr 1fr 1fr' }}>

          {MESH_AGENTS.map(a => (
            <AgentMeshCard
              key={a.id}
              agent={a}
              isActive={activeAgent === a.id}
              taskSnippet={activeAgent === a.id ? taskText : null}
            />
          ))}

          {/* Empty cells: (2,1), (1,3), (3,2) and center */}
          <div style={{ gridColumn:2, gridRow:1 }}/>
          <div style={{ gridColumn:1, gridRow:2 }}/>
          <div style={{ gridColumn:3, gridRow:2 }}/>

          {/* Orchestrator at grid center (col 2, row 2) */}
          <OrchestratorCore isActive={isOrch}/>
          <div style={{ gridColumn:2, gridRow:3 }}/>
        </div>
      </div>

      {/* Current step summary bar */}
      {currentStep && (
        <motion.div key={stepIndex} initial={{ opacity:0, y:4 }} animate={{ opacity:1, y:0 }}
          className="shrink-0 px-3 py-1.5 rounded-lg border text-xs font-mono truncate"
          style={{
            borderColor: (AGENT_META[activeAgent]?.color ?? '#334155') + '40',
            color: AGENT_META[activeAgent]?.color ?? '#64748b',
            background: (AGENT_META[activeAgent]?.bg ?? 'transparent'),
          }}>
          {currentStep.text}
        </motion.div>
      )}
    </div>
  )
}

/* ─── Phase Progress Bar ──────────────────────────────────────────── */
function PhaseProgressBar({ currentPhase, phaseProgress }) {
  const phases = [
    { key:'planning',   label:'Planning',   icon:'⚙' },
    { key:'execution',  label:'Execution',  icon:'</>' },
    { key:'validation', label:'Validation', icon:'✓' },
  ]
  return (
    <div className="bg-slate-900 rounded-xl border border-slate-700/80 p-4">
      <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-3">V-Model Phase Progress</p>
      <div className="flex items-end gap-2">
        {phases.map((ph, i) => {
          const pct    = phaseProgress[ph.key] || 0
          const done   = pct >= 100
          const active = currentPhase === ph.key && pct > 0 && pct < 100
          return (
            <div key={ph.key} className="flex items-center gap-2 flex-1">
              <div className="flex-1 min-w-0">
                <div className={`flex items-center gap-1 mb-1.5 ${done?'text-green-400':active?'text-blue-400':'text-slate-600'}`}>
                  <span className="text-sm">{ph.icon}</span>
                  <span className="text-xs font-bold truncate">{ph.label}</span>
                  {done   && <span className="text-xs ml-auto">✓</span>}
                  {active && <span className="text-xs ml-auto animate-pulse">▶</span>}
                </div>
                <div className="h-2.5 bg-slate-800 rounded-full overflow-hidden border border-slate-700/50">
                  <motion.div
                    className={`h-full rounded-full ${done?'bg-green-500':'bg-gradient-to-r from-blue-600 to-blue-400'}`}
                    animate={{ width:`${pct}%` }} transition={{ duration:0.5, ease:'easeOut' }}/>
                </div>
                <div className="text-right text-xs text-slate-600 mt-0.5">{pct}%</div>
              </div>
              {i < phases.length - 1 && <div className="text-slate-700 text-xs pb-5 shrink-0">▶</div>}
            </div>
          )
        })}
      </div>
    </div>
  )
}

/* ─── Requirement Visualization ──────────────────────────────────── */
function RequirementViz({ stepIndex }) {
  const hasGap = stepIndex >= 2
  const hasReq = stepIndex >= 3
  const rows = [
    'R-LGT-001  Headlamp ON/OFF Control.......',
    'R-LGT-002  DRL Activation Logic.........',
    'R-LGT-003  Low Beam Intensity Control...',
    'R-LGT-004  High Beam Override...........',
    'R-LGT-005  [MISSING — ACL Feature].....',
    'R-LGT-006  Ambient Light Sensor.......',
  ]
  return (
    <div className="w-full h-full flex flex-col gap-3">
      <p className="text-xs font-semibold text-purple-400 tracking-widest uppercase text-center">Requirement Agent — Codebeamer ↔ DOORS</p>
      <div className="flex gap-3 flex-1 min-h-0">
        <div className="flex-1 bg-slate-950 rounded-lg border border-slate-700 p-3 relative overflow-hidden">
          <div className="flex items-center gap-1.5 mb-2">
            <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"/>
            <span className="text-xs text-slate-400">Codebeamer — EU-Lighting-2025</span>
          </div>
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="w-full h-0.5 bg-gradient-to-r from-transparent via-blue-400/70 to-transparent animate-scan-down"/>
          </div>
          {rows.map((r, i) => (
            <div key={i} className={`font-mono text-xs py-0.5 px-1.5 rounded mb-0.5 transition-all duration-700 ${
              i===4 && hasGap ? 'bg-red-900/40 text-red-400 border border-red-700/40' : 'text-slate-500'
            }`}>
              {r}
              {i===4 && hasGap && <span className="ml-2 font-bold text-red-300">← GAP</span>}
            </div>
          ))}
        </div>
        {hasReq && (
          <motion.div initial={{ opacity:0, x:20 }} animate={{ opacity:1, x:0 }}
            className="flex-1 bg-slate-950 rounded-lg border border-purple-700/50 p-3">
            <div className="flex items-center gap-1.5 mb-2">
              <span className="w-2 h-2 rounded-full bg-purple-500 animate-pulse"/>
              <span className="text-xs text-purple-400">DOORS — New Requirement</span>
            </div>
            <div className="bg-green-900/20 border border-green-700/40 rounded-lg p-2.5">
              <p className="text-xs font-bold text-green-400">R-LGT-ACL-001  ✓  NEW</p>
              <p className="text-xs text-green-300 mt-1.5 leading-relaxed">
                The HCU shall activate Dynamic Beam Angle adjustment when steering angle exceeds 15° and vehicle speed {'>'} 10 km/h.
              </p>
              <div className="mt-2 space-y-0.5">
                <p className="text-xs text-slate-500">Linked: ECR #LGT-0012</p>
                <p className="text-xs text-slate-500">Status: Approved | Ver 1.0</p>
              </div>
            </div>
            <motion.div initial={{ scale:2, opacity:0, rotate:-15 }}
              animate={{ scale:1, opacity:1, rotate:0 }}
              transition={{ delay:.5, type:'spring', damping:8 }}
              className="mt-2 text-center text-green-400 font-black text-lg"
              style={{ textShadow:'0 0 12px rgba(74,222,128,.8)' }}>
              CREATED ✓
            </motion.div>
          </motion.div>
        )}
      </div>
      <p className="text-center text-xs text-slate-600 font-mono">ECR #LGT-0012 — Adaptive Cornering Light</p>
    </div>
  )
}

/* ─── Architecture Visualization ─────────────────────────────────── */
function ArchitectureViz({ stepIndex }) {
  const [popup, setPopup] = useState(false)
  const active = stepIndex >= 5
  return (
    <div className="w-full h-full flex flex-col gap-2 relative">
      <p className="text-xs font-semibold text-amber-400 tracking-widest uppercase text-center">Architecture Agent — HCU Design (Catiamagic)</p>
      <svg viewBox="0 0 530 295" className="w-full flex-1" aria-label="HCU component diagram">
        <defs>
          <marker id="arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M 0 0 L 10 5 L 0 10 z" fill="#f59e0b"/>
          </marker>
          <filter id="gf2"><feGaussianBlur stdDeviation="2.5" result="b"/>
            <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>
        </defs>
        <rect x="8" y="100" width="112" height="50" rx="6" fill="#0f172a" stroke="#334155" strokeWidth="1.5"/>
        <text x="64" y="123" textAnchor="middle" fill="#64748b" fontSize="9" fontWeight="bold">Steering Angle</text>
        <text x="64" y="137" textAnchor="middle" fill="#64748b" fontSize="9">Sensor</text>
        {active && <>
          <line x1="120" y1="125" x2="162" y2="125" stroke="#f59e0b" strokeWidth="2" markerEnd="url(#arr)"/>
          <circle r="5" fill="#f59e0b" filter="url(#gf2)" opacity=".9">
            <animateMotion dur="1.4s" repeatCount="indefinite" path="M 120,125 L 160,125"/>
          </circle>
          <text x="140" y="117" textAnchor="middle" fill="#f59e0b" fontSize="7">steer_angle</text>
        </>}
        <rect x="168" y="14" width="348" height="268" rx="8" fill="#0a1628" stroke="#1e3a5f" strokeWidth="2"/>
        <text x="342" y="36" textAnchor="middle" fill="#334155" fontSize="10" fontWeight="bold" letterSpacing="2">HEADLAMP CONTROL UNIT (HCU)</text>
        <rect x="182" y="48" width="320" height="94" rx="6"
          fill={active ? 'rgba(245,158,11,.08)' : '#111827'}
          stroke={active ? '#f59e0b' : '#1e3a5f'} strokeWidth={active ? 2 : 1}
          filter={active ? 'url(#gf2)' : undefined}
          style={{ cursor: active ? 'pointer' : 'default' }}
          onClick={active ? () => setPopup(v => !v) : undefined}
          tabIndex={active ? 0 : -1} role={active ? 'button' : undefined}
          aria-label="Beam Actuator Control SWC — click for impact"
          onKeyDown={e => e.key==='Enter' && active && setPopup(v => !v)}/>
        <text x="342" y="72" textAnchor="middle" fill={active ? '#f59e0b' : '#475569'} fontSize="10" fontWeight="bold">⬡ Beam Actuator Control SWC</text>
        <text x="342" y="88" textAnchor="middle" fill="#475569" fontSize="8">ACL_Logic()  ·  BeamAngle_Set()  ·  SteeringInput_Process()</text>
        {active && <>
          <text x="342" y="108" textAnchor="middle" fill="#f59e0b" fontSize="8">Pattern: SteeringAngleDriven_v2.0  ← ACTIVE UPDATE</text>
          <text x="342" y="124" textAnchor="middle" fill="#64748b" fontSize="7" fontStyle="italic">Click for impact details</text>
        </>}
        <rect x="182" y="157" width="144" height="55" rx="5" fill="#0f172a" stroke="#1e3a5f" strokeWidth="1"/>
        <text x="254" y="181" textAnchor="middle" fill="#475569" fontSize="9" fontWeight="bold">LIN Driver</text>
        <text x="254" y="196" textAnchor="middle" fill="#334155" fontSize="8">LIN_Stack_v2.0</text>
        <rect x="358" y="157" width="144" height="55" rx="5" fill="#0f172a" stroke="#1e3a5f" strokeWidth="1"/>
        <text x="430" y="181" textAnchor="middle" fill="#475569" fontSize="9" fontWeight="bold">Sensor Interface</text>
        <text x="430" y="196" textAnchor="middle" fill="#334155" fontSize="8">SensIF_v1.2</text>
        <line x1="342" y1="142" x2="254" y2="157" stroke="#1e3a5f" strokeWidth="1" strokeDasharray="3 2"/>
        <line x1="342" y1="142" x2="430" y2="157" stroke="#1e3a5f" strokeWidth="1" strokeDasharray="3 2"/>
      </svg>
      <AnimatePresence>
        {popup && (
          <motion.div initial={{ opacity:0, scale:.9 }} animate={{ opacity:1, scale:1 }} exit={{ opacity:0, scale:.9 }}
            className="absolute top-10 right-2 z-20 bg-slate-800 border border-amber-500/60 rounded-xl p-3 w-60 shadow-2xl">
            <button onClick={() => setPopup(false)} className="absolute top-2 right-2 text-slate-400 hover:text-white text-xs">✕</button>
            <p className="text-xs font-bold text-amber-400 mb-1.5">Beam Actuator Control SWC</p>
            <p className="text-xs text-slate-300 leading-relaxed">
              <span className="text-red-400 font-bold">Impact: High</span><br/>
              Adapting 'SteeringAngleDriven_v2.0' pattern. New input: steering_angle via SensIF.
            </p>
          </motion.div>
        )}
      </AnimatePresence>
      <p className="text-center text-xs text-slate-600">Click "Beam Actuator Control SWC" for impact analysis</p>
    </div>
  )
}

/* ─── Test Visualization ─────────────────────────────────────────── */
function TestViz({ stepIndex }) {
  const tubes = [
    { id:'TC-001', label:'SteerAngle\nThreshold',  fill:stepIndex>=8  },
    { id:'TC-002', label:'Beam\nTransition',        fill:stepIndex>=8  },
    { id:'TC-003', label:'Speed\n>10 km/h',         fill:stepIndex>=9  },
    { id:'TC-004', label:'Edge\nCases',             fill:stepIndex>=9  },
    { id:'TC-005', label:'Integration\nTest',       fill:stepIndex>=15 },
    { id:'TC-006', label:'System\nValidation',      fill:stepIndex>=15 },
  ]
  const showCov  = stepIndex >= 16
  const showPass = stepIndex >= 17
  return (
    <div className="w-full h-full flex flex-col gap-3">
      <p className="text-xs font-semibold text-green-400 tracking-widest uppercase text-center">Test Agent — Robot Framework</p>
      <p className="text-xs text-slate-500 text-center font-mono">TS-ACL-001_SteeringActuator.robot</p>
      <div className="flex-1 flex items-center justify-center">
        <div className="grid grid-cols-3 gap-5">
          {tubes.map((t, i) => (
            <div key={t.id} className="flex flex-col items-center gap-1.5">
              <div className="relative w-12 h-20 border-2 border-green-800/60 rounded-b-full overflow-hidden bg-slate-950"
                style={{ borderTopStyle:'none' }}>
                {t.fill && (
                  <motion.div initial={{ height:0 }} animate={{ height:'100%' }}
                    transition={{ duration:1, delay:i*.15 }}
                    className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-green-700 to-green-400"
                    style={{ opacity:.85 }}/>
                )}
                {t.fill && showPass && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-white text-base font-black drop-shadow">✓</span>
                  </div>
                )}
              </div>
              <p className="text-center font-mono text-xs text-slate-500 whitespace-pre-line leading-tight">{t.label}</p>
              <span className={`text-xs font-bold ${t.fill?'text-green-400':'text-slate-700'}`}>
                {t.fill ? (showPass?'PASS':'FILLED') : 'PENDING'}
              </span>
            </div>
          ))}
        </div>
      </div>
      <div className="flex items-center justify-center gap-8">
        {showCov && (
          <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }} className="text-center">
            <p className="text-3xl font-black text-green-400" style={{ textShadow:'0 0 15px rgba(74,222,128,.7)' }}>98%</p>
            <p className="text-xs text-slate-400">VectorCast Coverage</p>
          </motion.div>
        )}
        {showPass && (
          <motion.div initial={{ scale:3, opacity:0, rotate:-20 }} animate={{ scale:1, opacity:1, rotate:8 }}
            transition={{ type:'spring', damping:8, stiffness:200 }}
            className="px-5 py-2 border-4 border-green-500 rounded-lg font-black text-xl text-green-400"
            style={{ textShadow:'0 0 12px rgba(74,222,128,.9)' }}>
            PASS
          </motion.div>
        )}
      </div>
    </div>
  )
}

/* ─── Code Visualization ─────────────────────────────────────────── */
const CODE_LINES = [
  { n:1,  txt:'/* Adaptive Cornering Light — MISRA-C:2012 */',  col:'#6b7280' },
  { n:2,  txt:'#include "BeamActuator.h"',                       col:'#38bdf8' },
  { n:3,  txt:'#include "SteeringInterface.h"',                  col:'#38bdf8' },
  { n:4,  txt:'',                                                 col:'' },
  { n:5,  txt:'void AdaptiveCorneringLight_Logic(void) {',        col:'#f59e0b' },
  { n:6,  txt:'  float32_t steer = GetSteeringAngle();',          col:'#4ade80' },
  { n:7,  txt:'  float32_t spd   = GetVehicleSpeed();',           col:'#4ade80' },
  { n:8,  txt:'  if (steer > 15.0F && spd > 10.0F) {',           col:'#a78bfa' },
  { n:9,  txt:'    Beam_SetAngle(steer * ACL_GAIN);',             col:'#f8fafc' },
  { n:10, txt:'  } else {',                                       col:'#a78bfa' },
  { n:11, txt:'    Beam_SetAngle(0.0F);  /* center beam */',      col:'#f8fafc' },
  { n:12, txt:'  }',                                              col:'#a78bfa' },
  { n:13, txt:'}',                                                col:'#f59e0b' },
]
function CodeViz({ stepIndex }) {
  const visible  = stepIndex>=13 ? CODE_LINES.length : stepIndex>=12 ? 8 : stepIndex>=11 ? 3 : 0
  const scanners = stepIndex >= 14
  return (
    <div className="w-full h-full flex flex-col gap-2">
      <p className="text-xs font-semibold text-sky-400 tracking-widest uppercase text-center">Code Agent — BeamActuator.c (feature/ACL-001)</p>
      <div className="flex-1 bg-slate-950 rounded-lg border border-slate-700 flex flex-col overflow-hidden">
        <div className="flex items-center gap-1.5 px-3 py-2 bg-slate-900 border-b border-slate-700 shrink-0">
          <span className="w-3 h-3 rounded-full bg-red-500/80"/><span className="w-3 h-3 rounded-full bg-amber-500/80"/><span className="w-3 h-3 rounded-full bg-green-500/80"/>
          <span className="text-xs text-slate-500 ml-2 font-mono">BeamActuator.c</span>
          <span className="ml-auto text-xs text-green-400 font-mono">git: feature/ACL-001</span>
        </div>
        <div className="flex-1 overflow-auto p-3 font-mono text-xs leading-relaxed">
          {CODE_LINES.slice(0, visible).map((l, i) => (
            <motion.div key={i} initial={{ opacity:0, x:-8 }} animate={{ opacity:1, x:0 }}
              transition={{ delay:i*0.06 }} className="flex gap-3 min-h-[1.4em]">
              <span className="text-slate-700 w-5 text-right select-none shrink-0">{l.n}</span>
              <span style={{ color:l.col||'#94a3b8' }}>{l.txt||'\u00A0'}</span>
            </motion.div>
          ))}
          {visible < CODE_LINES.length && visible > 0 && (
            <div className="flex gap-3">
              <span className="w-5 text-slate-700 text-right select-none shrink-0">{visible+1}</span>
              <span className="text-green-300 animate-type-cursor">█</span>
            </div>
          )}
        </div>
      </div>
      {scanners && (
        <motion.div initial={{ opacity:0, y:8 }} animate={{ opacity:1, y:0 }} className="flex gap-2 justify-center flex-wrap">
          {[{name:'Klockwork',color:'#4ade80'},{name:'Polyspace',color:'#4ade80'},{name:'MISRA-C:2012',color:'#60a5fa'}].map(t=>(
            <div key={t.name} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold"
              style={{ borderColor:t.color+'80', color:t.color, background:t.color+'12' }}>
              <span>✓</span><span>{t.name}</span>
            </div>
          ))}
        </motion.div>
      )}
      <p className="text-center text-xs text-slate-600 font-mono">
        if (steering_angle &gt; 15.0F &amp;&amp; vehicle_speed &gt; 10.0F) {'{ ... }'}
      </p>
    </div>
  )
}

/* ─── Validation Visualization ───────────────────────────────────── */
function ValidationViz() {
  const checks = [
    'All Requirements formally linked',
    'Test Cases passed (6/6)',
    'Static Analysis: 0 defects',
    'Code Coverage ≥ 98%',
    'PR merged → main branch',
    'ASPICE PA.1 compliance verified',
  ]
  return (
    <div className="w-full h-full flex flex-col items-center justify-center gap-4">
      <p className="text-xs font-semibold text-blue-400 tracking-widest uppercase">Orchestrator — Final Validation</p>
      <motion.div initial={{ scale:0 }} animate={{ scale:1 }}
        transition={{ type:'spring', damping:7, delay:.3 }}
        className="w-20 h-20 rounded-full border-4 border-green-500 flex items-center justify-center glow-green">
        <span className="text-4xl text-green-400">✓</span>
      </motion.div>
      <div className="space-y-2 w-full max-w-xs">
        {checks.map((c, i) => (
          <motion.div key={i} initial={{ opacity:0, x:-20 }} animate={{ opacity:1, x:0 }}
            transition={{ delay:.7+i*.2 }} className="flex items-center gap-2 text-xs">
            <span className="text-green-400 shrink-0">✓</span>
            <span className="text-slate-300">{c}</span>
          </motion.div>
        ))}
      </div>
      <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ delay:2.4 }} className="text-center">
        <p className="text-green-400 font-black text-xl" style={{ textShadow:'0 0 15px rgba(74,222,128,.8)' }}>
          MISSION COMPLETE
        </p>
        <p className="text-slate-400 text-xs mt-1">Adaptive Cornering Light — ACL-001 Deployed ✓</p>
      </motion.div>
    </div>
  )
}

/* ─── Live Visualization Panel ───────────────────────────────────── */
function LiveVisualizationPanel({ activeAgent, stepIndex, currentPhase, simState }) {
  const isComplete = simState === 'complete'
  const getViz = () => {
    if (isComplete) return <ValidationViz/>
    // Always show orchestrator mesh when orchestrator is speaking
    if (activeAgent === 'orchestrator') return <OrchestratorViz activeAgent={activeAgent} stepIndex={stepIndex}/>
    switch (activeAgent) {
      case 'requirement':  return <RequirementViz stepIndex={stepIndex}/>
      case 'architecture': return <ArchitectureViz stepIndex={stepIndex}/>
      case 'test':         return <TestViz stepIndex={stepIndex}/>
      case 'code':         return <CodeViz stepIndex={stepIndex}/>
      default:             return <OrchestratorViz activeAgent={activeAgent} stepIndex={stepIndex}/>
    }
  }
  const vizKey = isComplete ? 'complete' : (activeAgent + '-' + currentPhase)
  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center gap-3 mb-3">
        <div className="flex-1 h-px bg-slate-800"/>
        {!isComplete && activeAgent && (
          <motion.span key={activeAgent+currentPhase} initial={{ opacity:0, scale:.8 }} animate={{ opacity:1, scale:1 }}
            className="px-3 py-1 rounded-full text-xs font-semibold border"
            style={{ color:AGENT_META[activeAgent]?.color, borderColor:AGENT_META[activeAgent]?.color,
              backgroundColor:AGENT_META[activeAgent]?.bg }}>
            ● ACTIVE: {AGENT_META[activeAgent]?.label}
          </motion.span>
        )}
        {isComplete && (
          <span className="px-3 py-1 rounded-full text-xs font-semibold border border-green-700/60 text-green-400 bg-green-900/20">
            ● COMPLETE
          </span>
        )}
        <div className="flex-1 h-px bg-slate-800"/>
      </div>
      <div className="flex-1 bg-slate-900/40 rounded-xl border border-slate-700/40 relative overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div key={vizKey}
            initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0, y:-16 }}
            transition={{ duration:.35 }} className="absolute inset-0 p-4">
            {getViz()}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}

/* ─── Main Page ──────────────────────────────────────────────────── */
export default function LiveDemoPage() {
  const [mode, setMode]             = useState('auto')
  const [speedIdx, setSpeedIdx]     = useState(1)
  const [simState, setSimState]     = useState('idle')
  const [stepIndex, setStepIndex]   = useState(0)
  const [displayedLines, setDisplayedLines] = useState([])
  const [typingText, setTypingText] = useState('')
  const [currentPhase, setCurrentPhase]     = useState('planning')
  const [activeAgent, setActiveAgent]       = useState('orchestrator')
  const [phaseProgress, setPhaseProgress]   = useState({ planning:0, execution:0, validation:0 })

  const logRef      = useRef(null)
  const intervalRef = useRef(null)
  const timeoutRef  = useRef(null)
  const speedRef    = useRef(SPEED_PRESETS[1])

  useEffect(() => { speedRef.current = SPEED_PRESETS[speedIdx] }, [speedIdx])

  /* Auto-scroll */
  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight
  }, [displayedLines, typingText])

  /* Apply derived state */
  const applyState = useCallback((n) => {
    const s = stateFromIdx(n)
    setCurrentPhase(s.phase)
    setActiveAgent(s.agent)
    setPhaseProgress(s.progress)
  }, [])

  /* Reset */
  const resetAll = useCallback(() => {
    clearInterval(intervalRef.current); clearTimeout(timeoutRef.current)
    setDisplayedLines([]); setTypingText(''); setStepIndex(0)
    setSimState('idle'); setCurrentPhase('planning')
    setActiveAgent('orchestrator')
    setPhaseProgress({ planning:0, execution:0, validation:0 })
  }, [])

  /* ── AUTO typing engine ── */
  useEffect(() => {
    if (simState !== 'running' || mode !== 'auto') return
    if (stepIndex >= TOTAL) { setSimState('complete'); return }

    const step = SIMULATION_STEPS[stepIndex]
    applyState(stepIndex + 1)

    let ci = 0
    setTypingText('')
    intervalRef.current = setInterval(() => {
      ci++
      setTypingText(step.text.slice(0, ci))
      if (ci >= step.text.length) {
        clearInterval(intervalRef.current)
        timeoutRef.current = setTimeout(() => {
          setDisplayedLines(prev => [...prev, step])
          setTypingText('')
          setStepIndex(prev => prev + 1)
        }, speedRef.current.pauseMs)
      }
    }, speedRef.current.charMs)

    return () => { clearInterval(intervalRef.current); clearTimeout(timeoutRef.current) }
  }, [stepIndex, simState, mode, applyState])

  const startAuto = useCallback(() => {
    clearInterval(intervalRef.current); clearTimeout(timeoutRef.current)
    setDisplayedLines([]); setTypingText(''); setStepIndex(0)
    setCurrentPhase('planning'); setActiveAgent('orchestrator')
    setPhaseProgress({ planning:0, execution:0, validation:0 })
    setSimState('running')
  }, [])

  /* ── MANUAL mode ── */
  const initManual = useCallback(() => {
    clearInterval(intervalRef.current); clearTimeout(timeoutRef.current)
    setDisplayedLines([]); setTypingText(''); setStepIndex(0)
    setCurrentPhase('planning'); setActiveAgent('orchestrator')
    setPhaseProgress({ planning:0, execution:0, validation:0 })
    setSimState('running')
  }, [])

  // ── FIX: do NOT nest setState calls inside other setState updaters (StrictMode double-invoke) ──
  const nextStep = useCallback((currentIdx, currentSimState) => {
    if (currentIdx >= TOTAL || currentSimState === 'complete') return
    const step = SIMULATION_STEPS[currentIdx]
    const newN = currentIdx + 1
    setDisplayedLines(prev => [...prev, step])  // separate, not nested
    setStepIndex(newN)
    applyState(newN)
    if (newN >= TOTAL) setSimState('complete')
  }, [applyState])

  const prevStep = useCallback((currentIdx, currentSimState) => {
    if (currentIdx <= 0) return
    const newN = currentIdx - 1
    setDisplayedLines(SIMULATION_STEPS.slice(0, newN))
    setStepIndex(newN)
    applyState(newN)
    if (currentSimState === 'complete') setSimState('running')
  }, [applyState])

  /* Keyboard navigation */
  useEffect(() => {
    if (mode !== 'manual' || simState === 'idle') return
    const handler = (e) => {
      if (e.key === 'ArrowRight') nextStep(stepIndex, simState)
      if (e.key === 'ArrowLeft')  prevStep(stepIndex, simState)
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [mode, simState, stepIndex, nextStep, prevStep])

  const handleModeChange = (m) => { if (m !== mode) { setMode(m); resetAll() } }

  const isStarted  = simState !== 'idle'
  const isComplete = simState === 'complete'
  const isRunning  = simState === 'running' && mode === 'auto'

  return (
    <div className="flex h-[calc(100vh-4rem)] overflow-hidden" role="main" aria-label="Live Agent Simulation">

      {/* ── LEFT PANE ── */}
      <div className="w-[45%] flex flex-col gap-3 p-4 border-r border-slate-800 overflow-hidden">

        <div>
          <h1 className="text-sm font-bold text-white leading-tight">
            Automotive Lighting: Autonomous Engineering Workflow
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">Headlamp Control Unit (HCU) — Multi-Agent Pipeline</p>
        </div>

        {/* Scenario card */}
        <div className="bg-slate-900 rounded-xl border border-slate-700/80 p-4 shrink-0">
          <h2 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Select Your Mission</h2>
          <select aria-label="Scenario" defaultValue="acl"
            className="w-full bg-slate-800 border border-slate-600/60 rounded-lg px-3 py-2 text-sm text-slate-200 mb-3 focus:outline-none focus:border-blue-500">
            <option value="acl">Lighting System Upgrade — Adaptive Cornering Light</option>
          </select>

          {/* Mode toggle */}
          <div className="flex gap-1.5 mb-3" role="group" aria-label="Simulation mode">
            {[{id:'auto',label:'▶  Auto Play'},{id:'manual',label:'⊞  Manual Steps'}].map(m => (
              <button key={m.id} onClick={() => handleModeChange(m.id)} aria-pressed={mode===m.id}
                className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all focus:outline-none focus:ring-2 focus:ring-blue-400 ${
                  mode===m.id ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-700'
                }`}>
                {m.label}
              </button>
            ))}
          </div>

          {/* Action button */}
          <button
            onClick={mode==='auto' ? startAuto : (isStarted ? resetAll : initManual)}
            disabled={isRunning}
            className="w-full py-3 rounded-xl font-bold text-sm text-white bg-blue-600 hover:bg-blue-500 disabled:opacity-60 disabled:cursor-not-allowed transition-all btn-pulse focus:outline-none focus:ring-2 focus:ring-blue-400">
            {isRunning
              ? <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"/>RUNNING…
                </span>
              : isStarted ? '↺  RESET'
              : mode==='auto' ? '▶  START SIMULATION' : '⊞  INITIALIZE SCENARIO'
            }
          </button>

          {/* Auto speed */}
          {mode==='auto' && (
            <div className="flex items-center gap-2 mt-2.5" role="group" aria-label="Speed">
              <span className="text-xs text-slate-500 shrink-0">Speed:</span>
              {SPEED_PRESETS.map((s, i) => (
                <button key={s.label} onClick={() => setSpeedIdx(i)} aria-pressed={speedIdx===i}
                  className={`flex-1 py-1 rounded-lg text-xs font-semibold transition-all ${
                    speedIdx===i ? 'bg-blue-900/60 text-blue-300 border border-blue-700/60'
                      : 'text-slate-500 hover:text-slate-300 border border-transparent'
                  }`}>
                  {s.label}
                </button>
              ))}
            </div>
          )}

          {/* Manual navigation */}
          {mode==='manual' && isStarted && (
            <div className="mt-2.5 space-y-2">
              <div className="flex items-center gap-2">
                <button onClick={() => prevStep(stepIndex, simState)} disabled={stepIndex<=0}
                  aria-label="Previous step"
                  className="flex-1 py-2 bg-slate-800 rounded-lg text-sm font-bold text-slate-300 border border-slate-700 disabled:opacity-25 disabled:cursor-not-allowed hover:bg-slate-700 transition-colors focus:outline-none focus:ring-2 focus:ring-slate-500">
                  ⟨ PREV
                </button>
                <div className="flex flex-col items-center px-2 min-w-[56px]">
                  <span className="text-sm font-black text-white">{stepIndex}</span>
                  <span className="text-xs text-slate-600">/ {TOTAL}</span>
                </div>
                <button onClick={() => nextStep(stepIndex, simState)} disabled={isComplete}
                  aria-label="Next step"
                  className="flex-1 py-2 bg-blue-700 rounded-lg text-sm font-bold text-white border border-blue-600 disabled:opacity-25 disabled:cursor-not-allowed hover:bg-blue-600 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-400">
                  NEXT ⟩
                </button>
              </div>
              <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                <motion.div className="h-full bg-gradient-to-r from-blue-600 to-blue-400 rounded-full"
                  animate={{ width:`${(stepIndex/TOTAL)*100}%` }} transition={{ duration:.3 }}/>
              </div>
              <p className="text-center text-xs text-slate-600">
                {isComplete ? '✓ All steps complete' : '← → arrow keys to navigate'}
              </p>
            </div>
          )}

          <p className="text-xs text-slate-600 mt-2 text-center">
            Feature: Implement Adaptive Cornering Light for Euro-spec vehicles
          </p>
        </div>

        {/* Phase bar */}
        <PhaseProgressBar currentPhase={currentPhase} phaseProgress={phaseProgress}/>

        {/* Terminal log */}
        <div className="flex-1 bg-slate-950 rounded-xl border border-slate-700/80 flex flex-col overflow-hidden min-h-0">
          <div className="flex items-center gap-2 px-3 py-2 bg-slate-900/80 border-b border-slate-700/60 shrink-0">
            <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse"/>
            <span className="text-xs font-mono text-slate-500 uppercase tracking-wide">Live Agent Log</span>
            {isRunning   && <span className="ml-auto text-xs text-blue-400 font-mono animate-pulse">● STREAMING</span>}
            {isComplete  && <span className="ml-auto text-xs text-green-400 font-mono">✓ COMPLETE</span>}
            {mode==='manual' && isStarted && !isComplete &&
              <span className="ml-auto text-xs text-amber-400 font-mono">STEP {stepIndex}/{TOTAL}</span>}
          </div>
          <div ref={logRef}
            className="flex-1 overflow-y-auto p-3 font-mono text-xs space-y-0.5 leading-relaxed"
            role="log" aria-live="polite" aria-label="Agent activity log">
            {simState==='idle' &&
              <span className="text-slate-700 italic">
                {mode==='auto' ? 'Press Start Simulation to begin…' : 'Press Initialize, then use NEXT / ← → to step through…'}
              </span>}
            {displayedLines.map((l, i) => (
              <div key={i} style={{ color:LOG_COLORS[l.agent]||'#4ade80' }}>
                <span className="text-slate-700 mr-1">&gt;</span>{l.text}
              </div>
            ))}
            {typingText && (
              <div style={{ color:LOG_COLORS[activeAgent]||'#4ade80' }}>
                <span className="text-slate-700 mr-1">&gt;</span>
                {typingText}
                <span className="text-green-300 animate-type-cursor">█</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── RIGHT PANE ── */}
      <div className="flex-1 p-4 overflow-hidden">
        <LiveVisualizationPanel
          activeAgent={activeAgent} stepIndex={stepIndex}
          currentPhase={currentPhase} simState={simState}/>
      </div>
    </div>
  )
}
