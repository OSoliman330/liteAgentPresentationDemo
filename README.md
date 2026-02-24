# AutoAgent — Automotive Lighting Multi-Agent System

Interactive demo showcasing a multi-agent AI system for automotive lighting engineering workflows. Built for presentation purposes to demonstrate how autonomous agents collaborate across the V-Model development lifecycle.

## Prerequisites

- [Node.js](https://nodejs.org/) v18 or higher
- npm (included with Node.js)

## Installation

```bash
# Clone the repository
git clone <repository-url>
cd LiteAgentPresentation

# Install dependencies
npm install
```

## Running

```bash
# Start the development server
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

## Build for Production

```bash
# Create optimized production build
npm run build

# Preview the production build locally
npm run preview
```

## Project Structure

```
src/
  App.jsx                  — Router (4 routes)
  main.jsx                 — React entry point
  index.css                — Tailwind directives + custom utilities
  components/
    Navigation.jsx         — Fixed top navigation bar
  pages/
    LiveDemoPage.jsx       — Live scenario simulation with Neural Control Mesh
    ArchitecturePage.jsx   — Agent flip-card org chart
    KnowledgeHubPage.jsx   — GraphRAG visualization + Code Memory Explorer
    CustomizationPage.jsx  — Division-specific skills & tools comparison
```

## Pages

| Route | Page | Description |
|-------|------|-------------|
| `/demo` | Live Demo | Run two engineering scenarios with animated agent log, phase progress, and per-agent visualizations |
| `/architecture` | Architecture | Interactive flip cards showing each agent's skills, tools, and dependencies |
| `/knowledge` | Knowledge Hub | Force-directed GraphRAG graph + AUTOSAR Code Memory Explorer |
| `/customization` | Customization | Generic vs. division-specific skills/tools with inheritance visualization |

## Scenarios

1. **ECR — Thermal Management Threshold Update**: Targeted change request updating the junction temperature threshold across the V-Model (15 steps)
2. **New Project — Matrix LED Headlamp**: Greenfield project creation from customer STS through full V-Model execution (22 steps)

## Tech Stack

- **React 19** + **Vite 7**
- **Tailwind CSS 3**
- **Framer Motion** — animations and transitions
- **React Router DOM 7** — client-side routing
- **Lucide React** — icon library
