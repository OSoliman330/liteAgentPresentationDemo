import { useState, useEffect, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

/* ─── Simulation data ─────────────────────────────────────────────── */
const SCENARIOS = {
  scenario1: {
    id: 'scenario1',
    type: 'ECR',
    project: 'HL-A8 LED Module',
    title: 'Thermal Management Threshold Update',
    description: 'Targeted change request for junction temperature threshold calibration.',
    steps: [
      { phase: 'planning', agent: 'orchestrator', text: "[ORCHESTRATOR]: ECR #LGT-0089 received from BMW Engineering. Subject: Thermal shutdown threshold update for HL-A8 LED module variant B. Initiating V-Model change workflow." },
      { phase: 'planning', agent: 'orchestrator', text: "[ORCHESTRATOR]: Scope classification: low-complexity parameter change. No architecture refactoring required. Activating Req-Agent for DOORS impact." },
      { phase: 'planning', agent: 'requirement', text: "[REQ-AGENT]: Scanning DOORS baseline 'HL-A8-v4.2'. Located affected requirement R-LGT-THERM-003: max_junction_temp = 125°C. Status: needs update." },
      { phase: 'planning', agent: 'requirement', text: "[REQ-AGENT]: Updating R-LGT-THERM-003: threshold changed 125°C → 110°C. Version 2.0 created. Linked to ECR #LGT-0089. Traceability maintained." },
      { phase: 'planning', agent: 'architecture', text: "[ARCH-AGENT]: Impact analysis: ThermalProtection_SWC only. No interface or port changes. Calibration parameter THERM_MAX_TEMP_C to be updated in ThermalMgmt.h." },
      { phase: 'planning', agent: 'architecture', text: "[ARCH-AGENT]: Catiamagic updated: calibration parameter delta documented. Implementation task dispatched to Code Agent. No SWC topology change." },
      { phase: 'planning', agent: 'test', text: "[TEST-AGENT]: Identifying test cases referencing 125°C threshold. Affected: TC-THERM-002, TC-THERM-004. Updating expected values to 110°C." },
      { phase: 'execution', agent: 'code', text: "[CODE-AGENT]: Locating THERM_MAX_TEMP_C in ThermalMgmt.h. Current value: 125.0F. Updating to 110.0F on branch feature/ECR-LGT-0089." },
      { phase: 'execution', agent: 'code', text: "[CODE-AGENT]: Klockwork scan: PASS. Polyspace: no runtime errors. MISRA-C:2012: PASS. Diff confirmed: single-constant change only." },
      { phase: 'execution', agent: 'orchestrator', text: "[ORCHESTRATOR]: Regression guard: scanning all SWCs that import ThermalMgmt.h. Found: BeamActuator_SWC, FaultHandler_SWC. No logic breakage detected." },
      { phase: 'execution', agent: 'test', text: "[TEST-AGENT]: Executing updated TS-THERM-001 suite (4 test cases) via VectorCast. Running regression on BeamActuator_SWC and FaultHandler_SWC." },
      { phase: 'execution', agent: 'test', text: "[TEST-AGENT]: All tests PASS. Coverage: 96%. Regression: no regressions in dependent SWCs. ✓" },
      { phase: 'validation', agent: 'orchestrator', text: "[ORCHESTRATOR]: Traceability check: ECR #LGT-0089 → R-LGT-THERM-003 v2.0 → design delta → code change → test evidence. Complete." },
      { phase: 'validation', agent: 'orchestrator', text: "[ORCHESTRATOR]: ASPICE Quality review: SWE.3 (detailed design) and SWE.4 (unit implementation) work products updated and consistent. PA.1: PASS." },
      { phase: 'validation', agent: 'orchestrator', text: "[ORCHESTRATOR]: PR merged to main. DOORS baseline locked at v4.3. ECR #LGT-0089 → CLOSED. OEM notification sent. ✓" },
    ]
  },
  scenario2: {
    id: 'scenario2',
    type: 'New Project',
    project: 'EVO-2026 Platform',
    title: 'Matrix LED Headlamp from Customer STS',
    description: 'Greenfield creation of a Matrix LED system with ASIL-B requirements.',
    steps: [
      { phase: 'planning', agent: 'orchestrator', text: "[ORCHESTRATOR]: New project initiated: PROJ#HL-EVO-2026 — Matrix LED Headlamp. Customer STS v1.0 received from Stellantis. Parsing document." },
      { phase: 'planning', agent: 'orchestrator', text: "[ORCHESTRATOR]: STS parsing complete: 47 customer-level requirements extracted. Assigning to Req Agent for formal derivation." },
      { phase: 'planning', agent: 'requirement', text: "[REQ-AGENT]: Classifying 47 requirements by V-Model level. Querying GraphRAG for prior Matrix LED projects. Found 2 reference architectures." },
      { phase: 'planning', agent: 'requirement', text: "[REQ-AGENT]: 12 System-level requirements created in DOORS (SR-EVO-001 to SR-EVO-012). Fully linked to STS sections." },
      { phase: 'planning', agent: 'requirement', text: "[REQ-AGENT]: 28 SW-level requirements derived (SWRS-EVO-001 to SWRS-EVO-028). 4 flagged ASIL-B: thermal protection, LED fault detection, overvoltage cutoff, LIN comm timeout." },
      { phase: 'planning', agent: 'orchestrator', text: "[ORCHESTRATOR]: ASIL-B classification confirmed for 4 requirements. Safety Goals SG-EVO-001 to SG-EVO-004 registered. Functional Safety Concept document created." },
      { phase: 'planning', agent: 'architecture', text: "[ARCH-AGENT]: Designing HCU architecture for EVO-2026. Querying GraphRAG for 'Matrix LED + LIN topology' patterns. Pattern 'MatrixHCU_v4.0' selected." },
      { phase: 'planning', agent: 'architecture', text: "[ARCH-AGENT]: Architecture decision: 3 SWCs required — MatrixLED_Control_SWC, ThermalProtection_SWC, LIN_Comm_SWC. Interfaces and AUTOSAR ports defined." },
      { phase: 'planning', agent: 'architecture', text: "[ARCH-AGENT]: Catiamagic: HCU block diagram created. SWC specifications and port contracts documented. Implementation tasks dispatched to Code Agent." },
      { phase: 'planning', agent: 'test', text: "[TEST-AGENT]: Creating test architecture from scratch. Unit test plans for all 3 SWCs. Integration test plan for SWC interactions. MC/DC required for 4 ASIL-B functions." },
      { phase: 'planning', agent: 'orchestrator', text: "[ORCHESTRATOR]: Planning phase complete. 12 system reqs, 28 SW reqs, 3 SWC specs, test plan. Initiating Execution phase." },
      { phase: 'execution', agent: 'code', text: "[CODE-AGENT]: Implementing MatrixLED_Control_SWC (460 lines). LED zone mapping, intensity calibration, zone suppression logic." },
      { phase: 'execution', agent: 'code', text: "[CODE-AGENT]: Implementing ThermalProtection_SWC (295 lines). ASIL-B thermal monitoring, staged power derating, emergency shutdown." },
      { phase: 'execution', agent: 'code', text: "[CODE-AGENT]: Implementing LIN_Comm_SWC (340 lines). LIN 2.2A protocol stack, schedule table, diagnostic frame handling." },
      { phase: 'execution', agent: 'code', text: "[CODE-AGENT]: Klockwork + Polyspace scan across all 3 SWCs: 0 critical defects. MISRA-C:2012: PASS. Pushing to Git branch feature/HL-EVO-2026-v1." },
      { phase: 'execution', agent: 'test', text: "[TEST-AGENT]: Executing VectorCast unit tests: 51 test cases across 3 SWCs. MatrixLED 94%, Thermal 99%, LIN_Comm 92% coverage." },
      { phase: 'execution', agent: 'test', text: "[TEST-AGENT]: MC/DC coverage verified for all 4 ASIL-B functions: 100%. 12 integration tests: SWC interaction signals validated via CANalyzer. All PASS. ✓" },
      { phase: 'execution', agent: 'orchestrator', text: "[ORCHESTRATOR]: Reviewing ASIL-B evidence package: safety goals, derived requirements, design docs, test reports. No gaps detected." },
      { phase: 'execution', agent: 'orchestrator', text: "[ORCHESTRATOR]: ASIL-B review: PASSED. Safety Case document signed off. SWE outputs approved for release." },
      { phase: 'validation', agent: 'orchestrator', text: "[ORCHESTRATOR]: Full traceability matrix verified: STS → SR → SWRS → SWC design → code → unit tests → integration tests. 100% coverage." },
      { phase: 'validation', agent: 'orchestrator', text: "[ORCHESTRATOR]: ASPICE Quality review: SWE.1–SWE.6 work products all created and consistent. PA.1 compliance: PASS." },
      { phase: 'validation', agent: 'orchestrator', text: "[ORCHESTRATOR]: PROJ#HL-EVO-2026 baseline established. Git tag v1.0.0. DOORS baseline locked. Documentation package delivered to Stellantis. ✓" },
    ]
  }
}

const AGENT_META = {
  orchestrator: { label: 'Orchestrator', color: '#3b82f6', bg: 'rgba(59,130,246,0.12)' },
  requirement: { label: 'Req-Agent', color: '#a78bfa', bg: 'rgba(167,139,250,0.12)' },
  architecture: { label: 'Arch-Agent', color: '#f59e0b', bg: 'rgba(245,158,11,0.12)' },
  test: { label: 'Test-Agent', color: '#4ade80', bg: 'rgba(74,222,128,0.12)' },
  code: { label: 'Code-Agent', color: '#38bdf8', bg: 'rgba(56,189,248,0.12)' },
}
const LOG_COLORS = {
  orchestrator: '#60a5fa', requirement: '#c4b5fd',
  architecture: '#fbbf24', test: '#4ade80', code: '#7dd3fc',
}
const SPEED_PRESETS = [
  { label: 'SLOW', charMs: 55, pauseMs: 900 },
  { label: 'NORMAL', charMs: 18, pauseMs: 480 },
  { label: 'FAST', charMs: 4, pauseMs: 80 },
]

/* ─── Derive phase/progress/agent from how many steps are visible ─── */
function stateFromIdx(n, scenarioSteps) {
  if (n <= 0 || !scenarioSteps) return {
    phase: 'planning', agent: 'orchestrator',
    progress: { planning: 0, execution: 0, validation: 0 }
  }
  const step = scenarioSteps[n - 1]
  const phaseSteps = scenarioSteps.filter(s => s.phase === step.phase)
  const idx = phaseSteps.findIndex(s => s === step)
  const pct = Math.round(((idx + 1) / phaseSteps.length) * 100)
  return {
    phase: step.phase, agent: step.agent,
    progress: {
      planning: step.phase === 'planning' ? pct : step.phase !== 'planning' ? 100 : 0,
      execution: step.phase === 'execution' ? pct : step.phase === 'validation' ? 100 : 0,
      validation: step.phase === 'validation' ? pct : 0,
    },
  }
}

/* ═══════════════════════════════════════════════════════════════════
   NEURAL CONTROL MESH — Futuristic Agent Interaction Network
   ═══════════════════════════════════════════════════════════════════ */
const MESH_AGENTS = [
  { id: 'requirement',  label: 'REQ',  full: 'REQ-AGENT',  role: 'Requirement',    icon: '📋', color: '#a78bfa', x: 15, y: 18 },
  { id: 'architecture', label: 'ARCH', full: 'ARCH-AGENT', role: 'Architecture',   icon: '🏗',  color: '#f59e0b', x: 85, y: 18 },
  { id: 'code',         label: 'CODE', full: 'CODE-AGENT', role: 'Implementation', icon: '💻', color: '#38bdf8', x: 15, y: 82 },
  { id: 'test',         label: 'TEST', full: 'TEST-AGENT', role: 'Verification',   icon: '🧪', color: '#4ade80', x: 85, y: 82 },
]

/* Curved bezier paths from center to each agent corner */
function pathTo(a) {
  const mx = a.x < 50 ? 36 : 64, my = a.y < 50 ? 40 : 60
  const cx = a.x < 50 ? 22 : 78, cy = a.y < 50 ? 28 : 72
  return `M 50,50 C ${mx},${my} ${cx},${cy} ${a.x},${a.y}`
}
function pathFrom(a) {
  const mx = a.x < 50 ? 36 : 64, my = a.y < 50 ? 40 : 60
  const cx = a.x < 50 ? 22 : 78, cy = a.y < 50 ? 28 : 72
  return `M ${a.x},${a.y} C ${cx},${cy} ${mx},${my} 50,50`
}

/* Outer ring arcs connecting adjacent specialists */
const OUTER_ARCS = [
  'M 15,18 Q 50,2 85,18',
  'M 85,18 Q 98,50 85,82',
  'M 85,82 Q 50,98 15,82',
  'M 15,82 Q 2,50 15,18',
]

/* ── Agent Node — futuristic tech-frame card ── */
function AgentNode({ agent, isActive, taskText }) {
  const c = agent.color
  return (
    <motion.div
      className="absolute z-20"
      style={{ left: `${agent.x}%`, top: `${agent.y}%`, transform: 'translate(-50%, -50%)' }}
      animate={{ scale: isActive ? 1.06 : 1 }}
      transition={{ type: 'spring', stiffness: 300, damping: 22 }}
    >
      {/* Outer glow aura */}
      {isActive && (
        <motion.div
          className="absolute -inset-4 rounded-2xl blur-2xl pointer-events-none"
          style={{ backgroundColor: c }}
          animate={{ opacity: [0.12, 0.28, 0.12] }}
          transition={{ duration: 2.5, repeat: Infinity }}
        />
      )}

      {/* Card body */}
      <div
        className="relative w-[120px] overflow-hidden"
        style={{
          background: isActive
            ? `linear-gradient(145deg, ${c}12 0%, ${c}06 100%)`
            : 'rgba(8,15,30,0.92)',
          border: `1.5px solid ${isActive ? c : '#0f2847'}`,
          boxShadow: isActive
            ? `0 0 24px ${c}25, inset 0 1px 0 ${c}18`
            : '0 2px 8px rgba(0,0,0,0.4)',
          clipPath: 'polygon(0 8px, 8px 0, calc(100% - 8px) 0, 100% 8px, 100% calc(100% - 8px), calc(100% - 8px) 100%, 8px 100%, 0 calc(100% - 8px))',
        }}
      >
        {/* Top accent strip */}
        <div className="h-[2px]" style={{ background: isActive ? `linear-gradient(90deg, transparent, ${c}, transparent)` : '#0f2847' }} />

        {/* Scanning line when active */}
        {isActive && (
          <motion.div
            className="absolute left-0 right-0 h-[1px] pointer-events-none"
            style={{ background: `linear-gradient(90deg, transparent, ${c}60, transparent)` }}
            animate={{ top: ['10%', '90%', '10%'] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
          />
        )}

        <div className="px-3 py-2.5 text-center relative">
          {/* Icon */}
          <motion.div
            className="text-xl mb-1 filter drop-shadow-md"
            animate={isActive ? { y: [0, -2, 0] } : {}}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
          >
            {agent.icon}
          </motion.div>

          {/* Label */}
          <p className="text-[9px] font-black tracking-[0.2em] leading-none"
            style={{ color: isActive ? c : '#475569' }}>
            {agent.full}
          </p>
          <p className="text-[7px] mt-0.5 uppercase tracking-wider"
            style={{ color: isActive ? c + 'aa' : '#1e3a5f' }}>
            {agent.role}
          </p>

          {/* Status indicator */}
          <div className="flex items-center justify-center gap-1 mt-2">
            {isActive ? (
              <>
                <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: c, boxShadow: `0 0 6px ${c}` }} />
                <span className="text-[7px] font-black tracking-[0.15em]" style={{ color: c }}>ACTIVE</span>
              </>
            ) : (
              <>
                <span className="w-1 h-1 rounded-full bg-slate-800" />
                <span className="text-[7px] text-slate-700 tracking-wider">STANDBY</span>
              </>
            )}
          </div>
        </div>

        {/* Bottom accent strip */}
        <div className="h-[1px]" style={{ background: isActive ? c + '40' : '#0a1628' }} />
      </div>

      {/* Corner bracket decorations */}
      {['top-0 left-0 border-t border-l', 'top-0 right-0 border-t border-r',
        'bottom-0 left-0 border-b border-l', 'bottom-0 right-0 border-b border-r',
      ].map((pos, i) => (
        <div key={i} className={`absolute w-2 h-2 pointer-events-none ${pos}`}
          style={{ borderColor: isActive ? c + 'aa' : '#0f284740' }} />
      ))}

      {/* Task snippet popover */}
      <AnimatePresence>
        {isActive && taskText && (
          <motion.div
            initial={{ opacity: 0, y: -4, scaleY: 0.5 }}
            animate={{ opacity: 1, y: 6, scaleY: 1 }}
            exit={{ opacity: 0, y: -4, scaleY: 0.5 }}
            className="absolute left-1/2 -translate-x-1/2 w-[150px] px-2.5 py-1.5 rounded text-[7px] font-mono leading-snug z-30"
            style={{
              top: '100%',
              background: `linear-gradient(135deg, ${c}15, ${c}08)`,
              border: `1px solid ${c}30`,
              color: c + 'cc',
              backdropFilter: 'blur(8px)',
            }}
          >
            {taskText.length > 65 ? taskText.slice(0, 65) + '…' : taskText}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

/* ── Orchestrator Hub — central command core ── */
function OrchestratorHub({ isActive, activeColor }) {
  const c = activeColor || '#3b82f6'

  return (
    <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-30">
      {/* Radar pulse rings (when dispatching) */}
      {isActive && [0, 1].map(i => (
        <motion.div key={`pulse-${i}`}
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border pointer-events-none"
          style={{ width: 120, height: 120, borderColor: c + '25' }}
          animate={{ scale: [0.6, 1.6], opacity: [0.5, 0] }}
          transition={{ duration: 3.5, repeat: Infinity, delay: i * 1.5, ease: 'easeOut' }}
        />
      ))}

      {/* Outer rotating dashed ring */}
      <motion.div
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full pointer-events-none"
        style={{ width: 100, height: 100, border: `1px dashed ${c}30` }}
        animate={{ rotate: 360 }}
        transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
      />

      {/* Inner rotating ring (counter direction) */}
      <motion.div
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full pointer-events-none"
        style={{ width: 86, height: 86, border: `1px solid ${c}18` }}
        animate={{ rotate: -360 }}
        transition={{ duration: 14, repeat: Infinity, ease: 'linear' }}
      >
        {/* Tick marks on inner ring */}
        {[0, 90, 180, 270].map(deg => (
          <div key={deg} className="absolute w-1 h-[3px] left-1/2 -translate-x-1/2"
            style={{ top: -1, background: c + '60', transform: `translateX(-50%) rotate(${deg}deg)`, transformOrigin: '50% 43px' }} />
        ))}
      </motion.div>

      {/* Core orb */}
      <motion.div
        className="w-[72px] h-[72px] rounded-full flex flex-col items-center justify-center relative overflow-hidden"
        style={{
          background: `radial-gradient(circle at 35% 35%, ${c}25, #060e1a 70%)`,
          border: `2px solid ${c}`,
          boxShadow: `0 0 30px ${c}30, inset 0 0 15px ${c}15`,
        }}
        animate={isActive ? {
          boxShadow: [`0 0 30px ${c}30, inset 0 0 15px ${c}15`, `0 0 50px ${c}50, inset 0 0 25px ${c}25`, `0 0 30px ${c}30, inset 0 0 15px ${c}15`]
        } : {}}
        transition={{ duration: 2, repeat: Infinity }}
      >
        <span className="text-2xl filter drop-shadow-lg">🧠</span>
        <span className="text-[7px] font-black text-white tracking-[0.3em] mt-0.5">ORCH</span>

        {/* Inner energy shimmer */}
        {isActive && (
          <motion.div
            className="absolute inset-0 rounded-full pointer-events-none"
            style={{ background: `radial-gradient(circle, ${c}25, transparent 60%)` }}
            animate={{ opacity: [0.2, 0.5, 0.2] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          />
        )}
      </motion.div>

      {/* Dispatching label */}
      <AnimatePresence>
        {isActive && (
          <motion.span
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="absolute -bottom-5 left-1/2 -translate-x-1/2 whitespace-nowrap text-[7px] font-black tracking-[0.3em] animate-pulse"
            style={{ color: c }}
          >
            DISPATCHING
          </motion.span>
        )}
      </AnimatePresence>
    </div>
  )
}

/* ── Full Neural Control Mesh ── */
function OrchestratorViz({ activeAgent, stepIndex, scenarioSteps }) {
  const currentStep = stepIndex > 0 ? scenarioSteps?.[stepIndex - 1] : null
  const isOrch = activeAgent === 'orchestrator'
  const rawTask = currentStep?.text ?? ''
  const taskText = rawTask.replace(/^\[.*?\]:\s*/, '')
  const activeColor = AGENT_META[activeAgent]?.color || '#3b82f6'

  return (
    <div className="w-full h-full flex flex-col">
      {/* Title */}
      <div className="text-center py-2.5 shrink-0">
        <div className="flex items-center justify-center gap-3">
          <div className="w-14 h-px bg-gradient-to-r from-transparent to-blue-500/30" />
          <h3 className="text-[11px] font-black text-blue-400 tracking-[0.35em] uppercase">
            Neural Control Mesh
          </h3>
          <div className="w-14 h-px bg-gradient-to-l from-transparent to-blue-500/30" />
        </div>
        <p className="text-[8px] text-slate-600 tracking-[0.2em] uppercase mt-0.5">
          Agent Dispatch & Data Flow Network
        </p>
      </div>

      {/* Mesh viewport */}
      <div className="relative flex-1 min-h-0 mx-2 rounded-2xl border border-slate-800/40 overflow-hidden"
        style={{ background: 'radial-gradient(ellipse at 50% 50%, #0c1929 0%, #030712 100%)' }}>

        {/* Dot grid background */}
        <div className="absolute inset-0 opacity-[0.04] pointer-events-none"
          style={{ backgroundImage: 'radial-gradient(circle, #3b82f6 0.5px, transparent 0.5px)', backgroundSize: '18px 18px' }} />

        {/* Radar sweep from center */}
        {activeAgent && (
          <motion.div
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full pointer-events-none"
            style={{
              width: '80%', height: '80%',
              border: `1px solid ${activeColor}10`,
              background: `conic-gradient(from 0deg, transparent 0deg, ${activeColor}08 30deg, transparent 60deg)`,
            }}
            animate={{ rotate: 360 }}
            transition={{ duration: 6, repeat: Infinity, ease: 'linear' }}
          />
        )}

        {/* ─── SVG Connection Layer ─── */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ zIndex: 15 }}
          viewBox="0 0 100 100" preserveAspectRatio="none">
          <defs>
            <filter id="beam-glow">
              <feGaussianBlur stdDeviation="1.2" result="b" />
              <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
            <filter id="pkt-glow">
              <feGaussianBlur stdDeviation="0.6" result="b" />
              <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
            {/* Per-agent gradient strokes */}
            {MESH_AGENTS.map(a => (
              <linearGradient key={`g-${a.id}`} id={`g-${a.id}`}
                x1="50%" y1="50%" x2={a.x < 50 ? '0%' : '100%'} y2={a.y < 50 ? '0%' : '100%'}>
                <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.7" />
                <stop offset="100%" stopColor={a.color} stopOpacity="0.9" />
              </linearGradient>
            ))}
          </defs>

          {/* Outer ring arcs (faint) */}
          {OUTER_ARCS.map((d, i) => (
            <path key={`oar-${i}`} d={d} fill="none" stroke="#0a1c35" strokeWidth="0.4" strokeDasharray="1.5 2.5" />
          ))}

          {/* Concentric reference circles */}
          {[14, 26, 38].map(r => (
            <circle key={`ref-${r}`} cx="50" cy="50" r={r} fill="none" stroke="#0a1628" strokeWidth="0.3" />
          ))}

          {/* Main data channels — center ↔ each agent */}
          {MESH_AGENTS.map(a => {
            const isAct = activeAgent === a.id
            const showFlow = isAct || isOrch
            const toPath = pathTo(a)
            const fromPath = pathFrom(a)

            return (
              <g key={`ch-${a.id}`}>
                {/* Base channel (always visible) */}
                <path d={toPath} fill="none" stroke="#0a1c35" strokeWidth="0.6" />

                {/* Active channel glow layer */}
                {isAct && (
                  <>
                    <motion.path d={toPath} fill="none" stroke={a.color} strokeWidth="3"
                      style={{ filter: 'blur(5px)' }}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: [0.08, 0.2, 0.08] }}
                      transition={{ duration: 2, repeat: Infinity }}
                    />
                    <path d={toPath} fill="none" stroke={`url(#g-${a.id})`} strokeWidth="1.2" opacity="0.6" />
                  </>
                )}

                {/* Dashed overlay when visible but not active */}
                {showFlow && !isAct && (
                  <path d={toPath} fill="none" stroke="#1e3a5f" strokeWidth="0.4" strokeDasharray="1.5 2" opacity="0.5" />
                )}

                {/* Data packets TO agent */}
                {showFlow && [0, 1].map(pi => (
                  <g key={`to-${a.id}-${pi}`}>
                    {/* Packet core */}
                    <circle r={isAct ? 1.2 : 0.7}
                      fill={isAct ? '#ffffff' : a.color}
                      opacity={isAct ? 0.95 : 0.35}
                      filter={isAct ? 'url(#pkt-glow)' : undefined}>
                      <animateMotion
                        dur={isAct ? '2s' : '5s'}
                        repeatCount="indefinite"
                        begin={`${pi * (isAct ? 0.9 : 2.2)}s`}
                        path={toPath}
                      />
                    </circle>
                    {/* Packet trail (active only) */}
                    {isAct && (
                      <circle r="2.5" fill={a.color} opacity="0.15" filter="url(#beam-glow)">
                        <animateMotion
                          dur="2s"
                          repeatCount="indefinite"
                          begin={`${pi * 0.9}s`}
                          path={toPath}
                        />
                      </circle>
                    )}
                  </g>
                ))}

                {/* Return data packet FROM agent (active only) */}
                {isAct && (
                  <circle r="0.8" fill={a.color} opacity="0.5" filter="url(#pkt-glow)">
                    <animateMotion dur="2.8s" repeatCount="indefinite" begin="0.4s" path={fromPath} />
                  </circle>
                )}

                {/* Endpoint anchor at agent */}
                <circle cx={a.x} cy={a.y} r={isAct ? 2 : 1} fill={isAct ? a.color : '#0f2847'}
                  opacity={isAct ? 0.7 : 0.3} filter={isAct ? 'url(#pkt-glow)' : undefined}>
                  {isAct && (
                    <animate attributeName="r" values="1.5;2.5;1.5" dur="2s" repeatCount="indefinite" />
                  )}
                </circle>
              </g>
            )
          })}

          {/* Center anchor */}
          <circle cx="50" cy="50" r="1.8" fill="#3b82f6" opacity="0.3" filter="url(#pkt-glow)" />
        </svg>

        {/* ─── HTML Agent Nodes ─── */}
        {MESH_AGENTS.map(a => (
          <AgentNode key={a.id} agent={a}
            isActive={activeAgent === a.id}
            taskText={activeAgent === a.id ? taskText : null}
          />
        ))}

        {/* ─── Center Hub ─── */}
        <OrchestratorHub isActive={isOrch} activeColor={activeColor} />
      </div>

      {/* Current step summary */}
      {currentStep && (
        <motion.div key={stepIndex} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}
          className="shrink-0 mx-2 mt-2 px-3 py-1.5 rounded-lg border text-[9px] font-mono truncate"
          style={{
            borderColor: activeColor + '25',
            color: activeColor,
            background: 'rgba(8,15,30,0.8)',
          }}>
          {currentStep.text}
        </motion.div>
      )}

      {/* Status footer */}
      <div className="px-4 py-1.5 flex justify-between items-center text-[7px] font-bold tracking-[0.2em] text-slate-700 uppercase shrink-0">
        <span>● Neural Link Active</span>
        <span className="text-blue-500/30 animate-pulse">LITE AGENT OS</span>
        <span>● Encrypted</span>
      </div>
    </div>
  )
}

/* ─── Phase Progress Bar ──────────────────────────────────────────── */
function PhaseProgressBar({ currentPhase, phaseProgress }) {
  const phases = [
    { key: 'planning', label: 'Planning', icon: '⚙' },
    { key: 'execution', label: 'Execution', icon: '</>' },
    { key: 'validation', label: 'Validation', icon: '✓' },
  ]
  return (
    <div className="bg-slate-900 rounded-xl border border-slate-700/80 p-4">
      <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-3">V-Model Phase Progress</p>
      <div className="flex items-end gap-2">
        {phases.map((ph, i) => {
          const pct = phaseProgress[ph.key] || 0
          const done = pct >= 100
          const active = currentPhase === ph.key && pct > 0 && pct < 100
          return (
            <div key={ph.key} className="flex items-center gap-2 flex-1">
              <div className="flex-1 min-w-0">
                <div className={`flex items-center gap-1 mb-1.5 ${done ? 'text-green-400' : active ? 'text-blue-400' : 'text-slate-600'}`}>
                  <span className="text-sm">{ph.icon}</span>
                  <span className="text-xs font-bold truncate">{ph.label}</span>
                  {done && <span className="text-xs ml-auto">✓</span>}
                  {active && <span className="text-xs ml-auto animate-pulse">▶</span>}
                </div>
                <div className="h-2.5 bg-slate-800 rounded-full overflow-hidden border border-slate-700/50">
                  <motion.div
                    className={`h-full rounded-full ${done ? 'bg-green-500' : 'bg-gradient-to-r from-blue-600 to-blue-400'}`}
                    animate={{ width: `${pct}%` }} transition={{ duration: 0.5, ease: 'easeOut' }} />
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
function RequirementViz({ stepIndex, scenarioId }) {
  const isScenario2 = scenarioId === 'scenario2'

  // Scenario 1 Logic
  const hasGapS1 = !isScenario2 && stepIndex >= 3
  const hasReqS1 = !isScenario2 && stepIndex >= 4

  // Scenario 2 Logic
  const parsedSTS = isScenario2 && stepIndex >= 2
  const showDOORS = isScenario2 && stepIndex >= 4
  const showASIL = isScenario2 && stepIndex >= 5

  const s1Rows = [
    'R-LGT-THERM-001  Sensor Calibration.....',
    'R-LGT-THERM-002  Fault Logging..........',
    'R-LGT-THERM-003  max_junction_temp=125C.',
    'R-LGT-THERM-004  Hysteresis Logic.......',
    'R-LGT-THERM-005  Diagnostic DTCs.........',
  ]

  const s2Rows = [
    'SR-EVO-001  Matrix Beam Control.......',
    'SR-EVO-002  LIN Communication Stack...',
    'SR-EVO-003  Thermal Monitoring (ASIL-B)',
    'SR-EVO-004  LED Fault Detect (ASIL-B)..',
    'SR-EVO-005  Overvoltage Cutoff (ASIL-B)',
    'SR-EVO-006  LIN Timeout Guard (ASIL-B).',
  ]

  return (
    <div className="w-full h-full flex flex-col gap-3">
      <p className="text-xs font-semibold text-purple-400 tracking-widest uppercase text-center">
        Requirement Agent — {isScenario2 ? 'STS ↔ DOORS' : 'ECR ↔ DOORS Impact'}
      </p>
      <div className="flex gap-3 flex-1 min-h-0">
        <div className="flex-1 bg-slate-950 rounded-lg border border-slate-700 p-3 relative overflow-hidden">
          <div className="flex items-center gap-1.5 mb-2">
            <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
            <span className="text-xs text-slate-400">
              {isScenario2 ? 'Customer STS v1.0 (Stellantis)' : 'DOORS Baseline HL-A8-v4.2'}
            </span>
          </div>
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="w-full h-0.5 bg-gradient-to-r from-transparent via-blue-400/70 to-transparent animate-scan-down" />
          </div>
          {(isScenario2 ? s2Rows : s1Rows).map((r, i) => {
            const isAffected = !isScenario2 && i === 2 && hasGapS1
            const isASIL = isScenario2 && r.includes('ASIL-B')
            return (
              <div key={i} className={`font-mono text-[10px] py-0.5 px-1.5 rounded mb-0.5 transition-all duration-700 ${isAffected ? 'bg-amber-900/40 text-amber-400 border border-amber-700/40' :
                (isASIL && showASIL) ? 'bg-red-900/20 text-red-400 border border-red-900/40' : 'text-slate-500'
                }`}>
                {r}
                {isAffected && <span className="ml-2 font-bold text-amber-300">← IMPACT</span>}
                {isASIL && showASIL && <span className="ml-2 font-bold text-red-500 underline">ASIL-B</span>}
              </div>
            )
          })}
          {isScenario2 && !parsedSTS && (
            <div className="absolute inset-0 flex items-center justify-center bg-slate-950/80">
              <span className="text-xs text-slate-500 animate-pulse font-mono">PARSING STS...</span>
            </div>
          )}
        </div>

        {(hasReqS1 || showDOORS) && (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
            className="flex-1 bg-slate-950 rounded-lg border border-purple-700/50 p-3">
            <div className="flex items-center gap-1.5 mb-2">
              <span className="w-2 h-2 rounded-full bg-purple-500 animate-pulse" />
              <span className="text-xs text-purple-400">DOORS — {isScenario2 ? 'Derived SWRS' : 'Updated Req'}</span>
            </div>
            <div className={`${isScenario2 ? 'bg-blue-900/10 border-blue-700/40' : 'bg-green-900/20 border-green-700/40'} rounded-lg p-2.5`}>
              <p className={`text-[10px] font-bold ${isScenario2 ? 'text-blue-400' : 'text-green-400'}`}>
                {isScenario2 ? 'SWRS-EVO-001..028' : 'R-LGT-THERM-003 v2.0'} ✓
              </p>
              <p className="text-[10px] text-slate-300 mt-1.5 leading-relaxed">
                {isScenario2
                  ? '28 Software Requirements derived. ASIL-B safety goals linked to fault detection and thermal mitigation.'
                  : 'The thermal shutdown protection shall trigger at a junction temperature of 110°C (down from 125°C).'}
              </p>
              <div className="mt-2 space-y-0.5">
                <p className="text-[10px] text-slate-500">Linked: {isScenario2 ? 'STS v1.0' : 'ECR #LGT-0089'}</p>
                <p className="text-[10px] text-slate-500">Status: {isScenario2 ? 'Drafting' : 'Approved'}</p>
              </div>
            </div>
          </motion.div>
        )}
      </div>
      <p className="text-center text-[10px] text-slate-600 font-mono italic">
        {isScenario2 ? 'Greenfield Project EVO-2026' : 'ECR #LGT-0089 — Thermal recalibration'}
      </p>
    </div>
  )
}

/* ─── Architecture Visualization ─────────────────────────────────── */
function ArchitectureViz({ stepIndex, scenarioId }) {
  const isScenario2 = scenarioId === 'scenario2'
  const [popup, setPopup] = useState(false)
  const active = stepIndex >= (isScenario2 ? 8 : 5)

  // Scenario 2 specific states
  const show3SWCs = isScenario2 && stepIndex >= 8

  return (
    <div className="w-full h-full flex flex-col gap-2 relative">
      <p className="text-xs font-semibold text-amber-400 tracking-widest uppercase text-center">
        Arch Agent — {isScenario2 ? 'EVO-2026 HCU Architecture' : 'HCU Design Update'}
      </p>

      <div className="flex-1 min-h-0 bg-slate-950/40 rounded-lg border border-slate-800 p-2 relative">
        <svg viewBox="0 0 530 295" className="w-full h-full" aria-label="HCU component diagram">
          <defs>
            <marker id="arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="#f59e0b" />
            </marker>
            <filter id="gf2"><feGaussianBlur stdDeviation="2.5" result="b" />
              <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
          </defs>

          {/* Main HCU Block */}
          <rect x="50" y="10" width="430" height="275" rx="12" fill="#0a1628" stroke="#1e3a5f" strokeWidth="2" />
          <text x="265" y="30" textAnchor="middle" fill="#334155" fontSize="10" fontWeight="bold" letterSpacing="2">
            HEADLAMP CONTROL UNIT (HCU)
          </text>

          {!show3SWCs ? (
            /* Single SWC Layout (Scenario 1 or Early S2) */
            <g>
              <rect x="105" y="60" width="320" height="100" rx="8"
                fill={active ? 'rgba(245,158,11,.08)' : '#111827'}
                stroke={active ? '#f59e0b' : '#1e3a5f'} strokeWidth={active ? 2 : 1}
                filter={active ? 'url(#gf2)' : undefined}
                className="cursor-pointer"
                onClick={() => active && setPopup(!popup)}
              />
              <text x="265" y="95" textAnchor="middle" fill={active ? '#f59e0b' : '#475569'} fontSize="11" fontWeight="bold">
                ⬡ {isScenario2 ? 'SystemControl_SWC' : 'ThermalProtection_SWC'}
              </text>
              <text x="265" y="115" textAnchor="middle" fill="#475569" fontSize="9">
                {isScenario2 ? 'InitLogic() · ModeMgmt()' : 'MonitorTemp() · Shutdown()'}
              </text>
              {active && (
                <text x="265" y="140" textAnchor="middle" fill="#f59e0b" fontSize="8" fontStyle="italic">
                  Click for {isScenario2 ? 'Architecture' : 'Impact'} Details
                </text>
              )}
            </g>
          ) : (
            /* Triple SWC Layout (Scenario 2 Execution) */
            <g>
              {/* MatrixLED_Control_SWC */}
              <rect x="70" y="60" width="120" height="80" rx="6" fill="rgba(56,189,248,0.1)" stroke="#38bdf8" strokeWidth="2" />
              <text x="130" y="90" textAnchor="middle" fill="#38bdf8" fontSize="9" fontWeight="bold">MatrixLED</text>
              <text x="130" y="105" textAnchor="middle" fill="#1e3a5f" fontSize="7">Control_SWC</text>

              {/* ThermalProtection_SWC */}
              <rect x="205" y="60" width="120" height="80" rx="6" fill="rgba(245,158,11,0.1)" stroke="#f59e0b" strokeWidth="2" />
              <text x="265" y="90" textAnchor="middle" fill="#f59e0b" fontSize="9" fontWeight="bold">Thermal</text>
              <text x="265" y="105" textAnchor="middle" fill="#1e3a5f" fontSize="7">Protection_SWC</text>

              {/* LIN_Comm_SWC */}
              <rect x="340" y="60" width="120" height="80" rx="6" fill="rgba(74,222,128,0.1)" stroke="#4ade80" strokeWidth="2" />
              <text x="400" y="90" textAnchor="middle" fill="#4ade80" fontSize="9" fontWeight="bold">LIN_Comm</text>
              <text x="400" y="105" textAnchor="middle" fill="#1e3a5f" fontSize="7">Driver_SWC</text>

              {/* Connections */}
              <path d="M 130 140 L 130 180 L 400 180 L 400 140" fill="none" stroke="#1e3a5f" strokeWidth="1" strokeDasharray="4 2" />
              <path d="M 265 140 L 265 180" fill="none" stroke="#1e3a5f" strokeWidth="1" strokeDasharray="4 2" />
              <circle cx="265" cy="180" r="3" fill="#1e3a5f" />
              <text x="265" y="200" textAnchor="middle" fill="#334155" fontSize="8">Internal Signal Router</text>
            </g>
          )}

          {/* Infrastructure layers */}
          <rect x="70" y="220" width="390" height="40" rx="4" fill="#0f172a" stroke="#1e3a5f" strokeWidth="1" />
          <text x="265" y="245" textAnchor="middle" fill="#475569" fontSize="9" fontWeight="bold">RTE / AUTOSAR BSW</text>
        </svg>

        <AnimatePresence>
          {popup && (
            <motion.div initial={{ opacity: 0, scale: .9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: .9 }}
              className="absolute top-10 right-2 z-20 bg-slate-800 border border-amber-500/60 rounded-xl p-3 w-60 shadow-2xl">
              <button onClick={() => setPopup(false)} className="absolute top-2 right-2 text-slate-400 hover:text-white text-xs">✕</button>
              <p className="text-xs font-bold text-amber-400 mb-1.5">{isScenario2 ? 'HCU Topology' : 'ThermalProtection_SWC'}</p>
              <p className="text-[10px] text-slate-300 leading-relaxed">
                {isScenario2
                  ? 'Allocating SWCs to multicore partition. Matrix logic assigned to Core 1 (ASIL-B lockstep).'
                  : 'Updating calibration parameter: THERM_MAX_TEMP_C. No structural changes needed.'}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <p className="text-center text-[10px] text-slate-600 italic">
        {isScenario2 ? 'Complex 3-SWC Distributed Architecture' : 'Focused Parameter Update on Single SWC'}
      </p>
    </div>
  )
}

/* ─── Test Visualization ─────────────────────────────────────────── */
function TestViz({ stepIndex, scenarioId }) {
  const isScenario2 = scenarioId === 'scenario2'

  const tubes = isScenario2 ? [
    { id: 'UT-1', label: 'Unit Tests\nMatrixLED', fill: stepIndex >= 16 },
    { id: 'UT-2', label: 'Unit Tests\nThermal', fill: stepIndex >= 16 },
    { id: 'UT-3', label: 'Unit Tests\nLIN_Comm', fill: stepIndex >= 16 },
    { id: 'IT-1', label: 'Integration\nSignals', fill: stepIndex >= 17 },
    { id: 'MC-1', label: 'MC/DC\nASIL-B', fill: stepIndex >= 17 },
    { id: 'SV-1', label: 'System\nValidation', fill: stepIndex >= 17 },
  ] : [
    { id: 'TC-1', label: 'Threshold\nUpdate', fill: stepIndex >= 11 },
    { id: 'TC-2', label: 'Hysteresis\nCheck', fill: stepIndex >= 11 },
    { id: 'TC-3', label: 'Regression\nBeamAct', fill: stepIndex >= 11 },
    { id: 'TC-4', label: 'Regression\nFault', fill: stepIndex >= 11 },
  ]

  const showCov = stepIndex >= (isScenario2 ? 16 : 12)
  const showPass = stepIndex >= (isScenario2 ? 17 : 12)
  const covValue = isScenario2 ? '96%' : '96%'

  return (
    <div className="w-full h-full flex flex-col gap-3">
      <p className="text-xs font-semibold text-green-400 tracking-widest uppercase text-center">Test Agent — VectorCast</p>
      <p className="text-[10px] text-slate-500 text-center font-mono">
        {isScenario2 ? 'EVO-2026 Regression Suite' : 'TS-THERM-001 Threshold Recalibration'}
      </p>
      <div className="flex-1 flex items-center justify-center">
        <div className={`grid ${isScenario2 ? 'grid-cols-3' : 'grid-cols-4'} gap-4`}>
          {tubes.map((t, i) => (
            <div key={t.id} className="flex flex-col items-center gap-1.5 min-w-[60px]">
              <div className="relative w-10 h-16 border-2 border-green-800/60 rounded-b-full overflow-hidden bg-slate-950"
                style={{ borderTopStyle: 'none' }}>
                {t.fill && (
                  <motion.div initial={{ height: 0 }} animate={{ height: '100%' }}
                    transition={{ duration: 1, delay: i * .1 }}
                    className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-green-700 to-green-400"
                    style={{ opacity: .85 }} />
                )}
                {t.fill && showPass && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-white text-sm font-black drop-shadow">✓</span>
                  </div>
                )}
              </div>
              <p className="text-center font-mono text-[9px] text-slate-500 whitespace-pre-line leading-tight h-5">
                {t.label}
              </p>
              <span className={`text-[9px] font-bold ${t.fill ? 'text-green-400' : 'text-slate-700'}`}>
                {t.fill ? (showPass ? 'PASS' : 'TESTING') : 'PENDING'}
              </span>
            </div>
          ))}
        </div>
      </div>
      <div className="flex items-center justify-center gap-8">
        {showCov && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center">
            <p className="text-2xl font-black text-green-400" style={{ textShadow: '0 0 15px rgba(74,222,128,.7)' }}>{covValue}</p>
            <p className="text-[10px] text-slate-400 uppercase tracking-widest">Coverage</p>
          </motion.div>
        )}
        {showPass && (
          <motion.div initial={{ scale: 2.5, opacity: 0, rotate: -20 }} animate={{ scale: 1, opacity: 1, rotate: 6 }}
            transition={{ type: 'spring', damping: 8, stiffness: 200 }}
            className="px-4 py-1.5 border-4 border-green-500 rounded-lg font-black text-lg text-green-400"
            style={{ textShadow: '0 0 12px rgba(74,222,128,.9)' }}>
            PASSED ✓
          </motion.div>
        )}
      </div>
    </div>
  )
}

/* ─── Code Visualization ─────────────────────────────────────────── */
function CodeViz({ stepIndex, scenarioId }) {
  const isScenario2 = scenarioId === 'scenario2'

  // Decide which file to show based on step
  let fileName = isScenario2 ? 'MatrixLED_Control.c' : 'ThermalMgmt.h'
  let codeLines = []
  let gitBranch = isScenario2 ? 'feature/HL-EVO-2026-v1' : 'feature/ECR-LGT-0089'

  if (!isScenario2) {
    codeLines = [
      { n: 42, txt: '/* Thermal Management Threshold Configuration */', col: '#6b7280' },
      { n: 43, txt: '#define THERM_HYSTERESIS_C      (5.0F)', col: '#38bdf8' },
      { n: 44, txt: '- #define THERM_MAX_TEMP_C        (125.0F)', col: '#f87171' },
      { n: 45, txt: '+ #define THERM_MAX_TEMP_C        (110.0F)', col: '#4ade80' },
      { n: 46, txt: '#define THERM_SHUTDOWN_DELAY_MS (100U)', col: '#38bdf8' },
    ]
  } else {
    // Scenario 2 rotation
    if (stepIndex === 13) {
      fileName = 'ThermalProtection.c'
      codeLines = [
        { n: 1, txt: '/* ASIL-B Thermal Mitigation Logic */', col: '#6b7280' },
        { n: 2, txt: 'void Thermal_Monitor_ASIL_B(void) {', col: '#f59e0b' },
        { n: 3, txt: '  if (GetTemp() > ASIL_B_THRESHOLD) {', col: '#a78bfa' },
        { n: 4, txt: '    TriggerEmergencyShutdown();', col: '#f8fafc' },
        { n: 5, txt: '  }', col: '#a78bfa' },
        { n: 6, txt: '}', col: '#f59e0b' },
      ]
    } else if (stepIndex === 14) {
      fileName = 'LIN_Comm.c'
      codeLines = [
        { n: 1, txt: '/* LIN 2.2A protocol stack handler */', col: '#6b7280' },
        { n: 2, txt: 'void LIN_ProcessFrames(void) {', col: '#f59e0b' },
        { n: 3, txt: '  LIN_Frame_t frame = LIN_Fetch();', col: '#4ade80' },
        { n: 4, txt: '  Handle_Diagnostic_Request(frame);', col: '#f8fafc' },
        { n: 5, txt: '}', col: '#f59e0b' },
      ]
    } else {
      codeLines = [
        { n: 1, txt: '/* EVO-2026 Matrix LED Logic */', col: '#6b7280' },
        { n: 2, txt: 'void Matrix_UpdateZones(void) {', col: '#f59e0b' },
        { n: 3, txt: '  for (int i=0; i<ZONE_COUNT; i++) {', col: '#a78bfa' },
        { n: 4, txt: '    Apply_Zone_Intensity(i, CALIB_MAP[i]);', col: '#f8fafc' },
        { n: 5, txt: '  }', col: '#a78bfa' },
        { n: 6, txt: '}', col: '#f59e0b' },
      ]
    }
  }

  const visibleCount = stepIndex >= (isScenario2 ? 12 : 8) ? codeLines.length : 0
  const scanners = stepIndex >= (isScenario2 ? 15 : 9)

  return (
    <div className="w-full h-full flex flex-col gap-2">
      <p className="text-xs font-semibold text-sky-400 tracking-widest uppercase text-center">Code Agent — {fileName}</p>
      <div className="flex-1 bg-slate-950 rounded-lg border border-slate-700 flex flex-col overflow-hidden">
        <div className="flex items-center gap-1.5 px-3 py-2 bg-slate-900 border-b border-slate-700 shrink-0">
          <div className="flex gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500/80" /><span className="w-2.5 h-2.5 rounded-full bg-amber-500/80" /><span className="w-2.5 h-2.5 rounded-full bg-green-500/80" />
          </div>
          <span className="text-[10px] text-slate-500 ml-2 font-mono truncate">{fileName}</span>
          <span className="ml-auto text-[10px] text-green-400 font-mono hidden sm:inline">{gitBranch}</span>
        </div>
        <div className="flex-1 overflow-auto p-3 font-mono text-[10px] leading-relaxed">
          {codeLines.slice(0, visibleCount).map((l, i) => (
            <motion.div key={i} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }} className="flex gap-3 min-h-[1.4em]">
              <span className="text-slate-700 w-5 text-right select-none shrink-0">{l.n}</span>
              <span style={{ color: l.col || '#94a3b8' }}>{l.txt || '\u00A0'}</span>
            </motion.div>
          ))}
          {visibleCount < codeLines.length && visibleCount > 0 && (
            <div className="flex gap-3">
              <span className="w-5 text-slate-700 text-right select-none shrink-0">{codeLines[visibleCount].n}</span>
              <span className="text-green-300 animate-type-cursor">█</span>
            </div>
          )}
        </div>
      </div>
      {scanners && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="flex gap-2 justify-center flex-wrap">
          {[{ name: 'Klockwork', color: '#4ade80' }, { name: 'Polyspace', color: '#4ade80' }, { name: 'MISRA-C:2012', color: '#60a5fa' }].map(t => (
            <div key={t.name} className="flex items-center gap-1 px-2.5 py-1 rounded border text-[9px] font-bold"
              style={{ borderColor: t.color + '80', color: t.color, background: t.color + '12' }}>
              <span>✓</span><span>{t.name}</span>
            </div>
          ))}
        </motion.div>
      )}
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
      <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}
        transition={{ type: 'spring', damping: 7, delay: .3 }}
        className="w-20 h-20 rounded-full border-4 border-green-500 flex items-center justify-center glow-green">
        <span className="text-4xl text-green-400">✓</span>
      </motion.div>
      <div className="space-y-2 w-full max-w-xs">
        {checks.map((c, i) => (
          <motion.div key={i} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
            transition={{ delay: .7 + i * .2 }} className="flex items-center gap-2 text-xs">
            <span className="text-green-400 shrink-0">✓</span>
            <span className="text-slate-300">{c}</span>
          </motion.div>
        ))}
      </div>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2.4 }} className="text-center">
        <p className="text-green-400 font-black text-xl" style={{ textShadow: '0 0 15px rgba(74,222,128,.8)' }}>
          MISSION COMPLETE
        </p>
        <p className="text-slate-400 text-xs mt-1">Adaptive Cornering Light — ACL-001 Deployed ✓</p>
      </motion.div>
    </div>
  )
}

/* ─── Live Visualization Panel ───────────────────────────────────── */
function LiveVisualizationPanel({ activeAgent, stepIndex, currentPhase, simState, scenarioSteps, scenarioId }) {
  const isComplete = simState === 'complete'
  const getViz = () => {
    if (isComplete) return <ValidationViz />
    // Always show orchestrator mesh when orchestrator is speaking
    if (activeAgent === 'orchestrator') return <OrchestratorViz activeAgent={activeAgent} stepIndex={stepIndex} scenarioSteps={scenarioSteps} />
    switch (activeAgent) {
      case 'requirement': return <RequirementViz stepIndex={stepIndex} scenarioId={scenarioId} />
      case 'architecture': return <ArchitectureViz stepIndex={stepIndex} scenarioId={scenarioId} />
      case 'test': return <TestViz stepIndex={stepIndex} scenarioId={scenarioId} />
      case 'code': return <CodeViz stepIndex={stepIndex} scenarioId={scenarioId} />
      default: return <OrchestratorViz activeAgent={activeAgent} stepIndex={stepIndex} scenarioSteps={scenarioSteps} />
    }
  }
  const vizKey = isComplete ? 'complete' : (activeAgent + '-' + currentPhase)
  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center gap-3 mb-3">
        <div className="flex-1 h-px bg-slate-800" />
        {!isComplete && activeAgent && (
          <motion.span key={activeAgent + currentPhase} initial={{ opacity: 0, scale: .8 }} animate={{ opacity: 1, scale: 1 }}
            className="px-3 py-1 rounded-full text-xs font-semibold border"
            style={{
              color: AGENT_META[activeAgent]?.color, borderColor: AGENT_META[activeAgent]?.color,
              backgroundColor: AGENT_META[activeAgent]?.bg
            }}>
            ● ACTIVE: {AGENT_META[activeAgent]?.label}
          </motion.span>
        )}
        {isComplete && (
          <span className="px-3 py-1 rounded-full text-xs font-semibold border border-green-700/60 text-green-400 bg-green-900/20">
            ● COMPLETE
          </span>
        )}
        <div className="flex-1 h-px bg-slate-800" />
      </div>
      <div className="flex-1 bg-slate-900/40 rounded-xl border border-slate-700/40 relative overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div key={vizKey}
            initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }}
            transition={{ duration: .35 }} className="absolute inset-0 p-4">
            {getViz()}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}

/* ─── Main Page ──────────────────────────────────────────────────── */
export default function LiveDemoPage() {
  const [selectedScenarioId, setSelectedScenarioId] = useState(null)
  const [mode, setMode] = useState('auto')
  const [speedIdx, setSpeedIdx] = useState(1)
  const [simState, setSimState] = useState('idle')
  const [stepIndex, setStepIndex] = useState(0)
  const [displayedLines, setDisplayedLines] = useState([])
  const [typingText, setTypingText] = useState('')
  const [currentPhase, setCurrentPhase] = useState('planning')
  const [activeAgent, setActiveAgent] = useState('orchestrator')
  const [phaseProgress, setPhaseProgress] = useState({ planning: 0, execution: 0, validation: 0 })

  const scenario = selectedScenarioId ? SCENARIOS[selectedScenarioId] : null
  const scenarioSteps = scenario?.steps ?? []
  const TOTAL = scenarioSteps.length

  const logRef = useRef(null)
  const intervalRef = useRef(null)
  const timeoutRef = useRef(null)
  const speedRef = useRef(SPEED_PRESETS[1])

  useEffect(() => { speedRef.current = SPEED_PRESETS[speedIdx] }, [speedIdx])

  /* Auto-scroll */
  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight
  }, [displayedLines, typingText])

  /* Apply derived state */
  const applyState = useCallback((n) => {
    const s = stateFromIdx(n, scenarioSteps)
    setCurrentPhase(s.phase)
    setActiveAgent(s.agent)
    setPhaseProgress(s.progress)
  }, [scenarioSteps])

  /* Reset */
  const resetAll = useCallback(() => {
    clearInterval(intervalRef.current); clearTimeout(timeoutRef.current)
    setDisplayedLines([]); setTypingText(''); setStepIndex(0)
    setSimState('idle'); setCurrentPhase('planning')
    setActiveAgent('orchestrator')
    setPhaseProgress({ planning: 0, execution: 0, validation: 0 })
  }, [])

  /* ── AUTO typing engine ── */
  useEffect(() => {
    if (simState !== 'running' || mode !== 'auto' || !scenario) return
    if (stepIndex >= TOTAL) { setSimState('complete'); return }

    const step = scenarioSteps[stepIndex]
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
  }, [stepIndex, simState, mode, applyState, scenario, scenarioSteps, TOTAL])

  const startAuto = useCallback(() => {
    clearInterval(intervalRef.current); clearTimeout(timeoutRef.current)
    setDisplayedLines([]); setTypingText(''); setStepIndex(0)
    setCurrentPhase('planning'); setActiveAgent('orchestrator')
    setPhaseProgress({ planning: 0, execution: 0, validation: 0 })
    setSimState('running')
  }, [])

  /* ── MANUAL mode ── */
  const initManual = useCallback(() => {
    clearInterval(intervalRef.current); clearTimeout(timeoutRef.current)
    setDisplayedLines([]); setTypingText(''); setStepIndex(0)
    setCurrentPhase('planning'); setActiveAgent('orchestrator')
    setPhaseProgress({ planning: 0, execution: 0, validation: 0 })
    setSimState('running')
  }, [])

  // ── FIX: do NOT nest setState calls inside other setState updaters (StrictMode double-invoke) ──
  const nextStep = useCallback((currentIdx, currentSimState) => {
    if (currentIdx >= TOTAL || currentSimState === 'complete') return
    const step = scenarioSteps[currentIdx]
    const newN = currentIdx + 1
    setDisplayedLines(prev => [...prev, step])  // separate, not nested
    setStepIndex(newN)
    applyState(newN)
    if (newN >= TOTAL) setSimState('complete')
  }, [applyState, scenarioSteps, TOTAL])

  const prevStep = useCallback((currentIdx, currentSimState) => {
    if (currentIdx <= 0) return
    const newN = currentIdx - 1
    setDisplayedLines(scenarioSteps.slice(0, newN))
    setStepIndex(newN)
    applyState(newN)
    if (currentSimState === 'complete') setSimState('running')
  }, [applyState, scenarioSteps])

  /* Keyboard navigation */
  useEffect(() => {
    if (mode !== 'manual' || simState === 'idle') return
    const handler = (e) => {
      if (e.key === 'ArrowRight') nextStep(stepIndex, simState)
      if (e.key === 'ArrowLeft') prevStep(stepIndex, simState)
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [mode, simState, stepIndex, nextStep, prevStep])

  const handleModeChange = (m) => { if (m !== mode) { setMode(m); resetAll() } }

  const isStarted = simState !== 'idle'
  const isComplete = simState === 'complete'
  const isRunning = simState === 'running' && mode === 'auto'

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

        {/* Scenario Selection Cards */}
        <div className="flex flex-col gap-2 shrink-0">
          <h2 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1 px-1">Select Your Mission</h2>
          <div className="grid grid-cols-2 gap-2.5">
            {Object.values(SCENARIOS).map(s => {
              const isSelected = selectedScenarioId === s.id
              return (
                <button
                  key={s.id}
                  onClick={() => { setSelectedScenarioId(s.id); resetAll() }}
                  className={`flex flex-col p-3 rounded-xl border transition-all text-left relative overflow-hidden group ${isSelected
                    ? 'bg-blue-600/10 border-blue-500 shadow-[0_0_15px_rgba(59,130,246,0.2)]'
                    : 'bg-slate-900 border-slate-700/80 hover:border-slate-500 hover:bg-slate-800'
                    }`}
                >
                  <div className={`text-[10px] font-bold uppercase tracking-wider mb-1 ${isSelected ? 'text-blue-400' : 'text-slate-500'}`}>
                    {s.type}
                  </div>
                  <div className={`text-xs font-black leading-tight mb-1 ${isSelected ? 'text-white' : 'text-slate-300'}`}>
                    {s.project}
                  </div>
                  <div className="text-[10px] text-slate-500 leading-snug line-clamp-2 italic">
                    {s.description}
                  </div>
                  {isSelected && (
                    <motion.div layoutId="active-bg" className="absolute inset-0 border-2 border-blue-500 rounded-xl pointer-events-none" />
                  )}
                </button>
              )
            })}
          </div>
        </div>

        {/* Action Panel */}
        <div className="bg-slate-900 rounded-xl border border-slate-700/80 p-4 shrink-0 flex flex-col gap-3">
          {/* Mode toggle */}
          <div className="flex gap-1.5" role="group" aria-label="Simulation mode">
            {[{ id: 'auto', label: '▶  Auto Play' }, { id: 'manual', label: '⊞  Manual Steps' }].map(m => (
              <button key={m.id} onClick={() => handleModeChange(m.id)} aria-pressed={mode === m.id}
                className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all focus:outline-none focus:ring-2 focus:ring-blue-400 ${mode === m.id ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-700'
                  }`}>
                {m.label}
              </button>
            ))}
          </div>

          <button
            onClick={mode === 'auto' ? startAuto : (isStarted ? resetAll : initManual)}
            disabled={isRunning || !selectedScenarioId}
            className="w-full py-3 rounded-xl font-bold text-sm text-white bg-blue-600 hover:bg-blue-500 disabled:opacity-40 disabled:cursor-not-allowed transition-all btn-pulse focus:outline-none focus:ring-2 focus:ring-blue-400">
            {isRunning
              ? <span className="flex items-center justify-center gap-2">
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />RUNNING…
              </span>
              : isStarted ? '↺  RESET SCENARIO'
                : mode === 'auto' ? '▶  RUN SCENARIO' : '⊞  INITIALIZE SCENARIO'
            }
          </button>

          {/* Auto speed */}
          {mode === 'auto' && (
            <div className="flex items-center gap-2" role="group" aria-label="Speed">
              <span className="text-xs text-slate-500 shrink-0">Speed:</span>
              {SPEED_PRESETS.map((s, i) => (
                <button key={s.label} onClick={() => setSpeedIdx(i)} aria-pressed={speedIdx === i}
                  className={`flex-1 py-1 rounded-lg text-xs font-semibold transition-all ${speedIdx === i ? 'bg-blue-900/60 text-blue-300 border border-blue-700/60'
                    : 'text-slate-500 hover:text-slate-300 border border-transparent'
                    }`}>
                  {s.label}
                </button>
              ))}
            </div>
          )}

          {/* Manual navigation */}
          {mode === 'manual' && isStarted && (
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <button onClick={() => prevStep(stepIndex, simState)} disabled={stepIndex <= 0}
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
                  animate={{ width: `${(stepIndex / TOTAL) * 100}%` }} transition={{ duration: .3 }} />
              </div>
            </div>
          )}

          {scenario && (
            <p className="text-[10px] text-slate-600 text-center leading-tight">
              Selected: <span className="text-slate-400 italic">{scenario.title}</span>
            </p>
          )}
        </div>

        {/* Phase bar */}
        <PhaseProgressBar currentPhase={currentPhase} phaseProgress={phaseProgress} />

        {/* Terminal log */}
        <div className="flex-1 bg-slate-950 rounded-xl border border-slate-700/80 flex flex-col overflow-hidden min-h-0">
          <div className="flex items-center gap-2 px-3 py-2 bg-slate-900/80 border-b border-slate-700/60 shrink-0">
            <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            <span className="text-xs font-mono text-slate-500 uppercase tracking-wide">Live Agent Log</span>
            {isRunning && <span className="ml-auto text-xs text-blue-400 font-mono animate-pulse">● STREAMING</span>}
            {isComplete && <span className="ml-auto text-xs text-green-400 font-mono">✓ COMPLETE</span>}
            {mode === 'manual' && isStarted && !isComplete &&
              <span className="ml-auto text-xs text-amber-400 font-mono">STEP {stepIndex}/{TOTAL}</span>}
          </div>
          <div ref={logRef}
            className="flex-1 overflow-y-auto p-3 font-mono text-xs space-y-0.5 leading-relaxed"
            role="log" aria-live="polite" aria-label="Agent activity log">
            {simState === 'idle' &&
              <span className="text-slate-700 italic">
                {mode === 'auto' ? 'Press Start Simulation to begin…' : 'Press Initialize, then use NEXT / ← → to step through…'}
              </span>}
            {displayedLines.map((l, i) => (
              <div key={i} style={{ color: LOG_COLORS[l.agent] || '#4ade80' }}>
                <span className="text-slate-700 mr-1">&gt;</span>{l.text}
              </div>
            ))}
            {typingText && (
              <div style={{ color: LOG_COLORS[activeAgent] || '#4ade80' }}>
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
          currentPhase={currentPhase} simState={simState}
          scenarioSteps={scenarioSteps}
          scenarioId={selectedScenarioId}
        />
      </div>
    </div>
  )
}
