# WelfareLens
> *"The Rejection Nobody Can Explain"*  
> **An AI-Powered Welfare Decision Intelligence, Explainability & Civic Audit Platform.**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![FastAPI](https://img.shields.io/badge/Backend-FastAPI-009688.svg)](https://fastapi.tiangolo.com)
[![React](https://img.shields.io/badge/Frontend-React%20%2B%20Vite%20%2B%20TS-61DAFB.svg)](https://react.dev)
[![Explainability](https://img.shields.io/badge/XAI-SHAP%20TreeExplainer-FF6F00.svg)](https://github.com/slundberg/shap)
[![RTI Act](https://img.shields.io/badge/Civic%20Tech-RTI%20Act%202005%20Compliant-10B981.svg)](https://rti.gov.in)

---

## 1. Executive Summary & Core Mission

Welfare schemes process millions of applications annually. Traditional public benefit portals provide binary outcomes: **Approved** or **Rejected** — leaving citizens and auditors without intelligible explanations:
- *Why was an application rejected?*
- *Which specific features or administrative hurdles triggered the decision?*
- *Are certain rural villages experiencing statistically anomalous rejection rates?*
- *Is the pattern statistically significant (p < 0.05) or just random variance?*
- *What specific parameter changes would flip a denial into a sanction?*
- *How can citizens translate computational findings into formal Right to Information (RTI) petitions?*

**WelfareLens** solves this by bridging **Machine Learning**, **Explainable AI (SHAP)**, **Hypothesis Testing (Chi-Square & Two-Proportion Z-Tests)**, **Algorithmic Fairness (80% Disparate Impact)**, **Interactive Counterfactual Simulation**, and **Statutory Legal RTI Evidence Generation**.

```
DATA INTAKE (25,000 Records)
          │
          ▼
LAYER 1: PREDICTIVE CLASSIFIER (Random Forest / Gradient Boosting)
          │
          ▼
LAYER 2: EXPLAINABILITY (SHAP Local & Global Waterfall Attribution)
          │
          ▼
LAYER 3: STATISTICAL AUDIT (Two-Proportion Z-Test & Pearson Chi-Square, p < 0.05)
          │
          ▼
LAYER 4: EQUITY & FAIRNESS (Disparate Impact Ratio 4/5ths Rule & Demographic Parity)
          │
          ▼
LAYER 5: ANOMALY RADAR (48 Village Clusters Z-Score Scanning)
          │
          ▼
LAYER 6: WHY SIMULATOR (Interactive Model Counterfactual Engine)
          │
          ▼
LAYER 7: STATUTORY RTI EVIDENCE (Section 6(1) Questionnaire & ReportLab PDF)
```

---

## 2. Flagship Demo Case (`WL-2026-004281`)

For hackathon jury evaluations, WelfareLens includes a pre-seeded flagship case demonstrating the full audit lifecycle:

| Parameter | Baseline Ingested Value | Simulated Counterfactual |
|---|---|---|
| **Application ID** | `WL-2026-004281` | `WL-2026-004281` |
| **Applicant** | Meenakshi Sundaram (44 yrs, Female) | Unchanged |
| **Welfare Scheme** | Rural Housing Support Scheme | Unchanged |
| **Village Cluster** | **Kovilpatti North** (Thoothukudi) | Unchanged |
| **Cluster Rejection Rate** | **71.2%** (District Avg: 34.8%, **p = 0.003**) | Unchanged |
| **Document Completeness** | **62%** (Missing annexures) | **95%** (Remediated via camp) |
| **Household Income** | ₹142,000 | ₹142,000 |
| **Distance to Block Office**| 34.5 km (High transit friction) | 34.5 km |
| **Model Rejection Likelihood**| **82% (REJECTED)** | **38% (APPROVED — 62% Conf.)** |
| **Primary SHAP Attribution**| Document Completeness (+28.5%), Income (+12.4%) | Feature Delta Identified |
| **Civic Action** | Flagged as High-Risk Geographic Anomaly | **Export Statutory RTI PDF** |

---

## 3. Pre-Configured Demo Credentials

The platform provides 3 distinct personas with 1-click login buttons:

| Persona | Email | Password | Primary Capabilities |
|---|---|---|---|
| **Administrator / Auditor** | `admin@welfarelens.demo` | `admin123` | Executive KPI dashboard, anomaly alerts, full application grid, and governance trail. |
| **Civic Data Analyst** | `analyst@welfarelens.demo` | `analyst123` | Hypothesis testing (χ² & Z-Tests), global SHAP attribution, and model diagnostics. |
| **Citizen Applicant** | `citizen@welfarelens.demo` | `citizen123` | Personal decision explainability, Why Simulator playground, and RTI petition generation. |

---

## 4. Key Platform Features

### A. Executive Decision Intelligence Dashboard
- High-level KPIs: Total Applications (25,000), Sanctioned vs Denied, District Baseline Rejection Rate (34.8%), High-Risk Villages (12), Statistically Significant Disparities (7).
- Outcome distribution charts, 15-month intake trends, and live anomaly alert feeds.

### B. SHAP Decision Attribution Waterfall
- Step-by-step mathematical decomposition of individual decisions from the base rate (34%) to the final prediction score.
- Plain-English civic explanations translating mathematical log-odds into actionable administrative factors.

### C. Village Anomaly Radar & Time-Series Spike Detection
- Empirical scanning of 48 village clusters against district reference baselines.
- Two-Proportion Z-Scores, p-values, 95% confidence intervals, and monthly rejection spike curves.

### D. Interactive "Why Simulator" (Counterfactual Engine)
- Real-time parameter modulation: Document Completeness (10-100%), Annual Household Income, Block Transit Distance, Queue Delay, and Prior Rejection History.
- Instant model recalculation and side-by-side delta visualization.

### E. Fairness & Equity Audit (EEOC 80% Rule)
- Disparate Impact Ratio and Demographic Parity Difference across Gender, Household Income, Disability Status, Education, Housing Asset Category, and Digital Literacy.

### F. Statutory RTI Evidence Generator & ReportLab PDF
- Formats computational disparities into formal petitions under **Section 6(1) of the Right to Information Act, 2005**.
- Pre-populates 7 prescribed statutory inquiries regarding administrative criteria and document-curing opportunities.
- One-click legal-grade PDF export with formal tables and statutory disclaimers.

---

## 5. Technology Stack

- **Frontend**: React 18, Vite, TypeScript, Tailwind CSS, Lucide Icons, Recharts, Framer Motion.
- **Backend**: Python 3.12, FastAPI, Pydantic V2, SQLAlchemy ORM, Uvicorn.
- **Machine Learning & Stats**: scikit-learn (Random Forest, Gradient Boosting, Decision Tree, Logistic Regression), SHAP (TreeExplainer), SciPy (Chi-Square & Z-Tests), pandas, numpy.
- **Reporting & Storage**: ReportLab PDF Engine, SQLite Database.
- **Authentication**: Salted SHA-256 + HMAC PBKDF2 Password Hashing, JWT Bearer Tokens.
- **Zero API Keys Required**: 100% self-contained local execution with synthetic datasets.

---

## 6. Quickstart & Local Setup

### Prerequisites
- **Python 3.10+** (Python 3.12 recommended)
- **Node.js 18+** & **npm**

### Step 1: Clone and Install Dependencies

```bash
# Backend dependencies
cd backend
pip install -r requirements.txt

# Frontend dependencies
cd ../frontend
npm install
```

### Step 2: Seed the Database & Train ML Models

```bash
# In the backend directory
python seed.py
```
*This command will:*
1. Reset the SQLite database schema (`welfarelens.db`).
2. Generate a realistic 25,000-record synthetic welfare dataset with controlled village disparities.
3. Train 4 benchmark classifiers (Random Forest, Gradient Boosting, Decision Tree, Logistic Regression).
4. Pre-compute and serialize SHAP TreeExplainer and background reference distributions.
5. Create default demo accounts.

### Step 3: Run the Development Servers

**Terminal 1 (Backend - Port 8000):**
```bash
python -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000 --reload
```

**Terminal 2 (Frontend - Port 5173):**
```bash
cd frontend
npm run dev
```

Open your browser at: **`http://localhost:5173`**  
FastAPI Interactive Swagger API Docs: **`http://127.0.0.1:8000/docs`**

---

## 7. Running Automated Test Suite

```bash
pytest backend/tests/test_api.py -v
```
**Test Coverage:**
- `test_health`: API availability and version check
- `test_auth_login`: JWT token issuance and credential verification
- `test_dashboard_summary`: Aggregate KPI calculation
- `test_applications_list`: Pagination, searching, and schema validation
- `test_flagship_application_detail`: Case `WL-2026-004281` retrieval
- `test_shap_explanation`: SHAP waterfall decomposition
- `test_counterfactual_why_simulator`: Counterfactual score sensitivity
- `test_village_statistics`: Anomaly scoring and Z-scores
- `test_fairness_dashboard`: Disparate impact ratio across demographic cohorts
- `test_model_metrics`: Multi-model benchmarking and ROC curve coordinates
- `test_rti_pdf_generation`: ReportLab binary PDF streaming

---

## 8. Docker Deployment

To launch the complete containerized stack:

```bash
docker-compose up --build
```
- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:8000`

---

## 9. Responsible AI & Civic Governance Notice

WelfareLens adheres strictly to responsible AI principles:
1. **Explainability Preceding Action**: Machine learning outputs are decomposable into local feature attributions before administrative evaluation.
2. **Disparity vs. Discrimination Distinction**: Statistical significance tests (Chi-Square & Z-tests) establish mathematical unusualness, not legal wrongdoing.
3. **Uncertainty Safeguards**: Model predictions within the 45%–55% probability band are explicitly flagged as *LOW CONFIDENCE* to prevent automated denial.
4. **Data Minimization & Privacy**: All personal identities in this system are synthetic tokens (`application_id`); real Aadhaar or citizen biometric records are never ingested.

---

## 10. License

Released under the **MIT License**. Built for civic auditing, democratic transparency, and public welfare explainability.
