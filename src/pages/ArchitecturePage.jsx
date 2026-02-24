import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

/* ─── Agent data ─────────────────────────────────────────────────── */
const AGENTS = [
  {
    id: 'orchestrator',
    role: 'Orchestrator Agent',
    subtitle: 'Mission Commander',
    icon: '🧠',
    color: '#3b82f6',
    bg: 'rgba(59,130,246,0.08)',
    description:
      'Coordinates the full engineering workflow. Decomposes features into tasks, assigns agents, monitors V-Model progress, and enforces ASPICE compliance throughout.',
    skills: {
      generic: ['Multi-Agent Coordination', 'Task Decomposition', 'Workflow Orchestration', 'Progress Monitoring'],
      specific: ['ASPICE PA.1 Compliance Checking', 'V-Model Phase Management', 'Automotive Feature Planning', 'ECR / ECO Processing'],
    },
    tools: [
      { name:'Codebeamer', icon:'📋' }, { name:'DOORS',       icon:'📂' },
      { name:'Jira',       icon:'📌' }, { name:'Confluence',  icon:'📖' },
      { name:'Git',        icon:'🔀' },
    ],
    deps: 'Delegates to all specialist agents. Evaluated by ASPICE Quality Officer.',
  },
]

const SPECIALISTS = [
  {
    id: 'requirement',
    role: 'Requirement Agent',
    subtitle: 'Specification Analyst',
    icon: '📋',
    color: '#a78bfa',
    bg: 'rgba(167,139,250,0.08)',
    description:
      'Analyzes ECRs, identifies requirement gaps in Codebeamer, creates formal requirements in DOORS, and maintains full traceability to system-level specs.',
    skills: {
      generic: ['Requirements Engineering', 'Gap Analysis', 'Traceability Management', 'Document Generation'],
      specific: ['EU Lighting Regulation (ECE-R112)', 'AUTOSAR Req Structuring 💡', 'CAN/LIN Signal Specification 💡', 'Headlamp Safety Requirements 💡'],
    },
    tools: [
      { name:'Codebeamer', icon:'📋' }, { name:'DOORS',    icon:'📂' },
      { name:'GraphRAG',   icon:'🔗' }, { name:'Confluence',icon:'📖' },
    ],
    deps: 'Reports to Orchestrator. Outputs feed the Architecture Agent.',
  },
  {
    id: 'architecture',
    role: 'Architecture Agent',
    subtitle: 'System Designer',
    icon: '🏗',
    color: '#f59e0b',
    bg: 'rgba(245,158,11,0.08)',
    description:
      'Performs HCU/LCU impact analysis, queries GraphRAG for proven design patterns, updates Catiamagic diagrams, and generates implementation tasks for the Code Agent.',
    skills: {
      generic: ['System Architecture', 'UML/SysML Modeling', 'Impact Analysis', 'Design Pattern Application'],
      specific: ['AUTOSAR SWC Design 💡', 'HCU/LCU Architecture 💡', 'LIN/CAN Bus Topology 💡', 'Headlamp Optical System Modeling 💡'],
    },
    tools: [
      { name:'Catiamagic', icon:'📐' }, { name:'GraphRAG',   icon:'🔗' },
      { name:'Codebeamer', icon:'📋' }, { name:'Confluence',  icon:'📖' },
    ],
    deps: 'Reports to Orchestrator. Feeds Code Agent & Test Agent.',
  },
  {
    id: 'code',
    role: 'Code Agent',
    subtitle: 'Lighting Implementer',
    icon: '💻',
    color: '#38bdf8',
    bg: 'rgba(56,189,248,0.08)',
    description:
      'Translates design specs into MISRA-C compliant embedded C code for the HCU/LCU. Runs static analysis, validates unit test coverage, and submits pull requests.',
    skills: {
      generic: ['C/C++ Programming', 'Embedded Systems', 'Git Version Control', 'Code Review'],
      specific: ['MISRA-C:2012 for Lighting 💡', 'AUTOSAR SWC Implementation 💡', 'Headlamp Driver Configuration 💡', 'CAN/LIN Communication 💡'],
    },
    tools: [
      { name:'Git',        icon:'🔀' }, { name:'Conan',      icon:'📦' },
      { name:'Artifactory',icon:'🗄' }, { name:'Klockwork',  icon:'🔍' },
      { name:'Polyspace',  icon:'🛡' }, { name:'VectorCast', icon:'🧪' },
    ],
    deps: 'Receives tasks from Architecture Agent. Evaluated by ASPICE Quality & Safety Officers.',
  },
  {
    id: 'test',
    role: 'Test Agent',
    subtitle: 'Quality Guardian',
    icon: '🧪',
    color: '#4ade80',
    bg: 'rgba(74,222,128,0.08)',
    description:
      'Generates Robot Framework test suites from requirements, runs VectorCast unit and HIL tests, reports coverage metrics, and validates acceptance criteria.',
    skills: {
      generic: ['Test Case Design', 'Test Automation', 'Coverage Analysis', 'Defect Reporting'],
      specific: ['Robot Framework for Automotive 💡', 'HIL Test Configuration 💡', 'Lighting Function Validation 💡', 'CAN Bus Signal Monitoring 💡'],
    },
    tools: [
      { name:'Robot Framework', icon:'🤖' }, { name:'VectorCast', icon:'🧪' },
      { name:'CANalyzer',       icon:'📡' }, { name:'Jenkins',    icon:'⚙' },
      { name:'Codebeamer',      icon:'📋' },
    ],
    deps: 'Reports to Orchestrator. Receives specs from Requirement & Architecture Agents.',
  },
]

