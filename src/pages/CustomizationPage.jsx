import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

/* ─── Division data ──────────────────────────────────────────────── */
const GENERIC = {
  skills: [
    { id:'bc',  name:'Base_Coding_Logic',        desc:'Core C/C++ programming fundamentals for embedded systems.' },
    { id:'btf', name:'Base_Testing_Framework',   desc:'Generic test case design, automation, and coverage analysis.' },
    { id:'rqe', name:'Req_Engineering_Base',     desc:'Requirements elicitation, structuring, and traceability.' },
    { id:'arc', name:'Base_Architecture',        desc:'System decomposition, UML modeling, impact analysis.' },
    { id:'git', name:'Version_Control_Git',      desc:'Git branching, PR workflows, merge strategies.' },
  ],
  tools: [
    { name:'Codebeamer',   icon:'📋', desc:'ALM / Requirements Management' },
    { name:'DOORS',        icon:'📂', desc:'Formal Requirements Database' },
    { name:'Git / GitLab', icon:'🔀', desc:'Source Control & CI/CD' },
    { name:'Jira',         icon:'📌', desc:'Project & Issue Tracking' },
    { name:'Confluence',   icon:'📖', desc:'Documentation & Wikis' },
    { name:'Jenkins',      icon:'⚙', desc:'Build & Test Automation' },
  ],
}

