# Qualitative Risk Assessment Plan — Employee Management System (CS 313)

## 1. Context & Asset Identification
The **Employee Management System (EMS)** is a web-based internal HR application built with React, TypeScript, Chakra UI v3, and Supabase. It stores employee personal records and manages role-based administrative access.

| Asset ID | Asset Name | Description & Classification |
| --- | --- | --- |
| **A-01** | `ems-employees` Database Table | Stores employee identity records (`f_name`, `m_name`, `l_name`, `ext_name`, `email`, `phone`). Contains Personal Information (PI) and Sensitive Personal Information (SPI). |
| **A-02** | `phone` & `email` Fields (SPI) | Direct contact identifiers belonging to employees; protected under organizational privacy policies and the Philippine Data Privacy Act of 2012 (RA 10173). |
| **A-03** | `ems-users` Table & RBAC Logic | Controls system authorization (`is_admin` flag) determining access to the **Users** module and SPI columns. |
| **A-04** | Authentication & Session Flow (`/login`) | Verifies user credentials via Supabase Auth and protects `/dashboard`, `/employees`, and `/users` from unauthenticated access. |
| **A-05** | Supabase REST API & Client Env Keys | Communication channel (`/rest/v1/`) and API configuration (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_PHONE_SECRET_KEY`). |

---

## 2. Threat & Vulnerability Analysis
* **A-01 & A-02 (`ems-employees` & SPI Fields):** *Vulnerability:* Storing phone numbers in plaintext or displaying `email` and `phone` to non-admin users. *Threat:* Unauthorized internal snooping or database exposure leading to employee privacy violations, phishing, or SMS spam.
* **A-03 (`ems-users` & Role-Based Access):** *Vulnerability:* Relying only on hidden UI buttons without route-level enforcement. *Threat:* Privilege escalation where a non-admin user manually navigates to `/users` to view or add admin accounts.
* **A-04 (Authentication & Protected Routes):** *Vulnerability:* Unprotected frontend routes or weak session checks. *Threat:* Unauthenticated external actors accessing `/dashboard` or `/employees` directly via URL.
* **A-01 & A-05 (Form Input & API Channel):** *Vulnerability:* Unvalidated user input on Add/Update employee forms or missing API rate controls. *Threat:* Corrupted database records, malformed contact data, or automated request flooding against Supabase endpoints.

---

## 3. 5×5 Qualitative Risk Scoring & Prioritization Matrix
**Scoring Formula:** `Risk Score = Likelihood (1–5) × Impact (1–5)`  
**Action Thresholds:**
* **Low (1–4):** Accept / Monitor during routine maintenance
* **Medium (5–9):** Mitigate within 60–90 days
* **High (10–15):** Prioritize remediation within 30 days
* **Critical (16–25):** Immediate action required before deployment

| Asset & Threat Scenario | Likelihood (1–5) | Impact (1–5) | Score (L × I) | Rating & Action Threshold | Implemented Mitigation Control |
| --- | --- | --- | --- | --- | --- |
| **A-02: `ems-employees` (`phone` SPI)** — Plaintext phone numbers exposed if database read access is compromised | 4 (Likely) | 4 (Major) | **16** | **Critical (16–25)** — Immediate action before deployment | Encrypted `phone` using **AES encryption** (`crypto-js`) prior to both `INSERT` and `UPDATE` operations in Supabase. |
| **A-02: `ems-employees` (`email` & `phone`)** — Non-admin staff viewing sensitive employee contact details | 4 (Likely) | 3 (Moderate) | **12** | **High (10–15)** — Fix within 30 days | Enforced **Role-Based Access Control (RBAC)** in `EmployeeTable.tsx` to hide `email` and `phone` columns when `is_admin` is `false`. |
| **A-03: `/users` Route & `ems-users`** — Non-admin user bypassing navbar links via direct URL (`/users`) | 3 (Possible) | 4 (Major) | **12** | **High (10–15)** — Fix within 30 days | Added route-level authorization in `ProtectedLayout.tsx` redirecting non-admin users from `/users` back to `/dashboard`. |
| **A-04: Protected Pages (`/dashboard`, `/employees`)** — Unauthenticated visitor accessing internal pages via URL | 3 (Possible) | 4 (Major) | **12** | **High (10–15)** — Fix within 30 days | Implemented Supabase Auth session verification (`auth.ts` + `ProtectedLayout.tsx`) redirecting unauthenticated requests to `/login`. |
| **A-01: Employee Add/Update Form** — Malformed emails, invalid phone numbers, or blank/scripted inputs corrupting records | 3 (Possible) | 3 (Moderate) | **9** | **Medium (5–9)** — Mitigate within 60 days | Added client-side regex and required-field validation in `EmployeeFormDialog.tsx` with field-level error feedback. |
| **A-05: Supabase REST API & `.env` Secrets** — Accidental exposure of secret keys in GitHub or API abuse | 2 (Unlikely) | 4 (Major) | **8** | **Medium (5–9)** — Mitigate within 60 days | Excluded `.env` via `.gitignore`, used only public/publishable client keys, and restricted table privileges via PostgreSQL `GRANT` and RLS policies. |

---

## 4. Justification & Defense
1. **Why This Plan Was Created:** Even internal web applications handle Sensitive Personal Information (SPI) such as employee phone numbers and email addresses. Conducting a qualitative 5×5 assessment before deployment ensures security controls are systematically matched to real business and privacy risks rather than applied ad hoc.
2. **Rationale for Likelihood & Impact Ratings:** Threats involving `phone` and `email` exposure (`L=4, I=4` and `L=4, I=3`) were rated highest because employee contact details are frequently targeted for social engineering and phishing, and any breach directly violates data privacy obligations (RA 10173). Unauthenticated route access and `/users` privilege escalation received `Impact = 4` because unauthorized account modification compromises the integrity of the entire system.
3. **Prioritization & Control Defense:** Critical and High risks (scores 12–16) were addressed first through defense-in-depth: **AES encryption** ensures `phone` values remain unreadable at rest in Supabase even if table rows are inspected; **RBAC** enforces least privilege across both UI navigation and route guards; and **strict input validation** maintains data integrity at entry.
