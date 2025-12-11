# MindRisk – Mental Health Risk Prediction & Analytics Dashboard

> **A complete ML-powered mental health risk assessment and visualization system for students**

MindRisk is an end-to-end web application that predicts a student's mental health risk level and explains **why** using model-driven analytics.

This repository contains the **production-ready TypeScript/Node/React implementation** of the project originally prototyped in a Jupyter notebook (`Hackathon-2_Rajdeep.ipynb`) for a Data Science Hackathon.

The app combines:

- **Custom linear model** with hand-crafted coefficients derived from notebook experiments
- **Real-time risk predictions** via a web API
- **Coefficient analytics & factor insights** via an interactive React dashboard
- **A guided multi-step assessment flow** for students

---

## ⭐ Table of Contents

- **[1. Project Overview](#-1-project-overview)**  
- **[2. Core Objectives](#-2-core-objectives)**  
  - [ML Goals](#ml-goals)  
  - [Software Engineering Goals](#software-engineering-goals)  
  - [UX Goals](#ux-goals)  
- **[3. System Architecture](#-3-system-architecture)**  
- **[4. Model Architecture](#-4-model-architecture)**  
- **[5. Feature Engineering](#-5-feature-engineering)**  
- **[6. Data Flow (End-to-End)](#-6-data-flow-end-to-end)**  
- **[7. User Flow](#-7-user-flow-step-by-step)**  
- **[8. Dashboard Features](#-8-dashboard-features)**  
- **[9. Backend API Design](#-9-backend-api-design)**  
- **[10. Frontend Structure](#-10-frontend-structure-react--vite)**  
- **[11. Running the Project](#-11-running-the-project)**  
- **[12. Folder Structure](#-12-folder-structure)**  
- **[13. Future Improvements](#-13-future-improvements)**  
- **[14. References](#-14-references)**  
- **[15. Ethical & Usage Notes](#-15-ethical--usage-notes)**

---

## 🧠 1. Project Overview

**MindRisk** is a mental health risk assessment and analytics dashboard focused on **students**. It is designed as part of a **Data Science Hackathon coursework** and brings together:

- **ML theory** → linear modeling, feature engineering, coefficient interpretation
- **Full-stack engineering** → Node/Express backend, React/Vite/Tailwind frontend
- **Data visualization** → coefficient analytics, risk/protection breakdowns
- **UX design** → guided forms, clear risk messaging, accessible dashboards

Conceptually, the project aims to:

- ✔ Estimate a student's **mental health risk** on a continuous scale
- ✔ Categorize risk into **Low**, **Medium**, **High** levels
- ✔ Explain which **factors contribute most** to the prediction
- ✔ Compare student responses vs. typical population patterns
- ✔ Make the insights digestible for **non-technical users**

The **notebook** (`Hackathon-2_Rajdeep.ipynb`) contains the exploratory work (data generation, scoring logic, regression analysis). This **web app** encodes the final model as a **coefficient table** in TypeScript and exposes it through an **interactive experience**.

---

## 🎯 2. Core Objectives

### ML Goals

- **Interpretability-first model**
  - Use a **linear model** (logistic-like scoring via sigmoid) so each feature has a **clear sign and magnitude**.
  - Encode domain assumptions into coefficients to capture **risk** vs **protective** factors.

- **Simple but expressive design**
  - Represent lifestyle, academic, psychological, and support dimensions as structured features.
  - Use **one-hot encodings** for ordinal scales (1–5) to allow asymmetric effects.

- **Bridge from notebook to app**
  - Prototype and tune scoring logic in a **Python/NumPy notebook**.
  - Port the final coefficients into a **TypeScript-based prediction engine** for production use.

> Note: The live web app does not re-train the model. Instead, it serves a **fixed, hand-curated coefficient set** backed by the research done in the notebook.

### Software Engineering Goals

- **Backend**
  - Implement a **Node.js + Express** API with:
    - Schema-validated inputs (Zod)
    - A pure TypeScript prediction engine
    - Endpoints for predictions, coefficients, and feature metadata

- **Frontend**
  - Use **React 18 + Vite** with:
    - Tailwind CSS + shadcn-style UI components
    - `@tanstack/react-query` for async data fetching
    - Recharts-based visual analytics

- **Shared contracts**
  - Share types & validation between backend and frontend via a `shared/` TypeScript module.

### UX Goals

- Design a **multi-step assessment form**:
  - **Lifestyle metrics** (sleep, screen time, study time, outdoors)
  - **Personal profile** (gender, academic level, support network)
  - **Psychological scales** (stress, hopelessness, sleep issues, etc.)

- Provide **clear and empathetic** result screens:
  - Risk level and score
  - Confidence estimate
  - Top contributing risk/protective features

- Offer a **visual analytics** page for model understanding:
  - Top risk factors
  - Top protective factors
  - Signed coefficient breakdown
  - Aggregate statistics over all features

---

## 🏗️ 3. System Architecture

High-level architecture:

```text
┌──────────────────────────────────────────────────────┐
│                    Client / Frontend                │
│  React 18 + Vite + Tailwind + shadcn UI             │
│  • Home                                             │
│  • Multi-step Predict Form                          │
│  • Results View (risk + explanations)               │
│  • Analytics Dashboard (Recharts)                   │
└───────────────▲───────────────────────┬─────────────┘
                │                       │
       HTTP (JSON)                      │
                │                       │
┌───────────────┴───────────────────────▼─────────────┐
│                 Backend / API Layer                  │
│           Node.js + Express + TypeScript             │
│                                                      │
│  /api/predict        → validate input (Zod)          │
│                      → feature encoding              │
│                      → prediction engine             │
│                                                      │
│  /api/coefficients   → expose full coefficient table │
│  /api/features       → expose feature names/list     │
│                                                      │
│  Shared types from @shared/schema                    │
└───────────────▲───────────────────────┬─────────────┘
                │                       │
                │                       │
┌───────────────┴───────────────────────▼─────────────┐
│                 Model / Scoring Core                 │
│               (server/storage.ts, shared/schema.ts)  │
│                                                      │
│  • FEATURE_COLUMNS (51-dim feature space)            │
│  • MODEL_COEFFICIENTS (hand-crafted weights)        │
│  • convertToModelFeatures(...)                       │
│  • PredictionEngine.predict(...)                     │
│       - linear combination                           │
│       - sigmoid normalization                        │
│       - risk tiering (Low/Medium/High)              │
│       - top feature contributions                    │
└──────────────────────────────────────────────────────┘
```

Additionally, the **notebook** (`Hackathon-2_Rajdeep.ipynb`) acts as the **offline experimentation and training environment**, whose final insights are encoded into the production model.

---

## 🧩 4. Model Architecture

The production model is implemented in **TypeScript** and lives primarily in:

- `shared/schema.ts` – input schema, feature encoding helper
- `server/storage.ts` – coefficient table and prediction engine

### 4.1 Feature Space & Base Logic

- The model operates in a **51-dimensional feature space** (`FEATURE_COLUMNS`).
- Features consist of:
  - Numeric lifestyle metrics (hours, counts)
  - One-hot encoded categorical/ordinal variables
  - Two target-related flags (`Risk_3Level`, `Risk_Bin`, not used in scoring)

The core logic is:

1. Convert user input into a **dense feature vector** using `convertToModelFeatures(...)`.
2. Compute a **linear score**:
   
   ```text
   linearScore = intercept + Σ (feature_value × feature_coefficient)
   ```

3. Pass the linear score through a **scaled sigmoid**:
   
   ```text
   normalizedScore = sigmoid(4 × linearScore)
   ```

4. Map normalized score to **risk levels**:
   - `< 0.35` → **Low**
   - `0.35 – 0.65` → **Medium**
   - `> 0.65` → **High**

5. Derive additional outputs:
   - `riskBinary` (0/1 based on high-risk threshold)
   - `confidence` based on distance from decision thresholds
   - `featureContributions` (per-feature contribution sorted by magnitude)

### 4.2 Coefficient Table

In `server/storage.ts`:

- `MODEL_COEFFICIENTS` stores a dictionary of **human-interpretable weights**:
  - Positive coefficient → **risk-increasing** factor
  - Negative coefficient → **protective** factor

Examples:

- Higher **sleep hours** → negative coefficient (protective)
- More **outdoor activities** → negative (protective)
- Higher **academic pressure** levels → positive (risk-increasing)
- **Talk_None** (no one to talk to) → strongly positive (high risk)
- Higher **institutional support** levels → negative (protective)

### 4.3 Prediction Engine

`PredictionEngine.predict(input: PredictionInput): PredictionResult`:

- Applies encoding via `convertToModelFeatures`.
- Accumulates linear score while tracking **per-feature contributions**.
- Applies sigmoid scaling and thresholding.
- Outputs a `PredictionResult` that powers both:
  - The **Prediction Results page** (per-user view)
  - The **Analytics Dashboard** (aggregate coefficient view)

---

## 🧮 5. Feature Engineering

### 5.1 Input Features (51 total)

From `FEATURE_COLUMNS`:

- **Numerical (5):**
  - `Age`
  - `Study_Hours`
  - `Sleep_Hours`
  - `Screen_Hours`
  - `Outdoor_Acts`

- **Demographic / Context (7):**
  - `Gender_Male`, `Gender_Female`, `Gender_PNTS`
  - `Acad_HighSchool`, `Acad_Undergrad`, `Acad_Postgrad`, `Acad_Other`

- **Support Network (7):**
  - `Talk_Family`, `Talk_Friends`, `Talk_Counselor`, `Talk_None`
  - `Open_Yes`, `Open_Maybe`, `Open_No`

- **Rating Scales – One-hot 1–5 each (5 × 6 = 30):**
  - `Acad_Pressure_1..5` (Academic Pressure)
  - `Sleep_Issue_1..5`
  - `Stress_Level_1..5`
  - `Hopelessness_1..5`
  - `Finance_Comfort_1..5`
  - `Inst_Support_1..5`

- **Target placeholders (2, not used by prediction):**
  - `Risk_3Level`
  - `Risk_Bin`

### 5.2 Encoding Strategy

All encoding is performed by `convertToModelFeatures(input)` in `shared/schema.ts`:

- **Numerical inputs**: copied directly as-is into corresponding features.
- **Categorical values (gender, academic level, talkTo, openToTalk)**:
  - Encoded as **one-hot vectors**.
- **Ordinal scales (1–5)**:
  - Represented using **five separate one-hot features each**, making the model treat each level as distinct.
- **Target flags (`Risk_3Level`, `Risk_Bin`)**:
  - Filled with default values for consistency but have **zero weight** in `MODEL_COEFFICIENTS`.

### 5.3 Population Means

`POPULATION_MEANS` in `shared/schema.ts` provides typical central values for:

- Age, Study_Hours, Sleep_Hours, Screen_Hours, Outdoor_Acts
- Aggregate scales: Academic Pressure, Sleep Issue, Stress Level, Hopelessness, Finance Comfort, Institutional Support

These can be used in dashboards to **compare user responses against a typical reference** (e.g., a simple “You vs. average student” framing).

---

## 🔄 6. Data Flow (End-to-End)

High-level data path for a prediction:

```text
User → React Form → JSON → Express API → Prediction Engine → JSON → UI
```

Step-by-step:

1. **User Input**
   - User fills in a **multi-step form** on the Predict page (`client/src/pages/predict.tsx`).

2. **Client-side Validation & Submit**
   - Form is managed by `react-hook-form` + `zodResolver(predictionInputSchema)`.
   - On submit, a JSON payload is sent to `/api/predict` using the shared `apiRequest` helper.

3. **Backend Validation & Encoding**
   - `server/routes.ts` receives the request and validates body via `predictionInputSchema` from `@shared/schema`.
   - If valid, `convertToModelFeatures(...)` constructs the 51-dimension feature vector.

4. **Prediction**
   - `predictionEngine.predict(...)` computes:
     - `riskScore` (0–1 via sigmoid)
     - `riskLevel` (Low/Medium/High)
     - `confidence` (0.55–0.92)
     - `riskBinary` (0/1)
     - `featureContributions` (top factors driving the prediction)

5. **Response**
   - Backend responds with `{ success: true, result: PredictionResult }`.

6. **Visualization**
   - Predict page renders a **results card** with:
     - Risk level, score, confidence
     - Top contributing features with color-coded bars
   - Analytics page queries `/api/coefficients` and `/api/features` for **global model insights**.

---

## 👤 7. User Flow (Step-by-Step)

### 7.1 Entry & Navigation

1. **Home Page**
   - Overview of the tool and its purpose.
   - CTA buttons to start an assessment or view analytics.

2. **Predict Page – Multi-Step Assessment**

   Sections (see `sections` array in `predict.tsx`):

   - **Lifestyle Metrics**  
     Age, Study hours, Sleep hours, Screen hours, Outdoor activities.

   - **Personal Information**  
     Gender, Academic level, who they usually talk to.

   - **Psychological Assessment**  
     Academic pressure, sleep issues, stress, hopelessness, financial comfort, institutional support (all 1–5 scales with descriptive labels).

3. **Prediction Results**

   After submitting:

   - A result page shows:
     - **Risk Level** (Low / Medium / High) with **color-coded styling**.
     - **Risk Score** (e.g., `72.3%`).
     - **Confidence** badge.
     - **Top Contributing Factors** with signed bars showing whether they increase or decrease risk.

   Call-to-actions:

   - Start a **new assessment**.
   - Jump to **Visual Analytics**.

4. **Analytics Dashboard**

   - Aggregate view of the **model’s internal logic**:
     - Positive vs. negative coefficients count.
     - Top risk and protective factors.
     - Signed coefficient bar charts.
     - Dual bar comparisons: risk vs. protective strength.

---

## 📊 8. Dashboard Features

The **Analytics** page (`client/src/pages/analytics.tsx`) is powered by data from `/api/coefficients` and `/api/features`.

Key visual elements:

- **Stat Cards**
  - Number of **input features**.
  - Count of **positive coefficients** (risk-increasing factors).
  - Count of **negative coefficients** (protective factors).
  - Number of **risk levels** (3).

- **Signed Coefficient Chart (Top 15)**
  - Horizontal bar chart using Recharts.
  - **Red bars** = risk-increasing (positive coefficients).
  - **Green bars** = protective (negative coefficients).
  - Vertical line at 0 for visual separation.

- **Dual Bar Chart: Risk vs. Protective Strength**
  - For each feature, show separate bars for risk and protective magnitudes.
  - Helps compare how strongly a dimension can **push risk up or pull it down**.

- **Feature Stats**
  - Aggregated counts: how many weights are strongly positive, strongly negative, or near zero.
  - Gives a sense of **model complexity** and how many features truly matter.

All text labels are formatted via a helper (`formatFeatureName`) to turn technical names into human-readable phrases (e.g., `Hopelessness_5` → `Hopelessness (High)`).

---

## 🔌 9. Backend API Design

All endpoints are served from the **Express server** (entry: `server/index.ts`, routes: `server/routes.ts`).

### 9.1 `POST /api/predict`

- **Description:**
  - Runs the prediction engine for a **single user assessment**.

- **Request Body:** (`PredictionInput`, JSON)

  ```jsonc
  {
    "age": 18,
    "studyHours": 5,
    "sleepHours": 7,
    "screenHours": 4,
    "outdoorActs": 2,
    "gender": "Male",              // "Male" | "Female" | "PNTS"
    "academicLevel": "HighSchool", // "HighSchool" | "Undergrad" | "Postgrad" | "Other"
    "talkTo": "Family",            // "Family" | "Friends" | "Counselor" | "None"
    "openToTalk": "Yes",           // "Yes" | "Maybe" | "No"
    "academicPressure": 3,
    "sleepIssue": 2,
    "stressLevel": 3,
    "hopelessness": 2,
    "financeComfort": 3,
    "instSupport": 3
  }
  ```

- **Response:** (`PredictResponse`)

  ```jsonc
  {
    "success": true,
    "result": {
      "riskScore": 0.72,          // 0–1, can be shown as 0–100%
      "riskLevel": "High",       // "Low" | "Medium" | "High"
      "riskBinary": 1,            // 0 | 1
      "confidence": 0.86,         // approx. 0.55–0.92
      "featureContributions": [
        {
          "feature": "Academic Pressure (High)",
          "contribution": 0.13,  // signed contribution
          "value": 1
        },
        // ...top features
      ]
    }
  }
  ```

On validation failure, the API returns `400` with:

```jsonc
{
  "success": false,
  "error": "Invalid input data",
  "details": [/* Zod validation errors */]
}
```

On server errors, it returns `500` with a generic message.

### 9.2 `GET /api/coefficients`

- **Description:**
  - Exposes the full **coefficient table** for analytics.

- **Response:** (`CoefficientsResponse`)

  ```jsonc
  {
    "success": true,
    "data": {
      "intercept": 0.0,
      "coefficients": {
        "Age": 0.005,
        "Study_Hours": 0.01,
        "Sleep_Hours": -0.03,
        // ...all other features
        "Inst_Support_5": -0.05,
        "Risk_3Level": 0.0,
        "Risk_Bin": 0.0
      }
    }
  }
  ```

### 9.3 `GET /api/features`

- **Description:**
  - Returns the list of **feature names** (matching `FEATURE_COLUMNS`).

- **Response:** (`FeaturesResponse`)

  ```jsonc
  {
    "success": true,
    "features": [
      "Age",
      "Study_Hours",
      "Sleep_Hours",
      // ...
      "Inst_Support_5",
      "Risk_3Level",
      "Risk_Bin"
    ]
  }
  ```

---

## 🎨 10. Frontend Structure (React + Vite)

The UI is built using:

- **React 18**
- **Vite** as the build tool
- **Tailwind CSS** for styling
- **shadcn-style components** (cards, buttons, inputs, etc.)
- **`@tanstack/react-query`** for API data fetching
- **Recharts** for data visualization
- **Wouter** for client-side routing

### 10.1 Key Pages

Located in `client/src/pages/`:

- **`home.tsx`** – Landing page
  - Describes the project and gives navigation to Predict and Analytics.

- **`predict.tsx`** – Assessment flow
  - Multi-step form (lifestyle, personal info, psychological scales).
  - Uses `react-hook-form` + Zod schema from `@shared/schema`.
  - Displays result summary (risk level, score, confidence) and top contributing factors.

- **`analytics.tsx`** – Visual analytics
  - Fetches `/api/coefficients` and `/api/features` via `react-query`.
  - Shows signed coefficient charts, dual bars, and stat cards.

- **`not-found.tsx`** – 404 page

### 10.2 UI / Component Layer

Core components in `client/src/components/ui/` include:

- Cards, buttons, inputs, labels
- Radio groups, selects
- Tooltips, progress bars, badges

These provide a **polished, modern dashboard look** with consistent spacing, typography, and theming (light/dark ready).

---

## ▶️ 11. Running the Project

### 11.1 Prerequisites

- **Node.js** ≥ 18.x (LTS recommended)
- **npm** (comes with Node)

### 11.2 Clone the Repository

```bash
git clone https://github.com/yourname/MindRisk.git
cd MindRisk
```

> Update the GitHub URL above to your actual repository once pushed.

### 11.3 Install Dependencies

From the project root:

```bash
npm install
```

This installs both backend and frontend dependencies (monorepo-style with a single `package.json`).

### 11.4 Development Server

To run in development mode:

```bash
npm run dev
```

This will:

- Start the **Express server** on `PORT` (defaults to `5000`).
- Attach the **Vite dev server** for the React client via `server/vite.ts`.

Open your browser at:

```text
http://localhost:5000
```

You should see the MindRisk interface and be able to:

- Complete an assessment on the **Predict** page.
- Explore model internals on the **Analytics** page.

### 11.5 Production Build

To build the app:

```bash
npm run build
```

This will:

- Bundle the client with Vite.
- Prepare a Node-ready server build (per `script/build.ts`).

To start in production mode:

```bash
npm start
```

Make sure `PORT` is set appropriately if deploying to a hosting provider.

---

## 📁 12. Folder Structure

High-level structure:

```text
MindRisk/ (this repo)
├─ client/
│  ├─ public/            # Static assets
│  └─ src/
│     ├─ pages/          # Home, Predict, Analytics, NotFound
│     ├─ components/     # Reusable UI components (cards, forms, etc.)
│     ├─ hooks/          # Client-side hooks
│     ├─ lib/            # API client, query client setup
│     └─ index.css       # Global styles (Tailwind)
│
├─ server/
│  ├─ index.ts           # Express app + HTTP server entry
│  ├─ routes.ts          # /api/predict, /api/coefficients, /api/features
│  ├─ storage.ts         # MODEL_COEFFICIENTS + PredictionEngine
│  ├─ vite.ts            # Vite dev server integration
│  └─ static.ts          # Static file serving in production
│
├─ shared/
│  └─ schema.ts          # Zod schemas, TS types, feature encoder, constants
│
├─ script/
│  └─ build.ts           # Build script for server/client bundling
│
├─ Hackathon-2_Rajdeep.ipynb  # Original notebook (data + model exploration)
├─ package.json
├─ package-lock.json
├─ tsconfig.json
├─ tailwind.config.ts
├─ drizzle.config.ts
├─ vite.config.ts
├─ .gitignore
└─ README.md             # You are here
```

---

## 🚀 13. Future Improvements

Some ideas to further extend MindRisk:

- **Model Enhancements**
  - Introduce **logistic regression** or more advanced generalized linear models.
  - Explore **regularization** (L1/L2) and feature selection from real-world data.
  - Add probabilistic calibration curves and more nuanced confidence metrics.

- **Explainability**
  - Integrate **SHAP-like** local explanations (even approximated) to complement coefficients.
  - Provide **per-question explanations** in plain language.

- **Feature Space**
  - Add new dimensions, such as social media usage patterns, commuting time, extracurricular load.
  - Allow custom institutional profiles or cohorts for comparison.

- **User Experience**
  - Add **authentication** and optional user accounts to save past assessments.
  - Generate **personalized recommendations** based on risk profile.
  - Localize UI to additional languages.

- **Deployment**
  - Deploy to platforms like Render, Railway, or AWS.
  - Add CI/CD for linting, testing, and automatic deployments.

---

## 📚 14. References

Conceptual and technical references that inspired this project:

- **Statistics & ML**
  - *An Introduction to Statistical Learning* (ISLR) – linear models and interpretability.
  - MIT OpenCourseWare – Linear Regression and model theory.

- **Python / NumPy**
  - NumPy official documentation.
  - Standard linear regression derivations and online regression notes.

- **Software & Visualization**
  - React, Vite, and Tailwind CSS documentation.
  - Recharts documentation for declarative charting.

- **Mental Health & Student Well-being**
  - Research papers on student mental health risk factors, social support, and academic stress.

---

## ⚠️ 15. Ethical & Usage Notes

- **Not a clinical tool.**  MindRisk is an educational and exploratory project, not a medical device.
- **No diagnosis.**  Predictions are estimates from a handcrafted model; they **must not** be treated as clinical diagnoses.
- **Seek professional help.**  If this tool suggests elevated risk, users should consult **qualified mental health professionals**.
- **Data sensitivity.**  Even synthetic or anonymized mental health-related data is sensitive; handle any real-world data ethically and securely.

---

If you use or extend this project, consider adding your own institutional resources and helpline information so that at-risk users are directed to real support channels.