const DIVISIONS = {
  lighting: {
    label: 'Lighting Division',
    color: '#f59e0b',
    icon: '💡',
    skills: [
      { id:'al',  name:'AdaptiveLighting_Algorithms',  parent:'bc',  desc:'Cornering light, ADB, DRL algorithms specific to lighting ECUs.' },
      { id:'ml',  name:'MISRA_C_Lighting',             parent:'bc',  desc:'MISRA-C:2012 rules applied specifically to HCU/LCU codebase.' },
      { id:'swc', name:'AUTOSAR_SWC_Lighting',         parent:'arc', desc:'Software component design for Beam Actuator, Driver Assist, Sensor SWCs.' },
      { id:'hl',  name:'Headlamp_Driver_Config',       parent:'bc',  desc:'Headlamp driver IC configuration, current control, thermal limits.' },
      { id:'tt',  name:'LightingTest_Robot',           parent:'btf', desc:'Robot Framework suites for lighting function validation (beam angle, timing).' },
      { id:'hil', name:'HIL_LightingBench',            parent:'btf', desc:'HIL test rig configuration for photometric and electrical testing.' },
      { id:'req', name:'ECE_R112_Requirements',        parent:'rqe', desc:'Formal requirements derived from European headlamp regulations.' },
    ],
    tools: [
      { name:'Catiamagic',      icon:'📐', desc:'SysML/UML modeling for HCU architecture' },
      { name:'Klockwork',       icon:'🔍', desc:'Static analysis for embedded C' },
      { name:'Polyspace',       icon:'🛡', desc:'Formal verification & MISRA checking' },
      { name:'VectorCast',      icon:'🧪', desc:'Unit testing & coverage for C code' },
      { name:'DALI Bus Monitor',icon:'📡', desc:'Lighting-specific bus protocol analyzer' },
      { name:'CANalyzer',       icon:'📶', desc:'CAN/LIN network analysis & simulation' },
      { name:'Conan',           icon:'📦', desc:'C++ package manager (embedded libs)' },
      { name:'Artifactory',     icon:'🗄', desc:'Binary artifact repository' },
    ],
  },
  adas: {
    label: 'ADAS Division',
    color: '#4ade80',
    icon: '🚗',
    skills: [
      { id:'cv',  name:'ComputerVision_Base',       parent:'bc',  desc:'Camera-based perception algorithms for ADAS features.' },
      { id:'sl',  name:'SensorFusion_Logic',        parent:'bc',  desc:'Fusion of radar, lidar, camera for reliable environment model.' },
      { id:'aec', name:'AUTOSAR_Adaptive_SWC',      parent:'arc', desc:'Adaptive AUTOSAR components for high-compute ADAS ECUs.' },
      { id:'can', name:'CAN_FD_Extended',           parent:'bc',  desc:'CAN FD protocol for high-bandwidth ADAS signals.' },
      { id:'hlt', name:'ADAS_HIL_Testing',          parent:'btf', desc:'Hardware-in-loop test for emergency braking, lane keep, ACC.' },
      { id:'req', name:'ISO_21448_SOTIF_Req',       parent:'rqe', desc:'SOTIF requirements for ADAS intended functionality safety.' },
      { id:'ml',  name:'ML_Model_Validation',       parent:'btf', desc:'Testing and validating machine learning models for perception.' },
    ],
    tools: [
      { name:'MATLAB/Simulink', icon:'📊', desc:'Model-based design for ADAS algorithms' },
      { name:'dSPACE',          icon:'🖥', desc:'HIL simulator for ADAS ECUs' },
      { name:'ROS2',            icon:'🤖', desc:'Robotics middleware for sensor integration' },
      { name:'CARLA',           icon:'🌍', desc:'Open-source ADAS simulation environment' },
      { name:'TensorRT',        icon:'⚡', desc:'GPU inference for embedded ML models' },
      { name:'Vector CANdb++',  icon:'📶', desc:'DBC database for CAN signal definition' },
      { name:'Polyspace',       icon:'🛡', desc:'Formal verification for safety-critical code' },
      { name:'Pytest',          icon:'🧪', desc:'Python test framework for ADAS SW stacks' },
    ],
  },
  powertrain: {
    label: 'Powertrain Division',
    color: '#f87171',
    icon: '⚡',
    skills: [
      { id:'ec',  name:'Engine_Control_Algo',       parent:'bc',  desc:'Fuel injection, ignition timing, torque management algorithms.' },
      { id:'ev',  name:'EV_BatteryMgmt',            parent:'bc',  desc:'Battery state estimation, cell balancing for EV powertrains.' },
      { id:'cal', name:'ECU_Calibration',           parent:'arc', desc:'Calibration data management with INCA and A2L files.' },
      { id:'em',  name:'AUTOSAR_COM_Powertrain',    parent:'arc', desc:'COM stack configuration for powertrain signal routing.' },
      { id:'dyn', name:'Powertrain_Dynamics_Test',  parent:'btf', desc:'Engine test bench and chassis dyno test automation.' },
      { id:'req', name:'OBD2_Emissions_Req',        parent:'rqe', desc:'On-board diagnostics and emissions regulation requirements.' },
      { id:'mis', name:'MISRA_C_Powertrain',        parent:'bc',  desc:'MISRA-C applied to engine/EV control software.' },
    ],
    tools: [
      { name:'INCA',       icon:'🔧', desc:'ECU calibration and measurement' },
      { name:'ASCET',      icon:'📐', desc:'Model-based ECU development' },
      { name:'ETAS RTA',   icon:'⚙', desc:'AUTOSAR BSW for powertrain' },
      { name:'AVL PUMA',   icon:'🏎', desc:'Engine test bench control' },
      { name:'CMC',        icon:'📊', desc:'Calibration data management' },
      { name:'Lauterbach', icon:'🔍', desc:'JTAG debugger for ECU SW' },
      { name:'Polyspace',  icon:'🛡', desc:'Formal verification' },
      { name:'CANalyzer',  icon:'📶', desc:'CAN network analysis' },
    ],
  },
}

/* ─── Inheritance Arrow ──────────────────────────────────────────── */
function InheritanceArrow({ color }) {
  return (
    <svg width="40" height="24" viewBox="0 0 40 24" aria-hidden="true">
      <defs>
        <marker id={`iarr-${color.replace('#','')}`} viewBox="0 0 8 8" refX="7" refY="4"
          markerWidth="5" markerHeight="5" orient="auto">
          <path d="M 0 0 L 8 4 L 0 8 z" fill={color}/>
        </marker>
      </defs>
      <line x1="0" y1="12" x2="35" y2="12" stroke={color} strokeWidth="1.5" strokeDasharray="4 3"
        markerEnd={`url(#iarr-${color.replace('#','')})`} opacity=".7"/>
    </svg>
  )
}

