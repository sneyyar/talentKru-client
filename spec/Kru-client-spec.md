# TalentKru.ai Client Specification (React Native + Stitch/AntiGravity UI)

This document refines the product-level **TalentKru.ai – Functional & Technical Requirements Specification** into an implementation-focused view for the **client applications**:

- Internal hiring app (React Native) for recruiters, hiring managers, HR, committee members, and interviewers.
- Candidate-facing portal (React Native Web / web) for questionnaires, availability input, and interview schedule.

It is intended as input to Stitch + AntiGravity workflows and to Kiro-style UI specs, describing screens, flows, and how they bind to backend APIs.

---

## 1. Client Architecture Overview

### 1.1 Platforms

- **Internal app**: React Native mobile + possibly web (via React Native Web or separate React app) targeting internal users.
- **Candidate portal**: Web-first UI (can be React or React Native Web) accessible via invite links; mobile-friendly.

### 1.2 Data & API Integration

- All data comes from the FastAPI backend described in `server-spec.md` via JSON APIs (OpenAPI contract).
- Auth flows:
  - Internal app: corporate SSO/OAuth2 login (browser or native) to acquire tokens.
  - Candidate portal: token URL + email challenge; UI calls portal endpoints once session is established.
- Shared concerns (error handling, loading states, retries) implemented in a common API client layer.

---

## 2. Internal App – Personas & Navigation

### 2.1 Personas

- **Recruiter** – manages requisitions, sources candidates, triggers matching, coordinates early-stage interviews.
- **Hiring Manager** – reviews candidates, triggers manager/loop interviews, provides feedback, decides next steps.
- **Committee Member** – review committee feedback, add confidential notes, participate in decisions.
- **HR Manager** – monitors department hiring, manages journey statuses post-decision, views reporting.
- **Interviewer** – manages availability, signs up for interviews, responds to invites, submits feedback.
- **Administrator** – manages users/roles, domains/skills, questionnaires, reporting configuration.

### 2.2 Navigation Structure

Top-level navigation for the internal app:

- **Home / Dashboard** – role-sensitive overview.
- **Requisitions** – list + detail views.
- **Candidates** – candidate search and detail.
- **Interviews** – interviewer-centric schedule.
- **Reports** – analytics and leaderboards.
- **Admin** – user/role management, domains/skills, questionnaires.

Navigation is role-aware; users see only sections relevant to their roles.

---

## 3. Internal App – Screen Specifications

This section outlines key screens and their responsibilities. Stitch/AntiGravity will use these descriptions to generate UI layouts; code wiring will use the backend API contract.

### 3.1 Recruiter Dashboard

**Purpose**

Provide recruiters with a summary of active requisitions, candidate pipeline health, and pending tasks.

**Key UI elements**

- List of open requisitions the recruiter supports, with counts of candidates by stage (Sourced, RecruiterScreen, ManagerScreen, LoopInterview, etc.).
- Alerts for:
  - New resumes requiring review after ingestion.
  - Candidates awaiting recruiter screen scheduling.
- Quick actions:
  - "Create requisition".
  - "Upload resume" and attach to a requisition.

**API dependencies**

- `GET /requisitions?status=Open`.
- `GET /reports/requisition-summary`.
- `GET /candidates?status=...` for quick drill-down.

### 3.2 Requisition List & Detail (Recruiter & Hiring Manager)

**Requisition List Screen**

- Filterable table/list of requisitions (Open, OnHold, Closed, etc.).
- Columns: Title, Department, Location, Hiring Manager, Status, Open roles, key stats.
- Filters: department, hiring manager, status, domain.

**Requisition Detail Screen**

- Header: requisition metadata (title, dept, location, description, skills required).
- Tabs:
  - **Pipeline** – candidates in this requisition, grouped by stage.
  - **Matches** – AI-ranked candidate matches with MatchScore and explanation.
  - **Interviews** – upcoming/past interviews for this requisition.
  - **Questionnaires** – linked questionnaires and completion status for candidates.

**Key interactions**

- Attach/unattach candidates.
- Trigger match recomputation.
- Create InterviewJourney for a candidate.

**API dependencies**

