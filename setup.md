# TalentKru.ai Client Setup Guide

This guide provides instructions to set up, build, and run the TalentKru.ai React client application locally.

---

## Prerequisites

Ensure you have the following installed on your development machine:

- **Node.js**: Version 18.x or higher (LTS recommended)
- **npm** (comes with Node.js) or **yarn**
- **TalentKru-Server Backend**: Running locally on `http://localhost:8000` (see the backend project's `setup.md` for database & API configurations)

---

## 5-Minute Setup

Follow these steps to check out and run the client:

### 1. Install Dependencies
Navigate to the client root directory and install all node packages:
```bash
npm install
```

### 2. Configure Environment (Optional)
By default, the client is configured via `.env` (`VITE_API_BASE_URL`) to communicate with the local backend at `http://localhost:8000/api/v1`. If your backend runs on a different host or port, copy `.env.example` to `.env` (or `.env.local`) and update `VITE_API_BASE_URL`.

### 3. Start Development Server
Launch the Vite development server with Hot Module Replacement (HMR) enabled:
```bash
npm run dev
```

Once started, the application will be available at **[http://localhost:5173](http://localhost:5173)**.

---

## Development & Testing Guide

### Live Backend Login Integration
The login screen is integrated with the actual TalentKru Local MCP REST API.
1. **Autofill Selection**: On the login screen, open the **Demo Accounts Selector** dropdown in the top-right corner of the Simulator Console (black bar).
2. **Select Account**: Choose one of the database-seeded accounts:
   - **Jennifer Chen** (admin@wexinc-demo.local • Admin)
   - **David Kumar** (david.kumar@wexinc-demo.local • Hiring Manager)
   - **Marcus Johnson** (marcus.johnson@wexinc-demo.local • Recruiter)
3. **Password**: Autofill will automatically insert the seed database password: `TestPassword123!`.
4. **Submit**: Click **Sign in to Workspace** to authenticate, retrieve JWT tokens, and fetch the live profile data.

### Offline & Mock Fallback Mode
If the backend server is unreachable or offline, the client automatically switches to a self-contained local simulation using browser `localStorage`.
- To test the mock sandbox, log in using any standard account (e.g. `sarah.j@talentkru.ai`) with the password `password123`.

---

## Common Development Commands

```bash
# Run local dev server
npm run dev

# Run TypeScript type compiler checks
npx tsc --noEmit

# Compile and build production assets
npm run build

# Preview production build locally
npm run preview
```