/* ─── Skill Row ──────────────────────────────────────────────────── */
function SkillRow({ skill, color, isSpecific, parent }) {
  const [hover, setHover] = useState(false)
  return (
    <motion.div layout initial={{ opacity:0, x: isSpecific ? 20 : -20 }}
      animate={{ opacity:1, x:0 }} exit={{ opacity:0 }}
      onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
      className="relative flex items-start gap-2 px-3 py-2 rounded-lg border transition-all duration-200"
      style={{
        borderColor: hover ? (isSpecific ? color + '80' : '#334155') : (isSpecific ? color + '30' : '#1e293b'),
        background: hover ? (isSpecific ? color + '10' : '#1e293b80') : 'transparent',
      }}>
      <span className="text-lg shrink-0 mt-0.5">{isSpecific ? '💡' : '⚙'}</span>
      <div className="min-w-0">
        <p className="text-xs font-mono font-bold" style={{ color: isSpecific ? color : '#94a3b8' }}>{skill.name}</p>
        {hover && <p className="text-xs text-slate-400 mt-0.5 leading-snug">{skill.desc}</p>}
        {isSpecific && parent && hover && (
          <p className="text-xs text-slate-600 mt-0.5">inherits: <span className="font-mono text-slate-500">{parent}</span></p>
        )}
      </div>
    </motion.div>
  )
}