- `GET /requisitions` / `GET /requisitions/{id}`.
- `GET /requisitions/{id}/matches`.
- `POST /requisitions/{id}/matches/recompute`.
- `POST /requisitions/{id}/candidates/{candidateId}`.
- `GET /journeys?requisitionId=...`.

### 3.3 Candidate Search & Detail

**Candidate Search Screen**

- Search bar (name/email).
- Filters: GlobalStatus, location, domain, key skills.
- Results list with candidate name, email, location, and current active requisitions.

**Candidate Detail Screen**

- Sections:
  - Profile summary (contact, location, status).
  - Resume(s) and parsed job history.
  - Skills and proficiency.
  - Active InterviewJourneys and stages.
  - Questionnaires and status.

**API dependencies**

- `GET /candidates`.
- `GET /candidates/{id}`.
- `GET /candidates/{id}/resumes`.
- `GET /journeys?candidateId=...`.
- `GET /portal/questionnaires` (admin-view, if exposed).

### 3.4 Journey & Stage Management (Hiring Manager)

**Journey Detail Screen**

- Displays current stage and sub-status.
- Shows stage history timeline.
- Provides next-step actions (schedule ManagerScreen, move to LoopInterview, reject, on-hold).

**Schedule ManagerScreen / LoopInterview Dialog**

- Form to:
  - Select interview type.
  - Choose suggested times based on candidate availability and interviewer preferences.
  - Assign interviewer(s).

**API dependencies**

- `GET /journeys/{id}`.
- `GET /journeys/{id}/stage-history`.
- `POST /journeys/{id}/stage-transitions`.
- `POST /journeys/{id}/interviews`.
- `GET /portal/availability` (for candidate slot suggestions, via backend).

### 3.5 Interviewer Schedule & Availability

**Interviewer Schedule Screen**

- Calendar/list view of upcoming and past interviews for the logged-in interviewer.
- Each item shows candidate name, requisition, time, type, and status.
- Actions per item:
  - Accept/Decline invite (if Pending).
  - Mark as completed (if allowed) or leave feedback.

**Interviewer Availability Screen**

- UI to view and edit preferences:
  - Max interviews per day/week.
  - Preferred days/times.
  - Interview types (technical/behavioral/design/panel).

**API dependencies**

- `GET /interviews?interviewerId=me` (may be implemented as filtered `GET /journeys` + `InterviewSlot`).
- `POST /interviews/{id}/respond`.
- `PATCH /interviews/{id}` (attendance updates if allowed client-side).
- `GET /interviewer-preferences` / `POST /interviewer-preferences` (if exposed).

### 3.6 Interview Feedback & Behavioral Drafts

**Feedback Form Screen**

- Loaded when interviewer clicks an interview in their schedule.
- Fields:
  - Structured ratings (per competency).
  - Free-text notes.
  - Recommendation (Hire/No Hire/On Hold).
- Optional transcript section:
  - Multi-line text input to paste Zoom/Meet transcript.
  - Button “Generate behavioral feedback draft”.

**Behavioral Draft Flow**

- On button press, calls backend to generate draft.
- Draft populates structured ratings and narrative; interviewer can edit and then submit.

**API dependencies**

- `GET /interviews/{id}/feedback` (if pre-existing feedback).
- `POST /interviews/{id}/behavioral-feedback-draft`.
- `POST /interviews/{id}/feedback`.

### 3.7 Admin Screens (Internal App)

**User & Role Management**

- List users with filters (role, status, manager, department).
- Detail page to edit roles, status, and manager.

**Domain & Skill Management**

- CRUD screens for domains and skills.
- Indications for deprecated skills.

**Questionnaire Management**

- List and detail for questionnaires.
- Question editor with ordering and metadata.

**Reporting & Analytics**

- Funnel views with filters by domain, requisition, date range.
- Questionnaire completion dashboard.
- Interviewer stats and leaderboards:
  - Configurable period (30/60 days).
  - Filters by organization, department, role, interview type.

**API dependencies**

- `GET/POST/PATCH` combinations for `/users`, `/roles`, `/domains`, `/skills`, `/questionnaires` and related endpoints.
- Reporting endpoints: `/reports/*`.

