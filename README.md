# MyLife Agent

> Less to remember. More time to live.

## Overview

MyLife Agent is a personal AI assistant designed to organize, connect, and simplify the user's personal and professional life.

Its main goal is to reduce mental workload by transforming everyday conversations, experiences, decisions, and commitments into organized, actionable information.

Rather than simply answering questions, MyLife Agent aims to understand the user's context, remember relevant information, track commitments, and proactively identify opportunities and pending activities.

Through persistent memory, the agent becomes increasingly useful as it accumulates knowledge about the user's life.

## Personal Life

MyLife Agent aims to help manage:

- Personal tasks and commitments.
- Finances and investments.
- Health and physical activities.
- Personal goals and achievements.
- Travel and events.
- Personal decisions and experiences.
- Daily routines and responsibilities.

## Professional Life

MyLife Agent aims to help manage:

- Professional tasks and commitments.
- Projects and initiatives.
- Career development.
- Technical learning and knowledge.
- Conferences and presentations.
- Content creation.
- Professional achievements and feedback.

## Core Features

### Capture Anything

Capture information through natural language without requiring the user to manually categorize or organize it.

The agent identifies relevant information and transforms it into tasks, memories, events, or project updates.

### Persistent Memory

Remember relevant information across different conversations, including:

- **Semantic Memory:** Facts, preferences, and personal knowledge.
- **Episodic Memory:** Past experiences, events, and achievements.
- **Procedural Memory:** Established routines, rules, and ways of performing tasks.
- **Short-Term Memory:** Context within an ongoing conversation.

### Daily Briefing

Provide a consolidated overview of:

- Daily priorities.
- Pending tasks.
- Upcoming deadlines.
- Active projects.
- Relevant insights.
- Commitments requiring attention.

### Project Tracking

Track personal and professional projects, including their progress, decisions, milestones, dependencies, and next steps.

### Goal Tracking

Connect daily activities, experiences, and achievements to long-term personal and professional goals.

### Personal Timeline

Maintain a historical record of important events, decisions, experiences, and accomplishments.

### Proactive Insights

Identify patterns, forgotten commitments, potential opportunities, and meaningful connections between stored information.

### Knowledge Assistant

Answer personal, professional, and technical questions using accumulated knowledge, available tools, and reliable external information sources.

### Memory Management

Allow the user to inspect, update, and remove stored memories, providing transparency and control over what the agent knows.

### Human-in-the-Loop

Allow the user to review and approve sensitive or consequential actions before they are executed.

## Technology Stack

**Agent (`mylife-agent/`)**

- Python
- LangGraph
- LangChain
- OpenAI
- MongoDB Atlas Agent Engine (runtime, deployment, checkpoints, memory)
- MongoDB (tasks)
- MongoDB Vector Search (planned)

**Web UI (`mylife-ui/`)**

- Next.js (App Router) + React + TypeScript
- MongoDB Node.js driver (tasks)
- react-markdown (agent responses)

## Repository Structure

This is a monorepo with two independent projects:

```
mylife-agent/      Python agent (LangGraph) deployed on MongoDB Atlas Agent Engine
  src/mylife_agent/
    main.py          graph definition and entrypoint
    nodes/           graph nodes (LLM router)
    tools/           tools exposed to the LLM (task_tools, memory_tools)
    service/         business logic and MongoDB access (task_service, memory_service)
    domain/          domain models (Task)
  agent.yaml, .agentengine/   Agent Engine config and local dev stack (`agentengine dev up`)

mylife-ui/         Next.js web interface (separate project, own package.json)
  app/               pages (/, /tasks, /chat) and API routes (/api/chat, /api/tasks, /api/sessions)
  lib/               server-only helpers (agentengine.ts, tasks.ts)
  components/        shared UI (ThemeToggle)
```

The UI never runs the agent. It calls the Agent Engine over HTTP (chat streaming and conversation history)
and reads/writes the `tasks` collection in MongoDB directly. See [mylife-ui/README.md](mylife-ui/README.md)
for setup, environment variables and the local vs. production target.

## Current Status

MyLife Agent is currently in its early development stage.

The initial implementation includes:

- LLM integration.
- Graph-based workflows.
- State management.
- Conditional edges.
- Tool Calling.
- Tool execution.
- Graph cycles.
- Tasks stored in MongoDB (create, list, get, complete) exposed as agent tools.
- Persistent memory tools backed by the Agent Engine.
- Web interface (Next.js):
  - Home with cards (open task count, link to chat).
  - Tasks screen with a button to finish a task.
  - Streaming chat with the agent and a conversation history sidebar.
  - Light and dark themes.
  - Switchable target: local (`agentengine dev up`) or production.

External knowledge sources, proactive insights, daily briefing, memory management screens, human-in-the-loop approvals, and the personal timeline are planned for future development.

## Vision

MyLife Agent aims to become a centralized personal intelligence system that connects information across different aspects of the user's life.

Instead of requiring the user to remember, search, organize, and continuously update information manually, the agent should progressively assume these responsibilities while keeping the user in control.

The goal is not to build another chatbot, but an intelligent assistant that understands context, remembers what matters, and makes everyday life easier.

**Capture everything. Remember what matters. Act when needed.**