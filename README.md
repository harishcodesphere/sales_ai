# 🚀 Nova AI — SAP Intelligence Dashboard

A production-ready AI-powered dashboard for SAP data analytics. Built with **PydanticAI + LangGraph** on the backend and **React + TypeScript** on the frontend.

![Architecture](https://img.shields.io/badge/LangGraph-Brain-blue) ![PydanticAI](https://img.shields.io/badge/PydanticAI-Muscles-purple) ![FastAPI](https://img.shields.io/badge/FastAPI-Backend-green) ![React](https://img.shields.io/badge/React_18-Frontend-cyan)

---

## ✨ Features

- **AI Query Studio** — Ask questions in natural language, get SQL + charts + insights
- **Schema Explorer** — Browse all SAP tables, columns, and sample data
- **SQL Editor** — Write and execute queries with syntax highlighting
- **Dashboard Builder** — Pin custom widgets from query results
- **Chat History** — Full conversation with inline charts
- **Copilot Panel** — AI assistant always available on the side

## 🧠 Architecture

```
┌─────────────────────────────────────────────┐
│  LangGraph  = BRAIN (workflow orchestration) │
│  PydanticAI = MUSCLES (LLM execution)        │
└─────────────────────────────────────────────┘

START → load_schema → classify_intent
                            │
              ┌─────────────┴────────────┐
        (needs_sql)              (chat)
              │                    │
        generate_sql         general_response
              │                    │
        execute_sql               END
              │
      ┌───────┴───────┐
   (success)       (error)
      │               │
  format_answer   repair_sql → retry
      │
     END
```

### 5 PydanticAI Agents
1. **Intent Agent** (Haiku) — Classifies user messages
2. **SQL Agent** (Sonnet) — Generates PostgreSQL queries
3. **Formatter Agent** (Haiku) — Creates human-friendly answers
4. **Repair Agent** (Sonnet) — Fixes broken queries
5. **Chat Agent** (Haiku) — General SAP knowledge

## 🏗️ Quick Start

### Prerequisites
- Python 3.11+
- Node.js 20+
- PostgreSQL database (connection details in `.env`)
- Anthropic API key

### Backend Setup

```bash
cd backend
python -m venv venv
venv\Scripts\activate          # Windows
# source venv/bin/activate     # macOS/Linux
pip install -r requirements.txt

# Copy and edit environment variables
cp .env.example .env
# Edit .env with your API keys

# Run
uvicorn main:app --reload --port 8000
```

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

### Docker (One Command)

```bash
docker-compose up --build
```

## 📁 Project Structure

```
├── backend/
│   ├── main.py                    # FastAPI app + endpoints
│   ├── database.py                # asyncpg pool + schema introspection
│   ├── models.py                  # Pydantic v2 response models
│   ├── agent/
│   │   ├── state.py               # AgentState TypedDict
│   │   ├── prompts.py             # System prompts
│   │   ├── pydantic_agents.py     # 5 PydanticAI agents
│   │   └── langgraph_workflow.py  # Graph + node functions
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── App.tsx                # Root + routing
│   │   ├── api/client.ts          # API calls
│   │   ├── types/index.ts         # TypeScript interfaces
│   │   ├── hooks/                 # useAgent, useSchema
│   │   ├── components/
│   │   │   ├── Layout/            # Sidebar, TopBar, CopilotPanel
│   │   │   ├── Pages/             # 6 full pages
│   │   │   └── Charts/            # DynamicChart, MetricCard
│   │   └── styles/globals.css     # Design system
│   └── package.json
├── docker-compose.yml
└── README.md
```

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/chat` | AI agent pipeline |
| POST | `/api/sql/execute` | Direct SQL execution |
| GET | `/api/schema` | Full schema listing |
| GET | `/api/schema/tables/{name}` | Table detail + sample |
| GET | `/api/dashboard/overview` | Dashboard stats |
| GET | `/api/suggestions` | Smart query suggestions |
| GET | `/health` | Health check |

## ⚙️ Environment Variables

| Variable | Description |
|----------|-------------|
| `DB_HOST` | PostgreSQL host |
| `DB_PORT` | PostgreSQL port |
| `DB_USER` | Database username |
| `DB_PASSWORD` | Database password |
| `DB_NAME` | Database name |
| `DB_SCHEMA` | Schema name (sap_sap) |
| `ANTHROPIC_API_KEY` | Anthropic API key for Claude |
| `GROQ_API_KEY` | Groq API key (alternative) |
| `LOGFIRE_TOKEN` | Logfire observability token |

## 🎨 Design System

- **Theme**: Deep space dark (#080d1a) with glassmorphism
- **Fonts**: DM Sans (body) + Syne (headings) + Fira Code (SQL)
- **Colors**: Indigo-Violet gradient (#6366f1 → #8b5cf6)
- **Animations**: Framer Motion on all transitions
- **Charts**: Recharts with dark tooltips

---

Built with ❤️ for SAP Intelligence
