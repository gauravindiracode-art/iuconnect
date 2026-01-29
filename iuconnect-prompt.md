# IUConnect: High-End EdTech Management & Auth Portal Specification

Build a high-end EdTech professional portal called **"IUConnect"** using React, Tailwind CSS, and a Google Sheets-backed authentication system. The application must feature a sophisticated corporate aesthetic with a palette of **#155685 (EduBlue)**, **#34A0A4 (EduTeal)**, and **#FFC605 (EduYellow)**, utilizing extra-large border radiuses (**rounded-[3rem]**) and bold typography for a modern academic feel.

### Core Functional Requirements:

#### 1. Authentication & Governance
*   **Backend**: Use a Google Apps Script Web App as the backend (connected to Google Sheets) for user management.
*   **RBAC**: Implement Role-Based Access Control with five distinct roles: **BA** (Business Analyst), **QA** (Quality Assurance), **CT** (Campus Tech), **Admin**, and **Viewer**.
*   **Security**: Include email verification logic and password obfuscation (Base64-reverse).
*   **User Profiles**: Support profile name updates and secure password changes.

#### 2. UMS Sign-off Portal (Primary Module)
*   **Workflow**: Implement a professional requirement lifecycle: `Draft` → `Requirements in Review` → `Development` → `UAT in Review` → `UAT Approved`.
*   **Institutional Sign-offs**: Support 5 specific campuses (**SOB, SOCE, SOIT, SOP, SOLA**). Requirements must track individual sign-offs for both "Requirements" and "UAT" phases per campus.
*   **Governance Features**:
    *   **Workflow Hub**: A central story management list with rich-text technical descriptions.
    *   **Discussion**: Real-time comment threads per requirement.
    *   **Ledger**: An immutable audit history log tracking every status change and user action.
    *   **Bulk Import**: A CSV-based bulk upload feature with template validation for BAs.

#### 3. Advanced Visualization & Analytics
*   **Compliance Matrix**: A dashboard showing the aggregate state of all requirements.
*   **Audit Ledger (Analytics)**: A performance view that calculates "Cycle Time" (days elapsed) for each stage of the lifecycle and tracks individual campus responsiveness (days to sign-off).
*   **Dynamic Gantt Timeline**: A professional visual roadmap showing chronological status transitions, color-coded by phase, with a vertical "Today" marker and interactive hover tooltips.

#### 4. Integrated AI & Productivity Suite
*   **AI Email Assistant**: Use the Gemini API (`gemini-3-flash-preview`) to refine/write professional emails based on 15+ parameters (Tone, Audience, Formality, Cultural Context, etc.).
*   **AI Vocab Explorer**: An academic dictionary tool using Gemini to provide etymology, learning tips, and usage examples.
*   **Work Timer**: A Pomodoro-style "Deep Focus" timer with Work/Break intervals.
*   **Professional Utilities**: A scientific calculator and a persistent "Scratchpad" with localized autosave.

### Technical Constraints:
*   **AI Integration**: Exclusively use the `@google/genai` SDK.
*   **State Management**: Use `sessionStorage` for active sessions and `localStorage` for persistent settings.
*   **UI/UX**: Utilize Tailwind’s `@tailwindcss/typography` (prose) for technical documentation. Ensure all components use smooth entry animations (`animate-in`, `fade-in`, `slide-in-from-bottom`).
*   **Architecture**: Modular React structure with a global `Layout` wrapper and dedicated service files for Google Sheets communication.
