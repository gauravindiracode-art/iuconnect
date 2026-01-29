# UMS Sign-Off Module: Comprehensive Specification

This document provides the definitive functional requirements and business rules for the **University Management System (UMS) Sign-Off Module**.

---

## 1. Persona & Role Definitions

### 1.1 Human Roles
| Role | Responsibility | Visibility | Key Constraints |
| :--- | :--- | :--- | :--- |
| **Admin** | System Management | Global | Can override any status or user setting. |
| **BA (Business Analyst)** | Requirement Owner | Global | Cannot approve UAT or Requirements (Sign-off). |
| **QA (Quality Assurance)** | Quality Gatekeeper | Global | Cannot edit Technical Requirements once Published. |
| **CT (Campus Tech)** | Campus Stakeholder | **School-Filtered** | Can only sign-off for their assigned campus. |
| **Viewer** | Auditor | Global | No create, edit, or sign-off capabilities. |

### 1.2 System Role (Automated Agent)
| Action | Description | Frequency |
| :--- | :--- | :--- |
| **ID Generation** | Automatically creates unique ST-XXXX IDs for stories and CM-XXXX for comments. | On Creation |
| **Timestamping** | Automatically records `Created_At` and `Updated_At` for every transaction. | On Edit/Status Change |
| **Schema Validation** | Validates that sign-off JSON payloads match the expected school mapping. | Before DB Write |
| **Audit Logging** | Writes immutable entries to the `History` sheet for every workflow change. | On Action Trigger |
| **State Locking** | Dynamically disables input fields and buttons based on story state and user role. | Runtime/Real-time |

---

## 2. Workflow State Permissions & Matrix

This table defines exactly what roles and the system can/cannot see and do at each status change.

### 2.1 State: Draft
*The requirement is being drafted by a BA.*
- **System**: Generates ID; initializes `Req_Signoffs` as an empty object.
- **BA / Admin**: 
  - **Can SEE**: Full editor, school selection list.
  - **Can DO**: Edit Title/Description, Add/Remove Campuses, Publish to Review, Delete.
- **QA / CT / Viewer**:
  - **Visibility**: **COMPLETELY HIDDEN**.
  - **Action**: Cannot see or interact.

### 2.2 State: Requirements in Review
*Stakeholders verify if the requirement is technically sound.*
- **System**: Initializes `Req_Signoffs` with `"Pending"` for all selected campuses.
- **BA / Admin**:
  - **Can SEE**: Requirements, matrix of current sign-offs.
  - **Can DO**: "Reset Cycle" (resets all campuses to Pending).
- **QA**:
  - **Can SEE**: Everything.
  - **Can DO**: Monitor progress only.
- **CT (Assigned School)**:
  - **Can SEE**: Details + *ONLY their campus column*.
  - **Can DO**: Set status to `Accepted` or `Rejected` for their campus.
- **System Action**: If any CT selects `Rejected`, the system flags the story as "Blocked" in the global view.

### 2.3 State: Development
*Technical build in progress.*
- **System**: Locks `Req_Signoffs`. Transition occurs only when 100% of campuses are `Accepted`.
- **BA / QA**:
  - **Can DO**: QA assigns themselves as the owner.
- **CT**:
  - **Can SEE**: Read-only documentation.
  - **Can DO**: Post remarks in discussion.

### 2.4 State: UAT in Review
*Testing phase on the built solution.*
- **System**: Initializes `Uat_Signoffs` with `"Pending"`.
- **QA**: 
  - **Can DO**: Move to `UAT Approved` **ONLY IF** all campuses are `Accepted`.
- **CT (Assigned School)**:
  - **Can DO**: Set UAT status to `Accepted` or `Rejected`.

### 2.5 State: UAT Approved (Terminal)
*Requirement complete.*
- **System**: Locks all fields and buttons for EVERYONE.
- **All Roles**:
  - **Can SEE**: Read-only audit trail and final documentation.

---

## 3. User Stories

### 3.1 Business Analyst (BA)
- **US-1.1**: *As a BA, I want to use rich text in descriptions so that I can provide tables and bold instructions to the CTs.*
- **US-1.2**: *As a BA, I want to see a history of all status changes so that I can defend the requirement's evolution during audit.*

### 3.2 Quality Assurance (QA)
- **US-2.1**: *As a QA, I want the system to block me from approving UAT if a single campus has 'Rejected' the build.*
- **US-2.2**: *As a QA, I want to see the email of the CT who provided the sign-off for accountability.*

### 3.3 Campus Tech (CT)
- **US-3.1**: *As a CT, I want to be notified (via the matrix) when a story is ready for my school's review.*
- **US-3.2**: *As a CT, I want to provide a reason (remark) when I reject a requirement so the BA knows what to fix.*

---

## 4. Business Rules & Validations

| ID | Validation Rule | Error Trigger |
| :--- | :--- | :--- |
| **BV-1** | **Mandatory Scope** | BA attempts to Publish without selecting at least one campus. |
| **BV-2** | **Isolation Violation** | A CT for `SOB` attempts to update sign-off for `SOIT`. |
| **BV-3** | **Workflow Integrity** | User attempts to move from `Draft` directly to `Development`. |
| **BV-4** | **Consensus Rule** | QA attempts to Approve UAT while a campus is still `Pending`. |
| **BV-5** | **Terminal Lock** | Admin attempts to edit the description of a `UAT Approved` story. |

---

## 5. System Capabilities & Constraints

### 5.1 What the System CAN do:
1.  **Enforce State Machine**: Prevent invalid transitions (e.g., `Draft` → `UAT approved`).
2.  **Contextual UI**: Hide action buttons based on whether the logged-in user email matches the required role.
3.  **JSON Persistence**: Correctiously parse and stringify complex objects (`reqSignoffs`) for spreadsheet storage.
4.  **Audit Ledger**: Automatically log every single button click that changes data.

### 5.2 What the System CANNOT do:
1.  **Auto-Approve**: No story ever moves to "Accepted" without a manual human click.
2.  **Bypass Rejections**: If a campus rejects, the system hard-locks the "Next Phase" button for QAs/BAs.
3.  **Logical Deletion**: The system does not allow deleting comments or history logs to maintain regulatory compliance.