---

## 4. Candidate Portal – Flows & Screens

### 4.1 Authentication & Landing

**Invite Email Flow**

- Candidate receives email with a "Go to TalentKru" button linking to `https://portal.talentkru.ai/{token}`.

**Portal Login Screen**

- When token URL is opened:
  - Show minimal UI: email input and "Continue" button.
  - On submit, call `POST /portal/{token}/verify-email`.
  - On success, set authenticated session (handled by backend + cookie or token in JS runtime).
  - On failure, show error with limited retry attempts.

**Post-Login Landing Screen**

- Displays candidate name and list of active applications with status (APPLIED, IN_PROGRESS, COMPLETE).
- Highlights pending actions (questionnaires to complete, upcoming interviews).

**API dependencies**

- `GET /portal/{token}`.
- `POST /portal/{token}/verify-email`.
- `GET /portal/questionnaires`.
- `GET /portal/schedule`.

### 4.2 Questionnaires

**Questionnaire List Screen**

- Shows all questionnaires associated with active requisitions.
- For each: title, description, status badge (Incomplete, Draft, Submitted).
- CTA: "Start" or "Continue" or "View".

**Questionnaire Detail Screen**

- Renders questions based on metadata (type: MultipleChoice, FreeText, Dropdown, etc.).
- Autosave behavior:
  - On field blur or periodic interval, call `save-draft` endpoint.
- Submission behavior:
  - "Review & Submit" step at end.
  - Once submitted, disable edits and show read-only view with confirmation.

**API dependencies**

- `GET /portal/questionnaires`.
- `GET /portal/questionnaires/{questionnaireId}`.
- `POST /portal/questionnaires/{questionnaireId}/save-draft`.
- `POST /portal/questionnaires/{questionnaireId}/submit`.

### 4.3 Availability Editor

**Availability Screen**

- Calendar or list-based UI for entering availability slots.
- For each slot:
  - Date, start time, end time, timezone.
  - Interview type (RecruiterScreen, ManagerScreen, LoopInterview).
- Ability to add, edit, and cancel future slots.

**UX behaviors**

- Show guidance text on how availability is used.
- Prevent overlapping slots and validate times client-side.

**API dependencies**

- `GET /portal/availability`.
- `POST /portal/availability` (create/update/cancel pattern defined by backend).

### 4.4 Interview Schedule View

**Schedule Screen**

- List (or calendar) of upcoming and past interviews for the candidate.
- For each interview:
  - Date/time, timezone.
  - Interview type.
  - Interviewer name(s).
  - Status (Scheduled, Completed, Cancelled).
- If meeting links are available (from calendar integration exposed via backend), show "Join" button.

**API dependencies**

- `GET /portal/schedule`.

---

## 5. Cross-Cutting Client Concerns

### 5.1 State Management & Data Fetching

- Use a centralized data fetching strategy (e.g., React Query/RTK Query) with the generated API client from OpenAPI.
- Cache key patterns should align with backend resource identifiers (e.g., `['requisition', id]`, `['candidate', id]`).

### 5.2 Error Handling & UX

- Network and server errors should be surfaced via consistent banners/toasts.
- Auth failures should redirect users to login (internal app) or re-verify-email flow (portal).
- Long-running operations (AI feedback generation, matching recomputation) should show progress indicators and poll status endpoints where applicable.

### 5.3 Accessibility & Internationalization

- Use semantic components and ARIA attributes where applicable.
- Text content should be externalized (support for multi-language UI in future).

### 5.4 Theming & Design System

- Define a design system (colors, typography, spacing, components) in Stitch, then mirror it in React components.
- Keep a shared token file so internal app and candidate portal feel consistent but can apply different branding per organization where required.

---

## 6. Open UX Questions (Client)

- Exact level of detail for interview feedback visible to different roles (e.g., what can a candidate see, if anything?).
- Whether candidates will be allowed to reschedule interviews from the portal directly, or only request changes.
- Degree of gamification in interviewer leaderboards (e.g., badges, levels) vs. simple metrics.
- Offline behavior (if any) for mobile internal app.
- How multi-language support is rolled out across internal and candidate-facing UIs.