/* ─── Tool Badge ─────────────────────────────────────────────────── */
function ToolBadge({ tool, color }) {
  const [hover, setHover] = useState(false)
  return (
    <div className="relative" onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
      <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border cursor-default transition-all"
        style={{
          borderColor: hover ? color + '80' : '#334155',
          background: hover ? color + '12' : '#1e293b',
        }}>
        <span className="text-base">{tool.icon}</span>
        <span className="text-xs font-medium text-slate-300">{tool.name}</span>
      </div>
      <AnimatePresence>
        {hover && (
          <motion.div initial={{ opacity:0, y:4 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0, y:4 }}
            className="absolute bottom-full left-0 mb-1.5 z-10 bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 w-52 shadow-xl pointer-events-none">
            <p className="text-xs font-bold text-white">{tool.name}</p>
            <p className="text-xs text-slate-400 mt-0.5">{tool.desc}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

/* ─── Page ───────────────────────────────────────────────────────── */
export default function CustomizationPage() {
  const [division, setDivision] = useState('lighting')
  const div = DIVISIONS[division]

  const skillMap = Object.fromEntries(GENERIC.skills.map(s => [s.id, s.name]))

  return (
    <div className="min-h-screen p-6 pb-16" role="main">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-2xl font-black text-white mb-1 text-glow-blue">
          Division Customization: The Lighting Skillset
        </h1>
        <p className="text-slate-400 text-sm">
          Each division inherits generic capabilities and extends them with domain expertise
        </p>
      </div>

      {/* Division selector */}
      <div className="flex justify-center mb-8">
        <div className="flex gap-2 p-1 bg-slate-900 rounded-xl border border-slate-700/60">
          {Object.entries(DIVISIONS).map(([key, d]) => (
            <button key={key} onClick={() => setDivision(key)}
              aria-pressed={division === key}
              className="flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold transition-all"
              style={division === key ? {
                background: d.color + '20', color: d.color,
                border:`1px solid ${d.color}60`,
                boxShadow:`0 0 12px ${d.color}25`,
              } : { color:'#64748b', border:'1px solid transparent' }}>
              <span>{d.icon}</span>{d.label}
            </button>
          ))}
        </div>
      </div>

      {/* Three-column layout */}
      <AnimatePresence mode="wait">
        <motion.div key={division} initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }}
          exit={{ opacity:0, y:-16 }} transition={{ duration:.35 }}
          className="max-w-6xl mx-auto grid grid-cols-[1fr_auto_1fr] gap-6 items-start">

          {/* ── LEFT: Generic ── */}
          <div className="bg-slate-900/60 rounded-2xl border border-slate-700/50 p-5">
            <div className="flex items-center gap-2 mb-4">
              <span className="text-lg">⚙</span>
              <h2 className="text-sm font-bold text-white">Generic Skills &amp; Tools</h2>
              <span className="ml-auto text-xs px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 border border-slate-700">Base Layer</span>
            </div>

            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Skills</h3>
            <div className="space-y-1.5 mb-5">
              {GENERIC.skills.map(s => <SkillRow key={s.id} skill={s} color="#64748b" isSpecific={false}/>)}
            </div>

            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Tools</h3>
            <div className="flex flex-wrap gap-2">
              {GENERIC.tools.map(t => <ToolBadge key={t.name} tool={t} color="#64748b"/>)}
            </div>
          </div>

          {/* ── CENTER: Arrows ── */}
          <div className="flex flex-col items-center justify-start pt-16 gap-6 min-w-[80px]">
            <div className="flex flex-col items-center gap-1">
              <InheritanceArrow color={div.color}/>
              <p className="text-xs text-slate-600 text-center leading-tight">inherits &amp;<br/>extends</p>
            </div>
            <div className="w-px flex-1 bg-gradient-to-b from-transparent via-slate-700 to-transparent min-h-24"/>
            <div className="flex flex-col items-center gap-1">
              <InheritanceArrow color={div.color}/>
              <p className="text-xs text-slate-600 text-center leading-tight">adds<br/>specific</p>
            </div>
          </div>

          {/* ── RIGHT: Division-specific ── */}
          <div className="rounded-2xl border p-5"
            style={{ borderColor: div.color + '50', background: div.color + '07' }}>
            <div className="flex items-center gap-2 mb-4">
              <span className="text-lg">{div.icon}</span>
              <h2 className="text-sm font-bold text-white">{div.label} — Specific</h2>
              <span className="ml-auto text-xs px-2 py-0.5 rounded-full border text-xs font-semibold"
                style={{ borderColor: div.color + '60', color: div.color, background: div.color + '15' }}>
                Extension Layer
              </span>
            </div>

            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
              Skills <span className="normal-case text-slate-700">(💡 = division-specific)</span>
            </h3>
            <div className="space-y-1.5 mb-5">
              {div.skills.map(s => (
                <SkillRow key={s.id} skill={s} color={div.color} isSpecific={true}
                  parent={s.parent ? skillMap[s.parent] : undefined}/>
              ))}
            </div>

            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Division Tools</h3>
            <div className="flex flex-wrap gap-2">
              {div.tools.map(t => <ToolBadge key={t.name} tool={t} color={div.color}/>)}
            </div>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Bottom explainer */}
      <div className="mt-10 max-w-2xl mx-auto bg-slate-900/50 rounded-2xl border border-slate-700/30 p-5">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 text-center">How Division Customization Works</h3>
        <div className="grid grid-cols-3 gap-4 text-center text-xs text-slate-400">
          <div>
            <div className="text-2xl mb-1">📦</div>
            <p className="font-semibold text-slate-300 mb-0.5">Generic Package</p>
            <p>Core skills and tools shared by all agents across divisions</p>
          </div>
          <div>
            <div className="text-2xl mb-1">🔀</div>
            <p className="font-semibold text-slate-300 mb-0.5">Inheritance</p>
            <p>Division skills extend generic ones — same interface, specialized behavior</p>
          </div>
          <div>
            <div className="text-2xl mb-1">{div.icon}</div>
            <p className="font-semibold text-slate-300 mb-0.5">{div.label} Extension</p>
            <p>Domain-specific skills and tools injected at agent instantiation</p>
          </div>
        </div>
      </div>
    </div>
  )
}
