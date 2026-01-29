# IUConnect Governance & Permissions Matrix

This matrix defines the visibility and action authority for all user roles within the **UMS Sign-Off Module**. 

## 1. Role Definitions
- **Admin**: System-wide authority. Can perform all BA and QA actions.
- **BA (Business Analyst)**: Functional owner of the requirement.
- **QA (Quality Assurance)**: Technical gatekeeper and release manager.
- **CT (Campus Tech)**: Institutional stakeholder (SOB, SOCE, SOIT, SOP, SOLA).
- **Viewer**: Read-only auditor.

---

## 2. Global Workflow Matrix

| Status | Visibility | BA / Admin Actions | QA Actions | CT Actions (Impacted Schools) |
| :--- | :--- | :--- | :--- | :--- |
| **Draft** | BA, Admin | Edit Title/Desc, Select Schools, **Publish** | Hidden | Hidden |
| **Requirements in review** | All | **Push to Development** (Override) | Monitor | **Accept / Reject** (Requirements) |
| **Req_Rejected** | All | **Push to Development** (Override) | Monitor | **Accept / Reject** (Parallel Review) |
| **Development** | All | Monitor | **Release to UAT** | Monitor |
| **UAT in review** | All | Monitor | **Push to Production** (Override) | **Accept / Reject** (UAT) |
| **UAT_Rejected** | All | Monitor | **Push to Production** (Override) | **Accept / Reject** (Parallel Review) |
| **UAT approved** | All | Locked (Read Only) | Locked (Read Only) | Locked (Read Only) |

---

## 3. Detailed Visibility Rules

### 3.1 Campus Filtering (CT Role)
- **School Scoping**: A CT user assigned to `SOB` can only see requirements where `SOB` is selected in the "Institutional Scope".
- **Action Scoping**: A CT user can only see "Accept" and "Reject" buttons for their own assigned school. They cannot sign off for other campuses.

### 3.2 Parallel Review Logic
- **Independent Verdicts**: If `SOP` rejects a requirement (status moves to `Req_Rejected`), the review process is **not** blocked for `SOB` or `SOIT`. They will still see their respective action buttons.
- **BA Override**: The BA maintains executive authority. If one school is unresponsive or a conflict occurs, the BA can use **Push to Development** to bypass the requirement review phase.
- **QA Override**: The QA maintains executive authority during testing. They can use **Push to Production** to move a requirement to `UAT approved` even if individual schools have rejections or pending sign-offs.

### 3.3 State Locking
- **Terminal State**: Once a story hits `UAT approved`, it is considered a baseline. No further edits to the description, comments (deletion), or sign-offs are permitted.
- **Audit Ledger**: Every action taken (including BA/QA overrides and rejected verdicts) is automatically recorded in the **Governance Ledger** with a timestamp and the actor's email.

---

## 4. Requirement Components Visibility

| Component | Draft | Review Phases | Dev/Approved |
| :--- | :--- | :--- | :--- |
| **Title/Description** | Editable (BA) | Read Only | Read Only |
| **Institutional Scope** | Editable (BA) | Read Only | Read Only |
| **Sign-off Matrix** | Hidden | Interactive (CT) | Read Only |
| **Discussion** | Hidden | Active | Active |
| **Ledger (History)** | Active | Active | Active |