const SHADOW = [
  {
    id: 'aspice',
    role: 'ASPICE Quality Officer',
    subtitle: 'Process Compliance',
    icon: '📊',
    color: '#64748b',
    description:
      'Evaluates engineering outputs against ASPICE PA.1–PA.5. Reviews work products, identifies non-conformances, and issues improvement recommendations.',
  },
  {
    id: 'safety',
    role: 'Safety Officer',
    subtitle: 'ISO 26262 Guardian',
    icon: '🛡',
    color: '#64748b',
    description:
      'Monitors safety-relevant changes for ISO 26262 ASIL compliance. Reviews safety goals and technical safety requirements for the lighting system.',
  },
]

/* ─── Flip Card ──────────────────────────────────────────────────── */
function AgentCard({ agent, isShadow }) {
  const [flipped, setFlipped] = useState(false)
  const c = agent.color || '#64748b'

  return (
    <div
      className="card-3d cursor-pointer select-none"
      style={{ width: isShadow ? 200 : 220, height: isShadow ? 120 : 320 }}
      onClick={() => setFlipped(v => !v)}
      onKeyDown={e => e.key === 'Enter' && setFlipped(v => !v)}
      tabIndex={0}
      role="button"
      aria-pressed={flipped}
      aria-label={`${agent.role} — click to ${flipped ? 'collapse' : 'expand'}`}
    >
      <div className={`card-flip-inner w-full h-full ${flipped ? 'flipped' : ''}`}
        style={{ position:'relative' }}>

        {/* ── FRONT ── */}
        <div className="card-face absolute inset-0 rounded-2xl border p-4 flex flex-col items-center justify-center text-center"
          style={{ borderColor: c + '60', background: agent.bg || 'rgba(30,41,59,0.9)',
            boxShadow: flipped ? 'none' : `0 0 20px ${c}20` }}>
          <div className="text-4xl mb-2">{agent.icon}</div>
          <div className="font-bold text-sm leading-tight" style={{ color: c }}>{agent.role}</div>
          <div className="text-xs text-slate-500 mt-0.5">{agent.subtitle}</div>
          {!isShadow && (
            <>
              <p className="text-xs text-slate-400 mt-3 leading-relaxed line-clamp-3">{agent.description}</p>
              <div className="mt-auto pt-3">
                <span className="text-xs px-3 py-1 rounded-full border" style={{ borderColor: c + '60', color: c + 'cc' }}>
                  Click to explore ↓
                </span>
              </div>
            </>
          )}
          {isShadow && (
            <p className="text-xs text-slate-600 mt-2 leading-relaxed">{agent.description.slice(0,60)}…</p>
          )}
        </div>

        {/* ── BACK ── */}
        <div className="card-face card-face-back absolute inset-0 rounded-2xl border p-3 overflow-y-auto"
          style={{ borderColor: c + '80', background:'#0f172a',
            boxShadow: `0 0 30px ${c}30` }}>
          <div className="flex items-center gap-1.5 mb-3">
            <span className="text-xl">{agent.icon}</span>
            <span className="font-bold text-xs leading-tight" style={{ color: c }}>{agent.role}</span>
          </div>

          {agent.skills && (
            <div className="mb-3">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Skills</p>
              <div className="space-y-1">
                {agent.skills.generic.map(s => (
                  <div key={s} className="text-xs text-slate-400 flex items-start gap-1">
                    <span className="text-slate-600 mt-0.5">•</span><span>{s}</span>
                  </div>
                ))}
                {agent.skills.specific.map(s => (
                  <div key={s} className="text-xs flex items-start gap-1" style={{ color: c + 'cc' }}>
                    <span style={{ color: c }} className="mt-0.5">•</span><span>{s}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {agent.tools && (
            <div className="mb-3">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Tools</p>
              <div className="flex flex-wrap gap-1.5">
                {agent.tools.map(t => (
                  <span key={t.name} title={t.name}
                    className="flex items-center gap-1 px-2 py-0.5 rounded-md border text-xs"
                    style={{ borderColor:'#334155', color:'#94a3b8', background:'#1e293b' }}>
                    {t.icon} {t.name}
                  </span>
                ))}
              </div>
            </div>
          )}

          {agent.deps && (
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Dependencies</p>
              <p className="text-xs text-slate-400 leading-relaxed">{agent.deps}</p>
            </div>
          )}

          <div className="mt-3 text-center">
            <span className="text-xs text-slate-600">Click to flip back ↑</span>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ─── Connection Lines (SVG overlay) ────────────────────────────── */
function ConnectionLines() {
  return (
    <svg className="absolute inset-0 w-full h-full pointer-events-none" aria-hidden="true">
      {/* Orchestrator → each specialist (approximate lines for a 4-card row) */}
      {[18, 38, 60, 80].map((pct, i) => (
        <line key={i}
          x1="50%" y1="21%"
          x2={`${pct}%`} y2="40%"
          stroke="#1e3a5f" strokeWidth="1" strokeDasharray="5 4"
          opacity=".5"/>
      ))}
      {/* Specialists → shadow agents */}
      <line x1="30%" y1="72%" x2="20%" y2="88%" stroke="#1e293b" strokeWidth="1" strokeDasharray="4 4" opacity=".4"/>
      <line x1="70%" y1="72%" x2="80%" y2="88%" stroke="#1e293b" strokeWidth="1" strokeDasharray="4 4" opacity=".4"/>

      {/* Animated data packets from orchestrator */}
      {[18, 38, 60, 80].map((pct, i) => (
        <circle key={`pk-${i}`} r="3" fill="#3b82f6" opacity=".7">
          <animateMotion dur={`${1.5 + i * 0.3}s`} repeatCount="indefinite"
            path={`M 0,0 L 0,0`}/>
          <animate attributeName="opacity" values="0;0.8;0" dur={`${1.5 + i * 0.3}s`} repeatCount="indefinite" begin={`${i * 0.4}s`}/>
        </circle>
      ))}
    </svg>
  )
}

/* ─── Page ───────────────────────────────────────────────────────── */
export default function ArchitecturePage() {
  return (
    <div className="min-h-screen p-6 pb-16" role="main">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-2xl font-black text-white mb-1 text-glow-blue">
          System Architecture: The Auto-Agent Hive
        </h1>
        <p className="text-slate-400 text-sm">Click any agent card to explore skills, tools, and dependencies</p>
      </div>

      {/* Hierarchy */}
      <div className="relative max-w-6xl mx-auto">

        {/* Orchestrator row */}
        <div className="flex justify-center mb-8">
          {AGENTS.map(a => <AgentCard key={a.id} agent={a} />)}
        </div>

        {/* Divider with label */}
        <div className="flex items-center gap-4 mb-8 max-w-3xl mx-auto">
          <div className="flex-1 h-px bg-gradient-to-r from-transparent via-slate-700 to-transparent"/>
          <span className="text-xs text-slate-600 uppercase tracking-wider px-3">Specialist Agents</span>
          <div className="flex-1 h-px bg-gradient-to-r from-transparent via-slate-700 to-transparent"/>
        </div>

        {/* Specialists row */}
        <div className="flex flex-wrap justify-center gap-4 mb-8">
          {SPECIALISTS.map(a => <AgentCard key={a.id} agent={a} />)}
        </div>

        {/* Divider */}
        <div className="flex items-center gap-4 mb-6 max-w-2xl mx-auto">
          <div className="flex-1 h-px bg-gradient-to-r from-transparent via-slate-800 to-transparent"/>
          <span className="text-xs text-slate-700 uppercase tracking-wider px-3">Observer Agents (Evaluative)</span>
          <div className="flex-1 h-px bg-gradient-to-r from-transparent via-slate-800 to-transparent"/>
        </div>

        {/* Shadow agents */}
        <div className="flex justify-center gap-8">
          {SHADOW.map(a => (
            <div key={a.id} className="opacity-60 hover:opacity-90 transition-opacity">
              <AgentCard agent={a} isShadow />
            </div>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="mt-12 max-w-xl mx-auto bg-slate-900/60 rounded-2xl border border-slate-700/40 p-5">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 text-center">Legend</h3>
        <div className="grid grid-cols-2 gap-3 text-xs text-slate-400">
          {[
            { icon:'💡', label:'Lighting Division specific skill (inherited + extended)' },
            { icon:'🔀', label:'Tool actively used by the agent' },
            { icon:'📊', label:'Observer: evaluates artifacts, does not execute' },
            { icon:'🧠', label:'Orchestrator: routes, does not code' },
          ].map(item => (
            <div key={item.label} className="flex items-start gap-2">
              <span className="shrink-0">{item.icon}</span>
              <span className="leading-snug">{item.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Agent communication summary */}
      <div className="mt-6 max-w-4xl mx-auto">
        <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider text-center mb-4">Agent Communication Flow</h3>
        <div className="flex items-center justify-center gap-2 flex-wrap text-xs">
          {[
            { label:'Orchestrator', color:'#3b82f6' },
            { label:'→', color:'#334155' },
            { label:'Req-Agent', color:'#a78bfa' },
            { label:'→', color:'#334155' },
            { label:'Arch-Agent', color:'#f59e0b' },
            { label:'→', color:'#334155' },
            { label:'Code-Agent', color:'#38bdf8' },
            { label:'+', color:'#334155' },
            { label:'Test-Agent', color:'#4ade80' },
            { label:'→', color:'#334155' },
            { label:'ASPICE / Safety Review', color:'#64748b' },
          ].map((item, i) => (
            <span key={i} className="font-semibold" style={{ color: item.color }}>{item.label}</span>
          ))}
        </div>
      </div>
    </div>
  )
}
