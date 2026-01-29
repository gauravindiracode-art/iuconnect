# IUConnect Functional Requirements & Business Rules

This document outlines the core functionality and governance rules for the IUConnect EdTech Portal.

## 1. Authentication & User Governance
### Functional Requirements
*   **Self-Registration**: Users can register via email. Registration triggers an automated verification email containing a unique link.
*   **Identity Verification**: Users are restricted from logging in until their account is marked as `Verified` (gatekeeper mechanism).
*   **Authentication**: Secure login using Email and Password. 
*   **Profile Management**: Users can update their display name and change their password securely.
*   **Workspace Personalization**: Users can select which tools appear on their dashboard. This selection is persisted to the cloud (Google Sheets).

### Business Rules
*   **Default Password**: Every new user is assigned the initial password `indira`.
*   **Verification Constraint**: The `Verified` column in the `Users` sheet must be `TRUE` for authentication to succeed.
*   **Session Persistence**: The application must remember the user's active app and current tab across page refreshes using `sessionStorage`.

## 2. UMS Sign-Off Module
### Functional Requirements
*   **Requirement Lifecycle**: Supports a standard workflow: `Draft` → `Requirements in review` → `Development` → `UAT in review` → `UAT approved`.
*   **Compliance Matrix**: A centralized dashboard showing the status and campus-wise sign-off progress for all requirements.
*   **Inline Registration**: BAs can register new requirements via an inline form (no modals) featuring:
    *   **Multi-Campus Chips**: Selection of SOB, SOCE, SOIT, SOP, and SOLA.
    *   **Rich Text Editor**: Support for Bold, Italics, and Bulleted lists with "Paste from Word" retention.
*   **Discussion Thread**: Dedicated internal remark section for each requirement to facilitate collaboration.
*   **Governance Ledger**: An immutable audit log tracking every status change, creation, and remark with timestamps.

### Business Rules (RBAC)
*   **BA (Business Analyst)**: Can create stories, edit descriptions, and manage the initial workflow.
*   **QA (Quality Assurance)**: Responsible for status transitions and UAT validation.
*   **CT (Campus Tech)**: School-specific visibility. Users assigned to a school (e.g., SOB) can only view or interact with requirements impacting their specific campus.
*   **Admin**: Full visibility and ability to modify user roles and schools.
*   **Sign-Off Logic**: A requirement defaults to `Pending` for all selected campuses until explicitly `Accepted` by the relevant authority.

## 3. Integrated AI Suite
### Functional Requirements
*   **AI Email Assistant (Content Checker)**: 
    *   Uses `gemini-3-flash-preview` to refine professional communications.
    *   Supports 15 parameters including Purpose, Tone, Formality, Risk Sensitivity, and Cultural Context.
*   **AI Vocab Explorer**: 
    *   Provides academic breakdowns (Etymology, Learning Tips, Pronunciation).
    *   Maintains a local "Recent Lookup" history.

### Business Rules
*   **API Usage**: All AI features require a valid Google GenAI API key provided via environment variables.
*   **Content Policy**: AI interactions are logged locally and used to improve the professional quality of institutional communication.

## 4. Professional Utilities
### Functional Requirements
*   **Work Timer**: A Pomodoro-style utility with "Deep Focus" (25m) and "Breather" (5m) preset intervals. Includes browser alerts upon completion.
*   **Scratchpad**: A digital yellow-pad for rapid note-taking.
    *   **Autosave**: Content is saved to `localStorage` in real-time.
    *   **Export**: Notes can be downloaded as `.txt` files.
*   **Calculator**: Basic arithmetic and operator precedence support for quick costings or professional calculations.

## 5. Technical Architecture
*   **Backend**: Google Apps Script acting as a REST API for Google Sheets.
*   **State Management**: `sessionStorage` for navigation state; `localStorage` for app-specific settings (Notes, Vocab History).
*   **UI Framework**: React 19 + Tailwind CSS (using `rounded-[3rem]` and custom brand colors).
