# TalentKru.ai - Intelligent Hiring App Frontend

The frontend user interface client for TalentKru.ai, built with **React**, **TypeScript**, and **Vite**. It provides an interactive dashboard, pipeline trackers, requisition builders, and interview scheduling workflows.

## Quick Start

For complete checkout and local environment setup instructions, see **[setup.md](./setup.md)**.

### 3-Step Start

```bash
# 1. Install dependencies
npm install

# 2. Run the Vite development server
npm run dev
```

The application will be available at **[http://localhost:5173](http://localhost:5173)**.

---

## Features

- **Dynamic Login Integration**: Authenticates against the local FastAPI/MCP backend (`http://localhost:8000`), decodes JWT tokens, and pulls profile data.
- **Offline / Mock Sandbox Fallback**: Falls back automatically to mock data cached in `localStorage` if the backend is offline.
- **Simulator Console**: Includes a black bar at the top of the interface for testing different user roles (Admin, Recruiter, Hiring Manager, Interviewer) and autofilling database-seeded credentials.
